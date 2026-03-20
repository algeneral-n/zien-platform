import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, Shield, TrendingUp, Lock } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "../components/hooks/useLanguage";
import UnifiedControlPanel from "../components/admin/UnifiedControlPanel";
import CrossDepartmentWorkflow from "../components/admin/CrossDepartmentWorkflow";

export default function CompanyMgmtDashboard() {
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
      { name: isRTL ? "عرض الموارد البشرية" : "View HR", granted: ["manager", "executive", "founder"].includes(role) },
      { name: isRTL ? "إدارة المهام" : "Manage Tasks", granted: ["manager", "executive", "founder"].includes(role) },
      { name: isRTL ? "التنبيهات الذكية" : "Smart Alerts", granted: ["manager", "executive", "founder"].includes(role) },
      { name: isRTL ? "التحليلات المتقدمة" : "Advanced Analytics", granted: ["manager", "executive", "founder"].includes(role) },
      { name: isRTL ? "التقارير المخصصة" : "Custom Reports", granted: ["manager", "executive", "founder"].includes(role) },
      { name: isRTL ? "حذف بيانات الشركة" : "Delete Company Data", granted: ["executive", "founder"].includes(role) }
    ];

    setPermissions(perms);
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-2">
          🏛️ {isRTL ? "لوحة تحكم إدارة الشركات" : "Company Management Dashboard"}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {isRTL ? "إدارة الصلاحيات والمراقبة بواسطة RARE الإداري" : "Permissions & Monitoring by RARE Management"}
        </p>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-orange-600" />
              {isRTL ? "دورك الوظيفي" : "Your Role"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 p-6 rounded-xl">
              <Building2 className="w-12 h-12 text-orange-600 mb-3" />
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {user?.department_role === "manager" && (isRTL ? "إداري" : "Manager")}
                {user?.department_role === "executive" && (isRTL ? "إداري أول" : "Executive")}
                {user?.department_role === "founder" && (isRTL ? "مؤسس" : "Founder")}
              </h3>
            </div>
          </CardContent>
        </Card>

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

      <Card className="mt-6 border-2 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-purple-600" />
            {isRTL ? "مراقبة RARE الإداري" : "RARE Management Monitor"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 dark:text-gray-300 mb-6">
            {isRTL 
              ? "RARE الإداري يراقب جميع عمليات إدارة الشركات ويقدم تقارير لـ RARE المدير والمؤسس" 
              : "RARE Management monitors all company operations and reports to RARE Director and Founder"}
          </p>

          {/* Unified Control Panel */}
          <UnifiedControlPanel companyId={user?.company_id} />
          
          {/* Cross Department Workflow */}
          <div className="mt-6">
            <CrossDepartmentWorkflow companyId={user?.company_id} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}