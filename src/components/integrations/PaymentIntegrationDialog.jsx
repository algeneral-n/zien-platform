import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreditCard, AlertCircle, CheckCircle, Loader2, Eye, EyeOff } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function PaymentIntegrationDialog({ 
  open, 
  onOpenChange, 
  integration,
  onSave 
}) {
  const [loading, setLoading] = useState(false);
  const [showSecrets, setShowSecrets] = useState(false);
  const [config, setConfig] = useState({
    service: integration?.service || "stripe",
    api_key: "",
    secret_key: "",
    webhook_secret: "",
    test_mode: true,
    currency: "AED",
    auto_capture: true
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
            <CreditCard className="w-6 h-6 text-green-600" />
            إعداد بوابة الدفع
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Service Selection */}
          <div>
            <Label>بوابة الدفع</Label>
            <Select value={config.service} onValueChange={(value) => setConfig({...config, service: value})}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="stripe">Stripe</SelectItem>
                <SelectItem value="paypal">PayPal</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Test Mode Toggle */}
          <div className="flex items-center justify-between p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <div>
              <Label className="text-base font-semibold">وضع الاختبار</Label>
              <p className="text-sm text-gray-600 mt-1">
                استخدم مفاتيح الاختبار للتجربة بدون معاملات حقيقية
              </p>
            </div>
            <Switch
              checked={config.test_mode}
              onCheckedChange={(checked) => setConfig({...config, test_mode: checked})}
            />
          </div>

          {/* API Keys */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>المفاتيح السرية</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowSecrets(!showSecrets)}
              >
                {showSecrets ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>

            <div>
              <Label>
                {config.service === 'stripe' ? 'Publishable Key' : 'Client ID'}
              </Label>
              <Input
                type={showSecrets ? "text" : "password"}
                value={config.api_key}
                onChange={(e) => setConfig({...config, api_key: e.target.value})}
                placeholder={config.test_mode ? "pk_test_..." : "pk_live_..."}
                className="mt-1 font-mono text-sm"
              />
            </div>

            <div>
              <Label>
                {config.service === 'stripe' ? 'Secret Key' : 'Secret'}
              </Label>
              <Input
                type={showSecrets ? "text" : "password"}
                value={config.secret_key}
                onChange={(e) => setConfig({...config, secret_key: e.target.value})}
                placeholder={config.test_mode ? "sk_test_..." : "sk_live_..."}
                className="mt-1 font-mono text-sm"
              />
            </div>

            {config.service === 'stripe' && (
              <div>
                <Label>Webhook Secret (اختياري)</Label>
                <Input
                  type={showSecrets ? "text" : "password"}
                  value={config.webhook_secret}
                  onChange={(e) => setConfig({...config, webhook_secret: e.target.value})}
                  placeholder="whsec_..."
                  className="mt-1 font-mono text-sm"
                />
              </div>
            )}
          </div>

          {/* Settings */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>العملة الافتراضية</Label>
              <Select value={config.currency} onValueChange={(value) => setConfig({...config, currency: value})}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AED">درهم (AED)</SelectItem>
                  <SelectItem value="USD">دولار (USD)</SelectItem>
                  <SelectItem value="EUR">يورو (EUR)</SelectItem>
                  <SelectItem value="SAR">ريال (SAR)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <Label className="text-sm">استلام تلقائي</Label>
              <Switch
                checked={config.auto_capture}
                onCheckedChange={(checked) => setConfig({...config, auto_capture: checked})}
              />
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              تعليمات الإعداد:
            </h4>
            <ul className="text-sm text-blue-800 space-y-1">
              {config.service === 'stripe' && (
                <>
                  <li>• احصل على المفاتيح من لوحة تحكم Stripe</li>
                  <li>• استخدم مفاتيح الاختبار للتجربة أولاً</li>
                  <li>• قم بإعداد Webhook لتلقي التحديثات التلقائية</li>
                  <li>• Webhook URL: https://your-domain.com/api/webhooks/stripe</li>
                </>
              )}
              {config.service === 'paypal' && (
                <>
                  <li>• احصل على المفاتيح من PayPal Developer Dashboard</li>
                  <li>• استخدم Sandbox للاختبار</li>
                  <li>• قم بإعداد IPN للإشعارات</li>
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
                <p>جميع المفاتيح السرية يتم تشفيرها وتخزينها بشكل آمن. لا تشارك مفاتيحك مع أي شخص.</p>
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
              disabled={loading || !config.api_key || !config.secret_key}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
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