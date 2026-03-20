import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  MessageSquare, Send, Loader2, X, Minimize2, Maximize2,
  Sparkles, HelpCircle, FileText, CreditCard, Shield
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const quickQuestions = [
  { icon: CreditCard, text: "ما هي خطط الاشتراك؟", category: "pricing" },
  { icon: Shield, text: "كيف تحمون بياناتي؟", category: "security" },
  { icon: FileText, text: "كيف أنشئ فاتورة؟", category: "features" },
  { icon: HelpCircle, text: "كيف أبدأ الاستخدام؟", category: "onboarding" }
];

export default function IntelligentChatbot({ autoOpen = false }) {
  const [open, setOpen] = useState(autoOpen);
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'مرحباً! أنا مساعد ZIEN الذكي 👋\n\nكيف يمكنني مساعدتك اليوم؟',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const getContextualKnowledge = () => {
    return `
أنت مساعد ZIEN الذكي المدعوم بتقنية RARE.

معلومات عن ZIEN:
- منصة إدارة أعمال شاملة مدعومة بالذكاء الاصطناعي
- تشمل: إدارة الفواتير، العقود، المدفوعات، المشاريع، CRM، الموارد البشرية
- مساعد RARE الذكي للأمن والتحليلات
- دعم 10+ لغات مع واجهة RTL كاملة
- أمان بمستوى البنوك مع تشفير عسكري

خطط الاشتراك:
1. مجاني: للتجربة والبداية
2. Starter (99 AED/شهر): للشركات الصغيرة - 50 فاتورة، 10 عقود
3. Business (299 AED/شهر): للشركات المتوسطة - غير محدود
4. Professional (699 AED/شهر): للمؤسسات الكبيرة - كل المزايا + دعم أولوية

المزايا الرئيسية:
- تحليلات تنبؤية بالذكاء الاصطناعي
- توليد تلقائي للمستندات
- كشف الاحتيال
- تكاملات متعددة (Stripe, DocuSign, Google, Microsoft)
- تطبيق PWA يعمل offline
- إشعارات ذكية

الأمان:
- تشفير end-to-end
- MFA و Biometric authentication
- سجلات تدقيق شاملة
- مراقبة أمنية 24/7 من RARE

كيف تبدأ:
1. سجل حساب مجاني
2. أضف شركتك الأولى
3. أنشئ فاتورة أو عقد
4. استكشف المزايا الذكية

أجب بشكل ودود، احترافي، ومختصر. استخدم العربية إلا إذا طلب المستخدم لغة أخرى.
`;
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = {
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      // Use RARE for intelligent responses
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `${getContextualKnowledge()}

المحادثة السابقة:
${messages.slice(-3).map(m => `${m.role === 'user' ? 'المستخدم' : 'المساعد'}: ${m.content}`).join('\n')}

المستخدم: ${input}

المساعد:`,
        add_context_from_internet: false
      });

      const assistantMessage = {
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Track interaction
      try {
        await base44.entities.AnalyticsEvent.create({
          event_type: 'chatbot_interaction',
          event_data: {
            question: input,
            response_length: response.length
          }
        });
      } catch (e) {
        console.log('Analytics tracking failed');
      }

    } catch (error) {
      console.error('Chatbot error:', error);
      
      const errorMessage = {
        role: 'assistant',
        content: 'عذراً، حدث خطأ. حاول مرة أخرى أو تواصل مع الدعم الفني.',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);
      toast.error("فشل الاتصال بالمساعد الذكي");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickQuestion = (question) => {
    setInput(question);
  };

  if (!open) {
    return (
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="fixed bottom-6 right-6 z-50"
      >
        <Button
          onClick={() => setOpen(true)}
          className="h-16 w-16 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 shadow-2xl hover:shadow-blue-500/50 transition-all"
          size="icon"
        >
          <MessageSquare className="w-7 h-7" />
        </Button>
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full border-2 border-white animate-pulse" />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0, y: 50 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      className={`fixed z-50 ${
        minimized 
          ? 'bottom-6 right-6 w-80' 
          : 'bottom-6 right-6 w-96 h-[600px]'
      }`}
    >
      <Card className="h-full shadow-2xl border-2 border-blue-200 overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              <CardTitle className="text-lg">مساعد ZIEN الذكي</CardTitle>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMinimized(!minimized)}
                className="text-white hover:bg-white/20 h-8 w-8"
              >
                {minimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setOpen(false)}
                className="text-white hover:bg-white/20 h-8 w-8"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <p className="text-xs text-blue-100 mt-1">مدعوم بتقنية RARE - متاح 24/7</p>
        </CardHeader>

        {!minimized && (
          <CardContent className="p-0 flex flex-col h-[calc(100%-100px)]">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <AnimatePresence>
                {messages.map((message, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                        message.role === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      <p className="text-[10px] mt-1 opacity-70">
                        {new Date(message.timestamp).toLocaleTimeString('ar-SA', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-gray-100 rounded-2xl px-4 py-3">
                    <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                  </div>
                </motion.div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Questions */}
            {messages.length <= 2 && (
              <div className="px-4 py-2 border-t bg-gray-50">
                <p className="text-xs text-gray-600 mb-2">أسئلة شائعة:</p>
                <div className="grid grid-cols-2 gap-2">
                  {quickQuestions.map((q, i) => {
                    const Icon = q.icon;
                    return (
                      <Button
                        key={i}
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickQuestion(q.text)}
                        className="text-xs h-auto py-2 justify-start"
                      >
                        <Icon className="w-3 h-3 ml-1" />
                        {q.text}
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="p-4 border-t bg-white">
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="اكتب سؤالك هنا..."
                  disabled={loading}
                  className="flex-1"
                />
                <Button
                  onClick={handleSend}
                  disabled={loading || !input.trim()}
                  className="bg-blue-600 hover:bg-blue-700"
                  size="icon"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        )}
      </Card>
    </motion.div>
  );
}