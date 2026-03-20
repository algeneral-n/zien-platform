import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  MessageSquare, 
  Send, 
  Bot, 
  User, 
  Loader2,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";

export default function LiveChatDialog({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "مرحباً! 👋 أنا RARE، مساعدك الذكي في منصة ZIEN. كيف يمكنني مساعدتك اليوم؟",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const quickQuestions = [
    "كيف أنشئ فاتورة جديدة؟",
    "كيف أضيف شركة؟",
    "كيف أستخدم الأوامر الصوتية؟",
    "ما هي المميزات المتوفرة؟"
  ];

  const handleSendMessage = async (messageText = input) => {
    if (!messageText.trim() || loading) return;

    const userMessage = {
      role: "user",
      content: messageText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      // Call AI for response
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت RARE، المساعد الذكي لمنصة ZIEN لإدارة الأعمال. 
        
المستخدم سأل: "${messageText}"

قدم إجابة مفيدة وواضحة بالعربية. إذا كان السؤال عن:
- إنشاء فاتورة: اشرح الخطوات (الفواتير → إضافة → املأ البيانات)
- إضافة شركة: اشرح الخطوات (الشركات → إضافة → املأ المعلومات)
- الأوامر الصوتية: اشرح كيفية استخدام زر RARE العائم
- المميزات: اذكر AI، التقارير، الذكاء الاصطناعي، إدارة الفواتير

كن مختصراً ومفيداً. استخدم الإيموجي المناسب.`,
        add_context_from_internet: false
      });

      const assistantMessage = {
        role: "assistant",
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage = {
        role: "assistant",
        content: "عذراً، حدث خطأ. يرجى المحاولة مرة أخرى. 🙏",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      console.error("Chat error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRating = (messageIndex, rating) => {
    // Here you could save the rating to analytics
    console.log(`Message ${messageIndex} rated: ${rating}`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl h-[600px] p-0 gap-0 flex flex-col">
        <DialogHeader className="px-6 py-4 border-b bg-gradient-to-r from-[#00B4D8] to-[#0077B6]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-xl rounded-xl flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <DialogTitle className="text-white text-xl flex items-center gap-2">
                  مساعد RARE الذكي
                  <Sparkles className="w-5 h-5" />
                </DialogTitle>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-xs text-white/80">متصل الآن</span>
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-white hover:bg-white/20"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  message.role === "assistant" 
                    ? "bg-gradient-to-br from-[#00B4D8] to-[#0077B6]" 
                    : "bg-gradient-to-br from-purple-500 to-pink-500"
                }`}>
                  {message.role === "assistant" ? (
                    <Bot className="w-5 h-5 text-white" />
                  ) : (
                    <User className="w-5 h-5 text-white" />
                  )}
                </div>

                <div className={`flex-1 ${message.role === "user" ? "flex justify-end" : ""}`}>
                  <div className={`inline-block max-w-[80%] rounded-2xl p-4 ${
                    message.role === "assistant"
                      ? "bg-white border border-gray-200 shadow-sm"
                      : "bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white"
                  }`}>
                    {message.role === "assistant" ? (
                      <div className="prose prose-sm max-w-none">
                        <ReactMarkdown>{message.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <p className="text-sm">{message.content}</p>
                    )}
                    <p className={`text-xs mt-2 ${
                      message.role === "assistant" ? "text-gray-500" : "text-white/70"
                    }`}>
                      {message.timestamp.toLocaleTimeString('ar-SA', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </p>
                  </div>

                  {/* Rating buttons for assistant messages */}
                  {message.role === "assistant" && index > 0 && (
                    <div className="flex gap-2 mt-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRating(index, 'up')}
                        className="h-7 px-2"
                      >
                        <ThumbsUp className="w-3 h-3 text-gray-400 hover:text-green-600" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRating(index, 'down')}
                        className="h-7 px-2"
                      >
                        <ThumbsDown className="w-3 h-3 text-gray-400 hover:text-red-600" />
                      </Button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00B4D8] to-[#0077B6] flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-[#00B4D8] rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-[#00B4D8] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-[#00B4D8] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Questions */}
        {messages.length <= 1 && (
          <div className="px-6 py-3 border-t bg-white">
            <p className="text-xs text-gray-600 mb-2">أسئلة سريعة:</p>
            <div className="flex flex-wrap gap-2">
              {quickQuestions.map((question, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => handleSendMessage(question)}
                  className="text-xs hover:bg-[#00B4D8]/10 hover:border-[#00B4D8]"
                >
                  {question}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="p-4 border-t bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب رسالتك هنا..."
              className="flex-1 border-[#00B4D8]/30 focus:border-[#00B4D8]"
              disabled={loading}
            />
            <Button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] hover:from-[#0077B6] hover:to-[#03045E]"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}