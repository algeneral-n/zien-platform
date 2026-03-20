import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Bot, Send, Loader2, Sparkles, FileText, Upload, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";

/**
 * RARE Assistant - المساعد الذكي المحدود
 * متاح لكل المستخدمين - فقط للرسائل والمساعدة وتحليل الملفات
 * بدون صلاحيات إدارية أو مراقبة
 */

export default function RAREAssistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadUser();
    setMessages([{
      role: "assistant",
      content: "👋 مرحباً! أنا RARE - مساعدك الذكي\n\nيمكنني مساعدتك في:\n- 💬 الإجابة على الأسئلة\n- 📄 تحليل المستندات والملفات\n- ✍️ كتابة المحتوى والنصوص\n- 📊 تحليل البيانات\n\nكيف يمكنني مساعدتك اليوم؟"
    }]);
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

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setLoading(true);
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setUploadedFile({ name: file.name, url: file_url });
      setMessages(prev => [...prev, {
        role: "system",
        content: `📎 تم رفع الملف: ${file.name}`
      }]);
      setLoading(false);
    } catch (error) {
      console.error("Upload error:", error);
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() && !uploadedFile) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);

    try {
      const prompt = uploadedFile 
        ? `المستخدم أرفق ملف: ${uploadedFile.name}\nالسؤال: ${userMessage}\n\nقم بتحليل الملف والإجابة على السؤال.`
        : userMessage;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت RARE Assistant - مساعد ذكي محدود الصلاحيات.
صلاحياتك:
- الإجابة على الأسئلة
- تحليل الملفات والمستندات
- المساعدة في كتابة المحتوى
- تقديم التحليلات البسيطة

ممنوع عليك:
- تنفيذ عمليات إدارية
- الوصول لبيانات الشركات الأخرى
- تعديل الصلاحيات أو المستخدمين

سؤال المستخدم: ${prompt}

أجب بشكل مفيد ومختصر:`,
        file_urls: uploadedFile ? [uploadedFile.url] : undefined
      });

      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: response 
      }]);
      
      setUploadedFile(null);
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "عذراً، حدث خطأ في معالجة طلبك. حاول مرة أخرى." 
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4" dir="rtl">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-600 to-pink-600 border-none text-white">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <Bot className="w-7 h-7" />
            </div>
            <div>
              <CardTitle className="text-white">RARE Assistant</CardTitle>
              <p className="text-white/90 text-sm">مساعدك الذكي للرسائل والتحليل</p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-bold mb-1">💡 ما يمكنني فعله:</p>
            <ul className="space-y-1 mr-4">
              <li>• الإجابة على أسئلتك</li>
              <li>• تحليل المستندات والملفات</li>
              <li>• المساعدة في كتابة المحتوى</li>
              <li>• تقديم التحليلات والإحصائيات</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <Card className="h-[500px] flex flex-col">
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
          <AnimatePresence>
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[80%] rounded-2xl p-4 ${
                  msg.role === "user" 
                    ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white" 
                    : msg.role === "system"
                    ? "bg-gray-100 text-gray-700 text-sm"
                    : "bg-gradient-to-r from-purple-50 to-pink-50 text-gray-900"
                }`}>
                  {msg.role === "assistant" ? (
                    <ReactMarkdown className="prose prose-sm max-w-none">
                      {msg.content}
                    </ReactMarkdown>
                  ) : (
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {loading && (
            <div className="flex justify-start">
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-4">
                <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </CardContent>

        {/* Input Area */}
        <div className="border-t p-4 space-y-2">
          {uploadedFile && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-2 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-blue-900">
                <FileText className="w-4 h-4" />
                <span>{uploadedFile.name}</span>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setUploadedFile(null)}
                className="text-red-600"
              >
                ✕
              </Button>
            </div>
          )}
          
          <div className="flex gap-2">
            <label className="cursor-pointer">
              <input
                type="file"
                className="hidden"
                onChange={handleFileUpload}
                accept=".pdf,.doc,.docx,.txt,.csv,.xlsx,.png,.jpg,.jpeg"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="border-blue-300"
                asChild
              >
                <span>
                  <Upload className="w-5 h-5 text-blue-600" />
                </span>
              </Button>
            </label>
            
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              placeholder="اكتب رسالتك هنا..."
              className="flex-1"
            />
            
            <Button
              onClick={handleSend}
              disabled={loading || (!input.trim() && !uploadedFile)}
              className="bg-gradient-to-r from-purple-600 to-pink-600"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Security Notice */}
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
        <p className="text-xs text-gray-600 text-center">
          🔒 محمي بواسطة RARE AI - جميع المحادثات آمنة ومشفرة
        </p>
      </div>
    </div>
  );
}