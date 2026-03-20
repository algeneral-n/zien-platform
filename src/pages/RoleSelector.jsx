import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Shield, Users, Calculator, Building2, Crown, Check } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";

export default function RoleSelector() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      setSelectedRole(userData.department_role || "employee");
      
      // إذا كان لديه دور بالفعل، انتقل للداشبورد
      if (userData.department_role) {
        setTimeout(() => {
          navigate(createPageUrl('Dashboard'));
        }, 2000);
      }
    } catch (error) {
      console.error("Error loading user:", error);
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    {
      id: "employee",
      name: "موظف",
      nameEn: "Employee",
      icon: Users,
      color: "from-blue-500 to-cyan-500",
      description: "الوصول إلى بيئة العمل والمشاريع",
      portfolios: ["🏢 بيئة العمل"]
    },
    {
      id: "accountant",
      name: "محاسب",
      nameEn: "Accountant",
      icon: Calculator,
      color: "from-green-500 to-emerald-500",
      description: "الوصول إلى الحسابات والفواتير والمدفوعات",
      portfolios: ["💰 الحسابات"]
    },
    {
      id: "manager",
      name: "إداري",
      nameEn: "Manager",
      icon: Building2,
      color: "from-purple-500 to-pink-500",
      description: "الوصول إلى بيئة العمل والحسابات وإدارة الشركات",
      portfolios: ["🏢 بيئة العمل", "💰 الحسابات", "🏛️ إدارة الشركات"]
    },
    {
      id: "executive",
      name: "الإداري الأول",
      nameEn: "Executive",
      icon: Shield,
      color: "from-yellow-500 to-orange-500",
      description: "صلاحيات كاملة للأقسام الأربعة",
      portfolios: ["🏢 بيئة العمل", "💰 الحسابات", "🏛️ إدارة الشركات", "👔 الإداري الأول"]
    },
    {
      id: "founder",
      name: "المؤسس",
      nameEn: "Founder",
      icon: Crown,
      color: "from-red-500 to-rose-600",
      description: "صلاحيات كاملة على المنصة",
      portfolios: ["كل الحافظات"],
      adminOnly: true
    }
  ];

  const handleSelectRole = async () => {
    try {
      await base44.auth.updateMe({ department_role: selectedRole });
      toast.success("تم تحديث دورك بنجاح!");
      
      setTimeout(() => {
        navigate(createPageUrl('Dashboard'));
      }, 1000);
    } catch (error) {
      console.error("Error updating role:", error);
      toast.error("فشل تحديث الدور");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 flex items-center justify-center">
        <p className="text-white text-xl">جاري التحميل...</p>
      </div>
    );
  }

  const SUPER_ADMIN_EMAIL = "algeneral.n.s@gmail.com";
  const isSuperAdmin = user?.email === SUPER_ADMIN_EMAIL;
  const availableRoles = isSuperAdmin ? roles : roles.filter(r => !r.adminOnly);

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4">
            اختر دورك الوظيفي
          </h1>
          <p className="text-white/80 text-lg">
            حدد دورك للوصول إلى الحافظات المناسبة
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {availableRoles.map((role, idx) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.id;

            return (
              <motion.div
                key={role.id}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card
                  className={`cursor-pointer transition-all duration-300 ${
                    isSelected
                      ? 'border-4 border-white shadow-2xl bg-white/20'
                      : 'border-2 border-white/30 bg-white/10 hover:bg-white/15'
                  } backdrop-blur-xl`}
                  onClick={() => setSelectedRole(role.id)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className={`w-16 h-16 bg-gradient-to-br ${role.color} rounded-2xl flex items-center justify-center shadow-xl`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      {isSelected && (
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                          <Check className="w-5 h-5 text-white" />
                        </div>
                      )}
                    </div>
                    <CardTitle className="text-2xl font-bold text-white mt-4">
                      {role.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-white/80 text-sm mb-4">
                      {role.description}
                    </p>
                    <div className="space-y-2">
                      <p className="text-xs text-white/70 font-bold">الحافظات المتاحة:</p>
                      <div className="flex flex-wrap gap-2">
                        {role.portfolios.map((p, i) => (
                          <span key={i} className="text-xs bg-white/20 px-3 py-1 rounded-full text-white">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center"
        >
          <Button
            onClick={handleSelectRole}
            disabled={!selectedRole}
            className="bg-white text-blue-600 hover:bg-white/90 text-xl font-bold px-12 py-6 rounded-2xl shadow-2xl disabled:opacity-50"
          >
            تأكيد الاختيار
          </Button>
        </motion.div>
      </div>
    </div>
  );
}