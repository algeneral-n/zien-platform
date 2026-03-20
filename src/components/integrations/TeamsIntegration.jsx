import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MessageSquare, CheckCircle, AlertCircle, Settings, Send } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export default function TeamsIntegration({ companyId }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [channelName, setChannelName] = useState("");
  const [testMessage, setTestMessage] = useState("");
  const [status, setStatus] = useState("inactive");
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      return base44.entities.Integration.create({
        company_id: companyId,
        integration_type: "teams",
        service_name: "microsoft_teams",
        status: "active",
        config: data
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
      setStatus("active");
      toast.success("تم ربط Microsoft Teams بنجاح");
      setDialogOpen(false);
    }
  });

  const testMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          "@type": "MessageCard",
          "@context": "http://schema.org/extensions",
          "summary": "Test from ZIEN",
          "themeColor": "00B4D8",
          "title": "🎉 اختبار من ZIEN",
          "sections": [{
            "text": testMessage || "هذه رسالة اختبارية من منصة ZIEN"
          }]
        })
      });

      if (!response.ok) throw new Error('Failed to send');
      return response;
    },
    onSuccess: () => {
      toast.success("تم إرسال الرسالة إلى Teams بنجاح");
      setTestMessage("");
    },
    onError: () => {
      toast.error("فشل الإرسال - تحقق من الرابط");
    }
  });

  const handleSave = () => {
    if (!webhookUrl) {
      toast.error("يرجى إدخال رابط Webhook");
      return;
    }

    saveMutation.mutate({
      webhook_url: webhookUrl,
      channel_name: channelName
    });
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-white border-slate-200 hover:shadow-xl transition-all">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#5558AF] to-[#464EB8] rounded-xl flex items-center justify-center">
                  <MessageSquare className="w-7 h-7 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg">Microsoft Teams</CardTitle>
                  <p className="text-xs text-gray-500">تواصل جماعي</p>
                </div>
              </div>
              <Badge className={status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
                {status === 'active' ? (
                  <><CheckCircle className="w-3 h-3 ml-1" /> متصل</>
                ) : (
                  <><AlertCircle className="w-3 h-3 ml-1" /> غير متصل</>
                )}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              أرسل إشعارات فورية لفريقك عند إصدار الفواتير، استلام المدفوعات، ومتابعة المشاريع
            </p>
            <div className="flex gap-2">
              <Button
                onClick={() => setDialogOpen(true)}
                variant="outline"
                size="sm"
                className="flex-1 border-[#5558AF] text-[#5558AF] hover:bg-[#5558AF]/10"
              >
                <Settings className="w-4 h-4 ml-1" />
                إعداد
              </Button>
              {status === 'active' && (
                <Button
                  onClick={() => setDialogOpen(true)}
                  size="sm"
                  className="flex-1 bg-[#5558AF] hover:bg-[#464EB8]"
                >
                  <Send className="w-4 h-4 ml-1" />
                  اختبار
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-[#5558AF]" />
              إعداد Microsoft Teams
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
              <h4 className="font-bold text-blue-900 mb-2">📌 كيفية الحصول على Webhook:</h4>
              <ol className="space-y-1 text-blue-800 text-xs">
                <li>1. افتح Microsoft Teams</li>
                <li>2. اختر القناة المطلوبة</li>
                <li>3. اضغط ••• ثم Connectors</li>
                <li>4. ابحث عن "Incoming Webhook"</li>
                <li>5. انسخ الرابط والصقه هنا</li>
              </ol>
            </div>

            <div className="space-y-2">
              <Label>اسم القناة (اختياري)</Label>
              <Input
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                placeholder="مثال: إشعارات الفواتير"
              />
            </div>

            <div className="space-y-2">
              <Label>رابط Webhook *</Label>
              <Input
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://outlook.office.com/webhook/..."
                type="url"
              />
            </div>

            {status === 'active' && (
              <div className="space-y-2">
                <Label>رسالة اختبار</Label>
                <Input
                  value={testMessage}
                  onChange={(e) => setTestMessage(e.target.value)}
                  placeholder="اكتب رسالة للاختبار"
                />
              </div>
            )}

            <div className="flex gap-2">
              <Button
                onClick={handleSave}
                disabled={saveMutation.isPending}
                className="flex-1 bg-[#5558AF] hover:bg-[#464EB8]"
              >
                {saveMutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
              </Button>
              {status === 'active' && webhookUrl && (
                <Button
                  onClick={() => testMutation.mutate()}
                  disabled={testMutation.isPending}
                  variant="outline"
                  className="flex-1"
                >
                  <Send className="w-4 h-4 ml-1" />
                  {testMutation.isPending ? 'جاري الإرسال...' : 'اختبار'}
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}