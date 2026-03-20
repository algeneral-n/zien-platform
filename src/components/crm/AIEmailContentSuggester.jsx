import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Brain, Sparkles, RefreshCw, Copy, Check } from "lucide-react";
import { toast } from "sonner";

export default function AIEmailContentSuggester({ contactData, onApplySuggestion }) {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const generateSuggestions = async () => {
    setLoading(true);
    try {
      const prompt = `أنت خبير في التسويق بالبريد الإلكتروني. اقترح 3 محتويات بريدية مخصصة للعميل التالي:

الاسم: ${contactData.client_name}
الشركة: ${contactData.company_name || 'غير محدد'}
الحالة: ${contactData.status}
خطة الاشتراك: ${contactData.subscription_tier || 'لا يوجد'}
آخر تفاعل: ${contactData.last_interaction ? new Date(contactData.last_interaction).toLocaleDateString('ar-SA') : 'لا يوجد'}

اقترح 3 محتويات بريد إلكتروني مختلفة (ترحيبية، تسويقية، متابعة) بناءً على حالة العميل. كل محتوى يجب أن يحتوي على:
- عنوان جذاب
- محتوى مخصص للعميل
- دعوة لاتخاذ إجراء

اكتب بالعربية وبأسلوب احترافي.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            suggestions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  subject: { type: "string" },
                  body: { type: "string" },
                  type: { type: "string" }
                }
              }
            }
          }
        }
      });

      setSuggestions(response.suggestions || []);
      toast.success("تم إنشاء الاقتراحات بنجاح");
    } catch (error) {
      toast.error("حدث خطأ أثناء إنشاء الاقتراحات");
    }
    setLoading(false);
  };

  const handleCopy = (content, index) => {
    navigator.clipboard.writeText(content);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
    toast.success("تم النسخ");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-600" />
          <h3 className="font-bold">اقتراحات محتوى ذكية</h3>
        </div>
        <Button
          onClick={generateSuggestions}
          size="sm"
          disabled={loading}
          className="bg-gradient-to-r from-purple-500 to-pink-600"
        >
          <Sparkles className="w-4 h-4 ml-2" />
          {loading ? 'جاري الإنشاء...' : 'إنشاء اقتراحات'}
        </Button>
      </div>

      {suggestions.length > 0 && (
        <div className="space-y-3">
          {suggestions.map((suggestion, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-4 bg-white border border-purple-100 rounded-lg"
            >
              <div className="flex items-start justify-between mb-2">
                <Badge variant="outline" className="text-xs">
                  {suggestion.type || 'اقتراح ' + (index + 1)}
                </Badge>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2"
                    onClick={() => handleCopy(`${suggestion.subject}\n\n${suggestion.body}`, index)}
                  >
                    {copiedIndex === index ? (
                      <Check className="w-3 h-3 text-green-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2"
                    onClick={() => onApplySuggestion(suggestion)}
                  >
                    استخدام
                  </Button>
                </div>
              </div>
              <p className="font-semibold text-sm mb-2">{suggestion.subject}</p>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{suggestion.body}</p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}