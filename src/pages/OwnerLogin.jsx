import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Crown, Shield, Fingerprint, Check } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function OwnerLogin() {
  const [email, setEmail] = useState("");
  const [showBiometric, setShowBiometric] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    
    // Check if owner email
    if (email !== "algeneral.n.s@gmail.com") {
      toast.error("هذا البريد ليس بريد المالك");
      return;
    }

    // Proceed to biometric
    setShowBiometric(true);
  };

  const enableBiometric = async () => {
    try {
      // Check if biometric is available
      if (!window.PublicKeyCredential) {
        toast.error("المتصفح لا يدعم البصمة البيومترية");
        return;
      }

      // Create credential
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);

      const publicKeyCredentialCreationOptions = {
        challenge,
        rp: {
          name: "ZIEN Platform",
          id: window.location.hostname
        },
        user: {
          id: new Uint8Array(16),
          name: email,
          displayName: "Platform Owner"
        },
        pubKeyCredParams: [{ alg: -7, type: "public-key" }],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "required"
        },
        timeout: 60000,
        attestation: "direct"
      };

      const credential = await navigator.credentials.create({
        publicKey: publicKeyCredentialCreationOptions
      });

      if (credential) {
        // Save credential
        await base44.entities.BiometricCredential.create({
          user_email: email,
          credential_id: btoa(String.fromCharCode(...new Uint8Array(credential.rawId))),
          public_key: btoa(String.fromCharCode(...new Uint8Array(credential.response.getPublicKey()))),
          is_active: true
        });

        toast.success("تم تفعيل البصمة البيومترية بنجاح! 🎉");
        
        // Redirect to dashboard
        setTimeout(() => {
          window.location.href = "/";
        }, 2000);
      }
    } catch (error) {
      console.error('Biometric error:', error);
      toast.error("فشل تفعيل البصمة: " + error.message);
    }
  };

  const loginWithBiometric = async () => {
    try {
      const credentials = await base44.entities.BiometricCredential.filter({ 
        user_email: email,
        is_active: true 
      });

      if (credentials.length === 0) {
        toast.error("لم يتم العثور على بصمة مسجلة");
        return;
      }

      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);

      const publicKeyCredentialRequestOptions = {
        challenge,
        allowCredentials: credentials.map(c => ({
          id: Uint8Array.from(atob(c.credential_id), c => c.charCodeAt(0)),
          type: 'public-key'
        })),
        timeout: 60000,
        userVerification: "required"
      };

      const assertion = await navigator.credentials.get({
        publicKey: publicKeyCredentialRequestOptions
      });

      if (assertion) {
        toast.success("تم تسجيل الدخول بنجاح! 👑");
        window.location.href = "/";
      }
    } catch (error) {
      console.error('Biometric login error:', error);
      toast.error("فشل تسجيل الدخول بالبصمة");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader className="text-center pb-2">
            <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Crown className="w-12 h-12 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
              دخول المؤسس
            </CardTitle>
            <p className="text-sm text-gray-600 mt-2">
              تسجيل دخول خاص بمؤسس منصة ZIEN - الوصول الكامل لـ RARE المدير
            </p>
          </CardHeader>

          <CardContent className="space-y-6 pt-6">
            {!showBiometric ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label>البريد الإلكتروني</Label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="algeneral.n.s@gmail.com"
                    required
                    className="mt-2"
                  />
                </div>

                <Button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                  <Shield className="w-4 h-4 ml-2" />
                  المتابعة
                </Button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Fingerprint className="w-16 h-16 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">تفعيل البصمة البيومترية</h3>
                  <p className="text-sm text-gray-600">
                    استخدم بصمتك أو Face ID للدخول السريع والآمن
                  </p>
                </div>

                <div className="space-y-2">
                  <Button
                    onClick={enableBiometric}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white"
                  >
                    <Fingerprint className="w-4 h-4 ml-2" />
                    تفعيل البصمة البيومترية
                  </Button>

                  <Button
                    onClick={loginWithBiometric}
                    variant="outline"
                    className="w-full"
                  >
                    <Check className="w-4 h-4 ml-2" />
                    تسجيل الدخول بالبصمة
                  </Button>

                  <Button
                    onClick={() => setShowBiometric(false)}
                    variant="ghost"
                    className="w-full"
                  >
                    رجوع
                  </Button>
                </div>
              </div>
            )}

            <div className="pt-4 border-t">
              <div className="space-y-2 text-xs text-gray-600">
                <p className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-600" />
                  حماية متقدمة بتقنية البصمة البيومترية
                </p>
                <p className="flex items-center gap-2">
                  <Crown className="w-4 h-4 text-yellow-600" />
                  صلاحيات كاملة على المنصة
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Instructions */}
      <div className="fixed bottom-4 left-4 right-4 max-w-md mx-auto">
        <Card className="bg-white/90 backdrop-blur-xl">
          <CardContent className="p-4">
            <h4 className="font-semibold text-sm mb-2">📝 خطوات تفعيل البصمة:</h4>
            <ol className="text-xs space-y-1 text-gray-700">
              <li>1. أدخل بريدك الإلكتروني (algeneral.n.s@gmail.com)</li>
              <li>2. اضغط "تفعيل البصمة البيومترية"</li>
              <li>3. استخدم بصمة الإصبع أو Face ID</li>
              <li>4. تم! يمكنك الآن الدخول بالبصمة</li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}