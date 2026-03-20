import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Save, Link as LinkIcon } from "lucide-react";

export default function CalendarIntegrationDialog({ open, onOpenChange, integration, onSave }) {
  const [config, setConfig] = useState({
    api_key: "",
    client_id: "",
    client_secret: "",
    calendar_id: "",
    sync_direction: "bidirectional",
    auto_sync: true,
    sync_interval: "15"
  });

  const handleSave = () => {
    onSave({
      ...integration,
      status: "active",
      config: JSON.stringify(config)
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-6 h-6 text-[#00B4D8]" />
            إعداد تكامل {integration?.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-cyan-50 border border-[#00B4D8]/30 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              📅 قم بربط تقويم {integration?.name} لمزامنة المواعيد والمهام تلقائياً
            </p>
          </div>

          <div>
            <Label>معرف العميل (Client ID) *</Label>
            <Input
              value={config.client_id}
              onChange={(e) => setConfig({ ...config, client_id: e.target.value })}
              placeholder="أدخل معرف العميل من Console"
              className="mt-1"
            />
          </div>

          <div>
            <Label>السر (Client Secret) *</Label>
            <Input
              type="password"
              value={config.client_secret}
              onChange={(e) => setConfig({ ...config, client_secret: e.target.value })}
              placeholder="أدخل السر من Console"
              className="mt-1"
            />
          </div>

          {integration?.id === 'google_calendar' && (
            <div>
              <Label>API Key</Label>
              <Input
                value={config.api_key}
                onChange={(e) => setConfig({ ...config, api_key: e.target.value })}
                placeholder="أدخل API Key من Google Cloud Console"
                className="mt-1"
              />
            </div>
          )}

          <div>
            <Label>معرف التقويم</Label>
            <Input
              value={config.calendar_id}
              onChange={(e) => setConfig({ ...config, calendar_id: e.target.value })}
              placeholder="primary أو معرف التقويم المخصص"
              className="mt-1"
            />
          </div>

          <div>
            <Label>اتجاه المزامنة</Label>
            <Select value={config.sync_direction} onValueChange={(value) => setConfig({ ...config, sync_direction: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="import">استيراد فقط (من التقويم إلى ZIEN)</SelectItem>
                <SelectItem value="export">تصدير فقط (من ZIEN إلى التقويم)</SelectItem>
                <SelectItem value="bidirectional">مزامنة ثنائية الاتجاه</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>فترة المزامنة التلقائية (بالدقائق)</Label>
            <Select value={config.sync_interval} onValueChange={(value) => setConfig({ ...config, sync_interval: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">كل 5 دقائق</SelectItem>
                <SelectItem value="15">كل 15 دقيقة</SelectItem>
                <SelectItem value="30">كل 30 دقيقة</SelectItem>
                <SelectItem value="60">كل ساعة</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="bg-cyan-50 border border-[#00B4D8]/30 rounded-lg p-4">
            <h4 className="font-bold text-gray-900 mb-2">📚 كيفية الحصول على البيانات:</h4>
            {integration?.id === 'google_calendar' ? (
              <ul className="text-sm text-gray-700 space-y-1">
                <li>1. اذهب إلى <a href="https://console.cloud.google.com" target="_blank" className="text-[#00B4D8] underline">Google Cloud Console</a></li>
                <li>2. أنشئ مشروع جديد أو اختر مشروع موجود</li>
                <li>3. فعّل Google Calendar API</li>
                <li>4. أنشئ OAuth 2.0 credentials</li>
                <li>5. انسخ Client ID و Client Secret</li>
              </ul>
            ) : (
              <ul className="text-sm text-gray-700 space-y-1">
                <li>1. اذهب إلى <a href="https://portal.azure.com" target="_blank" className="text-[#00B4D8] underline">Microsoft Azure Portal</a></li>
                <li>2. سجّل تطبيق جديد في Azure Active Directory</li>
                <li>3. أضف Microsoft Graph API permissions</li>
                <li>4. أنشئ Client Secret</li>
                <li>5. انسخ Application (client) ID و Client Secret</li>
              </ul>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleSave}
              disabled={!config.client_id || !config.client_secret}
              className="flex-1 bg-gradient-to-r from-[#00B4D8] to-[#0077B6] hover:from-[#0077B6] hover:to-[#1e3a8a] shadow-[0_2px_8px_rgba(0,0,0,0.15)]"
            >
              <Save className="w-4 h-4 ml-2" />
              حفظ وتفعيل
            </Button>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 border-slate-200"
            >
              إلغاء
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}