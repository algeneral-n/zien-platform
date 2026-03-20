import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, Sparkles, Download, Copy, Loader2, 
  CheckCircle, FileSignature, Mail, Briefcase,
  Shield, Scale, Handshake, Target, Package
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function EnhancedDocumentGenerator({ companyId }) {
  const [generating, setGenerating] = useState(false);
  const [generatedDoc, setGeneratedDoc] = useState(null);
  const [formData, setFormData] = useState({
    documentType: "عقد عمل",
    language: "ar",
    tone: "رسمي",
    details: "",
    companyName: "",
    recipientName: "",
    additionalInfo: {}
  });

  const documentTypes = [
    { value: "عقد عمل", icon: Briefcase, color: "blue", prompt: "عقد عمل شامل متوافق مع قانون العمل الإماراتي" },
    { value: "اتفاقية سرية", icon: Shield, color: "purple", prompt: "اتفاقية عدم إفشاء معلومات (NDA) قانونية ملزمة" },
    { value: "عقد خدمات", icon: Handshake, color: "green", prompt: "اتفاقية تقديم خدمات احترافية مع SLA" },
    { value: "خطاب رسمي", icon: Mail, color: "orange", prompt: "خطاب رسمي للجهات الحكومية أو الشركات بصيغة رسمية" },
    { value: "سياسة موارد بشرية", icon: FileText, color: "indigo", prompt: "سياسة HR شاملة (إجازات، حضور، تقييم أداء)" },
    { value: "تقرير تنفيذي", icon: FileSignature, color: "pink", prompt: "تقرير تنفيذي للإدارة العليا مع توصيات" },
    { value: "عرض تجاري", icon: Target, color: "cyan", prompt: "عرض تجاري احترافي لكسب العملاء" },
    { value: "اتفاقية شراكة", icon: Handshake, color: "red", prompt: "اتفاقية شراكة استراتيجية شاملة" },
    { value: "وثيقة قانونية", icon: Scale, color: "amber", prompt: "وثيقة قانونية رسمية معتمدة" },
    { value: "عقد توريد", icon: Package, color: "teal", prompt: "عقد توريد وشراء بنود تفصيلية" }
  ];

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const docType = documentTypes.find(d => d.value === formData.documentType);
      
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت خبير قانوني معتمد ومحترف في صياغة الوثائق الرسمية والقانونية.

**نوع الوثيقة:** ${docType?.prompt}
**اللغة:** ${formData.language === 'ar' ? 'العربية الفصحى' : formData.language === 'en' ? 'الإنجليزية البريطانية' : 'ثنائية اللغة (عربي/إنجليزي)'}
**الأسلوب:** ${formData.tone}

**معلومات الطرف الأول (الشركة):**
اسم الشركة: ${formData.companyName}

**معلومات الطرف الثاني:**
${formData.recipientName}

**التفاصيل والمتطلبات:**
${formData.details}

**المطلوب منك:**

صياغة وثيقة احترافية شاملة جاهزة للطباعة والتوقيع تتضمن:

1. **رأس الوثيقة:**
   - عنوان واضح ومميز
   - رقم مرجعي
   - التاريخ والمكان

2. **التمهيد:**
   - تعريف الأطراف بالكامل
   - الأهلية القانونية

3. **البنود الأساسية:**
   - مرقمة ومنظمة (على الأقل 8-12 بند)
   - واضحة ومحددة
   - شاملة لجميع الجوانب

4. **الشروط والأحكام:**
   - حقوق وواجبات كل طرف
   - شروط الإنهاء
   - حل النزاعات
   - القوة القاهرة

5. **البنود المالية:**
   - المبالغ والدفعات
   - جداول السداد
   - الغرامات إن وجدت

6. **الالتزامات القانونية:**
   - متوافق مع قانون العمل الإماراتي
   - متوافق مع القانون التجاري
   - المحكمة المختصة

7. **التوقيعات:**
   - مكان مخصص لكل طرف
   - التاريخ
   - الأختام

**ملاحظات مهمة:**
- استخدم لغة قانونية دقيقة
- تجنب الغموض
- اجعلها جاهزة للاستخدام الفوري بدون تعديل
- ضع في الاعتبار الأعراف المحلية

صيغ الوثيقة بالكامل الآن:`,
        add_context_from_internet: false
      });

      setGeneratedDoc({
        type: formData.documentType,
        content: response,
        generatedAt: new Date().toISOString()
      });
    } catch (error) {
      alert("فشل توليد الوثيقة");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([generatedDoc.content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${generatedDoc.type}_${new Date().getTime()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedDoc.content);
    alert("تم النسخ!");
  };

  return (
    <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-6 h-6 text-purple-600" />
          مولد الوثائق المحسّن بالذكاء الاصطناعي
          <Badge className="bg-purple-100 text-purple-700">
            <Sparkles className="w-3 h-3 ml-1" />
            Enhanced AI
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {!generatedDoc ? (
          <>
            {/* Document Type Selection */}
            <div>
              <Label>نوع الوثيقة *</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                {documentTypes.map((docType) => {
                  const Icon = docType.icon;
                  const isSelected = formData.documentType === docType.value;
                  return (
                    <button
                      key={docType.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, documentType: docType.value })}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        isSelected
                          ? `border-${docType.color}-500 bg-${docType.color}-50`
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Icon className={`w-8 h-8 mx-auto mb-2 text-${docType.color}-600`} />
                      <p className="text-xs font-semibold">{docType.value}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>اسم الشركة *</Label>
                <Input
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  placeholder="شركة زين للتكنولوجيا"
                  className="mt-1"
                />
              </div>
              <div>
                <Label>الطرف الآخر *</Label>
                <Input
                  value={formData.recipientName}
                  onChange={(e) => setFormData({ ...formData, recipientName: e.target.value })}
                  placeholder="اسم الموظف أو العميل"
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>اللغة</Label>
                <Select value={formData.language} onValueChange={(value) => setFormData({ ...formData, language: value })}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ar">العربية</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="both">ثنائية اللغة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>الأسلوب</Label>
                <Select value={formData.tone} onValueChange={(value) => setFormData({ ...formData, tone: value })}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="رسمي">رسمي</SelectItem>
                    <SelectItem value="ودي">ودي</SelectItem>
                    <SelectItem value="قانوني صارم">قانوني صارم</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>تفاصيل الوثيقة *</Label>
              <Textarea
                value={formData.details}
                onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                rows={6}
                placeholder="اكتب التفاصيل المطلوبة: المسمى الوظيفي، الراتب، المدة، الشروط الخاصة..."
                className="mt-1"
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={generating || !formData.details || !formData.companyName}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-lg py-6"
            >
              {generating ? (
                <>
                  <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                  جاري التوليد...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 ml-2" />
                  توليد الوثيقة
                </>
              )}
            </Button>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <h3 className="font-bold text-green-900">تم توليد الوثيقة بنجاح!</h3>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span>النوع: {generatedDoc.type}</span>
                <span>•</span>
                <span>{new Date(generatedDoc.generatedAt).toLocaleString('ar-SA')}</span>
              </div>
            </div>

            <div className="bg-white border-2 border-gray-200 rounded-xl p-6 max-h-96 overflow-y-auto">
              <pre className="whitespace-pre-wrap text-sm text-gray-800 font-sans leading-relaxed">
                {generatedDoc.content}
              </pre>
            </div>

            <div className="flex gap-3">
              <Button onClick={handleDownload} className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600">
                <Download className="w-4 h-4 ml-2" />
                تحميل
              </Button>
              <Button onClick={handleCopy} variant="outline" className="flex-1">
                <Copy className="w-4 h-4 ml-2" />
                نسخ
              </Button>
              <Button onClick={() => setGeneratedDoc(null)} variant="outline" className="flex-1">
                وثيقة جديدة
              </Button>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}