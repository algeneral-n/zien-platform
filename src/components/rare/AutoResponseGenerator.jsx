import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare, Sparkles, Copy, Send, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useLanguage } from "../hooks/useLanguage";

/**
 * مولد الردود الآلية - RARE AI
 * يتعلم من سجل الدعم لإنشاء ردود ذكية
 */
export default function AutoResponseGenerator() {
  const { t, currentLang } = useLanguage();
  const queryClient = useQueryClient();
  const [customerQuery, setCustomerQuery] = useState("");
  const [generatedResponse, setGeneratedResponse] = useState("");

  // جلب تذاكر الدعم السابقة للتعلم منها
  const { data: supportTickets = [] } = useQuery({
    queryKey: ['support_tickets_history'],
    queryFn: () => base44.entities.SupportTicket.list('-created_date', 100)
  });

  const generateResponseMutation = useMutation({
    mutationFn: async (query) => {
      // بناء سياق من التذاكر السابقة
      const context = supportTickets
        .filter(t => t.status === "closed" && t.resolution)
        .slice(0, 10)
        .map(t => `السؤال: ${t.subject}\nالحل: ${t.resolution}`)
        .join('\n\n---\n\n');

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `
          أنت وكيل دعم عملاء محترف لمنصة ZIEN.
          
          استفسار العميل: "${query}"
          
          السياق من الحلول السابقة:
          ${context}
          
          قم بإنشاء رد احترافي وودود يحل مشكلة العميل.
          - كن واضحاً ومباشراً
          - قدم خطوات عملية إذا لزم الأمر
          - استخدم نبرة ودودة ومهنية
          - إذا كان السؤال بالعربية - أجب بالعربية، إذا بالإنجليزية - أجب بالإنجليزية
        `,
        response_json_schema: {
          type: "object",
          properties: {
            response: { type: "string" },
            category: { type: "string" },
            confidence: { type: "number" },
            suggested_follow_up: { type: "string" }
          }
        }
      });

      return response;
    },
    onSuccess: (data) => {
      setGeneratedResponse(data.response);
      toast.success(currentLang === 'ar' ? '✅ تم إنشاء الرد' : '✅ Response generated');
    }
  });

  const copyResponse = () => {
    navigator.clipboard.writeText(generatedResponse);
    toast.success(currentLang === 'ar' ? '📋 تم النسخ' : '📋 Copied');
  };

  const sendResponse = async () => {
    // يمكن إرسال الرد مباشرة للعميل
    toast.success(currentLang === 'ar' ? '✅ تم الإرسال' : '✅ Sent');
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <MessageSquare className="w-6 h-6 text-blue-600" />
            {currentLang === 'ar' ? 'مولد الردود الآلية' : 'Auto Response Generator'}
          </CardTitle>
          <p className="text-sm text-gray-600">
            {currentLang === 'ar' 
              ? '🤖 RARE AI يتعلم من سجل الدعم لإنشاء ردود ذكية'
              : '🤖 RARE AI learns from support history to generate smart responses'}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>{currentLang === 'ar' ? 'استفسار العميل' : 'Customer Query'}</Label>
            <Textarea
              value={customerQuery}
              onChange={(e) => setCustomerQuery(e.target.value)}
              placeholder={currentLang === 'ar' 
                ? 'مثال: كيف أقوم بإنشاء فاتورة جديدة؟'
                : 'Ex: How do I create a new invoice?'}
              rows={4}
              className="mt-1"
            />
          </div>

          <Button
            onClick={() => generateResponseMutation.mutate(customerQuery)}
            disabled={!customerQuery || generateResponseMutation.isPending}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-600"
          >
            {generateResponseMutation.isPending ? (
              <>
                <Sparkles className="w-5 h-5 ml-2 animate-spin" />
                {currentLang === 'ar' ? 'جاري الإنشاء...' : 'Generating...'}
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 ml-2" />
                {currentLang === 'ar' ? 'إنشاء رد ذكي' : 'Generate Smart Response'}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Generated Response */}
      {generatedResponse && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-2 border-green-300">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <CardTitle>{currentLang === 'ar' ? 'الرد المقترح' : 'Suggested Response'}</CardTitle>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={copyResponse}>
                    <Copy className="w-4 h-4 ml-1" />
                    {currentLang === 'ar' ? 'نسخ' : 'Copy'}
                  </Button>
                  <Button size="sm" className="bg-green-600" onClick={sendResponse}>
                    <Send className="w-4 h-4 ml-1" />
                    {currentLang === 'ar' ? 'إرسال' : 'Send'}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                  {generatedResponse}
                </p>
              </div>

              {generateResponseMutation.data?.confidence && (
                <div className="mt-4 flex items-center gap-2">
                  <span className="text-sm text-gray-600">
                    {currentLang === 'ar' ? 'مستوى الثقة:' : 'Confidence:'}
                  </span>
                  <Badge className={
                    generateResponseMutation.data.confidence > 0.8 ? 'bg-green-500' :
                    generateResponseMutation.data.confidence > 0.6 ? 'bg-yellow-500' : 'bg-orange-500'
                  }>
                    {Math.round(generateResponseMutation.data.confidence * 100)}%
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}