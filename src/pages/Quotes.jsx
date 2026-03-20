import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { FileSpreadsheet, Plus, Edit, Trash2, Calendar, DollarSign, ArrowRight, Loader2, Eye, Download, Sparkles, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import TemplateSelector from "../components/templates/TemplateSelector";
import TemplateRenderer from "../components/templates/TemplateRenderer";
import SubscriptionGuard from "../components/subscription/SubscriptionGuard";
import QuoteTemplate from "../components/documents/QuoteTemplate";
import { useLanguage } from "../components/hooks/useLanguage";

export default function Quotes() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingQuote, setEditingQuote] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("professional");
  const [previewDialog, setPreviewDialog] = useState({ open: false, quote: null });
    const [activeStep, setActiveStep] = useState("template");
  const { t, isRTL } = useLanguage();
  
  const [formData, setFormData] = useState({
    company_id: "",
    quote_number: "",
    client_name: "",
    client_email: "",
    client_phone: "",
    issue_date: new Date().toISOString().split('T')[0],
    valid_until: "",
    items: [],
    total_amount: 0,
    currency: "AED",
    status: "معلق",
    notes: ""
  });

  const queryClient = useQueryClient();

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const { data: quotes, isLoading } = useQuery({
    queryKey: ['quotes', selectedCompany],
    queryFn: () => {
      if (selectedCompany) {
        return base44.entities.Quote.filter({ company_id: selectedCompany }, '-created_date');
      }
      return base44.entities.Quote.list('-created_date');
    },
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Quote.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
      setDialogOpen(false);
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Quote.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
      setDialogOpen(false);
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Quote.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
    }
  });

  const convertToInvoiceMutation = useMutation({
    mutationFn: async (quote) => {
      const invoiceData = {
        company_id: quote.company_id,
        invoice_number: `INV-${Date.now()}`,
        client_name: quote.client_name,
        client_email: quote.client_email,
        client_phone: quote.client_phone,
        issue_date: new Date().toISOString().split('T')[0],
        due_date: "",
        items: quote.items,
        subtotal: quote.total_amount / 1.05,
        tax_amount: quote.total_amount * 0.05 / 1.05,
        total_amount: quote.total_amount,
        currency: quote.currency,
        status: "معلقة",
        notes: `تم التحويل من عرض السعر #${quote.quote_number}`
      };
      
      await base44.entities.Invoice.create(invoiceData);
      await base44.entities.Quote.update(quote.id, { ...quote, status: "محول لفاتورة" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      alert(t('quoteConvertedSuccess','Quote converted to invoice successfully!'));
    }
  });

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { description: "", quantity: 1, unit_price: 0, total: 0 }]
    });
  };

  const updateItem = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    
    if (field === "quantity" || field === "unit_price") {
      newItems[index].total = newItems[index].quantity * newItems[index].unit_price;
    }
    
    const total_amount = newItems.reduce((sum, item) => sum + (item.total || 0), 0);
    
    setFormData({
      ...formData,
      items: newItems,
      total_amount
    });
  };

  const removeItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    const total_amount = newItems.reduce((sum, item) => sum + (item.total || 0), 0);
    
    setFormData({
      ...formData,
      items: newItems,
      total_amount
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingQuote) {
      updateMutation.mutate({ id: editingQuote.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (quote) => {
    setEditingQuote(quote);
    setFormData(quote);
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      company_id: "",
      quote_number: "",
      client_name: "",
      client_email: "",
      client_phone: "",
      issue_date: new Date().toISOString().split('T')[0],
      valid_until: "",
      items: [],
      total_amount: 0,
      currency: "AED",
      status: "معلق",
      notes: ""
    });
    setEditingQuote(null);
  };

  return (
    <SubscriptionGuard requiredTier="starter">
      <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Header */}
        <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t('quoteManagement')}</h1>
          <p className="text-gray-600 mt-1">{t('quoteManagementDescription')}</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 shadow-lg">
              <Plus className="w-5 h-5 ml-2" />
              {t('createNewQuote')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-orange-600" />
                {editingQuote ? t('editQuote') : t('createNewQuote')}
              </DialogTitle>
            </DialogHeader>

            {/* Step Navigation */}
            <div className="grid grid-cols-2 gap-3 mt-4 mb-6">
              <Button
                type="button"
                onClick={() => setActiveStep("template")}
                variant={activeStep === "template" ? "default" : "outline"}
                className={activeStep === "template" ? "bg-gradient-to-r from-orange-500 to-amber-600" : ""}
              >
                <Sparkles className="w-4 h-4 ml-2" />
                {t('selectTemplate')}
              </Button>
              <Button
                type="button"
                onClick={() => setActiveStep("data")}
                variant={activeStep === "data" ? "default" : "outline"}
                disabled={!selectedTemplate}
                className={activeStep === "data" ? "bg-gradient-to-r from-orange-500 to-amber-600" : ""}
              >
                <FileSpreadsheet className="w-4 h-4 ml-2" />
                {t('quoteData')}
              </Button>
            </div>

            {activeStep === "template" && (
              <div className="space-y-4">
                <TemplateSelector 
                  type="quote"
                  selectedTemplate={selectedTemplate}
                  onSelect={(templateId) => {
                    setSelectedTemplate(templateId);
                    setActiveStep("data");
                  }}
                />
              </div>
            )}

            {activeStep === "data" && (
              <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t('company')} *</Label>
                  <Select
                    value={formData.company_id}
                    onValueChange={(value) => setFormData({ ...formData, company_id: value })}
                    required
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder={t('selectCompany')} />
                    </SelectTrigger>
                    <SelectContent>
                      {companies.map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>{t('quoteNumber')} *</Label>
                  <Input
                    value={formData.quote_number}
                    onChange={(e) => setFormData({ ...formData, quote_number: e.target.value })}
                    required
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>{t('clientName')} *</Label>
                  <Input
                    value={formData.client_name}
                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>{t('clientEmail')}</Label>
                  <Input
                    type="email"
                    value={formData.client_email}
                    onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>{t('clientPhone')}</Label>
                  <Input
                    value={formData.client_phone}
                    onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>{t('issueDate')} *</Label>
                  <Input
                    type="date"
                    value={formData.issue_date}
                    onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>{t('validUntil')}</Label>
                  <Input
                    type="date"
                    value={formData.valid_until}
                    onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>{t('currency')}</Label>
                  <Select
                    value={formData.currency}
                    onValueChange={(value) => setFormData({ ...formData, currency: value })}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AED">درهم (AED)</SelectItem>
                      <SelectItem value="USD">دولار (USD)</SelectItem>
                      <SelectItem value="EUR">يورو (EUR)</SelectItem>
                      <SelectItem value="SAR">ريال (SAR)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-lg font-bold">{t('items')}</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addItem}>
                    <Plus className="w-4 h-4 ml-1" />
                    {t('addItem')}
                  </Button>
                </div>
                <div className="space-y-3">
                  {formData.items.map((item, index) => (
                    <div key={index} className="flex gap-2 items-start bg-gray-50 p-3 rounded-lg">
                      <Input
                        placeholder={t('description')}
                        value={item.description}
                        onChange={(e) => updateItem(index, "description", e.target.value)}
                        className="flex-1"
                      />
                      <Input
                        type="number"
                        placeholder={t('quantity')}
                        value={item.quantity}
                        onChange={(e) => updateItem(index, "quantity", parseFloat(e.target.value) || 0)}
                        className="w-24"
                      />
                      <Input
                        type="number"
                        placeholder={t('price')}
                        value={item.unit_price}
                        onChange={(e) => updateItem(index, "unit_price", parseFloat(e.target.value) || 0)}
                        className="w-28"
                      />
                      <Input
                        type="number"
                        placeholder={t('total')}
                        value={item.total}
                        readOnly
                        className="w-28 bg-gray-100"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(index)}
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl p-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>{t('totalAmount')}:</span>
                  <span className="text-orange-600">{formData.total_amount.toFixed(2)} {formData.currency}</span>
                </div>
              </div>

              <div>
                <Label>{t('notes')}</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="mt-1"
                  rows={3}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700"
                >
                  {editingQuote ? t('updateQuote') : t('createQuote')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDialogOpen(false);
                    resetForm();
                  }}
                  className="flex-1"
                >
                  {t('cancel')}
                </Button>
              </div>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {/* Company Filter */}
      <Card className="bg-white/80 backdrop-blur-xl border-orange-100 shadow-lg">
        <CardContent className="py-4">
          <div className="flex items-center gap-4">
            <Label>{t('filterByCompany')}:</Label>
            <Select value={selectedCompany} onValueChange={setSelectedCompany}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder={t('allCompanies')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>{t('allCompanies')}</SelectItem>
                {companies.map((company) => (
                  <SelectItem key={company.id} value={company.id}>
                    {company.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Quotes List */}
      {isLoading ? (
        <div className="text-center py-20">
          <Loader2 className="w-12 h-12 text-orange-600 animate-spin mx-auto" />
        </div>
      ) : quotes.length === 0 ? (
        <Card className="bg-white/80 backdrop-blur-xl border-orange-100 shadow-xl">
          <CardContent className="py-20 text-center">
            <FileSpreadsheet className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">{t('noQuotes')}</h3>
            <p className="text-gray-600 mb-6">{t('startCreatingQuotes')}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {quotes.map((quote, index) => (
              <motion.div
                key={quote.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="bg-white/80 backdrop-blur-xl border-orange-100 hover:shadow-2xl transition-all duration-300 group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <FileSpreadsheet className="w-5 h-5 text-orange-600" />
                          {t('quote')} #{quote.quote_number}
                        </CardTitle>
                        <p className="text-sm text-gray-600 mt-1">{quote.client_name}</p>
                      </div>
                      <Badge className={
                        quote.status === "مقبول" ? "bg-green-100 text-green-700" :
                        quote.status === "مرفوض" ? "bg-red-100 text-red-700" :
                        quote.status === "محول لفاتورة" ? "bg-blue-100 text-blue-700" :
                        quote.status === "منتهي" ? "bg-gray-100 text-gray-700" :
                        "bg-orange-100 text-orange-700"
                      }>
                        {quote.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-orange-600" />
                          {t('amount')}:
                        </span>
                        <span className="text-lg font-bold text-orange-600">
                          {quote.total_amount?.toLocaleString()} {quote.currency}
                        </span>
                      </div>
                      {quote.valid_until && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4 text-orange-600" />
                          <span>{t('validUntil')}: {new Date(quote.valid_until).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US')}</span>
                        </div>
                      )}
                    </div>
                    <div className="space-y-2 mt-4 pt-4 border-t border-orange-100">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPreviewDialog({ open: true, quote: quote })}
                        className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white hover:from-purple-600 hover:to-pink-700 border-0"
                      >
                        <Eye className="w-4 h-4 ml-1" />
                        {t('previewPrint')}
                      </Button>
                      {quote.status === "معلق" || quote.status === "مقبول" ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => convertToInvoiceMutation.mutate(quote)}
                          className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 border-0"
                        >
                          <ArrowRight className="w-4 h-4 ml-1" />
                          {t('convertToInvoice')}
                        </Button>
                      ) : null}
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(quote)}
                          className="flex-1 hover:bg-orange-50 hover:border-orange-300"
                        >
                          <Edit className="w-4 h-4 ml-1" />
                          {t('edit')}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (confirm(t('confirmDeleteQuote'))) {
                              deleteMutation.mutate(quote.id);
                            }
                          }}
                          className="flex-1 hover:bg-red-50 hover:border-red-300 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4 ml-1" />
                          {t('delete')}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Preview Dialog */}
      {previewDialog.open && (
        <Dialog open={previewDialog.open} onOpenChange={() => setPreviewDialog({ open: false, quote: null })}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center justify-between">
                <span>{t('previewQuote')} #{previewDialog.quote?.quote_number}</span>
                <Button
                  onClick={() => window.print()}
                  className="bg-gradient-to-r from-green-500 to-emerald-600"
                >
                  <Download className="w-4 h-4 ml-2" />
                  {t('printDownloadPDF')}
                </Button>
              </DialogTitle>
            </DialogHeader>
            
            <div className="mt-4">
              <TemplateRenderer
                type="quote"
                template={previewDialog.quote?.template_id || selectedTemplate || "professional"}
                data={previewDialog.quote}
                companyData={companies.find(c => c.id === previewDialog.quote?.company_id)}
              />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
    </SubscriptionGuard>
  );
}