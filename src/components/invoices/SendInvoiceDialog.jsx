import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { base44 } from "@/api/base44Client";
import { Mail, Send, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SendInvoiceDialog({ open, onOpenChange, invoice, companyName }) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [emailData, setEmailData] = useState({
    to: invoice?.client_email || "",
    subject: `فاتورة رقم ${invoice?.invoice_number} من ${companyName}`,
    message: `عزيزي ${invoice?.client_name},\n\nنرسل لك فاتورة رقم ${invoice?.invoice_number}\n\nالمبلغ الإجمالي: ${invoice?.total_amount} ${invoice?.currency}\nتاريخ الاستحقاق: ${invoice?.due_date ? new Date(invoice.due_date).toLocaleDateString('ar-SA') : 'غير محدد'}\n\nيرجى المراجعة والدفع في الموعد المحدد.\n\nشكراً لتعاملكم معنا.\n\n${companyName}`
  });

  const handleSend = async () => {
    setLoading(true);
    setStatus(null);

    try {
      // Generate invoice details for email
      const invoiceDetails = `
الفاتورة: #${invoice.invoice_number}
العميل: ${invoice.client_name}
التاريخ: ${new Date(invoice.issue_date).toLocaleDateString('ar-SA')}
الاستحقاق: ${invoice.due_date ? new Date(invoice.due_date).toLocaleDateString('ar-SA') : 'غير محدد'}

البنود:
${invoice.items?.map((item, i) => 
  `${i + 1}. ${item.description} - الكمية: ${item.quantity} - السعر: ${item.unit_price} ${invoice.currency} - المجموع: ${item.total} ${invoice.currency}`
).join('\n') || 'لا توجد بنود'}

المجموع الفرعي: ${invoice.subtotal || 0} ${invoice.currency}
الضريبة (5%): ${invoice.tax_amount || 0} ${invoice.currency}
المجموع الإجمالي: ${invoice.total_amount} ${invoice.currency}
`;

      const fullBody = `${emailData.message}\n\n${'='.repeat(50)}\n\nتفاصيل الفاتورة:\n${invoiceDetails}`;

      // Send email
      await base44.integrations.Core.SendEmail({
        from_name: companyName,
        to: emailData.to,
        subject: emailData.subject,
        body: fullBody
      });

      // Log the email
      await base44.entities.EmailLog.create({
        company_id: invoice.company_id,
        invoice_id: invoice.id,
        recipient_email: emailData.to,
        subject: emailData.subject,
        body: fullBody,
        status: "sent",
        sent_at: new Date().toISOString()
      });

      setStatus('success');
      
      setTimeout(() => {
        onOpenChange(false);
        setStatus(null);
      }, 2000);
    } catch (error) {
      console.error("Failed to send email:", error);
      
      // Log failed attempt
      try {
        await base44.entities.EmailLog.create({
          company_id: invoice.company_id,
          invoice_id: invoice.id,
          recipient_email: emailData.to,
          subject: emailData.subject,
          body: emailData.message,
          status: "failed",
          error_message: error.message
        });
      } catch (logError) {
        console.error("Failed to log email:", logError);
      }
      
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Mail className="w-6 h-6 text-blue-600" />
            إرسال الفاتورة عبر البريد الإلكتروني
          </DialogTitle>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {status === 'success' ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="py-10 text-center"
            >
              <CheckCircle className="w-20 h-20 text-green-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">تم الإرسال بنجاح!</h3>
              <p className="text-gray-600">تم إرسال الفاتورة إلى {emailData.to}</p>
            </motion.div>
          ) : status === 'error' ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="py-10 text-center"
            >
              <AlertCircle className="w-20 h-20 text-red-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">فشل الإرسال</h3>
              <p className="text-gray-600 mb-4">حدث خطأ أثناء إرسال البريد الإلكتروني</p>
              <Button variant="outline" onClick={() => setStatus(null)}>
                المحاولة مرة أخرى
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 mt-4"
            >
              <div>
                <Label>إلى</Label>
                <Input
                  type="email"
                  value={emailData.to}
                  onChange={(e) => setEmailData({...emailData, to: e.target.value})}
                  placeholder="email@example.com"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>الموضوع</Label>
                <Input
                  value={emailData.subject}
                  onChange={(e) => setEmailData({...emailData, subject: e.target.value})}
                  className="mt-1"
                />
              </div>

              <div>
                <Label>الرسالة</Label>
                <Textarea
                  value={emailData.message}
                  onChange={(e) => setEmailData({...emailData, message: e.target.value})}
                  rows={10}
                  className="mt-1 font-arabic"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <p className="text-sm text-blue-800">
                  ℹ️ سيتم إرفاق تفاصيل الفاتورة الكاملة تلقائياً في نهاية الرسالة
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={loading}
                  className="flex-1"
                >
                  إلغاء
                </Button>
                <Button
                  onClick={handleSend}
                  disabled={loading || !emailData.to}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                      جاري الإرسال...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 ml-2" />
                      إرسال الفاتورة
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