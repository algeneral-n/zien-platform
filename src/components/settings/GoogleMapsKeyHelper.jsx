import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Key, ExternalLink, CheckCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";

export default function GoogleMapsKeyHelper() {
  const [sending, setSending] = useState(false);

  const sendInstructions = async () => {
    setSending(true);
    try {
      const response = await base44.functions.invoke('sendGoogleMapsKeyInstructions', {});
      toast.success(response.data.message);
    } catch (error) {
      toast.error('فشل إرسال التعليمات');
    } finally {
      setSending(false);
    }
  };

  return (
    <Card className="border-2 border-blue-200">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50">
        <CardTitle className="flex items-center gap-2">
          <Key className="w-6 h-6 text-blue-600" />
          Google Maps API Key
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div className="space-y-3">
          <h3 className="font-bold text-gray-900">خطوات الحصول على المفتاح:</h3>
          
          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
            <li>انتقل إلى Google Cloud Console</li>
            <li>أنشئ مشروع جديد</li>
            <li>فعّل Maps JavaScript API</li>
            <li>أنشئ API Credentials</li>
            <li>انسخ المفتاح</li>
            <li>ضعه في Settings → Secrets</li>
          </ol>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={sendInstructions}
            disabled={sending}
            className="bg-blue-600 hover:bg-blue-700 flex-1"
          >
            <Mail className="w-4 h-4 ml-2" />
            {sending ? 'جاري الإرسال...' : 'أرسل التعليمات لبريدي'}
          </Button>
          
          <Button
            variant="outline"
            onClick={() => window.open('https://console.cloud.google.com/', '_blank')}
          >
            <ExternalLink className="w-4 h-4 ml-2" />
            افتح Console
          </Button>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <p className="text-xs text-amber-800">
            ⚠️ تأكد من تفعيل Billing في Google Cloud (مجاني حتى 200$ شهرياً)
          </p>
        </div>
      </CardContent>
    </Card>
  );
}