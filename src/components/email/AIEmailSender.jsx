import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Mail, Sparkles, Send, Loader2, Clock, 
  CheckCircle, XCircle, Calendar, Zap,
  Eye, Edit, Trash2, Users
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AIEmailSender() {
  const [generating, setGenerating] = useState(false);
  const [formData, setFormData] = useState({
    recipient_email: "",
    recipient_name: "",
    template_type: "custom",
    subject: "",
    body: "",
    scheduled_for: "",
    priority: "medium"
  });

  const queryClient = useQueryClient();

  const { data: scheduledEmails } = useQuery({
    queryKey: ['scheduled_emails'],
    queryFn: () => base44.entities.ScheduledEmail.list('-created_date', 50),
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.ScheduledEmail.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled_emails'] });
      alert("تم جدولة البريد بنجاح!");
      resetForm();
    }
  });

  const sendNowMutation = useMutation({
    mutationFn: async (emailData) => {
      await base44.integrations.Core.SendEmail({
        to: emailData.recipient_email,
        subject: emailData.subject,
        body: emailData.body
      });
      return emailData;
    },
    onSuccess: () => {
      alert("تم الإرسال بنجاح!");
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.ScheduledEmail.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled_emails'] });
    }
  });

  const emailTemplates = [
    { 
      value: "invoice_reminder", 
      label: "تذكير بفاتورة",
      prompt: "اكتب بريد تذكير احترافي بفاتورة مستحقة الدفع"
    },
    { 
      value: "payment_confirmation", 
      label: "تأكيد دفعة",
      prompt: "اكتب بريد شكر وتأكيد استلام دفعة"
    },
    { 
      value: "subscription_renewal", 
      label: "تجديد اشتراك",
      prompt: "اكتب بريد تذكير بتجديد الاشتراك مع عرض خاص"
    },
    { 
      value: "welcome", 
      label: "ترحيب بعميل جديد",
      prompt: "اكتب بريد ترحيب دافئ لعميل جديد"
    },
    { 
      value: "upgrade_offer", 
      label: "عرض ترقية",
      prompt: "اكتب بريد مقنع لترقية الاشتراك مع ذكر الفوائد"
    },
    { 
      value: "churn_prevention", 
      label: "الحفاظ على العميل",
      prompt: "اكتب بريد للحفاظ على عميل قد يلغي اشتراكه"
    },
    { 
      value: "newsletter", 
      label: "نشرة إخبارية",
      prompt: "اكتب نشرة إخبارية بآخر التحديثات والميزات"
    },
    { 
      value: "custom", 
      label: "مخصص",
      prompt: ""
    }
  ];

  const generateWithAI = async () => {
    if (!formData.recipient_name) {
      alert("الرجاء إدخال اسم المستلم");
      return;
    }

    setGenerating(true);
    try {
      const template = emailTemplates.find(t => t.value === formData.template_type);
      
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت خبير في كتابة رسائل البريد الإلكتروني التسويقية والمهنية.

**نوع البريد:** ${template?.label || "مخصص"}
**اسم المستلم:** ${formData.recipient_name}
**التعليمات:** ${template?.prompt || "اكتب بريد احترافي"}

${formData.subject ? `**الموضوع المقترح:** ${formData.subject}` : ""}
${formData.body ? `**ملاحظات إضافية:** ${formData.body}` : ""}

**المطلوب:**
اكتب بريداً إلكترونياً احترافياً يتضمن:

1. **الموضوع (Subject):**
   - جذاب ومختصر (4-8 كلمات)
   - يشجع على الفتح
   - واضح ومباشر

2. **المحتوى (Body):**
   - تحية شخصية باسم المستلم
   - مقدمة قوية تجذب الانتباه
   - المحتوى الرئيسي (3-5 فقرات)
   - دعوة واضحة للإجراء (CTA)
   - خاتمة احترافية
   - التوقيع

**الأسلوب:**
- احترافي ودافئ
- استخدم emojis بحكمة (2-3 فقط)
- فقرات قصيرة سهلة القراءة
- أسلوب مقنع بدون ضغط

اكتب البريد الآن:`,
        response_json_schema: {
          type: "object",
          properties: {
            subject: { type: "string" },
            body: { type: "string" }
          }
        }
      });

      setFormData({
        ...formData,
        subject: response.subject,
        body: response.body
      });
    } catch (error) {
      alert("فشل توليد البريد");
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (formData.scheduled_for) {
      createMutation.mutate({
        ...formData,
        status: "pending",
        ai_generated: true
      });
    } else {
      sendNowMutation.mutate(formData);
    }
  };

  const resetForm = () => {
    setFormData({
      recipient_email: "",
      recipient_name: "",
      template_type: "custom",
      subject: "",
      body: "",
      scheduled_for: "",
      priority: "medium"
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/80 backdrop-blur-xl border-blue-100 shadow-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-6 h-6 text-blue-600" />
            إرسال بريد إلكتروني بالذكاء الاصطناعي
            <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
              <Sparkles className="w-3 h-3 ml-1" />
              AI Powered
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>اسم المستلم *</Label>
                <Input
                  value={formData.recipient_name}
                  onChange={(e) => setFormData({ ...formData, recipient_name: e.target.value })}
                  placeholder="أحمد محمد"
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label>بريد المستلم *</Label>
                <Input
                  type="email"
                  value={formData.recipient_email}
                  onChange={(e) => setFormData({ ...formData, recipient_email: e.target.value })}
                  placeholder="ahmad@example.com"
                  required
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>نوع القالب</Label>
                <Select
                  value={formData.template_type}
                  onValueChange={(value) => setFormData({ ...formData, template_type: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {emailTemplates.map((template) => (
                      <SelectItem key={template.value} value={template.value}>
                        {template.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>الأولوية</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value) => setFormData({ ...formData, priority: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">منخفضة</SelectItem>
                    <SelectItem value="medium">متوسطة</SelectItem>
                    <SelectItem value="high">عالية</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              type="button"
              onClick={generateWithAI}
              disabled={generating}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white"
            >
              {generating ? (
                <>
                  <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                  جاري التوليد بالذكاء الاصطناعي...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 ml-2" />
                  توليد بريد احترافي بالـ AI
                </>
              )}
            </Button>

            <div>
              <Label>الموضوع *</Label>
              <Input
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="موضوع البريد"
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label>المحتوى *</Label>
              <Textarea
                value={formData.body}
                onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                placeholder="محتوى البريد..."
                required
                rows={12}
                className="mt-1 font-sans"
              />
            </div>

            <div>
              <Label>جدولة الإرسال (اختياري)</Label>
              <Input
                type="datetime-local"
                value={formData.scheduled_for}
                onChange={(e) => setFormData({ ...formData, scheduled_for: e.target.value })}
                className="mt-1"
              />
              <p className="text-xs text-gray-500 mt-1">
                اتركه فارغاً للإرسال الفوري
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600"
              >
                {formData.scheduled_for ? (
                  <>
                    <Clock className="w-5 h-5 ml-2" />
                    جدولة الإرسال
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 ml-2" />
                    إرسال فوري
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                className="flex-1"
              >
                إعادة تعيين
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Scheduled Emails */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-6 h-6 text-orange-600" />
            الرسائل المجدولة ({scheduledEmails.filter(e => e.status === 'pending').length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {scheduledEmails.length === 0 ? (
            <div className="text-center py-12">
              <Mail className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">لا توجد رسائل مجدولة</p>
            </div>
          ) : (
            <div className="space-y-3">
              {scheduledEmails.map((email, index) => (
                <motion.div
                  key={email.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 bg-gray-50 rounded-xl border-2 border-gray-200 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-bold text-gray-900">{email.subject}</h4>
                        {email.ai_generated && (
                          <Badge className="bg-purple-100 text-purple-700">
                            <Sparkles className="w-3 h-3 ml-1" />
                            AI
                          </Badge>
                        )}
                        <Badge className={
                          email.status === "sent" ? "bg-green-100 text-green-700" :
                          email.status === "pending" ? "bg-orange-100 text-orange-700" :
                          email.status === "failed" ? "bg-red-100 text-red-700" :
                          "bg-gray-100 text-gray-700"
                        }>
                          {email.status === "sent" ? "مُرسل" :
                           email.status === "pending" ? "معلق" :
                           email.status === "failed" ? "فشل" :
                           "ملغى"}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        إلى: {email.recipient_name} ({email.recipient_email})
                      </p>
                      <p className="text-xs text-gray-500 flex items-center gap-2">
                        <Calendar className="w-3 h-3" />
                        {new Date(email.scheduled_for).toLocaleString('ar-SA')}
                      </p>
                    </div>
                    {email.status === "pending" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteMutation.mutate(email.id)}
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}