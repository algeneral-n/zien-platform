import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";
import { 
  Fingerprint, Scan, CheckCircle, AlertCircle, 
  Smartphone, Shield, Loader2, XCircle 
} from "lucide-react";
import { motion } from "framer-motion";

export default function BiometricAuth({ onSuccess, onSkip }) {
  const [isSupported, setIsSupported] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [deviceType, setDeviceType] = useState(null);

  useEffect(() => {
    checkBiometricSupport();
    checkEnrollment();
  }, []);

  const checkBiometricSupport = () => {
    // Check if WebAuthn is supported
    const supported = window.PublicKeyCredential !== undefined &&
                     navigator.credentials !== undefined;
    setIsSupported(supported);

    // Detect device type
    const userAgent = navigator.userAgent.toLowerCase();
    if (userAgent.includes('iphone') || userAgent.includes('ipad')) {
      setDeviceType('face'); // Face ID for iOS
    } else if (userAgent.includes('android')) {
      setDeviceType('fingerprint'); // Fingerprint for Android
    } else {
      setDeviceType('other');
    }
  };

  const checkEnrollment = async () => {
    try {
      const savedCredentialId = localStorage.getItem('biometric_credential_id');
      if (savedCredentialId) {
        setIsEnrolled(true);
      }
    } catch (err) {
      console.error("Error checking enrollment:", err);
    }
  };

  const arrayBufferToBase64 = (buffer) => {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  const base64ToArrayBuffer = (base64) => {
    const binary = window.atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  };

  const registerBiometric = async (userEmail) => {
    setLoading(true);
    setError(null);

    try {
      // Generate challenge
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);

      // Create credential options
      const publicKeyCredentialCreationOptions = {
        challenge: challenge,
        rp: {
          name: "ZIEN Platform",
          id: window.location.hostname
        },
        user: {
          id: new TextEncoder().encode(userEmail),
          name: userEmail,
          displayName: userEmail.split('@')[0]
        },
        pubKeyCredParams: [
          { alg: -7, type: "public-key" },  // ES256
          { alg: -257, type: "public-key" } // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform", // Use device's built-in authenticator
          userVerification: "required"
        },
        timeout: 60000,
        attestation: "none"
      };

      // Create credential
      const credential = await navigator.credentials.create({
        publicKey: publicKeyCredentialCreationOptions
      });

      if (!credential) {
        throw new Error("فشل إنشاء البصمة البيومترية");
      }

      // Save credential to database
      const credentialData = {
        user_email: userEmail,
        credential_id: arrayBufferToBase64(credential.rawId),
        public_key: arrayBufferToBase64(credential.response.getPublicKey()),
        device_name: navigator.userAgent.includes('iPhone') ? 'iPhone' :
                     navigator.userAgent.includes('Android') ? 'Android' : 'Unknown',
        device_type: deviceType,
        last_used: new Date().toISOString(),
        is_active: true
      };

      await base44.entities.BiometricCredential.create(credentialData);

      // Save credential ID locally
      localStorage.setItem('biometric_credential_id', credentialData.credential_id);
      localStorage.setItem('biometric_user_email', userEmail);

      setIsEnrolled(true);
      return true;
    } catch (err) {
      console.error("Biometric registration error:", err);
      setError("فشل تسجيل البصمة. تأكد من تفعيل البيومتريك على جهازك.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const authenticateWithBiometric = async () => {
    setLoading(true);
    setError(null);

    try {
      const savedCredentialId = localStorage.getItem('biometric_credential_id');
      const savedUserEmail = localStorage.getItem('biometric_user_email');

      if (!savedCredentialId || !savedUserEmail) {
        throw new Error("لم يتم العثور على بصمة مسجلة");
      }

      // Generate challenge
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);

      // Authentication options
      const publicKeyCredentialRequestOptions = {
        challenge: challenge,
        allowCredentials: [{
          id: base64ToArrayBuffer(savedCredentialId),
          type: 'public-key',
          transports: ['internal']
        }],
        userVerification: "required",
        timeout: 60000
      };

      // Authenticate
      const assertion = await navigator.credentials.get({
        publicKey: publicKeyCredentialRequestOptions
      });

      if (!assertion) {
        throw new Error("فشلت المصادقة البيومترية");
      }

      // Update last used
      const credentials = await base44.entities.BiometricCredential.filter({
        credential_id: savedCredentialId,
        user_email: savedUserEmail
      });

      if (credentials.length > 0) {
        await base44.entities.BiometricCredential.update(credentials[0].id, {
          last_used: new Date().toISOString()
        });
      }

      // Success - simulate login
      onSuccess(savedUserEmail);
      return true;
    } catch (err) {
      console.error("Biometric authentication error:", err);
      setError("فشلت المصادقة البيومترية. حاول مرة أخرى.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  if (!isSupported) {
    return (
      <Card className="bg-orange-50 border-orange-200">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-bold text-orange-900 mb-1">
                البيومتريك غير مدعوم
              </h4>
              <p className="text-sm text-orange-800">
                جهازك أو متصفحك لا يدعم المصادقة البيومترية. يرجى استخدام طريقة تسجيل دخول أخرى.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Biometric Status */}
      <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl">
              {deviceType === 'face' ? (
                <Scan className="w-8 h-8 text-white" />
              ) : (
                <Fingerprint className="w-8 h-8 text-white" />
              )}
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                {deviceType === 'face' ? 'Face ID' : 'بصمة الإصبع'}
                {isEnrolled && (
                  <Badge className="bg-green-100 text-green-700 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    مفعّل
                  </Badge>
                )}
              </h3>
              <p className="text-sm text-gray-600">
                {isEnrolled 
                  ? "يمكنك الآن تسجيل الدخول بسرعة وأمان"
                  : "سجّل بصمتك لتسجيل دخول سريع وآمن"
                }
              </p>
            </div>
          </div>

          {/* Features */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-white/50 rounded-lg p-3 text-center">
              <Shield className="w-5 h-5 text-indigo-600 mx-auto mb-1" />
              <p className="text-xs font-semibold text-gray-700">أمان عالي</p>
            </div>
            <div className="bg-white/50 rounded-lg p-3 text-center">
              <Smartphone className="w-5 h-5 text-indigo-600 mx-auto mb-1" />
              <p className="text-xs font-semibold text-gray-700">سهل الاستخدام</p>
            </div>
            <div className="bg-white/50 rounded-lg p-3 text-center">
              <CheckCircle className="w-5 h-5 text-indigo-600 mx-auto mb-1" />
              <p className="text-xs font-semibold text-gray-700">سريع جداً</p>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4"
            >
              <div className="flex items-center gap-2">
                <XCircle className="w-5 h-5 text-red-600" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </motion.div>
          )}

          {/* Action Button */}
          {isEnrolled ? (
            <Button
              onClick={authenticateWithBiometric}
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-lg py-6"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                  جاري المصادقة...
                </>
              ) : (
                <>
                  {deviceType === 'face' ? (
                    <Scan className="w-5 h-5 ml-2" />
                  ) : (
                    <Fingerprint className="w-5 h-5 ml-2" />
                  )}
                  تسجيل الدخول بالبيومتريك
                </>
              )}
            </Button>
          ) : (
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-3">
                لتفعيل البيومتريك، يجب تسجيل الدخول أولاً بالطريقة التقليدية
              </p>
            </div>
          )}

          {/* Skip Button */}
          {onSkip && (
            <Button
              variant="ghost"
              onClick={onSkip}
              className="w-full mt-3"
            >
              تخطي واستخدام OTP
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
            <Shield className="w-4 h-4" />
            كيف يعمل البيومتريك؟
          </h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• البيانات البيومترية تُحفظ على جهازك فقط</li>
            <li>• لا يتم إرسال بصمتك أو صورة وجهك للخادم</li>
            <li>• يستخدم تشفير متقدم لحماية بياناتك</li>
            <li>• متوافق مع معايير الأمان العالمية (FIDO2)</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

// Export registration function for use in settings
export const registerBiometricForUser = async (userEmail) => {
  try {
    const challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);

    const publicKeyCredentialCreationOptions = {
      challenge: challenge,
      rp: {
        name: "ZIEN Platform",
        id: window.location.hostname
      },
      user: {
        id: new TextEncoder().encode(userEmail),
        name: userEmail,
        displayName: userEmail.split('@')[0]
      },
      pubKeyCredParams: [
        { alg: -7, type: "public-key" },
        { alg: -257, type: "public-key" }
      ],
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        userVerification: "required"
      },
      timeout: 60000,
      attestation: "none"
    };

    const credential = await navigator.credentials.create({
      publicKey: publicKeyCredentialCreationOptions
    });

    if (!credential) {
      throw new Error("فشل إنشاء البصمة البيومترية");
    }

    const arrayBufferToBase64 = (buffer) => {
      const bytes = new Uint8Array(buffer);
      let binary = '';
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return window.btoa(binary);
    };

    const deviceType = navigator.userAgent.toLowerCase().includes('iphone') || 
                      navigator.userAgent.toLowerCase().includes('ipad') ? 'face' : 'fingerprint';

    const credentialData = {
      user_email: userEmail,
      credential_id: arrayBufferToBase64(credential.rawId),
      public_key: arrayBufferToBase64(credential.response.getPublicKey()),
      device_name: navigator.userAgent.includes('iPhone') ? 'iPhone' :
                   navigator.userAgent.includes('Android') ? 'Android' : 'Desktop',
      device_type: deviceType,
      last_used: new Date().toISOString(),
      is_active: true
    };

    await base44.entities.BiometricCredential.create(credentialData);

    localStorage.setItem('biometric_credential_id', credentialData.credential_id);
    localStorage.setItem('biometric_user_email', userEmail);

    return { success: true, message: "تم تفعيل البيومتريك بنجاح!" };
  } catch (err) {
    console.error("Biometric registration error:", err);
    return { 
      success: false, 
      message: err.message || "فشل تفعيل البيومتريك. تأكد من تفعيل البيومتريك على جهازك." 
    };
  }
};