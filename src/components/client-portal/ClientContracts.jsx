import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, Download, Eye, Calendar, DollarSign } from "lucide-react";
import { motion } from "framer-motion";

export default function ClientContracts({ clientEmail }) {
  const { data: contracts = [], isLoading } = useQuery({
    queryKey: ['client-contracts', clientEmail],
    queryFn: () => base44.entities.Contract.filter({ client_email: clientEmail }),
    enabled: !!clientEmail,
    initialData: []
  });

  if (isLoading) {
    return <div className="text-center py-20">جاري التحميل...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">عقودك</h2>
        <Badge>{contracts.length} عقد</Badge>
      </div>

      {contracts.length === 0 ? (
        <Card>
          <CardContent className="py-20 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">لا توجد عقود حالياً</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {contracts.map((contract, index) => (
            <motion.div
              key={contract.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:shadow-xl transition-all">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl mb-2">{contract.title}</CardTitle>
                      <p className="text-sm text-gray-600">#{contract.contract_number}</p>
                    </div>
                    <Badge className={
                      contract.status === 'نشط' ? 'bg-green-100 text-green-700' :
                      contract.status === 'منتهي' ? 'bg-gray-100 text-gray-700' :
                      'bg-blue-100 text-blue-700'
                    }>
                      {contract.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4 mb-6">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="text-xs text-gray-600">القيمة</p>
                        <p className="font-bold">{contract.contract_value?.toLocaleString()} {contract.currency}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-xs text-gray-600">تاريخ البداية</p>
                        <p className="font-semibold">{new Date(contract.start_date).toLocaleDateString('ar-SA')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-red-600" />
                      <div>
                        <p className="text-xs text-gray-600">تاريخ الانتهاء</p>
                        <p className="font-semibold">{contract.end_date ? new Date(contract.end_date).toLocaleDateString('ar-SA') : 'غير محدد'}</p>
                      </div>
                    </div>
                  </div>

                  {contract.terms && (
                    <div className="bg-gray-50 p-4 rounded-lg mb-4">
                      <p className="text-sm font-semibold text-gray-700 mb-2">الشروط والأحكام:</p>
                      <p className="text-sm text-gray-600 leading-relaxed">{contract.terms.substring(0, 200)}...</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {contract.contract_file_url && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(contract.contract_file_url, '_blank')}
                        className="flex-1"
                      >
                        <Download className="w-4 h-4 ml-2" />
                        تحميل العقد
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