import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, CheckCircle, AlertCircle, Send, Settings } from "lucide-react";
import { toast } from "sonner";
import { hapticSuccess, hapticError } from "../utils/hapticFeedback";

export default function SlackIntegration({ companyId }) {
  const [webhookUrl, setWebhookUrl] = useState("");
  const [testMessage, setTestMessage] = useState("مرحباً من ZIEN Platform! 🎉");
  const [notifications, setNotifications] = useState({
    invoices: true,
    payments: true,
    contracts: true,
    employees: false,
    projects: true,
    rare_alerts: true
  });

  const { data: integration } = useQuery({
    queryKey: ['slack_integration', companyId],
    queryFn: async () => {
      const integrations = await base44.entities.Integration.filter({ 
        company_id: companyId,
        service_name: 'slack'
      });
      return integrations[0];
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (integration) {
        return base44.entities.Integration.update(integration.id, data);
      }
      return base44.entities.Integration.create({
        company_id: companyId,
        service_name: 'slack',
        ...data
      });
    },
    onSuccess: () => {
      hapticSuccess();
      toast.success("تم حفظ إعدادات Slack بنجاح");
    }
  });

  const testMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: testMessage,
          username: 'ZIEN Platform',
          icon_emoji: ':rocket:'
        })
      });
      if (!response.ok) throw new Error('فشل إرسال الرسالة');
      return response;
    },
    onSuccess: () => {
      hapticSuccess();
      toast.success("تم إرسال رسالة اختبار بنجاح إلى Slack");
    },
    onError: () => {
      hapticError();
      toast.error("فشل إرسال الرسالة. تحقق من رابط Webhook");
    }
  });

  const handleSave = () => {
    saveMutation.mutate({
      webhook_url: webhookUrl,
      config: { notifications },
      is_active: true
    });
  };

  React.useEffect(() => {
    if (integration) {
      setWebhookUrl(integration.webhook_url || "");
      setNotifications(integration.config?.notifications || notifications);
    }
  }, [integration]);

  return (
    <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-purple-600" />
          <span>تكامل Slack</span>
          {integration?.is_active && (
            <Badge className="bg-green-100 text-green-700">
              <CheckCircle className="w-3 h-3 mr-1" />
              متصل
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
          <p className="font-semibold text-blue-900 mb-2">كيفية الإعداد:</p>
          <ol className="list-decimal mr-5 space-y-1 text-blue-800">
            <li>انتقل إلى Slack Workspace</li>
            <li>اذهب إلى: Settings → Manage Apps → Custom Integrations</li>
            <li>اختر Incoming Webhooks وأنشئ webhook جديد</li>
            <li>انسخ رابط الـ Webhook URL وألصقه أدناه</li>
          </ol>
        </div>

        <div>
          <Label>رابط Slack Webhook URL</Label>
          <Input
            type="url"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="https://hooks.slack.com/services/..."
            className="mt-2"
          />
        </div>

        <div>
          <Label className="mb-4 block text-lg font-bold">
            <Settings className="w-5 h-5 inline mr-2" />
            الإشعارات المفعلة
          </Label>
          <div className="space-y-3 bg-white rounded-lg p-4 border">
            {[
              { key: 'invoices', label: 'الفواتير الجديدة', icon: '📄' },
              { key: 'payments', label: 'المدفوعات المستلمة', icon: '💰' },
              { key: 'contracts', label: 'العقود الجديدة', icon: '📝' },
              { key: 'employees', label: 'الموظفين الجدد', icon: '👥' },
              { key: 'projects', label: 'تحديثات المشاريع', icon: '📊' },
              { key: 'rare_alerts', label: 'تنبيهات RARE الحرجة', icon: '🤖' }
            ].map(({ key, label, icon }) => (
              <div key={key} className="flex items-center justify-between">
                <Label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-xl">{icon}</span>
                  <span>{label}</span>
                </Label>
                <Switch
                  checked={notifications[key]}
                  onCheckedChange={(checked) => 
                    setNotifications({ ...notifications, [key]: checked })
                  }
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <Label>رسالة اختبار</Label>
          <div className="flex gap-2 mt-2">
            <Input
              value={testMessage}
              onChange={(e) => setTestMessage(e.target.value)}
              placeholder="اكتب رسالة تجريبية..."
            />
            <Button
              onClick={() => testMutation.mutate()}
              disabled={!webhookUrl || testMutation.isPending}
              variant="outline"
              className="whitespace-nowrap"
            >
              <Send className="w-4 h-4 ml-2" />
              إرسال
            </Button>
          </div>
        </div>

        <Button
          onClick={handleSave}
          disabled={!webhookUrl || saveMutation.isPending}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
        >
          {saveMutation.isPending ? "جاري الحفظ..." : "حفظ الإعدادات"}
        </Button>
      </CardContent>
    </Card>
  );
}