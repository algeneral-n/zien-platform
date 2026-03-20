import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "../../utils";
import LoadingSpinner from "../shared/LoadingSpinner";

export default function MultiTenantLoginGuard({ children }) {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const isAuth = await base44.auth.isAuthenticated();
      
      if (!isAuth) {
        // غير مسجل دخول - توجيه لصفحة الدخول
        window.location.href = createPageUrl('Landing');
        return;
      }

      const user = await base44.auth.me();
      
      // تحقق من المؤسس
      const FOUNDER_EMAIL = "algeneral.n.s@gmail.com";
      if (user.email === FOUNDER_EMAIL) {
        user.role = 'admin';
        user.isPlatformOwner = true;
        user.company_id = 'founder';
        setAuthorized(true);
        setLoading(false);
        return;
      }

      // تحقق من ربط الشركة
      if (!user.company_id) {
        // محاولة العثور على الشركة من خلال البريد
        const companies = await base44.entities.Company.filter({ 
          admin_email: user.email 
        });

        if (companies.length > 0) {
          // تحديث المستخدم بمعرف الشركة
          await base44.auth.updateMe({ company_id: companies[0].id });
          user.company_id = companies[0].id;
        } else {
          // لا توجد شركة مرتبطة - توجيه للتسجيل
          window.location.href = createPageUrl('RegisterCompany');
          return;
        }
      }

      // تحقق من حالة الشركة
      const company = await base44.entities.Company.filter({ id: user.company_id });
      
      if (company.length === 0 || company[0].status !== 'نشط') {
        alert('حسابك غير نشط. يرجى التواصل مع الإدارة.');
        await base44.auth.logout();
        return;
      }

      // تحقق من الاشتراك
      const subscriptionStatus = company[0].subscription_status;
      if (subscriptionStatus === 'expired' || subscriptionStatus === 'cancelled') {
        window.location.href = createPageUrl('Subscriptions');
        return;
      }

      setAuthorized(true);
    } catch (error) {
      console.error("خطأ في التحقق من الصلاحيات:", error);
      window.location.href = createPageUrl('Landing');
    }
    
    setLoading(false);
  };

  if (loading) {
    return <LoadingSpinner fullScreen={true} />;
  }

  if (!authorized) {
    return null;
  }

  return <>{children}</>;
}