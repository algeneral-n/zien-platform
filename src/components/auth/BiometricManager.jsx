import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Fingerprint,
  Smartphone,
  Shield,
  Plus,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ActivityLogger from "../activity/ActivityLogger";

export default function BiometricManager() {
  const [user, setUser] = useState(null);
  const [registerDialog, setRegisterDialog] = useState(false);
  const [registering, setRegistering] = useState(false);

  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const { data: credentials, isLoading } = useQuery({
    queryKey: ['biometric_credentials', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.BiometricCredential.filter({ user_email: user.email });
    },
    initialData: [],
    enabled: !!user
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await base44.entities.BiometricCredential.delete(id);
      await ActivityLogger.delete("biometric_credential", id, "بصمة بيومترية");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['biometric_credentials'] });
    }
  });

  const registerBiometric = async () => {
    setRegistering(true);
    
    try {
      // Check if WebAuthn is supported
      if (!window.PublicKeyCredential) {
        alert("المتصفح لا يدعم المصادقة البيومترية");
        return;
      }

      // Create credential options
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const publicKeyOptions = {
        challenge: challenge,
        rp: {
          name: "ZIEN Platform",
          id: window.location.hostname
        },
        user: {
          id: new TextEncoder().encode(user.email),
          name: user.email,
          displayName: user.full_name || user.email
        },
        pubKeyCredParams: [
          { type: "public-key", alg: -7 },  // ES256
          { type: "public-key", alg: -257 } // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "required"
        },
        timeout: 60000
      };

      // Create credential
      const credential = await navigator.credentials.create({
        publicKey: publicKeyOptions
      });

      if (!credential) {
        throw new Error("فشل إنشاء البصمة");
      }

      // Get device info
      const deviceName = navigator.userAgent.includes('iPhone') ? 'iPhone' :
                        navigator.userAgent.includes('iPad') ? 'iPad' :
                        navigator.userAgent.includes('Android') ? 'Android Device' :
                        navigator.userAgent.includes('Mac') ? 'Mac' :
                        'Desktop Device';

      // Save to database
      await base44.entities.BiometricCredential.create({
        user_email: user.email,
        credential_id: Array.from(new Uint8Array(credential.rawId))
          .map(b => b.toString(16).padStart(2, '0'))
          .join(''),
        public_key: btoa(String.fromCharCode(...new Uint8Array(credential.response.getPublicKey()))),
        device_name: deviceName,
        device_type: "fingerprint",
        is_active: true
      });

      await ActivityLogger.create("biometric_credential", null, `بصمة ${deviceName}`);

      queryClient.invalidateQueries({ queryKey: ['biometric_credentials'] });
      setRegisterDialog(false);

      alert("تم تسجيل البصمة البيومترية بنجاح! ✓");

    } catch (error) {
      console.error("Error registering biometric:", error);
      alert("حدث خطأ أثناء تسجيل البصمة: " + error.message);
    } finally {
      setRegistering(false);
    }
  };

  const authenticateWithBiometric = async (credential) => {
    try {
      // Challenge for authentication
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const credentialId = new Uint8Array(
        credential.credential_id.match(/.{1,2}/g).map(byte => parseInt(byte, 16))
      );

      const publicKeyOptions = {
        challenge: challenge,
        allowCredentials: [{
          type: "public-key",
          id: credentialId
        }],
        userVerification: "required",
        timeout: 60000
      };

      const assertion = await navigator.credentials.get({
        publicKey: publicKeyOptions
      });

      if (assertion) {
        // Update last used
        await base44.entities.BiometricCredential.update(credential.id, {
          last_used: new Date().toISOString()
        });

        await ActivityLogger.login({ method: 'biometric', device: credential.device_name });

        alert("تم تسجيل الدخول بنجاح! ✓");
        return true;
      }

      return false;

    } catch (error) {
      console.error("Error authenticating:", error);
      alert("فشلت المصادقة البيومترية");
      return false;
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Fingerprint className="w-6 h-6 text-purple-600" />
            المصادقة البيومترية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl border border-purple-200">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-purple-600 mt-0.5" />
                <div>
                  <h4 className="font-bold text-gray-900 mb-1">تأمين عالي المستوى</h4>
                  <p className="text-sm text-gray-600">
                    استخدم بصمة الإصبع أو التعرف على الوجه للوصول السريع والآمن لحسابك
                  </p>
                </div>
              </div>
            </div>

            {/* Registered Devices */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-gray-900">الأجهزة المسجلة ({credentials.length})</h4>
                <Button
                  size="sm"
                  onClick={() => setRegisterDialog(true)}
                  className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700"
                >
                  <Plus className="w-4 h-4 ml-1" />
                  إضافة جهاز
                </Button>
              </div>

              {isLoading ? (
                <div className="text-center py-8">
                  <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                </div>
              ) : credentials.length === 0 ? (
                <div className="text-center py-8 bg-white rounded-xl border-2 border-dashed border-purple-200">
                  <Fingerprint className="w-12 h-12 text-purple-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">لم يتم تسجيل أي جهاز بعد</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <AnimatePresence>
                    {credentials.map((cred, index) => (
                      <motion.div
                        key={cred.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center justify-between p-4 bg-white rounded-xl border border-purple-200 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center">
                            <Smartphone className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{cred.device_name}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge className={cred.is_active ? 
                                "bg-green-100 text-green-700" : 
                                "bg-gray-100 text-gray-700"
                              }>
                                {cred.is_active ? (
                                  <>
                                    <CheckCircle className="w-3 h-3 ml-1" />
                                    نشط
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="w-3 h-3 ml-1" />
                                    معطل
                                  </>
                                )}
                              </Badge>
                              {cred.last_used && (
                                <span className="text-xs text-gray-500 flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  آخر استخدام: {new Date(cred.last_used).toLocaleDateString('ar-SA')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => authenticateWithBiometric(cred)}
                            className="border-purple-300 hover:bg-purple-50"
                          >
                            <Fingerprint className="w-4 h-4 ml-1" />
                            تجربة
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              if (confirm("هل أنت متأكد من حذف هذا الجهاز?")) {
                                deleteMutation.mutate(cred.id);
                              }
                            }}
                            className="border-red-300 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Security Tips */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <h4 className="font-bold text-yellow-900 mb-1">نصائح الأمان</h4>
                  <ul className="text-sm text-yellow-800 space-y-1">
                    <li>• لا تسجل بصمتك على أجهزة مشتركة</li>
                    <li>• راجع الأجهزة المسجلة بانتظام</li>
                    <li>• احذف الأجهزة التي لم تعد تستخدمها</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Registration Dialog */}
      <Dialog open={registerDialog} onOpenChange={setRegisterDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Fingerprint className="w-6 h-6 text-purple-600" />
              تسجيل بصمة جديدة
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-purple-50 p-4 rounded-xl text-center">
              <Fingerprint className="w-16 h-16 text-purple-600 mx-auto mb-3" />
              <p className="text-sm text-gray-700 mb-4">
                سيطلب منك المتصفح استخدام بصمة الإصبع أو التعرف على الوجه
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={registerBiometric}
                disabled={registering}
                className="flex-1 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700"
              >
                {registering ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin ml-2"></div>
                    جاري التسجيل...
                  </>
                ) : (
                  <>
                    <Fingerprint className="w-5 h-5 ml-2" />
                    تسجيل البصمة
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => setRegisterDialog(false)}
                className="flex-1"
              >
                إلغاء
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}