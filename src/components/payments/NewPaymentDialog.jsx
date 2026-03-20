import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";

export default function NewPaymentDialog({ open, onOpenChange, companies, invoices, paymentMethods }) {
  const [formData, setFormData] = useState({
    company_id: "",
    invoice_id: "",
    payment_number: `PAY-${Date.now()}`,
    payment_date: new Date().toISOString().split('T')[0],
    amount: 0,
    currency: "AED",
    payment_method: "تحويل بنكي",
    reference_number: "",
    status: "مكتمل",
    notes: ""
  });

  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const payment = await base44.entities.Payment.create(data);
      
      // Update invoice status if linked
      if (data.invoice_id) {
        const invoice = invoices.find(i => i.id === data.invoice_id);
        if (invoice && data.amount >= invoice.total_amount) {
          await base44.entities.Invoice.update(invoice.id, { status: 'مدفوعة' });
        }
      }
      
      return payment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      onOpenChange(false);
      resetForm();
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const resetForm = () => {
    setFormData({
      company_id: "",
      invoice_id: "",
      payment_number: `PAY-${Date.now()}`,
      payment_date: new Date().toISOString().split('T')[0],
      amount: 0,
      currency: "AED",
      payment_method: "تحويل بنكي",
      reference_number: "",
      status: "مكتمل",
      notes: ""
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-white border-[#00B4D8]/30">
        <DialogHeader>
          <DialogTitle className="text-[#03045E] text-xl">تسجيل دفعة جديدة</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-700">الشركة *</Label>
              <Select
                value={formData.company_id}
                onValueChange={(value) => setFormData({ ...formData, company_id: value })}
                required
              >
                <SelectTrigger className="mt-1 border-[#00B4D8]/30">
                  <SelectValue placeholder="اختر الشركة" />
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
              <Label className="text-gray-700">الفاتورة المرتبطة</Label>
              <Select
                value={formData.invoice_id}
                onValueChange={(value) => {
                  const invoice = invoices.find(i => i.id === value);
                  setFormData({
                    ...formData,
                    invoice_id: value,
                    amount: invoice?.total_amount || formData.amount,
                    company_id: invoice?.company_id || formData.company_id
                  });
                }}
              >
                <SelectTrigger className="mt-1 border-[#00B4D8]/30">
                  <SelectValue placeholder="اختر فاتورة" />
                </SelectTrigger>
                <SelectContent>
                  {invoices.filter(i => i.status !== 'مدفوعة').map((invoice) => (
                    <SelectItem key={invoice.id} value={invoice.id}>
                      {invoice.invoice_number} - {invoice.total_amount} {invoice.currency}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-700">رقم الدفعة *</Label>
              <Input
                value={formData.payment_number}
                onChange={(e) => setFormData({ ...formData, payment_number: e.target.value })}
                required
                className="mt-1 border-[#00B4D8]/30"
              />
            </div>

            <div>
              <Label className="text-gray-700">تاريخ الدفع *</Label>
              <Input
                type="date"
                value={formData.payment_date}
                onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
                required
                className="mt-1 border-[#00B4D8]/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-700">المبلغ *</Label>
              <Input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                required
                className="mt-1 border-[#00B4D8]/30"
              />
            </div>

            <div>
              <Label className="text-gray-700">العملة</Label>
              <Select
                value={formData.currency}
                onValueChange={(value) => setFormData({ ...formData, currency: value })}
              >
                <SelectTrigger className="mt-1 border-[#00B4D8]/30">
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-700">طريقة الدفع *</Label>
              <Select
                value={formData.payment_method}
                onValueChange={(value) => setFormData({ ...formData, payment_method: value })}
              >
                <SelectTrigger className="mt-1 border-[#00B4D8]/30">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="نقدي">نقدي</SelectItem>
                  <SelectItem value="تحويل بنكي">تحويل بنكي</SelectItem>
                  <SelectItem value="بطاقة ائتمان">بطاقة ائتمان</SelectItem>
                  <SelectItem value="شيك">شيك</SelectItem>
                  <SelectItem value="أخرى">أخرى</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-gray-700">رقم المرجع</Label>
              <Input
                value={formData.reference_number}
                onChange={(e) => setFormData({ ...formData, reference_number: e.target.value })}
                className="mt-1 border-[#00B4D8]/30"
                placeholder="رقم الشيك أو التحويل"
              />
            </div>
          </div>

          <div>
            <Label className="text-gray-700">ملاحظات</Label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="mt-1 border-[#00B4D8]/30"
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={createMutation.isLoading}
              className="flex-1 bg-gradient-to-r from-[#00B4D8] to-[#0077B6] hover:from-[#0077B6] hover:to-[#03045E] text-white shadow-lg shadow-[#00B4D8]/30"
            >
              {createMutation.isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                  جاري الحفظ...
                </>
              ) : (
                'تسجيل الدفعة'
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 border-[#00B4D8]/30"
            >
              إلغاء
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}