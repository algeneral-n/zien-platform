import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Plus, Pause, Play, XCircle, Calendar, DollarSign } from "lucide-react";
import { motion } from "framer-motion";

export default function RecurringPaymentsManager({ companies, invoices, recurringPayments, paymentMethods }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    company_id: "",
    invoice_id: "",
    client_name: "",
    amount: 0,
    currency: "AED",
    frequency: "monthly",
    start_date: new Date().toISOString().split('T')[0],
    end_date: "",
    payment_method_id: "",
    auto_invoice: true,
    total_cycles: null
  });

  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.RecurringPayment.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring_payments'] });
      setDialogOpen(false);
      resetForm();
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.RecurringPayment.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring_payments'] });
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Calculate next payment date
    const nextDate = calculateNextPaymentDate(formData.start_date, formData.frequency);
    
    createMutation.mutate({
      ...formData,
      next_payment_date: nextDate,
      completed_cycles: 0
    });
  };

  const resetForm = () => {
    setFormData({
      company_id: "",
      invoice_id: "",
      client_name: "",
      amount: 0,
      currency: "AED",
      frequency: "monthly",
      start_date: new Date().toISOString().split('T')[0],
      end_date: "",
      payment_method_id: "",
      auto_invoice: true,
      total_cycles: null
    });
  };

  const calculateNextPaymentDate = (startDate, frequency) => {
    const date = new Date(startDate);
    switch (frequency) {
      case 'daily': date.setDate(date.getDate() + 1); break;
      case 'weekly': date.setDate(date.getDate() + 7); break;
      case 'monthly': date.setMonth(date.getMonth() + 1); break;
      case 'quarterly': date.setMonth(date.getMonth() + 3); break;
      case 'yearly': date.setFullYear(date.getFullYear() + 1); break;
    }
    return date.toISOString().split('T')[0];
  };

  const getFrequencyLabel = (freq) => {
    const labels = {
      daily: 'يومي',
      weekly: 'أسبوعي',
      monthly: 'شهري',
      quarterly: 'ربع سنوي',
      yearly: 'سنوي'
    };
    return labels[freq] || freq;
  };

  const getStatusBadge = (status) => {
    const styles = {
      active: 'bg-green-500/20 text-green-400 border-green-500/30',
      paused: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
      completed: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    };
    const labels = {
      active: 'نشط',
      paused: 'متوقف مؤقتاً',
      cancelled: 'ملغي',
      completed: 'مكتمل'
    };
    return { style: styles[status], label: labels[status] };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">المدفوعات المتكررة</h2>
          <p className="text-gray-400 mt-1">إدارة الاشتراكات والدفعات الدورية</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700">
              <Plus className="w-5 h-5 ml-2" />
              إنشاء دفع متكرر
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl bg-slate-900 border-cyan-500/30 max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-white">إنشاء دفع متكرر جديد</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-300">الشركة *</Label>
                  <Select
                    value={formData.company_id}
                    onValueChange={(value) => setFormData({ ...formData, company_id: value })}
                    required
                  >
                    <SelectTrigger className="mt-1 bg-slate-800 border-cyan-500/30 text-white">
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
                  <Label className="text-gray-300">الفاتورة (اختياري)</Label>
                  <Select
                    value={formData.invoice_id}
                    onValueChange={(value) => {
                      const invoice = invoices.find(i => i.id === value);
                      setFormData({
                        ...formData,
                        invoice_id: value,
                        client_name: invoice?.client_name || formData.client_name,
                        amount: invoice?.total_amount || formData.amount
                      });
                    }}
                  >
                    <SelectTrigger className="mt-1 bg-slate-800 border-cyan-500/30 text-white">
                      <SelectValue placeholder="اختر فاتورة" />
                    </SelectTrigger>
                    <SelectContent>
                      {invoices.map((invoice) => (
                        <SelectItem key={invoice.id} value={invoice.id}>
                          {invoice.invoice_number} - {invoice.client_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label className="text-gray-300">اسم العميل *</Label>
                <Input
                  value={formData.client_name}
                  onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                  required
                  className="mt-1 bg-slate-800 border-cyan-500/30 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-300">المبلغ *</Label>
                  <Input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                    required
                    className="mt-1 bg-slate-800 border-cyan-500/30 text-white"
                  />
                </div>

                <div>
                  <Label className="text-gray-300">العملة</Label>
                  <Select
                    value={formData.currency}
                    onValueChange={(value) => setFormData({ ...formData, currency: value })}
                  >
                    <SelectTrigger className="mt-1 bg-slate-800 border-cyan-500/30 text-white">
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
                  <Label className="text-gray-300">التكرار *</Label>
                  <Select
                    value={formData.frequency}
                    onValueChange={(value) => setFormData({ ...formData, frequency: value })}
                  >
                    <SelectTrigger className="mt-1 bg-slate-800 border-cyan-500/30 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">يومي</SelectItem>
                      <SelectItem value="weekly">أسبوعي</SelectItem>
                      <SelectItem value="monthly">شهري</SelectItem>
                      <SelectItem value="quarterly">ربع سنوي</SelectItem>
                      <SelectItem value="yearly">سنوي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-gray-300">عدد الدورات</Label>
                  <Input
                    type="number"
                    value={formData.total_cycles || ''}
                    onChange={(e) => setFormData({ ...formData, total_cycles: e.target.value ? parseInt(e.target.value) : null })}
                    className="mt-1 bg-slate-800 border-cyan-500/30 text-white"
                    placeholder="اتركه فارغاً للاستمرار"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-300">تاريخ البداية *</Label>
                  <Input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                    className="mt-1 bg-slate-800 border-cyan-500/30 text-white"
                  />
                </div>

                <div>
                  <Label className="text-gray-300">تاريخ النهاية</Label>
                  <Input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="mt-1 bg-slate-800 border-cyan-500/30 text-white"
                  />
                </div>
              </div>

              <div>
                <Label className="text-gray-300">طريقة الدفع</Label>
                <Select
                  value={formData.payment_method_id}
                  onValueChange={(value) => setFormData({ ...formData, payment_method_id: value })}
                >
                  <SelectTrigger className="mt-1 bg-slate-800 border-cyan-500/30 text-white">
                    <SelectValue placeholder="اختر طريقة الدفع" />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentMethods.map((method) => (
                      <SelectItem key={method.id} value={method.id}>
                        {method.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.auto_invoice}
                  onChange={(e) => setFormData({ ...formData, auto_invoice: e.target.checked })}
                  className="w-4 h-4"
                />
                <Label className="text-gray-300">إنشاء فاتورة تلقائية</Label>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
                >
                  إنشاء
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  className="flex-1"
                >
                  إلغاء
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Recurring Payments List */}
      {recurringPayments.length === 0 ? (
        <Card className="bg-slate-900/50 backdrop-blur-xl border-cyan-500/30">
          <CardContent className="py-20 text-center">
            <RefreshCw className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">لا توجد مدفوعات متكررة</h3>
            <p className="text-gray-400">ابدأ بإنشاء أول دفع متكرر</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {recurringPayments.map((payment, index) => {
            const statusBadge = getStatusBadge(payment.status);
            return (
              <motion.div
                key={payment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="bg-slate-900/50 backdrop-blur-xl border-cyan-500/30 hover:shadow-xl hover:shadow-cyan-500/20 transition-all">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base text-white flex items-center gap-2">
                          <RefreshCw className="w-5 h-5 text-purple-400" />
                          {payment.client_name}
                        </CardTitle>
                        <p className="text-xs text-gray-400 mt-1">
                          {getFrequencyLabel(payment.frequency)} - {payment.completed_cycles || 0} دورة مكتملة
                        </p>
                      </div>
                      <Badge className={statusBadge.style}>
                        {statusBadge.label}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400 flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-green-400" />
                          المبلغ:
                        </span>
                        <span className="text-lg font-bold text-white">
                          {payment.amount?.toLocaleString()} {payment.currency}
                        </span>
                      </div>
                      
                      {payment.next_payment_date && (
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <Calendar className="w-4 h-4 text-cyan-400" />
                          <span>الدفعة القادمة: {new Date(payment.next_payment_date).toLocaleDateString('ar-SA')}</span>
                        </div>
                      )}

                      <div className="flex gap-2 mt-4 pt-3 border-t border-cyan-500/20">
                        {payment.status === 'active' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateStatusMutation.mutate({ id: payment.id, status: 'paused' })}
                            className="flex-1 hover:bg-yellow-500/10 hover:border-yellow-500/30"
                          >
                            <Pause className="w-4 h-4 ml-1" />
                            إيقاف مؤقت
                          </Button>
                        ) : payment.status === 'paused' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateStatusMutation.mutate({ id: payment.id, status: 'active' })}
                            className="flex-1 hover:bg-green-500/10 hover:border-green-500/30"
                          >
                            <Play className="w-4 h-4 ml-1" />
                            استئناف
                          </Button>
                        ) : null}
                        
                        {payment.status !== 'cancelled' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (confirm("هل أنت متأكد من إلغاء الدفع المتكرر؟")) {
                                updateStatusMutation.mutate({ id: payment.id, status: 'cancelled' });
                              }
                            }}
                            className="flex-1 hover:bg-red-500/10 hover:border-red-500/30"
                          >
                            <XCircle className="w-4 h-4 ml-1" />
                            إلغاء
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}