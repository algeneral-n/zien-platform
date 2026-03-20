import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "../../utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, XCircle, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function AuthGuard({ children }) {
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    checkAuthorization();
  }, []);

  const checkAuthorization = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);

      // Platform owner always authorized
      if (userData.email === "algeneral.n.s@gmail.com") {
        setAuthorized(true);
        setChecking(false);
        return;
      }

      // Check if user is registered as company admin
      const companies = await base44.entities.Company.filter({ 
        admin_email: userData.email 
      });

      if (companies.length > 0) {
        setAuthorized(true);
      } else {
        setAuthorized(false);
      }
    } catch (error) {
      console.error("Authorization check error:", error);
      setAuthorized(false);
    } finally {
      setChecking(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#00B4D8]"></div>
          <p className="mt-4 text-gray-600 font-semibold">جاري التحقق من الصلاحيات...</p>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 flex items-center justify-center p-4" dir="rtl">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full"
        >
          <Card className="bg-white/95 backdrop-blur-xl border-2 border-red-300/50 shadow-2xl">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
                <XCircle className="w-12 h-12 text-white" />
              </div>
              
              <h2 className="text-2xl font-bold text-red-900 mb-4">
                غير مصرح بالدخول
              </h2>
              
              <p className="text-gray-700 mb-6">
                عذراً، حسابك <span className="font-bold text-red-600">{user?.email}</span> غير مسجل في المنصة.
              </p>

              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
                <p className="text-sm text-yellow-900 font-semibold mb-2">للحصول على الوصول:</p>
                <ul className="text-sm text-yellow-800 text-right space-y-1">
                  <li>• سجل شركتك عبر نموذج التسجيل</li>
                  <li>• انتظر موافقة الإدارة (24-48 ساعة)</li>
                  <li>• ستصلك بيانات الدخول عبر البريد</li>
                </ul>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={() => window.location.href = createPageUrl("RegisterCompany")}
                  className="w-full bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white"
                >
                  <Shield className="w-5 h-5 ml-2" />
                  سجل شركتك الآن
                </Button>

                <Button
                  onClick={() => window.location.href = createPageUrl("Demo")}
                  variant="outline"
                  className="w-full border-[#00B4D8]/50"
                >
                  <ArrowRight className="w-5 h-5 ml-2" />
                  جرب المنصة (Demo)
                </Button>

                <Button
                  onClick={() => base44.auth.logout()}
                  variant="ghost"
                  className="w-full text-gray-600"
                >
                  تسجيل الخروج
                </Button>
              </div>

              <p className="text-xs text-gray-500 mt-6">
                للدعم: support@zien.ae
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
}