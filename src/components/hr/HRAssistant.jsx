import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Bot, Send, Loader2, Sparkles, Shield, TrendingUp, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function HRAssistant({ companyId }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "مرحباً! أنا مساعد الموارد البشرية الذكي. يمكنني مساعدتك في:\n\n📊 تحليل بيانات الموظفين\n💰 حساب الرواتب والبدلات\n📅 إدارة الإجازات\n🔒 ضمان الامتثال للوائح\n📈 تقديم توصيات لتحسين الأداء\n\nكيف يمكنني مساعدتك اليوم؟"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const quickActions = [
    { label: "تحليل أداء الموظفين", icon: TrendingUp, prompt: "قدم لي تحليل شامل لأداء الموظفين وتوصيات للتحسين" },
    { label: "فحص الامتثال", icon: Shield, prompt: "تحقق من امتثال سياسات الموارد البشرية للوائح العمل في الإمارات" },
    { label: "تقرير الحضور", icon: Users, prompt: "أعطني ملخص عن معدلات الحضور والغياب للشهر الحالي" }
  ];

  const handleSend = async (prompt = input) => {
    if (!prompt.trim()) return;

    const userMessage = { role: "user", content: prompt };
    setMessages([...messages, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت مساعد موارد بشرية خبير. السياق: نظام HR لشركة في الإمارات.
        
سؤال المستخدم: ${prompt}

قدم إجابة مفصلة ومهنية مع توصيات عملية.`,
        add_context_from_internet: false
      });

      const assistantMessage = { role: "assistant", content: response };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage = { role: "assistant", content: "عذراً، حدث خطأ. حاول مرة أخرى." };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="w-6 h-6 text-purple-600" />
          مساعد الموارد البشرية AI
          <Badge className="bg-purple-100 text-purple-700">
            <Sparkles className="w-3 h-3 ml-1" />
            مدعوم بالذكاء الاصطناعي
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Button
                key={index}
                variant="outline"
                onClick={() => handleSend(action.prompt)}
                className="h-auto py-4 flex-col gap-2 hover:bg-purple-50 hover:border-purple-300"
              >
                <Icon className="w-5 h-5 text-purple-600" />
                <span className="text-xs">{action.label}</span>
              </Button>
            );
          })}
        </div>

        {/* Chat Messages */}
        <div className="bg-gray-50 rounded-xl p-4 h-96 overflow-y-auto space-y-4">
          <AnimatePresence>
            {messages.map((msg, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === "user" ? "justify-start" : "justify-end"}`}
              >
                <div className={`max-w-[80%] rounded-2xl p-4 ${
                  msg.role === "user"
                    ? "bg-indigo-600 text-white"
                    : "bg-white border-2 border-purple-200 text-gray-900"
                }`}>
                  {msg.role === "assistant" && (
                    <div className="flex items-center gap-2 mb-2">
                      <Bot className="w-4 h-4 text-purple-600" />
                      <span className="text-xs font-semibold text-purple-600">مساعد HR</span>
                    </div>
                  )}
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {loading && (
            <div className="flex justify-end">
              <div className="bg-white border-2 border-purple-200 rounded-2xl p-4">
                <Loader2 className="w-5 h-5 text-purple-600 animate-spin" />
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSend()}
            placeholder="اسأل عن أي شيء متعلق بالموارد البشرية..."
            disabled={loading}
          />
          <Button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="bg-gradient-to-r from-indigo-600 to-purple-600"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}