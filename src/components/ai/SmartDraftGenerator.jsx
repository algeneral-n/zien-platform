import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Loader2, FileText } from "lucide-react";
import { toast } from "sonner";

export default function SmartDraftGenerator({ type, open, onClose, onGenerate }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    clientName: "",
    clientEmail: "",
    value: "",
    template: "standard",
    additionalInfo: ""
  });

  const generateDraft = async () => {
    setLoading(true);
    try {
      const prompt = type === 'contract' 
        ? `أنشئ مسودة عقد احترافية باللغة العربية بناءً على:
العميل: ${formData.clientName}
البريد: ${formData.clientEmail}
القيمة: ${formData.value}
القالب: ${formData.template}
معلومات إضافية: ${formData.additionalInfo}

قدم:
1. عنوان العقد
2. الشروط والأحكام الرئيسية (7-10 بنود)
3. شروط التجديد المقترحة
4. ملاحظات مهمة`
        : `أنشئ مسودة فاتورة احترافية باللغة العربية بناءً على:
العميل: ${formData.clientName}
البريد: ${formData.clientEmail}
المبلغ: ${formData.value}
معلومات إضافية: ${formData.additionalInfo}

قدم:
1. رقم فاتورة مقترح
2. بنود الفاتورة (3-5 بنود مع أسعار)
3. شروط الدفع
4. ملاحظات`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            number: { type: "string" },
            items: { 
              type: "array", 
              items: {
                type: "object",
                properties: {
                  description: { type: "string" },
                  quantity: { type: "number" },
                  unit_price: { type: "number" }
                }
              }
            },
            terms: { type: "string" },
            renewal_terms: { type: "string" },
            notes: { type: "string" }
          }
        }
      });

      onGenerate({
        ...result,
        client_name: formData.clientName,
        client_email: formData.clientEmail,
        [type === 'contract' ? 'contract_value' : 'total_amount']: parseFloat(formData.value)
      });
      
      toast.success('تم إنشاء المسودة بنجاح');
      onClose();
    } catch (error) {
      toast.error('فشل إنشاء المسودة');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            إنشاء مسودة {type === 'contract' ? 'عقد' : 'فاتورة'} ذكية
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>اسم العميل</Label>
            <Input
              value={formData.clientName}
              onChange={(e) => setFormData({...formData, clientName: e.target.value})}
              placeholder="أدخل اسم العميل"
            />
          </div>

          <div>
            <Label>بريد العميل</Label>
            <Input
              type="email"
              value={formData.clientEmail}
              onChange={(e) => setFormData({...formData, clientEmail: e.target.value})}
              placeholder="client@example.com"
            />
          </div>

          <div>
            <Label>القيمة / المبلغ</Label>
            <Input
              type="number"
              value={formData.value}
              onChange={(e) => setFormData({...formData, value: e.target.value})}
              placeholder="10000"
            />
          </div>

          {type === 'contract' && (
            <div>
              <Label>نوع القالب</Label>
              <Select 
                value={formData.template} 
                onValueChange={(v) => setFormData({...formData, template: v})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">عقد قياسي</SelectItem>
                  <SelectItem value="service">عقد خدمات</SelectItem>
                  <SelectItem value="subscription">عقد اشتراك</SelectItem>
                  <SelectItem value="consulting">عقد استشارات</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label>معلومات إضافية</Label>
            <Input
              value={formData.additionalInfo}
              onChange={(e) => setFormData({...formData, additionalInfo: e.target.value})}
              placeholder="أي تفاصيل خاصة..."
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button 
              onClick={generateDraft} 
              disabled={loading || !formData.clientName || !formData.value}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                  جاري الإنشاء...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 ml-2" />
                  إنشاء المسودة
                </>
              )}
            </Button>
            <Button variant="outline" onClick={onClose}>
              إلغاء
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}