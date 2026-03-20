import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { AuditLogger } from "../components/security/AuditLogger";
import { GamificationHelper } from "../components/gamification/EnhancedGamification";
import SubscriptionGuard from "../components/subscription/SubscriptionGuard";
import UsageIndicator from "../components/subscription/UsageIndicator";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "../components/hooks/useLanguage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Plus, Upload, Sparkles, Loader2, Eye, Edit, Trash2, Calendar, DollarSign, Send, Download, CheckCircle, Clock, Share2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import AutoContentGenerator from "../components/ai/AutoContentGenerator";
import SendInvoiceDialog from "../components/invoices/SendInvoiceDialog";
import AutoInvoiceGenerator from "../components/invoices/AutoInvoiceGenerator";
import RealtimeCollaboration from "../components/collaboration/RealtimeCollaboration";
import TemplateSelector from "../components/templates/TemplateSelector";
import TemplateRenderer from "../components/templates/TemplateRenderer";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import DocumentSummarizer from "../components/ai/DocumentSummarizer";
import PredictiveAnalytics from "../components/ai/PredictiveAnalytics";
import ProactiveAssistant from "../components/ai/ProactiveAssistant";
import SmartDraftGenerator from "../components/ai/SmartDraftGenerator";
import FraudDetection from "../components/ai/FraudDetection";
import DocumentScanner from "../components/mobile/DocumentScanner";
import OfflineInvoiceViewer from "../components/mobile/OfflineInvoiceViewer";
import { saveInvoiceOffline } from "../components/mobile/OfflineInvoiceViewer";

export default function Invoices() {
  const { t, currentLang, isRTL } = useLanguage();
  const language = currentLang;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("manual");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState("");
  const [sendDialog, setSendDialog] = useState({ open: false, invoice: null });
  const [templateStep, setTemplateStep] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState("modern");
  const [previewDialog, setPreviewDialog] = useState({ open: false, invoice: null });
  const [aiDraftDialog, setAiDraftDialog] = useState(false);
  
  const [formData, setFormData] = useState({
    company_id: "",
    invoice_number: "",
    client_name: "",
    client_email: "",
    client_phone: "",
    issue_date: new Date().toISOString().split('T')[0],
    due_date: "",
    items: [],
    subtotal: 0,
    tax_amount: 0,
    total_amount: 0,
    currency: "AED",
    status: "مسودة",
    notes: ""
  });

  const queryClient = useQueryClient();

  // Quick actions
  const quickActions = [
    { label: t('newInvoice'), action: () => setDialogOpen(true) },
    { label: t('pendingInvoices'), action: () => {} },
    { label: t('overdue'), action: () => {} }
  ];

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const { data: invoices, isLoading } = useQuery({
    queryKey: ['invoices', selectedCompany, user?.email],
    queryFn: async () => {
      if (user?.role === 'admin') {
        // Admins see all invoices, optionally filtered by company
        if (selectedCompany) {
          return base44.entities.Invoice.filter({ company_id: selectedCompany }, '-created_date');
        }
        return base44.entities.Invoice.list('-created_date');
      } else {
        // Regular users only see their own invoices
        const filter = { created_by: user?.email };
        if (selectedCompany) {
          filter.company_id = selectedCompany;
        }
        return base44.entities.Invoice.filter(filter, '-created_date');
      }
    },
    initialData: [],
    enabled: !!user
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Invoice.create(data),
    onSuccess: async (invoice) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      setDialogOpen(false);
      resetForm();
      
      // Save for offline viewing
      saveInvoiceOffline(invoice);
      
      // Audit log
      await AuditLogger.logCreate('Invoice', invoice.id, invoice);
      
      // Award points
      if (user) {
        await GamificationHelper.awardPoints(user.email, 30, 'invoice_created');
      }
      
      // Check if large invoice - trigger agent collaboration
      if (invoice.total_amount > 50000) {
        const { AgentCollaboration } = await import("../components/agents/AgentCollaborationEngine");
        await AgentCollaboration.triggerAction(
          'finance',
          'company',
          'create_task',
          {
            company_id: invoice.company_id,
            title: `متابعة فاتورة كبيرة #${invoice.invoice_number}`,
            description: `فاتورة بمبلغ ${invoice.total_amount} ${invoice.currency} تتطلب متابعة`,
            priority: 'high',
            deadline: invoice.due_date,
            category: 'finance'
          },
          'high'
        );
      }
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Invoice.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      setDialogOpen(false);
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Invoice.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    }
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setAnalyzing(true);
    try {
      // Upload file
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setUploadedFile(file_url);

      // Extract data using AI
      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url: file_url,
        json_schema: {
          type: "object",
          properties: {
            invoice_number: { type: "string" },
            client_name: { type: "string" },
            client_email: { type: "string" },
            client_phone: { type: "string" },
            issue_date: { type: "string" },
            due_date: { type: "string" },
            items: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  description: { type: "string" },
                  quantity: { type: "number" },
                  unit_price: { type: "number" },
                  total: { type: "number" }
                }
              }
            },
            subtotal: { type: "number" },
            tax_amount: { type: "number" },
            total_amount: { type: "number" },
            currency: { type: "string" },
            notes: { type: "string" }
          }
        }
      });

      if (result.status === "success" && result.output) {
        const extractedData = result.output;
        setFormData({
          ...formData,
          ...extractedData,
          items: extractedData.items || [],
          currency: extractedData.currency || "AED",
          status: "مسودة"
        });
        setActiveTab("manual");
      } else {
        alert("فشل تحليل الملف: " + (result.details || "خطأ غير معروف"));
      }
    } catch (error) {
      alert("حدث خطأ أثناء تحليل الملف");
      console.error(error);
    } finally {
      setAnalyzing(false);
    }
  };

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
    
    const subtotal = newItems.reduce((sum, item) => sum + (item.total || 0), 0);
    const tax_amount = subtotal * 0.05; // 5% VAT
    
    setFormData({
      ...formData,
      items: newItems,
      subtotal,
      tax_amount,
      total_amount: subtotal + tax_amount
    });
  };

  const removeItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    const subtotal = newItems.reduce((sum, item) => sum + (item.total || 0), 0);
    const tax_amount = subtotal * 0.05;
    
    setFormData({
      ...formData,
      items: newItems,
      subtotal,
      tax_amount,
      total_amount: subtotal + tax_amount
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingInvoice) {
      updateMutation.mutate({ id: editingInvoice.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (invoice) => {
    setEditingInvoice(invoice);
    setFormData(invoice);
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      company_id: "",
      invoice_number: "",
      client_name: "",
      client_email: "",
      client_phone: "",
      issue_date: new Date().toISOString().split('T')[0],
      due_date: "",
      items: [],
      subtotal: 0,
      tax_amount: 0,
      total_amount: 0,
      currency: "AED",
      status: "مسودة",
      notes: ""
    });
    setEditingInvoice(null);
    setUploadedFile(null);
    setActiveTab("manual");
  };

  return (
    <SubscriptionGuard requiredTier="starter">
      <div className="space-y-6">
      {/* Usage Indicator */}
      <UsageIndicator feature="invoices" />

      {/* Offline Viewer */}
      <OfflineInvoiceViewer />

      {/* Proactive AI Assistant */}
      <ProactiveAssistant />

      {/* Predictive Analytics */}
      <PredictiveAnalytics type="invoices" />

      {/* Quick Actions */}
      <Card>
        <CardContent className="py-3">
          <div className="flex gap-2">
            {quickActions.map((qa, i) => (
              <Button key={i} variant="outline" size="sm" onClick={qa.action}>
                {qa.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('status')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'مدفوعة', value: invoices.filter(i => i.status === 'مدفوعة').length, color: '#10b981' },
                    { name: 'معلقة', value: invoices.filter(i => i.status === 'معلقة').length, color: '#f59e0b' },
                    { name: 'متأخرة', value: invoices.filter(i => i.status === 'متأخرة').length, color: '#ef4444' }
                  ]}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label
                >
                  {[
                    { name: 'مدفوعة', value: invoices.filter(i => i.status === 'مدفوعة').length, color: '#10b981' },
                    { name: 'معلقة', value: invoices.filter(i => i.status === 'معلقة').length, color: '#f59e0b' },
                    { name: 'متأخرة', value: invoices.filter(i => i.status === 'متأخرة').length, color: '#ef4444' }
                  ].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('الإيرادات حسب الشهر', 'Revenue by Month')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={[
                { month: 'يناير', revenue: 45000 },
                { month: 'فبراير', revenue: 52000 },
                { month: 'مارس', revenue: 48000 },
                { month: 'أبريل', revenue: invoices.reduce((sum, i) => sum + (i.total_amount || 0), 0) }
              ]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill="#00B4D8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t('invoices')}</h1>
          <p className="text-gray-600 mt-1">{currentLang === 'ar' ? 'أنشئ وأدر فواتيرك بذكاء وسهولة' : 'Create and manage your invoices smartly'}</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <div className="flex flex-col md:flex-row gap-2">
              <DocumentScanner 
                documentType="invoice"
                onScanComplete={({ file_url, data }) => {
                  if (data) {
                    setFormData({
                      ...formData,
                      ...data,
                      items: data.items || [],
                      currency: data.currency || "AED",
                      status: "مسودة"
                    });
                    setDialogOpen(true);
                  }
                }}
              />
              <Button 
                onClick={() => { setDialogOpen(false); setAiDraftDialog(true); }}
                variant="outline" 
                className="border-2 border-purple-500 text-purple-600 hover:bg-purple-50"
              >
                <Sparkles className="w-5 h-5 ml-2" />
                {t('إنشاء بـ AI', 'Create with AI')}
              </Button>
              <Button className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg text-sm md:text-base py-2 md:py-3">
                <Plus className="w-4 h-4 md:w-5 md:h-5 ml-2" />
                {t('إنشاء فاتورة جديدة', 'Create New Invoice')}
              </Button>
            </div>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl md:text-2xl flex items-center gap-2">
              <Sparkles className="w-5 h-5 md:w-6 md:h-6 text-green-600" />
              {editingInvoice ? t('تعديل الفاتورة', 'Edit Invoice') : t('إنشاء فاتورة جديدة', 'Create New Invoice')}
              </DialogTitle>
            </DialogHeader>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
              <TabsList className="grid grid-cols-3 w-full">
                <TabsTrigger value="template" className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  {t('النموذج', 'Template')}
                </TabsTrigger>
                <TabsTrigger value="ai" className="flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  {t('رفع ملف', 'Upload File')} - AI
                </TabsTrigger>
                <TabsTrigger value="manual" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  {t('إدخال يدوي', 'Manual Entry')}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="template" className="space-y-4 mt-6">
                <TemplateSelector 
                  type="invoice"
                  selectedTemplate={selectedTemplate}
                  onSelect={(templateId) => {
                    setSelectedTemplate(templateId);
                    setActiveTab("manual");
                  }}
                />
              </TabsContent>

              <TabsContent value="ai" className="space-y-4">
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border-2 border-dashed border-green-300">
                  <div className="text-center">
                    <Upload className="w-16 h-16 text-green-600 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                      {t('ارفع فاتورة للتحليل التلقائي', 'Upload Invoice for Auto Analysis')}
                    </h3>
                    <p className="text-sm text-gray-600 mb-6">
                      {t('سيقوم الذكاء الاصطناعي بقراءة الفاتورة واستخراج جميع البيانات تلقائياً', 'AI will read and extract all data automatically')}
                    </p>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                      disabled={analyzing}
                    />
                    <label htmlFor="file-upload">
                      <Button
                        type="button"
                        disabled={analyzing}
                        className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                        onClick={() => document.getElementById('file-upload').click()}
                      >
                        {analyzing ? (
                          <>
                            <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                            {t('جاري التحليل...', 'Analyzing...')}
                          </>
                        ) : (
                          <>
                            <Upload className="w-5 h-5 ml-2" />
                            {t('اختر ملف', 'Choose File')}
                          </>
                        )}
                      </Button>
                    </label>
                    <p className="text-xs text-gray-500 mt-4">
                      الصيغ المدعومة: PDF, PNG, JPG, JPEG
                    </p>
                  </div>
                </div>
                {uploadedFile && (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                    <p className="text-sm text-green-800 flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      تم تحليل الملف بنجاح! انتقل إلى "إدخال يدوي" لمراجعة البيانات
                    </p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="manual">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>{t('الشركة', 'Company')} *</Label>
                      <Select
                        value={formData.company_id}
                        onValueChange={(value) => setFormData({ ...formData, company_id: value })}
                        required
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder={t('اختر الشركة', 'Select Company')} />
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
                      <Label>{t('رقم الفاتورة', 'Invoice Number')} *</Label>
                      <Input
                        value={formData.invoice_number}
                        onChange={(e) => setFormData({ ...formData, invoice_number: e.target.value })}
                        required
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label>{t('اسم العميل', 'Client Name')} *</Label>
                      <Input
                        value={formData.client_name}
                        onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                        required
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>{t('بريد العميل', 'Client Email')}</Label>
                      <Input
                        type="email"
                        value={formData.client_email}
                        onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>{t('هاتف العميل', 'Client Phone')}</Label>
                      <Input
                        value={formData.client_phone}
                        onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label>{t('تاريخ الإصدار', 'Issue Date')} *</Label>
                      <Input
                        type="date"
                        value={formData.issue_date}
                        onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
                        required
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>{t('تاريخ الاستحقاق', 'Due Date')}</Label>
                      <Input
                        type="date"
                        value={formData.due_date}
                        onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>{t('العملة', 'Currency')}</Label>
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

                  {/* Items */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Label className="text-lg font-bold">{t('البنود', 'Items')}</Label>
                      <Button type="button" variant="outline" size="sm" onClick={addItem}>
                        <Plus className="w-4 h-4 ml-1" />
                        {t('إضافة بند', 'Add Item')}
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {formData.items.map((item, index) => (
                        <div key={index} className="flex gap-2 items-start bg-gray-50 p-2 md:p-3 rounded-lg flex-wrap md:flex-nowrap">
                          <Input
                            placeholder={t('الوصف', 'Description')}
                            value={item.description}
                            onChange={(e) => updateItem(index, "description", e.target.value)}
                            className="flex-1 min-w-[120px] text-sm md:text-base"
                          />
                          <Input
                            type="number"
                            placeholder={t('الكمية', 'Qty')}
                            value={item.quantity}
                            onChange={(e) => updateItem(index, "quantity", parseFloat(e.target.value) || 0)}
                            className="w-16 md:w-24 text-sm md:text-base"
                          />
                          <Input
                            type="number"
                            placeholder={t('السعر', 'Price')}
                            value={item.unit_price}
                            onChange={(e) => updateItem(index, "unit_price", parseFloat(e.target.value) || 0)}
                            className="w-20 md:w-28 text-sm md:text-base"
                          />
                          <Input
                            type="number"
                            placeholder={t('المجموع', 'Total')}
                            value={item.total}
                            readOnly
                            className="w-20 md:w-28 bg-gray-100 text-sm md:text-base"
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

                  {/* Totals */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-3 md:p-4 space-y-2">
                    <div className="flex justify-between text-xs md:text-sm">
                      <span className="text-gray-600">{t('المجموع الفرعي', 'Subtotal')}:</span>
                      <span className="font-semibold">{formData.subtotal.toFixed(2)} {formData.currency}</span>
                    </div>
                    <div className="flex justify-between text-xs md:text-sm">
                      <span className="text-gray-600">{t('الضريبة', 'Tax')} (5%):</span>
                      <span className="font-semibold">{formData.tax_amount.toFixed(2)} {formData.currency}</span>
                    </div>
                    <div className="flex justify-between text-base md:text-lg font-bold pt-2 border-t border-green-200">
                      <span>{t('المجموع الإجمالي', 'Total Amount')}:</span>
                      <span className="text-green-600">{formData.total_amount.toFixed(2)} {formData.currency}</span>
                    </div>
                  </div>

                  <div>
                    <Label>{t('ملاحظات', 'Notes')}</Label>
                    <Textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="mt-1"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label>{t('الحالة', 'Status')}</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) => setFormData({ ...formData, status: value })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="مسودة">{t('مسودة', 'Draft')}</SelectItem>
                        <SelectItem value="معلقة">{t('معلقة', 'Pending')}</SelectItem>
                        <SelectItem value="مدفوعة">{t('مدفوعة', 'Paid')}</SelectItem>
                        <SelectItem value="متأخرة">{t('متأخرة', 'Overdue')}</SelectItem>
                        <SelectItem value="ملغاة">{t('ملغاة', 'Cancelled')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="submit"
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                    >
                      {editingInvoice ? t('تحديث الفاتورة', 'Update Invoice') : t('إنشاء الفاتورة', 'Create Invoice')}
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
                      {t('إلغاء', 'Cancel')}
                    </Button>
                  </div>
                </form>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <FileText className="w-10 h-10 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{invoices.length}</p>
            <p className="text-xs text-gray-500">{t('إجمالي الفواتير', 'Total Invoices')}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <DollarSign className="w-10 h-10 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{invoices.reduce((s, i) => s + (i.total_amount || 0), 0).toLocaleString()}</p>
            <p className="text-xs text-gray-500">{t('إجمالي القيمة', 'Total Value')}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-10 h-10 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{invoices.filter(i => i.status === 'مدفوعة').length}</p>
            <p className="text-xs text-gray-500">{t('مدفوعة', 'Paid')}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="w-10 h-10 text-orange-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{invoices.filter(i => i.status === 'معلقة').length}</p>
            <p className="text-xs text-gray-500">{t('معلقة', 'Pending')}</p>
          </CardContent>
        </Card>
      </div>

      {/* Company Filter */}
      <Card className="bg-white/80 backdrop-blur-xl border-orange-100 shadow-lg">
        <CardContent className="py-4">
          <div className="flex items-center gap-4">
            <Label>تصفية حسب الشركة:</Label>
            <Select value={selectedCompany} onValueChange={setSelectedCompany}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="جميع الشركات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>جميع الشركات</SelectItem>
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

      {/* Invoices List */}
      {isLoading ? (
        <div className="text-center py-20">
          <Loader2 className="w-12 h-12 text-green-600 animate-spin mx-auto" />
        </div>
      ) : invoices.length === 0 ? (
        <Card className="bg-white/80 backdrop-blur-xl border-orange-100 shadow-xl">
          <CardContent className="py-20 text-center">
            <FileText className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">{t('لا توجد فواتير', 'No Invoices')}</h3>
            <p className="text-gray-600 mb-6">{t('ابدأ بإنشاء أول فاتورة باستخدام الذكاء الاصطناعي أو الإدخال اليدوي', 'Start creating your first invoice using AI or manual entry')}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          <AnimatePresence>
            {invoices.map((invoice, index) => (
              <motion.div
                key={invoice.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="bg-white/80 backdrop-blur-xl border-orange-100 hover:shadow-2xl transition-all duration-300 group">
                  <CardHeader className="pb-2 md:pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-sm md:text-lg flex items-center gap-2">
                          <FileText className="w-4 h-4 md:w-5 md:h-5 text-green-600" />
                          {t('فاتورة', 'Invoice')} #{invoice.invoice_number}
                        </CardTitle>
                        <p className="text-xs md:text-sm text-gray-600 mt-1">{invoice.client_name}</p>
                      </div>
                      <Badge className={
                        invoice.status === "مدفوعة" ? "bg-green-100 text-green-700" :
                        invoice.status === "معلقة" ? "bg-orange-100 text-orange-700" :
                        invoice.status === "متأخرة" ? "bg-red-100 text-red-700" :
                        invoice.status === "ملغاة" ? "bg-gray-100 text-gray-700" :
                        "bg-blue-100 text-blue-700"
                      }>
                        {invoice.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {/* AI Summarizer */}
                    <DocumentSummarizer document={invoice} type="invoice" />

                    {/* Fraud Detection */}
                    <div className="mt-2">
                      <FraudDetection document={invoice} type="invoice" />
                    </div>

                    <div className="space-y-2 md:space-y-3 mt-2 md:mt-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs md:text-sm text-gray-600 flex items-center gap-1 md:gap-2">
                          <DollarSign className="w-3 h-3 md:w-4 md:h-4 text-green-600" />
                          {t('المبلغ الإجمالي', 'Total Amount')}:
                        </span>
                        <span className="text-sm md:text-lg font-bold text-green-600">
                          {invoice.total_amount?.toLocaleString()} {invoice.currency}
                        </span>
                      </div>
                      {invoice.issue_date && (
                        <div className="flex items-center gap-1 md:gap-2 text-xs md:text-sm text-gray-600">
                          <Calendar className="w-3 h-3 md:w-4 md:h-4 text-orange-600" />
                          <span>{t('الإصدار', 'Issue')}: {new Date(invoice.issue_date).toLocaleDateString(currentLang === 'ar' ? 'ar-SA' : 'en-US')}</span>
                        </div>
                      )}
                      {invoice.due_date && (
                        <div className="flex items-center gap-1 md:gap-2 text-xs md:text-sm text-gray-600">
                          <Calendar className="w-3 h-3 md:w-4 md:h-4 text-red-600" />
                          <span>{t('الاستحقاق', 'Due')}: {new Date(invoice.due_date).toLocaleDateString(currentLang === 'ar' ? 'ar-SA' : 'en-US')}</span>
                        </div>
                      )}
                    </div>
                    <div className="space-y-1.5 md:space-y-2 mt-3 md:mt-4 pt-3 md:pt-4 border-t border-orange-100">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPreviewDialog({ open: true, invoice: invoice })}
                        className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white hover:from-purple-600 hover:to-pink-700 border-0 text-xs md:text-sm py-1.5 md:py-2"
                      >
                        <Eye className="w-3 h-3 md:w-4 md:h-4 ml-1" />
                        {t('معاينة وطباعة', 'Preview & Print')}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const company = companies.find(c => c.id === invoice.company_id);
                          setSendDialog({ 
                            open: true, 
                            invoice: invoice,
                            companyName: company?.name || "ZIEN"
                          });
                        }}
                        className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 text-white hover:from-blue-600 hover:to-cyan-700 border-0 text-xs md:text-sm py-1.5 md:py-2"
                      >
                        <Send className="w-3 h-3 md:w-4 md:h-4 ml-1" />
                        {t('إرسال عبر البريد', 'Send via Email')}
                      </Button>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(invoice)}
                          className="flex-1 hover:bg-green-50 hover:border-green-300 text-xs md:text-sm py-1.5 md:py-2"
                        >
                          <Edit className="w-3 h-3 md:w-4 md:h-4 ml-1" />
                          {t('تعديل', 'Edit')}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (confirm(t('هل أنت متأكد من حذف هذه الفاتورة؟', 'Are you sure you want to delete this invoice?'))) {
                              deleteMutation.mutate(invoice.id);
                            }
                          }}
                          className="flex-1 hover:bg-red-50 hover:border-red-300 hover:text-red-600 text-xs md:text-sm py-1.5 md:py-2"
                        >
                          <Trash2 className="w-3 h-3 md:w-4 md:h-4 ml-1" />
                          {t('حذف', 'Delete')}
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

          {/* Send Invoice Dialog */}
          {sendDialog.open && (
            <SendInvoiceDialog
              open={sendDialog.open}
              onOpenChange={(open) => setSendDialog({ open, invoice: null, companyName: null })}
              invoice={sendDialog.invoice}
              companyName={sendDialog.companyName}
            />
          )}

          {/* Preview Dialog */}
          {previewDialog.open && (
            <Dialog open={previewDialog.open} onOpenChange={() => setPreviewDialog({ open: false, invoice: null })}>
              <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl flex items-center justify-between">
                    <span>معاينة الفاتورة #{previewDialog.invoice?.invoice_number}</span>
                    <Button
                      onClick={() => window.print()}
                      className="bg-gradient-to-r from-green-500 to-emerald-600"
                    >
                      <Download className="w-4 h-4 ml-2" />
                      طباعة / تحميل PDF
                    </Button>
                  </DialogTitle>
                </DialogHeader>
                
                <div className="mt-4">
                  <TemplateRenderer
                    type="invoice"
                    template={previewDialog.invoice?.template_id || selectedTemplate || "modern"}
                    data={previewDialog.invoice}
                    companyData={companies.find(c => c.id === previewDialog.invoice?.company_id)}
                  />
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Realtime Collaboration Sidebar */}
        {editingInvoice && (
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <RealtimeCollaboration entityType="invoice" entityId={editingInvoice.id} />
            </div>
          </div>
        )}

        {/* AI Draft Generator */}
        <SmartDraftGenerator
          type="invoice"
          open={aiDraftDialog}
          onClose={() => setAiDraftDialog(false)}
          onGenerate={(draft) => {
            setFormData({
              ...formData,
              ...draft,
              invoice_number: draft.number
            });
            setDialogOpen(true);
          }}
        />
      </div>
    </div>
    </SubscriptionGuard>
  );
}