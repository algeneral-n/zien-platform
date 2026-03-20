import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Users, AlertCircle, CheckCircle, Loader2, Eye, EyeOff, ExternalLink } from "lucide-react";

export default function CRMIntegrationDialog({ 
  open, 
  onOpenChange, 
  integration,
  onSave 
}) {
  const [loading, setLoading] = useState(false);
  const [showSecrets, setShowSecrets] = useState(false);
  const [config, setConfig] = useState({
    service: integration?.service || "hubspot",
    api_key: "",
    domain: "",
    client_id: "",
    client_secret: "",
    auto_sync: false,
    sync_interval: "daily",
    sync_direction: "bidirectional"
  });

  const handleSave = async () => {
    setLoading(true);
    try {
      await onSave({
        ...integration,
        status: 'active',
        config: config
      });
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to save integration:", error);
      alert("فشل حفظ الإعدادات");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Users className="w-6 h-6 text-purple-600" />
            إعداد تكامل CRM
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Service Selection */}
          <div>
            <Label>نظام CRM</Label>
            <Select value={config.service} onValueChange={(value) => setConfig({...config, service: value})}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hubspot">HubSpot</SelectItem>
                <SelectItem value="salesforce">Salesforce</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* API Keys */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>مفاتيح API</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowSecrets(!showSecrets)}
              >
                {showSecrets ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>

            {config.service === 'hubspot' && (
              <>
                <div>
                  <Label>HubSpot API Key</Label>
                  <Input
                    type={showSecrets ? "text" : "password"}
                    value={config.api_key}
                    onChange={(e) => setConfig({...config, api_key: e.target.value})}
                    placeholder="pat-na1-..."
                    className="mt-1 font-mono text-sm"
                  />
                </div>
              </>
            )}

            {config.service === 'salesforce' && (
              <>
                <div>
                  <Label>Instance Domain</Label>
                  <Input
                    value={config.domain}
                    onChange={(e) => setConfig({...config, domain: e.target.value})}
                    placeholder="yourcompany.my.salesforce.com"
                    className="mt-1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Client ID</Label>
                    <Input
                      type={showSecrets ? "text" : "password"}
                      value={config.client_id}
                      onChange={(e) => setConfig({...config, client_id: e.target.value})}
                      className="mt-1 font-mono text-sm"
                    />
                  </div>
                  <div>
                    <Label>Client Secret</Label>
                    <Input
                      type={showSecrets ? "text" : "password"}
                      value={config.client_secret}
                      onChange={(e) => setConfig({...config, client_secret: e.target.value})}
                      className="mt-1 font-mono text-sm"
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Sync Settings */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">إعدادات المزامنة</h3>
            
            <div className="flex items-center justify-between p-4 bg-purple-50 border border-purple-200 rounded-xl">
              <div>
                <Label className="text-base font-semibold">المزامنة التلقائية</Label>
                <p className="text-sm text-gray-600 mt-1">
                  مزامنة البيانات تلقائياً حسب الجدول المحدد
                </p>
              </div>
              <Switch
                checked={config.auto_sync}
                onCheckedChange={(checked) => setConfig({...config, auto_sync: checked})}
              />
            </div>

            {config.auto_sync && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>تكرار المزامنة</Label>
                  <Select value={config.sync_interval} onValueChange={(value) => setConfig({...config, sync_interval: value})}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">كل ساعة</SelectItem>
                      <SelectItem value="daily">يومياً</SelectItem>
                      <SelectItem value="weekly">أسبوعياً</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>اتجاه المزامنة</Label>
                  <Select value={config.sync_direction} onValueChange={(value) => setConfig({...config, sync_direction: value})}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="import">استيراد من CRM</SelectItem>
                      <SelectItem value="export">تصدير إلى CRM</SelectItem>
                      <SelectItem value="bidirectional">مزامنة ثنائية</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              تعليمات الإعداد:
            </h4>
            <ul className="text-sm text-blue-800 space-y-1">
              {config.service === 'hubspot' && (
                <>
                  <li>• احصل على Private App Access Token من HubSpot</li>
                  <li>• انتقل إلى Settings → Integrations → Private Apps</li>
                  <li>• أنشئ تطبيق جديد وفعّل صلاحيات CRM</li>
                  <li>• انسخ Access Token واستخدمه هنا</li>
                  <li className="mt-2">
                    <a 
                      href="https://developers.hubspot.com/docs/api/private-apps" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-700 hover:underline flex items-center gap-1"
                    >
                      اقرأ الدليل الكامل <ExternalLink className="w-3 h-3" />
                    </a>
                  </li>
                </>
              )}
              {config.service === 'salesforce' && (
                <>
                  <li>• أنشئ Connected App في Salesforce</li>
                  <li>• انتقل إلى Setup → App Manager → New Connected App</li>
                  <li>• فعّل OAuth Settings وحدد الصلاحيات المطلوبة</li>
                  <li>• احصل على Consumer Key (Client ID) و Consumer Secret</li>
                  <li className="mt-2">
                    <a 
                      href="https://help.salesforce.com/s/articleView?id=sf.connected_app_create.htm" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-700 hover:underline flex items-center gap-1"
                    >
                      اقرأ الدليل الكامل <ExternalLink className="w-3 h-3" />
                    </a>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Security Warning */}
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-red-800">
                <p className="font-semibold mb-1">تحذير أمني:</p>
                <p>جميع المفاتيح السرية يتم تشفيرها وتخزينها بشكل آمن. المزامنة الثنائية ستعدل البيانات في كلا النظامين.</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              إلغاء
            </Button>
            <Button
              onClick={handleSave}
              disabled={loading || !config.api_key && (!config.client_id || !config.client_secret)}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                  جاري الحفظ...
                </>
              ) : (
                "حفظ الإعدادات"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}