import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";
import { registerBiometricForUser } from "../auth/BiometricAuth";
import { 
  Fingerprint, Scan, CheckCircle, XCircle, 
  Trash2, Smartphone, AlertCircle, Shield 
} from "lucide-react";
import { motion } from "framer-motion";

export default function BiometricSettings({ user }) {
  const [isSupported, setIsSupported] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deviceType, setDeviceType] = useState(null);

  useEffect(() => {
    checkSupport();
    loadCredentials();
  }, [user]);

  const checkSupport = () => {
    const supported = window.PublicKeyCredential !== undefined &&
                     navigator.credentials !== undefined;
    setIsSupported(supported);

    const userAgent = navigator.userAgent.toLowerCase();
    if (userAgent.includes('iphone') || userAgent.includes('ipad')) {
      setDeviceType('face');
    } else if (userAgent.includes('android')) {
      setDeviceType('fingerprint');
    } else {
      setDeviceType('other');
    }

    const hasCredential = localStorage.getItem('biometric_credential_id');
    setIsEnabled(!!hasCredential);
  };

  const loadCredentials = async () => {
    if (!user) return;

    try {
      const userCredentials = await base44.entities.BiometricCredential.filter({
        user_email: user.email,
        is_active: true
      });
      setCredentials(userCredentials);
    } catch (error) {
      console.error("Error loading credentials:", error);
    }
  };

  const handleEnableBiometric = async () => {
    setLoading(true);
    try {
      const result = await registerBiometricForUser(user.email);
      
      if (result.success) {
        setIsEnabled(true);
        await loadCredentials();
        alert("✅ " + result.message);
      } else {
        alert("❌ " + result.message);
      }
    } catch (error) {
      console.error("Enable biometric error:", error);
      alert("حدث خطأ أثناء تفعيل البيومتريك");
    } finally {
      setLoading(false);
    }
  };

  const handleDisableBiometric = async (credentialId) => {
    if (!confirm("هل أنت متأكد من إلغاء تفعيل البيومتريك لهذا الجهاز؟")) {
      return;
    }

    try {
      const credential = credentials.find(c => c.id === credentialId);
      if (credential) {
        await base44.entities.BiometricCredential.update(credentialId, {
          is_active: false
        });

        // Remove from local storage if it's the current device
        const localCredentialId = localStorage.getItem('biometric_credential_id');
        if (localCredentialId === credential.credential_id) {
          localStorage.removeItem('biometric_credential_id');
          localStorage.removeItem('biometric_user_email');
          setIsEnabled(false);
        }

        await loadCredentials();
        alert("تم إلغاء تفعيل البيومتريك بنجاح");
      }
    } catch (error) {
      console.error("Disable biometric error:", error);
      alert("حدث خطأ أثناء إلغاء التفعيل");
    }
  };

  if (!isSupported) {
    return (
      <Card className="bg-orange-50 border-orange-200">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0" />
            <div>
              <h4 className="font-bold text-orange-900 mb-1">
                البيومتريك غير مدعوم
              </h4>
              <p className="text-sm text-orange-800">
                جهازك أو متصفحك لا يدعم المصادقة البيومترية. يرجى استخدام جهاز حديث أو متصفح متوافق.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Main Settings Card */}
      <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            {deviceType === 'face' ? (
              <Scan className="w-6 h-6 text-indigo-600" />
            ) : (
              <Fingerprint className="w-6 h-6 text-indigo-600" />
            )}
            تسجيل الدخول البيومتري
            {isEnabled && (
              <Badge className="bg-green-100 text-green-700 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                مفعّل
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-gray-600">
              استخدم {deviceType === 'face' ? 'Face ID' : 'بصمة إصبعك'} لتسجيل الدخول بسرعة وأمان دون الحاجة لإدخال كلمة مرور.
            </p>

            {/* Enable/Disable Toggle */}
            <div className="flex items-center justify-between p-4 bg-white rounded-xl">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-indigo-600" />
                <div>
                  <p className="font-semibold text-gray-900">تفعيل البيومتريك</p>
                  <p className="text-sm text-gray-600">
                    {isEnabled ? "نشط على هذا الجهاز" : "غير نشط"}
                  </p>
                </div>
              </div>
              {!isEnabled && (
                <Button
                  onClick={handleEnableBiometric}
                  disabled={loading}
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
                >
                  تفعيل الآن
                </Button>
              )}
            </div>

            {/* Benefits */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white/70 rounded-lg p-3 text-center">
                <CheckCircle className="w-5 h-5 text-green-600 mx-auto mb-1" />
                <p className="text-xs font-semibold text-gray-700">أمان عالي</p>
              </div>
              <div className="bg-white/70 rounded-lg p-3 text-center">
                <Fingerprint className="w-5 h-5 text-indigo-600 mx-auto mb-1" />
                <p className="text-xs font-semibold text-gray-700">سهل جداً</p>
              </div>
              <div className="bg-white/70 rounded-lg p-3 text-center">
                <Shield className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                <p className="text-xs font-semibold text-gray-700">خصوصية</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enrolled Devices */}
      {credentials.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-gray-600" />
              الأجهزة المسجلة ({credentials.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {credentials.map((credential, index) => (
                <motion.div
                  key={credential.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {credential.device_type === 'face' ? (
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center">
                        <Scan className="w-5 h-5 text-white" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                        <Fingerprint className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-gray-900">
                        {credential.device_name}
                      </p>
                      <p className="text-sm text-gray-600">
                        آخر استخدام: {new Date(credential.last_used).toLocaleDateString('ar-SA')}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDisableBiometric(credential.id)}
                    className="hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Security Info */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <Shield className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-bold text-blue-900 mb-2">
                معلومات الأمان والخصوصية
              </h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• البيانات البيومترية لا تغادر جهازك أبداً</li>
                <li>• نستخدم معيار FIDO2 / WebAuthn العالمي</li>
                <li>• لا يمكن لأحد الوصول لبصمتك أو صورة وجهك</li>
                <li>• يمكنك إلغاء التفعيل في أي وقت</li>
                <li>• كل جهاز يحتاج تسجيل منفصل</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}