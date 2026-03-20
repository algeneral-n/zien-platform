import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, XCircle, AlertTriangle, Lock } from "lucide-react";
import { motion } from "framer-motion";

/**
 * Enhanced Security Guard - نظام أمان متقدم
 * يمنع أي تسجيل دخول غير مصرح به
 * يتحقق من:
 * 1. المستخدم مسجل في نظام الشركات
 * 2. الشركة نشطة وليست محذوفة أو معلقة
 * 3. الاشتراك ساري ولم ينته
 * 4. المستخدم لم يتم حظره
 */
export default function EnhancedSecurityGuard({ children }) {
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState(null);
  const [securityStatus, setSecurityStatus] = useState(null);

  useEffect(() => {
    performSecurityCheck();
  }, []);

  const performSecurityCheck = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);

      // المؤسس دائماً مصرح
      if (userData.email === "algeneral.n.s@gmail.com") {
        setAuthorized(true);
        setChecking(false);
        logSecurityEvent("founder_login", "success", userData.email);
        return;
      }

      // التحقق من company_id - Multi-tenant Security
      if (!userData.company_id) {
        setSecurityStatus({
          code: "NOT_REGISTERED",
          message: "المستخدم غير مرتبط بأي شركة مسجلة",
          action: "register_company"
        });
        logSecurityEvent("unauthorized_oauth_attempt", "blocked", userData.email);
        setAuthorized(false);
        setChecking(false);
        return;
      }

      // التحقق من وجود الشركة
      const companies = await base44.asServiceRole.entities.Company.filter({ 
        id: userData.company_id 
      });

      if (companies.length === 0) {
        setSecurityStatus({
          code: "NOT_REGISTERED",
          message: "المستخدم غير مسجل في أي شركة",
          action: "register_company"
        });
        logSecurityEvent("unauthorized_access_attempt", "blocked", userData.email);
        setAuthorized(false);
        setChecking(false);
        return;
      }

      const company = companies[0];

      // التحقق من حالة الشركة - Multi-tenant Security
      if (company.status !== "نشط") {
        setSecurityStatus({
          code: "COMPANY_SUSPENDED",
          message: company.status === "معلق" 
            ? "⏸️ الشركة معلقة مؤقتاً - تواصل مع الإدارة"
            : "🚫 الشركة محظورة نهائياً",
          action: "contact_support"
        });
        logSecurityEvent("suspended_company_access", "blocked", userData.email);
        
        // إيقاف المستخدم تلقائياً
        await base44.asServiceRole.entities.User.update(userData.id, { is_active: false });
        
        setAuthorized(false);
        setChecking(false);
        return;
      }

      // التحقق من حالة المستخدم
      if (userData.is_active === false) {
        setSecurityStatus({
          code: "USER_BLOCKED",
          message: "🚫 حسابك محظور - تواصل مع مسؤول الشركة",
          action: "contact_admin"
        });
        logSecurityEvent("blocked_user_access", "blocked", userData.email);
        setAuthorized(false);
        setChecking(false);
        return;
      }

      // التحقق من الاشتراك والفترة التجريبية
      const subscriptionStatus = company.subscription_status || "trial";
      const trialEndDate = company.trial_end_date ? new Date(company.trial_end_date) : null;
      const subscriptionEndDate = company.subscription_end_date ? new Date(company.subscription_end_date) : null;

      // إذا كان trial وانتهى
      if (subscriptionStatus === "trial" && trialEndDate && trialEndDate < new Date()) {
        setSecurityStatus({
          code: "TRIAL_EXPIRED",
          message: "⏰ انتهت الفترة التجريبية - اشترك الآن للمتابعة",
          action: "subscribe_now"
        });
        logSecurityEvent("trial_expired_access", "blocked", userData.email);
        setAuthorized(false);
        setChecking(false);
        return;
      }

      // إذا كان مشترك وانتهى الاشتراك
      if (subscriptionStatus === "expired" || (subscriptionStatus === "active" && subscriptionEndDate && subscriptionEndDate < new Date())) {
        setSecurityStatus({
          code: "SUBSCRIPTION_EXPIRED",
          message: "انتهى اشتراك الشركة",
          action: "renew_subscription"
        });
        logSecurityEvent("expired_subscription_access", "blocked", userData.email);
        setAuthorized(false);
        setChecking(false);
        return;
      }

      // التحقق من عدد المستخدمين حسب الاشتراك
      await checkUserLimits(company);

      // كل الفحوصات نجحت
      setAuthorized(true);
      logSecurityEvent("successful_login", "success", userData.email);
    } catch (error) {
      console.error("Security check error:", error);
      setSecurityStatus({
        code: "ERROR",
        message: "خطأ في التحقق الأمني",
        action: "retry"
      });
      logSecurityEvent("security_check_error", "error", error.message);
      setAuthorized(false);
    } finally {
      setChecking(false);
    }
  };

  const checkUserLimits = async (company) => {
    const tier = company.subscription_tier || "starter";
    const limits = {
      starter: 10,
      business: 50,
      professional: Infinity,
      pro: Infinity
    };

    // عد المستخدمين الحاليين
    const allUsers = await base44.asServiceRole.entities.User.list();
    const companyUsers = allUsers.filter(u => {
      // TODO: ربط المستخدمين بالشركات عبر company_id
      return true;
    });

    if (companyUsers.length > limits[tier]) {
      throw new Error("تجاوز حد المستخدمين للاشتراك");
    }
  };

  const logSecurityEvent = async (eventType, status, details) => {
    try {
      await base44.entities.RARELog.create({
        log_type: "security_alert",
        severity: status === "blocked" ? "high" : "info",
        title: `حدث أمني: ${eventType}`,
        description: `${status} - ${details}`,
        affected_entity: user?.email || "unknown",
        requires_action: status === "blocked"
      });
    } catch (error) {
      console.error("Error logging security event:", error);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#00B4D8] mb-4"></div>
          <p className="text-gray-600 font-semibold">🛡️ جاري التحقق الأمني...</p>
          <p className="text-xs text-gray-500 mt-2">RARE Security Agent</p>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 flex items-center justify-center p-4" dir="rtl">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full">
          <Card className="bg-white/95 backdrop-blur-xl border-2 border-red-300/50 shadow-2xl">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
                <Lock className="w-12 h-12 text-white" />
              </div>
              
              <h2 className="text-2xl font-bold text-red-900 mb-4">
                ❌ وصول محظور
              </h2>
              
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-6">
                <p className="text-red-900 font-bold text-sm mb-2">
                  {securityStatus?.message}
                </p>
                <p className="text-xs text-red-700">
                  الكود: {securityStatus?.code}
                </p>
              </div>

              {securityStatus?.code === "NOT_REGISTERED" && (
                <>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
                    <p className="text-sm text-yellow-900 font-semibold mb-2">📋 للحصول على الوصول:</p>
                    <ul className="text-sm text-yellow-800 text-right space-y-1">
                      <li>• سجل شركتك عبر نموذج التسجيل</li>
                      <li>• انتظر موافقة RARE المدير</li>
                      <li>• ستصلك بيانات الدخول عبر البريد</li>
                    </ul>
                  </div>

                  <Button onClick={() => window.location.href = "/RegisterCompany"} className="w-full bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white mb-3">
                    <Shield className="w-5 h-5 ml-2" />
                    سجل شركتك الآن
                  </Button>
                </>
              )}

              {(securityStatus?.code === "SUBSCRIPTION_EXPIRED" || securityStatus?.code === "TRIAL_EXPIRED") && (
                <Button onClick={() => window.location.href = "/Subscriptions"} className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white mb-3">
                  <Shield className="w-5 h-5 ml-2" />
                  {securityStatus?.code === "TRIAL_EXPIRED" ? "اشترك الآن" : "جدد الاشتراك"}
                </Button>
              )}

              <Button onClick={() => base44.auth.logout()} variant="ghost" className="w-full text-gray-600">
                تسجيل الخروج
              </Button>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  🤖 محمي بواسطة RARE Security Agent
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  للدعم: support@zien.ae
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
}