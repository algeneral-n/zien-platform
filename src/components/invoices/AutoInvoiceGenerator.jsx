import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";
import { Sparkles, Loader2, Wand2, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function AutoInvoiceGenerator({ open, onOpenChange, onInvoiceGenerated, companyId }) {
  const [loading, setLoading] = useState(false);
  const [description, setDescription] = useState("");
  const [generatedInvoice, setGeneratedInvoice] = useState(null);

  const generateInvoice = async () => {
    if (!description.trim()) {
      alert("يرجى وصف الفاتورة المطلوبة");
      return;
    }

    setLoading(true);
    try {
      const prompt = `أنت نظام ذكي لتوليد الفواتير. قم بإنشاء فاتورة احترافية بناءً على الوصف التالي:

${description}

الرجاء إنشاء فاتورة كاملة تتضمن:
- رقم فاتورة تلقائي (INV-${Date.now().toString().slice(-6)})
- اسم العميل
- تفاصيل العميل (إيميل، هاتف، عنوان)
- بنود الفاتورة مع الكمية والسعر
- حساب الضريبة 5%
- المجموع الكلي
- تاريخ الإصدار والاستحقاق
- ملاحظات إضافية إذا لزم الأمر`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            invoice_number: { type: "string" },
            client_name: { type: "string" },
            client_email: { type: "string" },
            client_phone: { type: "string" },
            client_address: { type: "string" },
            issue_date: { type: "string" },
            due_date: { type: "string" },
            currency: { type: "string" },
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
            tax_rate: { type: "number" },
            tax_amount: { type: "number" },
            total_amount: { type: "number" },
            notes: { type: "string" }
          }
        }
      });

      setGeneratedInvoice(response);
    } catch (error) {
      console.error("Error generating invoice:", error);
      alert("حدث خطأ أثناء توليد الفاتورة");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveInvoice = () => {
    if (generatedInvoice) {
      onInvoiceGenerated({
        ...generatedInvoice,
        company_id: companyId,
        status: "مسودة"
      });
      onOpenChange(false);
      setDescription("");
      setGeneratedInvoice(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Wand2 className="w-6 h-6 text-purple-600" />
            توليد فاتورة تلقائياً بالذكاء الاصطناعي
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {!generatedInvoice ? (
            <>
              <div>
                <Label className="text-base font-semibold mb-2 block">
                  صف الفاتورة المطلوبة
                </Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="مثال: فاتورة لشركة ABC للاستشارات بقيمة 5000 درهم عن خدمات استشارية لمدة شهر، تشمل 20 ساعة استشارات، 5 اجتماعات، وتقرير تفصيلي..."
                  rows={6}
                  className="mt-1"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  نصائح للحصول على أفضل نتيجة:
                </h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• اذكر اسم العميل وتفاصيل التواصل</li>
                  <li>• حدد الخدمات أو المنتجات بوضوح</li>
                  <li>• اذكر الأسعار أو القيم التقريبية</li>
                  <li>• حدد العملة (درهم، دولار، إلخ)</li>
                  <li>• اذكر تاريخ الاستحقاق إذا كان محدداً</li>
                </ul>
              </div>

              <Button
                onClick={generateInvoice}
                disabled={loading || !description.trim()}
                className="w-full bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-lg py-6"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                    جاري توليد الفاتورة...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5 ml-2" />
                    توليد الفاتورة بالذكاء الاصطناعي
                  </>
                )}
              </Button>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Success Message */}
              <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
                <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-3" />
                <h3 className="text-2xl font-bold text-green-900 mb-2">تم توليد الفاتورة بنجاح!</h3>
                <p className="text-green-700">يمكنك المراجعة والتعديل قبل الحفظ</p>
              </div>

              {/* Invoice Preview */}
              <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">رقم الفاتورة</p>
                      <p className="font-bold text-gray-900">{generatedInvoice.invoice_number}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">التاريخ</p>
                      <p className="font-bold text-gray-900">{generatedInvoice.issue_date}</p>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <p className="text-sm text-gray-600 mb-2">العميل</p>
                    <p className="font-bold text-lg text-gray-900">{generatedInvoice.client_name}</p>
                    <p className="text-sm text-gray-600">{generatedInvoice.client_email}</p>
                    <p className="text-sm text-gray-600">{generatedInvoice.client_phone}</p>
                  </div>

                  <div className="border-t pt-4">
                    <p className="font-semibold mb-3">البنود:</p>
                    <div className="space-y-2">
                      {generatedInvoice.items?.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-lg">
                          <div>
                            <p className="font-medium">{item.description}</p>
                            <p className="text-sm text-gray-600">
                              {item.quantity} × {item.unit_price} {generatedInvoice.currency}
                            </p>
                          </div>
                          <p className="font-bold">{item.total} {generatedInvoice.currency}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">المجموع الفرعي:</span>
                      <span className="font-semibold">{generatedInvoice.subtotal} {generatedInvoice.currency}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">الضريبة ({generatedInvoice.tax_rate}%):</span>
                      <span className="font-semibold">{generatedInvoice.tax_amount} {generatedInvoice.currency}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>المجموع الكلي:</span>
                      <span className="text-purple-600">{generatedInvoice.total_amount} {generatedInvoice.currency}</span>
                    </div>
                  </div>

                  {generatedInvoice.notes && (
                    <div className="border-t pt-4">
                      <p className="text-sm text-gray-600 mb-1">ملاحظات:</p>
                      <p className="text-sm text-gray-800">{generatedInvoice.notes}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setGeneratedInvoice(null);
                    setDescription("");
                  }}
                  className="flex-1"
                >
                  إعادة التوليد
                </Button>
                <Button
                  onClick={handleSaveInvoice}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                >
                  <CheckCircle className="w-5 h-5 ml-2" />
                  حفظ الفاتورة
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}