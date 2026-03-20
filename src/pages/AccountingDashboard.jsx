import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calculator, Users, Shield, TrendingUp, Lock } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "../components/hooks/useLanguage";
import CustomizableDashboard from "../components/dashboard/CustomizableDashboard";
import DashboardWidgetGallery from "../components/dashboard/DashboardWidgetGallery";

export default function AccountingDashboard() {
  const { isRTL } = useLanguage();
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState([]);

  useEffect(() => {
    loadUserAndPermissions();
  }, []);

  const loadUserAndPermissions = async () => {
    const userData = await base44.auth.me();
    setUser(userData);

    const role = userData.department_role || "employee";
    const perms = [
      { name: isRTL ? "عرض الفواتير" : "View Invoices", granted: ["accountant", "manager", "executive", "founder"].includes(role) },
      { name: isRTL ? "إنشاء فاتورة" : "Create Invoice", granted: ["accountant", "manager", "executive", "founder"].includes(role) },
      { name: isRTL ? "تعديل المدفوعات" : "Edit Payments", granted: ["accountant", "manager", "executive", "founder"].includes(role) },
      { name: isRTL ? "التقارير المالية" : "Financial Reports", granted: ["accountant", "manager", "executive", "founder"].includes(role) },
      { name: isRTL ? "إدارة الاشتراكات" : "Manage Subscriptions", granted: ["manager", "executive", "founder"].includes(role) },
      { name: isRTL ? "حذف البيانات المالية" : "Delete Financial Data", granted: ["executive", "founder"].includes(role) }
    ];

    setPermissions(perms);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#00B4D8] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <CustomizableDashboard user={user}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-2">
          💰 {isRTL ? "لوحة تحكم الحسابات" : "Accounting Dashboard"}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {isRTL ? "إدارة الصلاحيات والمراقبة بواسطة RARE المحاسبي" : "Permissions & Monitoring by RARE Accounting"}
        </p>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* User Role Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-blue-600" />
              {isRTL ? "دورك الوظيفي" : "Your Role"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-6 rounded-xl">
              <Calculator className="w-12 h-12 text-blue-600 mb-3" />
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {user?.department_role === "accountant" && (isRTL ? "محاسب" : "Accountant")}
                {user?.department_role === "manager" && (isRTL ? "إداري" : "Manager")}
                {user?.department_role === "executive" && (isRTL ? "إداري أول" : "Executive")}
                {user?.department_role === "founder" && (isRTL ? "مؤسس" : "Founder")}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                {user?.email}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Permissions Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-6 h-6 text-green-600" />
              {isRTL ? "الصلاحيات" : "Permissions"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {permissions.map((perm, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    perm.granted 
                      ? 'bg-green-50 dark:bg-green-900/20' 
                      : 'bg-red-50 dark:bg-red-900/20'
                  }`}
                >
                  <span className="font-medium text-sm">{perm.name}</span>
                  {perm.granted ? (
                    <Shield className="w-5 h-5 text-green-600" />
                  ) : (
                    <Lock className="w-5 h-5 text-red-600" />
                  )}
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* RARE Accounting Agent Info */}
      <Card className="mt-6 border-2 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-purple-600" />
            {isRTL ? "مراقبة RARE المحاسبي" : "RARE Accounting Monitor"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 dark:text-gray-300">
            {isRTL 
              ? "RARE المحاسبي يراقب جميع العمليات المالية ويقدم تقارير لـ RARE المدير والمؤسس" 
              : "RARE Accounting monitors all financial operations and reports to RARE Director and Founder"}
          </p>
        </CardContent>
      </Card>

      {/* Dashboard Widget Gallery */}
      <DashboardWidgetGallery user={user} />
    </CustomizableDashboard>
  );
}