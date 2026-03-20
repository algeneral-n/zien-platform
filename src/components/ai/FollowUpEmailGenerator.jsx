import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Mail, Sparkles, Loader2, Send, Copy } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function FollowUpEmailGenerator({ currentLanguage = 'ar' }) {
  const [context, setContext] = useState("");
  const [clientName, setClientName] = useState("");
  const [emailType, setEmailType] = useState("meeting_followup");
  const [tone, setTone] = useState("professional");
  const [generatedEmail, setGeneratedEmail] = useState("");
  const [generating, setGenerating] = useState(false);

  const t = (ar, en) => currentLanguage === 'ar' ? ar : en;

  const generateEmail = async () => {
    if (!context) {
      toast.error(t('يرجى إدخال السياق', 'Please enter context'));
      return;
    }

    setGenerating(true);
    try {
      const emailTypes = {
        meeting_followup: t('متابعة اجتماع', 'Meeting Follow-up'),
        client_interaction: t('متابعة تفاعل مع عميل', 'Client Interaction Follow-up'),
        proposal: t('إرسال عرض', 'Proposal Submission'),
        reminder: t('تذكير', 'Reminder')
      };

      const tones = {
        professional: t('احترافي', 'Professional'),
        friendly: t('ودي', 'Friendly'),
        formal: t('رسمي', 'Formal'),
        casual: t('غير رسمي', 'Casual')
      };

      const prompt = currentLanguage === 'ar'
        ? `اكتب رسالة بريد إلكتروني ${tones[tone]} للمتابعة بناءً على المعلومات التالية:

نوع الرسالة: ${emailTypes[emailType]}
اسم المستلم: ${clientName || 'العميل'}

السياق:
${context}

يجب أن تكون الرسالة:
- واضحة ومباشرة
- ${tones[tone]} في الأسلوب
- تتضمن تحية وخاتمة مناسبة
- تحتوي على دعوة للإجراء إذا لزم الأمر

اكتب الرسالة مباشرة دون مقدمات.`
        : `Write a ${tones[tone]} follow-up email based on the following information:

Email Type: ${emailTypes[emailType]}
Recipient Name: ${clientName || 'Client'}

Context:
${context}

The email should:
- Be clear and direct
- Use a ${tones[tone]} tone
- Include appropriate greeting and closing
- Contain a call-to-action if needed

Write the email directly without preamble.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt
      });

      setGeneratedEmail(result);
      toast.success(t('تم إنشاء الرسالة', 'Email generated'));
    } catch (error) {
      console.error('Email generation error:', error);
      toast.error(t('فشل إنشاء الرسالة', 'Failed to generate email'));
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedEmail);
    toast.success(t('تم النسخ', 'Copied to clipboard'));
  };

  return (
    <Card className="border-green-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-green-900">
          <Mail className="w-6 h-6 text-green-600" />
          {t('مولد رسائل المتابعة', 'Follow-up Email Generator')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>{t('اسم المستلم', 'Recipient Name')}</Label>
            <Input
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder={t('اسم العميل', 'Client name')}
              className="mt-1"
            />
          </div>
          <div>
            <Label>{t('نوع الرسالة', 'Email Type')}</Label>
            <Select value={emailType} onValueChange={setEmailType}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="meeting_followup">{t('متابعة اجتماع', 'Meeting Follow-up')}</SelectItem>
                <SelectItem value="client_interaction">{t('متابعة عميل', 'Client Follow-up')}</SelectItem>
                <SelectItem value="proposal">{t('إرسال عرض', 'Proposal')}</SelectItem>
                <SelectItem value="reminder">{t('تذكير', 'Reminder')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label>{t('النبرة', 'Tone')}</Label>
          <Select value={tone} onValueChange={setTone}>
            <SelectTrigger className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="professional">{t('احترافي', 'Professional')}</SelectItem>
              <SelectItem value="friendly">{t('ودي', 'Friendly')}</SelectItem>
              <SelectItem value="formal">{t('رسمي', 'Formal')}</SelectItem>
              <SelectItem value="casual">{t('غير رسمي', 'Casual')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>{t('السياق أو الملاحظات', 'Context or Notes')}</Label>
          <Textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder={t('صف ما تم مناقشته أو ما تريد تضمينه في الرسالة...', 'Describe what was discussed or what you want to include...')}
            className="mt-1 min-h-[150px]"
          />
        </div>

        <Button
          onClick={generateEmail}
          disabled={generating || !context}
          className="w-full bg-gradient-to-r from-green-500 to-emerald-600"
        >
          {generating ? (
            <>
              <Loader2 className="w-5 h-5 ml-2 animate-spin" />
              {t('جاري الإنشاء...', 'Generating...')}
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 ml-2" />
              {t('إنشاء الرسالة', 'Generate Email')}
            </>
          )}
        </Button>

        {generatedEmail && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3 pt-4 border-t"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-gray-900">{t('الرسالة المقترحة', 'Generated Email')}</h4>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyToClipboard}
                >
                  <Copy className="w-4 h-4 ml-2" />
                  {t('نسخ', 'Copy')}
                </Button>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">
                {generatedEmail}
              </pre>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}