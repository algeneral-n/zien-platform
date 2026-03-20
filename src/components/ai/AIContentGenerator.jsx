import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Copy, Mail, MessageSquare, FileText, Loader2, Download } from "lucide-react";
import { motion } from "framer-motion";

export default function AIContentGenerator() {
  const [contentType, setContentType] = useState("email");
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [targetAudience, setTargetAudience] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [generatedContent, setGeneratedContent] = useState("");
  const [loading, setLoading] = useState(false);

  const contentTypes = [
    { value: "email", label: "بريد إلكتروني تسويقي", icon: Mail },
    { value: "social", label: "منشور وسائل تواصل", icon: MessageSquare },
    { value: "blog", label: "مقالة مدونة", icon: FileText },
    { value: "sms", label: "رسالة نصية", icon: MessageSquare },
    { value: "ad", label: "إعلان ترويجي", icon: Sparkles }
  ];

  const tones = [
    { value: "professional", label: "احترافي" },
    { value: "friendly", label: "ودي" },
    { value: "persuasive", label: "إقناعي" },
    { value: "urgent", label: "عاجل" },
    { value: "casual", label: "غير رسمي" },
    { value: "luxury", label: "فاخر" }
  ];

  const generateContent = async () => {
    if (!topic.trim()) {
      alert("الرجاء إدخال الموضوع");
      return;
    }

    setLoading(true);
    try {
      const contentTypeLabel = contentTypes.find(t => t.value === contentType)?.label || contentType;
      
      const prompt = `أنت خبير في التسويق والكتابة الإبداعية. قم بإنشاء ${contentTypeLabel} باللغة العربية بناءً على التالي:

الموضوع: ${topic}
الأسلوب: ${tones.find(t => t.value === tone)?.label}
الجمهور المستهدف: ${targetAudience || 'عام'}
معلومات إضافية: ${additionalInfo || 'لا يوجد'}

المتطلبات:
- استخدم لغة ${tones.find(t => t.value === tone)?.label}
- اجعل المحتوى جذاباً ومقنعاً
- ضع عناوين فرعية واضحة
- استخدم رموز تعبيرية مناسبة
- أضف دعوة للعمل (Call to Action) في النهاية
- اجعله مناسباً للجمهور المستهدف

${contentType === 'email' ? 'ابدأ بموضوع البريد، ثم المحتوى.' : ''}
${contentType === 'sms' ? 'يجب أن يكون النص قصيراً (160 حرفاً كحد أقصى).' : ''}
${contentType === 'social' ? 'استخدم هاشتاقات مناسبة.' : ''}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt
      });

      setGeneratedContent(response);

      await base44.entities.RARELog.create({
        log_type: "ai_content_generation",
        severity: "info",
        title: `محتوى ${contentTypeLabel} تم إنشاؤه`,
        description: `الموضوع: ${topic}`,
        data: JSON.stringify({
          type: contentType,
          topic,
          tone,
          audience: targetAudience
        })
      });

    } catch (error) {
      console.error("Error generating content:", error);
      alert("حدث خطأ أثناء إنشاء المحتوى");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedContent);
    alert("تم نسخ المحتوى!");
  };

  const downloadContent = () => {
    const blob = new Blob([generatedContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `content-${Date.now()}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white border-0 shadow-[0_4px_20px_rgba(0,0,0,0.15)]">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">مولد المحتوى التسويقي الذكي</h2>
                <p className="text-sm text-white/90">إنشاء محتوى احترافي بواسطة الذكاء الاصطناعي</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Card className="border-2 border-slate-200 shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
            <CardHeader>
              <CardTitle className="text-slate-900">إعدادات المحتوى</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>نوع المحتوى</Label>
                <Select value={contentType} onValueChange={setContentType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {contentTypes.map(type => {
                      const Icon = type.icon;
                      return (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4" />
                            {type.label}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>الموضوع *</Label>
                <Input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="مثال: عرض خاص على باقات الاشتراك"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>الأسلوب</Label>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {tones.map(t => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>الجمهور المستهدف</Label>
                <Input
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="مثال: أصحاب الشركات الصغيرة"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>معلومات إضافية</Label>
                <Textarea
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  placeholder="أي معلومات إضافية تريد تضمينها..."
                  rows={4}
                  className="mt-1"
                />
              </div>

              <Button
                onClick={generateContent}
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#00B4D8] to-[#0077B6] hover:from-[#0077B6] hover:to-[#1e3a8a] shadow-[0_2px_8px_rgba(0,0,0,0.15)]"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                    جاري الإنشاء...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 ml-2" />
                    إنشاء المحتوى
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Generated Content */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Card className="border-2 border-slate-200 h-full shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-slate-900">المحتوى المولد</CardTitle>
                {generatedContent && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={copyToClipboard}
                    >
                      <Copy className="w-4 h-4 ml-2" />
                      نسخ
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={downloadContent}
                    >
                      <Download className="w-4 h-4 ml-2" />
                      تحميل
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {generatedContent ? (
                <div className="bg-cyan-50/50 rounded-lg p-4 border-2 border-[#00B4D8]/20 max-h-[600px] overflow-y-auto shadow-inner">
                  <div className="whitespace-pre-wrap text-gray-900 leading-relaxed">
                    {generatedContent}
                  </div>
                </div>
              ) : (
                <div className="text-center py-20 text-gray-400">
                  <Sparkles className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>سيظهر المحتوى المولد هنا</p>
                  <p className="text-sm mt-2">املأ النموذج واضغط على "إنشاء المحتوى"</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}