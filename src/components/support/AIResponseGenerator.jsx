import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Send, Copy, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export default function AIResponseGenerator({ ticket, onSend }) {
  const [response, setResponse] = useState("");
  const [generating, setGenerating] = useState(false);
  const [customizing, setCustomizing] = useState(false);

  const generateResponse = async () => {
    setGenerating(true);
    try {
      // Get knowledge base articles
      const articles = await base44.entities.KnowledgeBaseArticle.filter({ 
        is_published: true 
      });

      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت مساعد دعم فني محترف. اكتب رد على التذكرة التالية:

الموضوع: ${ticket.subject}
الوصف: ${ticket.description}
التصنيف: ${ticket.category}

المعرفة المتاحة:
${articles.slice(0, 5).map(a => `- ${a.title}: ${a.content.substring(0, 200)}...`).join('\n')}

اكتب رد احترافي باللغة العربية:
- كن ودوداً ومفيداً
- قدم خطوات واضحة
- اقترح حلول بديلة
- استخدم المعرفة المتاحة
- اختم بعرض المساعدة الإضافية`
      });

      setResponse(aiResponse);
    } catch (error) {
      toast.error('فشل إنشاء الرد');
    } finally {
      setGenerating(false);
    }
  };

  const sendResponse = async () => {
    try {
      // Send email to customer
      await base44.integrations.Core.SendEmail({
        to: ticket.user_email,
        subject: `رد على: ${ticket.subject}`,
        body: response
      });

      // Update ticket
      await base44.entities.SupportTicket.update(ticket.id, {
        status: 'waiting_response'
      });

      toast.success('تم إرسال الرد');
      onSend?.();
    } catch (error) {
      toast.error('فشل إرسال الرد');
    }
  };

  return (
    <Card className="border-2 border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Sparkles className="w-5 h-5 text-purple-600" />
          مساعد الردود AI
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!response ? (
          <Button 
            onClick={generateResponse} 
            disabled={generating}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-600"
          >
            {generating ? (
              <>
                <Sparkles className="w-4 h-4 ml-2 animate-spin" />
                جاري إنشاء الرد...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 ml-2" />
                إنشاء رد ذكي
              </>
            )}
          </Button>
        ) : (
          <div className="space-y-3">
            <Textarea
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              rows={8}
              className="text-sm"
            />
            <div className="flex gap-2">
              <Button
                onClick={sendResponse}
                className="flex-1 bg-blue-600"
              >
                <Send className="w-4 h-4 ml-2" />
                إرسال للعميل
              </Button>
              <Button
                onClick={() => {
                  navigator.clipboard.writeText(response);
                  toast.success('تم النسخ');
                }}
                variant="outline"
              >
                <Copy className="w-4 h-4" />
              </Button>
              <Button
                onClick={generateResponse}
                variant="outline"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}