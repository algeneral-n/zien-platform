import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Bot, Send, Loader2, X, Minimize2, Maximize2, 
  Sparkles, ThumbsUp, ThumbsDown, Copy, Clock,
  HelpCircle, BookOpen, Video, FileText, MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AIChatbot({ isOpen, onClose, minimized = false, onToggleMinimize }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "مرحباً! 👋 أنا مساعدك الذكي على مدار الساعة. كيف يمكنني مساعدتك اليوم؟",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const quickQuestions = [
    { icon: HelpCircle, text: "كيف أنشئ فاتورة؟", category: "invoices" },
    { icon: FileText, text: "كيف أضيف عميل جديد؟", category: "crm" },
    { icon: BookOpen, text: "ما هي خطط الاشتراك؟", category: "subscription" },
    { icon: Video, text: "أريد شرح الميزات", category: "features" },
    { icon: MessageSquare, text: "كيف أتواصل مع الدعم؟", category: "support" }
  ];

  const handleSend = async (customMessage = null) => {
    const messageText = customMessage || input.trim();
    if (!messageText) return;

    const userMessage = {
      role: "user",
      content: messageText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      // Build context from previous messages
      const conversationContext = messages
        .slice(-6)
        .map(m => `${m.role === 'user' ? 'المستخدم' : 'المساعد'}: ${m.content}`)
        .join('\n');

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت مساعد دعم عملاء ذكي لمنصة ZIEN - نظام إدارة أعمال متكامل.

**معلومات المنصة:**
- ZIEN هي منصة SaaS شاملة لإدارة الفواتير، عروض الأسعار، العقود، المدفوعات، CRM، المحاسبة، والموارد البشرية
- تدعم التكاملات مع الأنظمة الخارجية
- مدعومة بالذكاء الاصطناعي في جميع الوظائف
- لديها 4 خطط اشتراك: Free, Starter, Business, Pro

**معلومات المستخدم:**
- الاسم: ${user?.full_name || 'غير معروف'}
- البريد: ${user?.email || 'غير معروف'}
- الدور: ${user?.role === 'admin' ? 'مدير' : 'مستخدم'}

**المحادثة السابقة:**
${conversationContext}

**السؤال الحالي:**
${messageText}

**تعليماتك:**
1. أجب بشكل ودود ومحترف
2. كن دقيقاً ومفيداً
3. قدم خطوات عملية عند الحاجة
4. استخدم emojis بحكمة (1-2 فقط)
5. إذا كان السؤال عن ميزة معينة، اشرحها بالتفصيل
6. إذا كان عن مشكلة، قدم حلول واضحة
7. اذكر الصفحة أو المكان المناسب في المنصة
8. كن مختصراً لكن شاملاً (3-5 فقرات)
9. إذا لم تعرف الإجابة، اعترف بذلك واقترح التواصل مع فريق الدعم

أجب الآن:`,
      });

      const assistantMessage = {
        role: "assistant",
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Log the conversation for analytics
      await base44.entities.ActivityLog.create({
        user_email: user?.email || 'guest',
        action_type: 'ai_query',
        entity_type: 'chatbot',
        description: `سؤال: ${messageText.substring(0, 100)}`,
        metadata: {
          question: messageText,
          answer: response.substring(0, 200)
        }
      });

    } catch (error) {
      console.error("Error:", error);
      const errorMessage = {
        role: "assistant",
        content: "عذراً، حدث خطأ. يرجى المحاولة مرة أخرى أو التواصل مع فريق الدعم.",
        timestamp: new Date(),
        error: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (messageIndex, isPositive) => {
    // Log feedback
    try {
      await base44.entities.ActivityLog.create({
        user_email: user?.email || 'guest',
        action_type: 'system_action',
        entity_type: 'chatbot_feedback',
        description: `تقييم ${isPositive ? 'إيجابي' : 'سلبي'} للرد`,
        metadata: {
          messageContent: messages[messageIndex].content.substring(0, 100)
        }
      });
      
      // Update message with feedback
      const updatedMessages = [...messages];
      updatedMessages[messageIndex].feedback = isPositive ? 'positive' : 'negative';
      setMessages(updatedMessages);
    } catch (error) {
      console.error("Error logging feedback:", error);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  if (minimized) {
    return (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="fixed bottom-6 left-6 z-50"
      >
        <Button
          onClick={onToggleMinimize}
          className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 shadow-2xl hover:shadow-blue-500/50 transition-all"
        >
          <Bot className="w-8 h-8 text-white" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
        </Button>
      </motion.div>
    );
  }

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className="fixed bottom-6 left-6 z-50 w-96 h-[600px] flex flex-col"
      >
        <Card className="flex-1 flex flex-col shadow-2xl border-2 border-blue-200 overflow-hidden">
          {/* Header */}
          <CardHeader className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-4 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <CardTitle className="text-lg">المساعد الذكي</CardTitle>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                    <span className="text-xs text-white/90">متاح الآن</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {onToggleMinimize && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={onToggleMinimize}
                    className="text-white hover:bg-white/20"
                  >
                    <Minimize2 className="w-4 h-4" />
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={onClose}
                  className="text-white hover:bg-white/20"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>

          {/* Messages */}
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                  <div className={`rounded-2xl p-4 ${
                    message.role === 'user'
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white'
                      : message.error
                      ? 'bg-red-50 border-2 border-red-200 text-red-900'
                      : 'bg-white border-2 border-gray-200 text-gray-900'
                  }`}>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                    
                    {message.role === 'assistant' && !message.error && (
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-200">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyToClipboard(message.content)}
                          className="h-7 text-xs"
                        >
                          <Copy className="w-3 h-3 ml-1" />
                          نسخ
                        </Button>
                        {!message.feedback && (
                          <>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleFeedback(index, true)}
                              className="h-7 text-xs hover:text-green-600"
                            >
                              <ThumbsUp className="w-3 h-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleFeedback(index, false)}
                              className="h-7 text-xs hover:text-red-600"
                            >
                              <ThumbsDown className="w-3 h-3" />
                            </Button>
                          </>
                        )}
                        {message.feedback && (
                          <Badge className={message.feedback === 'positive' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                            شكراً!
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    {message.timestamp.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </motion.div>
            ))}
            
            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="bg-white border-2 border-gray-200 rounded-2xl p-4">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">جاري الكتابة...</span>
                  </div>
                </div>
              </motion.div>
            )}
            
            <div ref={messagesEndRef} />
          </CardContent>

          {/* Quick Questions */}
          {messages.length <= 1 && (
            <div className="p-3 bg-blue-50 border-t border-blue-100 shrink-0">
              <p className="text-xs text-gray-600 mb-2 font-semibold">أسئلة سريعة:</p>
              <div className="flex flex-wrap gap-2">
                {quickQuestions.slice(0, 3).map((q, i) => {
                  const Icon = q.icon;
                  return (
                    <Button
                      key={i}
                      size="sm"
                      variant="outline"
                      onClick={() => handleSend(q.text)}
                      className="text-xs h-auto py-2 bg-white hover:bg-blue-100 border-blue-200"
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
          <div className="p-4 bg-white border-t border-gray-200 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="اكتب سؤالك هنا..."
                disabled={loading}
                className="flex-1"
              />
              <Button
                type="submit"
                disabled={loading || !input.trim()}
                className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
              >
                <Send className="w-4 h-4" />
              </Button>
            </form>
            <p className="text-xs text-gray-500 mt-2 text-center">
              <Sparkles className="w-3 h-3 inline ml-1" />
              مدعوم بالذكاء الاصطناعي • متاح 24/7
            </p>
          </div>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}