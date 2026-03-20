import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Calendar, CheckCircle, Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function ClientPayments({ clientEmail }) {
  const { data: invoices = [] } = useQuery({
    queryKey: ['client-invoices-for-payments', clientEmail],
    queryFn: () => base44.entities.Invoice.filter({ client_email: clientEmail }),
    enabled: !!clientEmail,
    initialData: []
  });

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['client-payments', clientEmail],
    queryFn: async () => {
      const allPayments = await base44.entities.Payment.list('-created_date');
      return allPayments.filter(p => 
        invoices.some(inv => inv.id === p.invoice_id)
      );
    },
    enabled: !!clientEmail && invoices.length > 0,
    initialData: []
  });

  const totalPaid = payments
    .filter(p => p.status === 'مكتمل')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  if (isLoading) {
    return <div className="text-center py-20">جاري التحميل...</div>;
  }

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-green-50 to-emerald-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">إجمالي المدفوعات</p>
              <p className="text-3xl font-bold text-green-600">{totalPaid.toLocaleString()} AED</p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
        </CardContent>
      </Card>

      {payments.length === 0 ? (
        <Card>
          <CardContent className="py-20 text-center">
            <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">لا توجد مدفوعات حالياً</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {payments.map((payment, index) => (
            <motion.div
              key={payment.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-lg mb-1">دفعة #{payment.payment_reference || payment.id}</h3>
                      <p className="text-sm text-gray-600">{payment.payment_method}</p>
                    </div>
                    <Badge className={
                      payment.status === 'مكتمل' ? 'bg-green-100 text-green-700' :
                      payment.status === 'معلق' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }>
                      {payment.status}
                    </Badge>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="text-xs text-gray-600">المبلغ</p>
                        <p className="font-bold text-lg">{payment.amount?.toLocaleString()} AED</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-xs text-gray-600">تاريخ الدفع</p>
                        <p className="font-semibold">{new Date(payment.payment_date || payment.created_date).toLocaleDateString('ar-SA')}</p>
                      </div>
                    </div>
                  </div>

                  {payment.notes && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700">{payment.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}