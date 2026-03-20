import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, Download, Calendar, DollarSign, CreditCard } from "lucide-react";
import { motion } from "framer-motion";

export default function ClientInvoices({ clientEmail }) {
  const { data: invoices = [], isLoading } = useQuery({
    queryKey: ['client-invoices', clientEmail],
    queryFn: () => base44.entities.Invoice.filter({ client_email: clientEmail }, '-created_date'),
    enabled: !!clientEmail,
    initialData: []
  });

  const totalPending = invoices
    .filter(i => i.status === 'معلقة')
    .reduce((sum, i) => sum + (i.total_amount || 0), 0);

  if (isLoading) {
    return <div className="text-center py-20">جاري التحميل...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-orange-50 to-red-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">إجمالي المبلغ المستحق</p>
                <p className="text-3xl font-bold text-orange-600">{totalPending.toLocaleString()} AED</p>
              </div>
              <DollarSign className="w-12 h-12 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">عدد الفواتير</p>
                <p className="text-3xl font-bold text-blue-600">{invoices.length}</p>
              </div>
              <FileText className="w-12 h-12 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {invoices.length === 0 ? (
        <Card>
          <CardContent className="py-20 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">لا توجد فواتير حالياً</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {invoices.map((invoice, index) => (
            <motion.div
              key={invoice.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="hover:shadow-lg transition-all">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-lg mb-1">فاتورة #{invoice.invoice_number}</h3>
                      <p className="text-sm text-gray-600">{invoice.description}</p>
                    </div>
                    <Badge className={
                      invoice.status === 'مدفوعة' ? 'bg-green-100 text-green-700' :
                      invoice.status === 'معلقة' ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }>
                      {invoice.status}
                    </Badge>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-xs text-gray-600">تاريخ الإصدار</p>
                        <p className="font-semibold">{new Date(invoice.issue_date).toLocaleDateString('ar-SA')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-red-600" />
                      <div>
                        <p className="text-xs text-gray-600">تاريخ الاستحقاق</p>
                        <p className="font-semibold">{new Date(invoice.due_date).toLocaleDateString('ar-SA')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="text-xs text-gray-600">المبلغ الإجمالي</p>
                        <p className="font-bold text-lg">{invoice.total_amount?.toLocaleString()} AED</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`/invoice-pdf/${invoice.id}`, '_blank')}
                      className="flex-1"
                    >
                      <Download className="w-4 h-4 ml-2" />
                      تحميل PDF
                    </Button>
                    {invoice.status === 'معلقة' && (
                      <Button
                        size="sm"
                        className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600"
                      >
                        <CreditCard className="w-4 h-4 ml-2" />
                        دفع الآن
                      </Button>
                    )}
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