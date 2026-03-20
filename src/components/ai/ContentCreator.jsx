import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  FileText,
  Mail,
  MessageSquare,
  Megaphone,
  FileSignature,
  Loader2,
  Copy,
  Download,
  RefreshCw,
  Wand2,
  Zap,
  Eye
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ActivityLogger from "../activity/ActivityLogger";

const CONTENT_TYPES = [
  {
    id: "invoice_description",
    name: "وصف بنود الفاتورة",
    icon: FileText,
    color: "from-blue-500 to-cyan-600",
    prompt: "اكتب وصفاً تفصيلياً لبند الفاتورة التالي:",
    placeholder: "مثال: استشارة قانونية، تصميم موقع، خدمة صيانة..."
  },
  {
    id: "email",
    name: "بريد إلكتروني",
    icon: Mail,
    color: "from-purple-500 to-pink-600",
    prompt: "اكتب بريداً إلكترونياً احترافياً بناءً على:",
    placeholder: "مثال: متابعة مع العميل، إرسال فاتورة، طلب دفعة..."
  },
  {
    id: "contract_clause",
    name: "بند عقد",
    icon: FileSignature,
    color: "from-orange-500 to-red-600",
    prompt: "اكتب بنداً قانونياً لعقد بناءً على:",
    placeholder: "مثال: شروط الدفع، سياسة الإلغاء، حقوق الملكية..."
  },
  {
    id: "marketing",
    name: "محتوى تسويقي",
    icon: Megaphone,
    color: "from-green-500 to-emerald-600",
    prompt: "اكتب محتوى تسويقي جذاب عن:",
    placeholder: "مثال: منتج جديد، عرض خاص، خدمة مميزة..."
  },
  {
    id: "report",
    name: "تقرير احترافي",
    icon: FileText,
    color: "from-indigo-500 to-purple-600",
    prompt: "اكتب تقريراً احترافياً عن:",
    placeholder: "مثال: أداء ربع سنوي، تحليل سوق، ملخص تنفيذي..."
  },
  {
    id: "message",
    name: "رسالة احترافية",
    icon: MessageSquare,
    color: "from-cyan-500 to-blue-600",
    prompt: "اكتب رسالة احترافية:",
    placeholder: "مثال: تهنئة، اعتذار، شكر وتقدير..."
  }
];

export default function ContentCreator({ onContentGenerated }) {
  const [selectedType, setSelectedType] = useState(CONTENT_TYPES[0]);
  const [userInput, setUserInput] = useState("");
  const [tone, setTone] = useState("professional");
  const [language, setLanguage] = useState("ar");
  const [length, setLength] = useState("medium");
  const [generating, setGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState(null);
  const [history, setHistory] = useState([]);

  const generateContent = async () => {
    if (!userInput.trim()) {
      alert("الرجاء إدخال وصف للمحتوى");
      return;
    }

    setGenerating(true);

    try {
      const toneDescriptions = {
        professional: "احترافي ورسمي",
        friendly: "ودود وقريب",
        formal: "رسمي جداً",
        casual: "عادي وبسيط"
      };

      const lengthDescriptions = {
        short: "قصير (50-100 كلمة)",
        medium: "متوسط (150-250 كلمة)",
        long: "طويل (300-500 كلمة)"
      };

      const fullPrompt = `${selectedType.prompt}

المدخلات: ${userInput}

المتطلبات:
- اللغة: ${language === 'ar' ? 'العربية' : 'English'}
- الأسلوب: ${toneDescriptions[tone]}
- الطول: ${lengthDescriptions[length]}
- تنسيق احترافي وواضح
- استخدام عناوين وفقرات منظمة
${selectedType.id === 'email' ? '- تضمين التحية والختام' : ''}
${selectedType.id === 'contract_clause' ? '- استخدام لغة قانونية دقيقة' : ''}
${selectedType.id === 'marketing' ? '- محتوى جذاب ومقنع' : ''}

اكتب المحتوى مباشرة بدون مقدمات أو شروحات.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: fullPrompt,
        add_context_from_internet: false
      });

      const newContent = {
        id: Date.now(),
        type: selectedType.id,
        input: userInput,
        content: result,
        timestamp: new Date().toISOString(),
        settings: { tone, language, length }
      };

      setGeneratedContent(newContent);
      setHistory([newContent, ...history.slice(0, 9)]); // Keep last 10

      // Log activity
      await ActivityLogger.aiQuery(
        `إنشاء محتوى: ${selectedType.name}`,
        result.substring(0, 100)
      );

      if (onContentGenerated) {
        onContentGenerated(newContent);
      }

    } catch (error) {
      console.error("Error generating content:", error);
      alert("حدث خطأ أثناء إنشاء المحتوى: " + error.message);
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("تم النسخ! ✓");
  };

  const downloadContent = (content) => {
    const blob = new Blob([content.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${content.type}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Sparkles className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">مُنشئ المحتوى بالذكاء الاصطناعي</h2>
              <p className="text-sm opacity-90 mt-1">
                أنشئ محتوى احترافي في ثوانٍ معدودة
              </p>
            </div>
          </CardTitle>
        </CardHeader>
      </Card>

      <div className="space-y-6">
          {/* Content Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">اختر نوع المحتوى</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {CONTENT_TYPES.map((type) => {
                  const Icon = type.icon;
                  const isSelected = selectedType.id === type.id;
                  
                  return (
                    <motion.div
                      key={type.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <button
                        onClick={() => setSelectedType(type)}
                        className={`w-full p-4 rounded-xl border-2 transition-all text-right ${
                          isSelected
                            ? 'border-purple-500 bg-purple-50 shadow-lg'
                            : 'border-gray-200 hover:border-purple-300 hover:shadow-md'
                        }`}
                      >
                        <div className={`w-10 h-10 bg-gradient-to-br ${type.color} rounded-lg flex items-center justify-center mb-3`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <h4 className="font-bold text-gray-900 mb-1">{type.name}</h4>
                        {isSelected && (
                          <Badge className="bg-purple-600 text-white">
                            <Zap className="w-3 h-3 ml-1" />
                            محدد
                          </Badge>
                        )}
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Input & Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-purple-600" />
                أدخل التفاصيل
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>وصف المحتوى المطلوب *</Label>
                <Textarea
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder={selectedType.placeholder}
                  rows={4}
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>الأسلوب</Label>
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="professional">احترافي</SelectItem>
                      <SelectItem value="friendly">ودود</SelectItem>
                      <SelectItem value="formal">رسمي جداً</SelectItem>
                      <SelectItem value="casual">عادي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>اللغة</Label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ar">العربية 🇦🇪</SelectItem>
                      <SelectItem value="en">English 🇬🇧</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>الطول</Label>
                  <Select value={length} onValueChange={setLength}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="short">قصير</SelectItem>
                      <SelectItem value="medium">متوسط</SelectItem>
                      <SelectItem value="long">طويل</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={generateContent}
                disabled={generating || !userInput.trim()}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-lg py-6"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                    جاري الإنشاء...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 ml-2" />
                    إنشاء المحتوى بالذكاء الاصطناعي
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Generated Content */}
          <AnimatePresence>
            {generatedContent && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className="border-2 border-green-300 bg-gradient-to-br from-green-50 to-emerald-50">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2 text-green-700">
                        <Sparkles className="w-5 h-5" />
                        المحتوى المُنشأ
                      </CardTitle>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyToClipboard(generatedContent.content)}
                        >
                          <Copy className="w-4 h-4 ml-1" />
                          نسخ
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => downloadContent(generatedContent)}
                        >
                          <Download className="w-4 h-4 ml-1" />
                          تحميل
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={generateContent}
                        >
                          <RefreshCw className="w-4 h-4 ml-1" />
                          إعادة
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-white p-6 rounded-xl border border-green-200">
                      <pre className="whitespace-pre-wrap font-sans text-gray-800 leading-relaxed">
                        {generatedContent.content}
                      </pre>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

      {/* History Section */}
      {history.length > 0 && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>سجل المحتوى المُنشأ ({history.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {history.map((item) => {
                const type = CONTENT_TYPES.find(t => t.id === item.type);
                const Icon = type?.icon || FileText;
                
                return (
                  <div
                    key={item.id}
                    className="p-4 bg-gray-50 rounded-xl border border-gray-200 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 bg-gradient-to-br ${type?.color || 'from-gray-400 to-gray-600'} rounded-lg flex items-center justify-center`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <h4 className="font-bold text-gray-900">{type?.name}</h4>
                          <span className="text-xs text-gray-500">
                            {new Date(item.timestamp).toLocaleString('ar-SA')}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                          {item.input}
                        </p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setGeneratedContent(item);
                              setSelectedType(type);
                              setUserInput(item.input);
                            }}
                          >
                            <Eye className="w-3 h-3 ml-1" />
                            عرض
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard(item.content)}
                          >
                            <Copy className="w-3 h-3 ml-1" />
                            نسخ
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}