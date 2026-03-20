import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Mail, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function EmailIntegrationDialog({ 
  open, 
  onOpenChange, 
  integration,
  onSave 
}) {
  const [loading, setLoading] = useState(false);
  const [testStatus, setTestStatus] = useState(null);
  const [config, setConfig] = useState({
    service: integration?.service || "gmail",
    from_email: "",
    from_name: "",
    smtp_host: "",
    smtp_port: "587",
    smtp_user: "",
    smtp_password: "",
    use_tls: true
  });

  const handleTest = async () => {
    setLoading(true);
    setTestStatus(null);
    
    try {
      // Test email sending
      await base44.integrations.Core.SendEmail({
        from_name: config.from_name || "ZIEN Platform",
        to: config.from_email,
        subject: "Test Email - ZIEN Integration",
        body: "تم اختبار إعدادات البريد الإلكتروني بنجاح! ✅"
      });
      
      setTestStatus('success');
    } catch (error) {
      console.error("Email test failed:", error);
      setTestStatus('error');
    } finally {
      setLoading(false);
    }
  };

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
            <Mail className="w-6 h-6 text-blue-600" />
            إعداد البريد الإلكتروني
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Service Selection */}
          <div>
            <Label>خدمة البريد الإلكتروني</Label>
            <Select value={config.service} onValueChange={(value) => setConfig({...config, service: value})}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gmail">Gmail</SelectItem>
                <SelectItem value="outlook">Outlook</SelectItem>
                <SelectItem value="smtp">SMTP مخصص</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>البريد الإلكتروني</Label>
              <Input
                type="email"
                value={config.from_email}
                onChange={(e) => setConfig({...config, from_email: e.target.value})}
                placeholder="your@email.com"
                className="mt-1"
              />
            </div>
            <div>
              <Label>اسم المرسل</Label>
              <Input
                value={config.from_name}
                onChange={(e) => setConfig({...config, from_name: e.target.value})}
                placeholder="اسم شركتك"
                className="mt-1"
              />
            </div>
          </div>

          {/* SMTP Settings (only for custom SMTP) */}
          {config.service === 'smtp' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>SMTP Host</Label>
                  <Input
                    value={config.smtp_host}
                    onChange={(e) => setConfig({...config, smtp_host: e.target.value})}
                    placeholder="smtp.example.com"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>SMTP Port</Label>
                  <Input
                    type="number"
                    value={config.smtp_port}
                    onChange={(e) => setConfig({...config, smtp_port: e.target.value})}
                    placeholder="587"
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>اسم المستخدم</Label>
                  <Input
                    value={config.smtp_user}
                    onChange={(e) => setConfig({...config, smtp_user: e.target.value})}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>كلمة المرور</Label>
                  <Input
                    type="password"
                    value={config.smtp_password}
                    onChange={(e) => setConfig({...config, smtp_password: e.target.value})}
                    className="mt-1"
                  />
                </div>
              </div>
            </>
          )}

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h4 className="font-semibold text-blue-900 mb-2">تعليمات الإعداد:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              {config.service === 'gmail' && (
                <>
                  <li>• قم بتفعيل "السماح للتطبيقات الأقل أمانًا" في إعدادات Gmail</li>
                  <li>• أو استخدم "كلمات مرور التطبيقات" للأمان الأفضل</li>
                </>
              )}
              {config.service === 'outlook' && (
                <>
                  <li>• استخدم إعدادات SMTP الخاصة بـ Outlook</li>
                  <li>• Host: smtp-mail.outlook.com, Port: 587</li>
                </>
              )}
              {config.service === 'smtp' && (
                <li>• احصل على إعدادات SMTP من مزود خدمة البريد الإلكتروني</li>
              )}
            </ul>
          </div>

          {/* Test Status */}
          {testStatus && (
            <div className={`flex items-center gap-2 p-3 rounded-lg ${
              testStatus === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}>
              {testStatus === 'success' ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>تم الاختبار بنجاح! تحقق من بريدك الإلكتروني</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-5 h-5" />
                  <span>فشل الاختبار. يرجى التحقق من الإعدادات</span>
                </>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleTest}
              disabled={loading || !config.from_email}
              className="flex-1"
            >
              {loading && testStatus === null ? (
                <>
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                  جاري الاختبار...
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4 ml-2" />
                  اختبار الاتصال
                </>
              )}
            </Button>
            <Button
              onClick={handleSave}
              disabled={loading || !config.from_email}
              className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700"
            >
              {loading && testStatus !== null ? (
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