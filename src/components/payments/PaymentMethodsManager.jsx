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
import { CreditCard, Plus, Edit, Trash2, CheckCircle, Star } from "lucide-react";
import { motion } from "framer-motion";

export default function PaymentMethodsManager({ companies, paymentMethods }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    company_id: "",
    method_type: "credit_card",
    name: "",
    is_default: false,
    gateway_name: "",
    last_four_digits: "",
    expiry_date: "",
    is_active: true
  });

  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.PaymentMethod.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment_methods'] });
      setDialogOpen(false);
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.PaymentMethod.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment_methods'] });
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const resetForm = () => {
    setFormData({
      company_id: "",
      method_type: "credit_card",
      name: "",
      is_default: false,
      gateway_name: "",
      last_four_digits: "",
      expiry_date: "",
      is_active: true
    });
  };

  const getMethodIcon = (type) => {
    switch (type) {
      case 'credit_card': return '💳';
      case 'bank_transfer': return '🏦';
      case 'paypal': return '🅿️';
      case 'stripe': return '💵';
      case 'cash': return '💰';
      case 'check': return '📝';
      default: return '💳';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">طرق الدفع</h2>
          <p className="text-gray-400 mt-1">إدارة طرق الدفع وربط البوابات</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700">
              <Plus className="w-5 h-5 ml-2" />
              إضافة طريقة دفع
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md bg-slate-900 border-cyan-500/30">
            <DialogHeader>
              <DialogTitle className="text-white">إضافة طريقة دفع جديدة</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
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
                <Label className="text-gray-300">نوع الطريقة *</Label>
                <Select
                  value={formData.method_type}
                  onValueChange={(value) => setFormData({ ...formData, method_type: value })}
                >
                  <SelectTrigger className="mt-1 bg-slate-800 border-cyan-500/30 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="credit_card">بطاقة ائتمان</SelectItem>
                    <SelectItem value="bank_transfer">تحويل بنكي</SelectItem>
                    <SelectItem value="paypal">PayPal</SelectItem>
                    <SelectItem value="stripe">Stripe</SelectItem>
                    <SelectItem value="cash">نقدي</SelectItem>
                    <SelectItem value="check">شيك</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-gray-300">اسم الطريقة *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="mt-1 bg-slate-800 border-cyan-500/30 text-white"
                  placeholder="مثال: بطاقة Visa الرئيسية"
                />
              </div>

              <div>
                <Label className="text-gray-300">بوابة الدفع</Label>
                <Input
                  value={formData.gateway_name}
                  onChange={(e) => setFormData({ ...formData, gateway_name: e.target.value })}
                  className="mt-1 bg-slate-800 border-cyan-500/30 text-white"
                  placeholder="Stripe, PayPal, etc"
                />
              </div>

              {formData.method_type === 'credit_card' && (
                <>
                  <div>
                    <Label className="text-gray-300">آخر 4 أرقام</Label>
                    <Input
                      value={formData.last_four_digits}
                      onChange={(e) => setFormData({ ...formData, last_four_digits: e.target.value })}
                      className="mt-1 bg-slate-800 border-cyan-500/30 text-white"
                      placeholder="1234"
                      maxLength={4}
                    />
                  </div>
                  <div>
                    <Label className="text-gray-300">تاريخ الانتهاء</Label>
                    <Input
                      type="month"
                      value={formData.expiry_date}
                      onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                      className="mt-1 bg-slate-800 border-cyan-500/30 text-white"
                    />
                  </div>
                </>
              )}

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.is_default}
                  onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                  className="w-4 h-4"
                />
                <Label className="text-gray-300">اجعلها الطريقة الافتراضية</Label>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
                >
                  إضافة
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

      {/* Payment Methods List */}
      {paymentMethods.length === 0 ? (
        <Card className="bg-slate-900/50 backdrop-blur-xl border-cyan-500/30">
          <CardContent className="py-20 text-center">
            <CreditCard className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">لا توجد طرق دفع</h3>
            <p className="text-gray-400">ابدأ بإضافة طريقة دفع جديدة</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paymentMethods.map((method, index) => (
            <motion.div
              key={method.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="bg-slate-900/50 backdrop-blur-xl border-cyan-500/30 hover:shadow-xl hover:shadow-cyan-500/20 transition-all">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-4xl">{getMethodIcon(method.method_type)}</div>
                      <div>
                        <CardTitle className="text-base text-white flex items-center gap-2">
                          {method.name}
                          {method.is_default && <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />}
                        </CardTitle>
                        <p className="text-xs text-gray-400 mt-1">{method.gateway_name || method.method_type}</p>
                      </div>
                    </div>
                    <Badge className={method.is_active ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}>
                      {method.is_active ? "نشط" : "غير نشط"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {method.last_four_digits && (
                    <p className="text-sm text-gray-400 mb-2">
                      •••• •••• •••• {method.last_four_digits}
                    </p>
                  )}
                  {method.expiry_date && (
                    <p className="text-xs text-gray-500">
                      ينتهي في: {new Date(method.expiry_date).toLocaleDateString('ar-SA')}
                    </p>
                  )}
                  <div className="flex gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (confirm("هل أنت متأكد من حذف طريقة الدفع؟")) {
                          deleteMutation.mutate(method.id);
                        }
                      }}
                      className="flex-1 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4 ml-1" />
                      حذف
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}