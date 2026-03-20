import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Crown, Shield, TrendingUp, Lock, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "../components/hooks/useLanguage";

export default function ExecutiveDashboard() {
  const { isRTL } = useLanguage();
  const [user, setUser] = useState(null);
  const [portfolios, setPortfolios] = useState([]);

  useEffect(() => {
    loadUserAndPermissions();
  }, []);

  const loadUserAndPermissions = async () => {
    const userData = await base44.auth.me();
    setUser(userData);

    const portfolioAccess = [
      { name: isRTL ? "💰 الحسابات" : "💰 Accounting", access: "كامل" },
      { name: isRTL ? "🏢 بيئة العمل" : "🏢 Workplace", access: "كامل" },
      { name: isRTL ? "🏛️ إدارة الشركات" : "🏛️ Company Mgmt", access: "كامل" },
      { name: isRTL ? "👔 الإداري الأول" : "👔 Executive", access: "كامل" }
    ];

    setPortfolios(portfolioAccess);
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-2">
          👔 {isRTL ? "لوحة تحكم الإداري الأول" : "Executive Dashboard"}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {isRTL ? "صلاحيات كاملة للأقسام الأربعة - RARE الأول" : "Full Access to All Departments - RARE Executive"}
        </p>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-2 border-yellow-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="w-6 h-6 text-yellow-600" />
              {isRTL ? "دورك الوظيفي" : "Your Role"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 p-6 rounded-xl">
              <Shield className="w-12 h-12 text-yellow-600 mb-3" />
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {isRTL ? "الإداري الأول" : "Executive"}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                {user?.email}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-green-600" />
              {isRTL ? "الحافظات المتاحة" : "Available Portfolios"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {portfolios.map((portfolio, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-900/20"
                >
                  <span className="font-medium text-sm">{portfolio.name}</span>
                  <Shield className="w-5 h-5 text-green-600" />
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
            {isRTL ? "مراقبة RARE الأول" : "RARE Executive Monitor"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 dark:text-gray-300">
            {isRTL 
              ? "RARE الأول يراقب جميع عمليات الأقسام الأربعة ويقدم تقارير شاملة لـ RARE المدير والمؤسس" 
              : "RARE Executive monitors all four departments and provides comprehensive reports to RARE Director and Founder"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}