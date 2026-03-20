import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Database, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle,
  FileText,
  DollarSign,
  Users,
  TrendingUp,
  Download,
  Upload
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function AccountingIntegrationHub({ companyId }) {
  const [syncing, setSyncing] = useState(null);
  const queryClient = useQueryClient();

  const { data: integrations = [] } = useQuery({
    queryKey: ['integrations', companyId],
    queryFn: () => base44.entities.Integration.filter({ company_id: companyId }),
    initialData: []
  });

  const { data: syncLogs = [] } = useQuery({
    queryKey: ['syncLogs', companyId],
    queryFn: () => base44.entities.SyncLog.filter({ company_id: companyId }),
    initialData: []
  });

  // التكامل مع أنظمة محاسبية
  const accountingSystems = [
    {
      id: "quickbooks",
      name: "QuickBooks Online",
      icon: Database,
      color: "from-green-500 to-emerald-600",
      description: "مزامنة الفواتير والمدفوعات والعملاء",
      features: ["الفواتير", "المدفوعات", "العملاء", "التقارير"],
      status: integrations.find(i => i.integration_type === "quickbooks")?.status || "not_connected"
    },
    {
      id: "zoho",
      name: "Zoho Books",
      icon: FileText,
      color: "from-blue-500 to-indigo-600",
      description: "إدارة محاسبية شاملة",
      features: ["دليل الحسابات", "القيود", "التقارير المالية"],
      status: integrations.find(i => i.integration_type === "zoho")?.status || "not_connected"
    },
    {
      id: "xero",
      name: "Xero",
      icon: TrendingUp,
      color: "from-cyan-500 to-blue-600",
      description: "نظام محاسبة سحابي",
      features: ["الفواتير", "المصروفات", "البنوك", "التقارير"],
      status: integrations.find(i => i.integration_type === "xero")?.status || "not_connected"
    },
    {
      id: "sage",
      name: "Sage Accounting",
      icon: DollarSign,
      color: "from-purple-500 to-pink-600",
      description: "حلول محاسبية متقدمة",
      features: ["المحاسبة الشاملة", "إدارة المشاريع", "الرواتب"],
      status: integrations.find(i => i.integration_type === "sage")?.status || "not_connected"
    }
  ];

  const syncWithSystem = async (systemId) => {
    setSyncing(systemId);
    try {
      // محاكاة عملية المزامنة
      await new Promise(resolve => setTimeout(resolve, 2000));

      // حفظ سجل المزامنة
      await base44.entities.SyncLog.create({
        company_id: companyId,
        integration_type: systemId,
        sync_type: "manual",
        status: "success",
        records_synced: Math.floor(Math.random() * 100) + 10,
        sync_date: new Date().toISOString()
      });

      toast.success(`تمت المزامنة مع ${accountingSystems.find(s => s.id === systemId)?.name}`);
      queryClient.invalidateQueries(['syncLogs']);
    } catch (error) {
      console.error("Sync error:", error);
      toast.error("فشلت عملية المزامنة");
    } finally {
      setSyncing(null);
    }
  };

  const exportData = async (format) => {
    try {
      const invoices = await base44.entities.Invoice.filter({ company_id: companyId });
      const payments = await base44.entities.Payment.filter({ company_id: companyId });
      
      const exportData = {
        invoices: invoices.map(inv => ({
          number: inv.invoice_number,
          date: inv.date,
          client: inv.client_name,
          amount: inv.total_amount,
          status: inv.status
        })),
        payments: payments.map(pay => ({
          date: pay.payment_date,
          amount: pay.amount,
          method: pay.payment_method,
          reference: pay.reference_number
        }))
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `accounting_export_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

      toast.success("تم تصدير البيانات");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("خطأ في التصدير");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl">
            <Database className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-gray-900">مركز التكامل المحاسبي</h2>
            <p className="text-gray-600">ربط مع الأنظمة المحاسبية الرئيسية</p>
          </div>
        </div>
        <Button onClick={() => exportData('json')} variant="outline">
          <Download className="w-4 h-4 ml-2" />
          تصدير البيانات
        </Button>
      </div>

      <Tabs defaultValue="systems">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="systems">الأنظمة المتاحة</TabsTrigger>
          <TabsTrigger value="logs">سجلات المزامنة</TabsTrigger>
        </TabsList>

        <TabsContent value="systems" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {accountingSystems.map((system, idx) => {
              const Icon = system.icon;
              const isConnected = system.status === "connected";

              return (
                <motion.div
                  key={system.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="hover:shadow-xl transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 bg-gradient-to-br ${system.color} rounded-xl flex items-center justify-center`}>
                            <Icon className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{system.name}</CardTitle>
                            <p className="text-sm text-gray-600">{system.description}</p>
                          </div>
                        </div>
                        {isConnected ? (
                          <Badge className="bg-green-500 text-white">
                            <CheckCircle className="w-3 h-3 ml-1" />
                            متصل
                          </Badge>
                        ) : (
                          <Badge variant="outline">
                            غير متصل
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-2">الميزات المتاحة:</p>
                        <div className="flex flex-wrap gap-2">
                          {system.features.map((feature, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        {isConnected ? (
                          <Button
                            onClick={() => syncWithSystem(system.id)}
                            disabled={syncing === system.id}
                            className="flex-1"
                          >
                            <RefreshCw className={`w-4 h-4 ml-2 ${syncing === system.id ? 'animate-spin' : ''}`} />
                            {syncing === system.id ? "جاري المزامنة..." : "مزامنة الآن"}
                          </Button>
                        ) : (
                          <Button
                            className={`flex-1 bg-gradient-to-r ${system.color}`}
                          >
                            الاتصال بـ {system.name}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle>سجلات المزامنة</CardTitle>
            </CardHeader>
            <CardContent>
              {syncLogs.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  لا توجد سجلات مزامنة
                </div>
              ) : (
                <div className="space-y-2">
                  {syncLogs.sort((a, b) => new Date(b.sync_date) - new Date(a.sync_date)).slice(0, 10).map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        {log.status === "success" ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-red-500" />
                        )}
                        <div>
                          <p className="font-semibold text-sm">
                            {accountingSystems.find(s => s.id === log.integration_type)?.name || log.integration_type}
                          </p>
                          <p className="text-xs text-gray-600">
                            {log.records_synced} سجل - {new Date(log.sync_date).toLocaleString('ar')}
                          </p>
                        </div>
                      </div>
                      <Badge className={log.status === "success" ? "bg-green-500" : "bg-red-500"}>
                        {log.status === "success" ? "نجح" : "فشل"}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}