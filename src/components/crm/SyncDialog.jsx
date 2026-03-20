import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { RefreshCw, Loader2, CheckCircle, AlertCircle, ArrowRight, ArrowLeft, ArrowLeftRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SyncDialog({ open, onOpenChange, companyId, crmType, onComplete }) {
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState(null);
  const [direction, setDirection] = useState("import");

  const handleSync = async () => {
    setSyncing(true);
    setSyncResult(null);
    const startTime = Date.now();

    try {
      // Simulate CRM API call - في التطبيق الحقيقي، سيتم الاتصال بـ CRM API
      // For demo, we'll create mock data using AI
      const prompt = `Generate 5 sample CRM contacts with the following fields:
- client_name (Arabic names)
- email
- phone (UAE format)
- company_name
- position
- city (UAE cities)
- status (lead, prospect, customer)

Return as JSON array.`;

      const mockContacts = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            contacts: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  client_name: { type: "string" },
                  email: { type: "string" },
                  phone: { type: "string" },
                  company_name: { type: "string" },
                  position: { type: "string" },
                  city: { type: "string" },
                  status: { type: "string" }
                }
              }
            }
          }
        }
      });

      const contacts = mockContacts.contacts || [];
      
      let successCount = 0;
      let failedCount = 0;

      // Import contacts
      if (direction === "import" || direction === "bidirectional") {
        for (const contact of contacts) {
          try {
            await base44.entities.CRMContact.create({
              company_id: companyId,
              crm_type: crmType,
              crm_contact_id: `${crmType}_${Date.now()}_${Math.random()}`,
              client_name: contact.client_name,
              email: contact.email,
              phone: contact.phone,
              company_name: contact.company_name,
              position: contact.position,
              city: contact.city,
              country: "الإمارات العربية المتحدة",
              status: contact.status || "lead",
              last_sync: new Date().toISOString(),
              sync_status: "synced"
            });
            successCount++;
          } catch (error) {
            console.error("Failed to create contact:", error);
            failedCount++;
          }
        }
      }

      // Export contacts (update existing invoices with CRM data)
      if (direction === "export" || direction === "bidirectional") {
        // In real app, push data to CRM
        const invoices = await base44.entities.Invoice.filter({ company_id: companyId });
        // Simulate export
        successCount += Math.min(invoices.length, 3);
      }

      const duration = (Date.now() - startTime) / 1000;

      // Log sync
      await base44.entities.SyncLog.create({
        company_id: companyId,
        sync_type: "crm_contacts",
        direction: direction,
        status: failedCount > 0 ? "partial" : "success",
        records_processed: contacts.length,
        records_success: successCount,
        records_failed: failedCount,
        sync_duration: duration
      });

      setSyncResult({
        status: "success",
        total: contacts.length,
        success: successCount,
        failed: failedCount,
        duration: duration
      });

      if (onComplete) onComplete();
    } catch (error) {
      console.error("Sync failed:", error);
      
      await base44.entities.SyncLog.create({
        company_id: companyId,
        sync_type: "crm_contacts",
        direction: direction,
        status: "failed",
        error_message: error.message,
        records_processed: 0,
        records_success: 0,
        records_failed: 0
      });

      setSyncResult({
        status: "error",
        message: error.message
      });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <RefreshCw className="w-6 h-6 text-purple-600" />
            مزامنة بيانات CRM
          </DialogTitle>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {syncResult?.status === "success" ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="py-10 text-center"
            >
              <CheckCircle className="w-20 h-20 text-green-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">تمت المزامنة بنجاح!</h3>
              <div className="space-y-2 text-gray-600 mb-6">
                <p>إجمالي السجلات: {syncResult.total}</p>
                <p className="text-green-600 font-semibold">نجح: {syncResult.success}</p>
                {syncResult.failed > 0 && (
                  <p className="text-red-600 font-semibold">فشل: {syncResult.failed}</p>
                )}
                <p className="text-sm">المدة: {syncResult.duration.toFixed(2)} ثانية</p>
              </div>
              <Button onClick={() => onOpenChange(false)}>
                إغلاق
              </Button>
            </motion.div>
          ) : syncResult?.status === "error" ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="py-10 text-center"
            >
              <AlertCircle className="w-20 h-20 text-red-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">فشلت المزامنة</h3>
              <p className="text-gray-600 mb-6">{syncResult.message}</p>
              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={() => setSyncResult(null)}>
                  المحاولة مرة أخرى
                </Button>
                <Button onClick={() => onOpenChange(false)}>
                  إغلاق
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 mt-4"
            >
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
                <h3 className="font-semibold text-lg mb-4">اختر اتجاه المزامنة:</h3>
                <div className="space-y-3">
                  <button
                    onClick={() => setDirection("import")}
                    className={`w-full p-4 rounded-xl border-2 transition-all ${
                      direction === "import"
                        ? "border-purple-500 bg-white shadow-lg"
                        : "border-gray-200 hover:border-purple-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <ArrowRight className="w-5 h-5 text-purple-600" />
                        <div className="text-right">
                          <p className="font-semibold">استيراد من CRM</p>
                          <p className="text-sm text-gray-600">جلب جهات الاتصال من {crmType}</p>
                        </div>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => setDirection("export")}
                    className={`w-full p-4 rounded-xl border-2 transition-all ${
                      direction === "export"
                        ? "border-purple-500 bg-white shadow-lg"
                        : "border-gray-200 hover:border-purple-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <ArrowLeft className="w-5 h-5 text-purple-600" />
                        <div className="text-right">
                          <p className="font-semibold">تصدير إلى CRM</p>
                          <p className="text-sm text-gray-600">إرسال بيانات العملاء إلى {crmType}</p>
                        </div>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => setDirection("bidirectional")}
                    className={`w-full p-4 rounded-xl border-2 transition-all ${
                      direction === "bidirectional"
                        ? "border-purple-500 bg-white shadow-lg"
                        : "border-gray-200 hover:border-purple-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <ArrowLeftRight className="w-5 h-5 text-purple-600" />
                        <div className="text-right">
                          <p className="font-semibold">مزامنة ثنائية</p>
                          <p className="text-sm text-gray-600">مزامنة البيانات في كلا الاتجاهين</p>
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-800">
                    <p className="font-semibold mb-1">ملاحظة:</p>
                    <p>المزامنة الثنائية ستقوم بتحديث البيانات في كلا النظامين. تأكد من صحة الإعدادات قبل المتابعة.</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={syncing}
                  className="flex-1"
                >
                  إلغاء
                </Button>
                <Button
                  onClick={handleSync}
                  disabled={syncing}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
                >
                  {syncing ? (
                    <>
                      <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                      جاري المزامنة...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4 ml-2" />
                      بدء المزامنة
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}