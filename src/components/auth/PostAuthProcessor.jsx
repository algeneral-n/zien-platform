import { useEffect } from "react";
import { base44 } from "@/api/base44Client";

/**
 * معالج ما بعد تسجيل الدخول
 * يربط المستخدم الجديد بالشركة بناءً على البريد الإلكتروني
 */
export default function PostAuthProcessor() {
  useEffect(() => {
    processUserAfterAuth();
  }, []);

  const processUserAfterAuth = async () => {
    try {
      const user = await base44.auth.me();
      
      // توجيه المؤسس للوحة تحكمه الخاصة
      if (user.email === "algeneral.n.s@gmail.com") {
        if (window.location.pathname !== "/FounderDashboard") {
          window.location.href = "/FounderDashboard";
        }
        return;
      }

      // إذا كان المستخدم لديه company_id بالفعل - تخطي
      if (user.company_id) {
        return;
      }

      // البحث عن موظف مدعو بنفس البريد
      const employees = await base44.asServiceRole.entities.Employee.filter({ 
        email: user.email,
        status: "pending_activation"
      });

      if (employees.length > 0) {
        const employee = employees[0];
        
        // ربط المستخدم بالشركة
        await base44.auth.updateMe({
          company_id: employee.company_id,
          department: employee.department,
          department_role: "employee",
          phone: employee.phone,
          position: employee.position
        });

        // تحديث حالة الموظف
        await base44.asServiceRole.entities.Employee.update(employee.id, {
          status: "active",
          user_id: user.id
        });

        console.log("✅ User linked to company:", employee.company_id);
        
        // إعادة تحميل الصفحة لتطبيق التغييرات
        window.location.reload();
      } else {
        console.log("⚠️ No employee invitation found for:", user.email);
      }
    } catch (error) {
      console.error("Post-auth processing error:", error);
    }
  };

  return null;
}