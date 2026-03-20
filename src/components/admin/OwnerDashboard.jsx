import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Crown, Users, Building2, FileText, TrendingUp, Shield, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function OwnerDashboard({ user }) {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCompanies: 0,
    totalRevenue: 0,
    activeSubscriptions: 0
  });

  useEffect(() => {
    if (user?.isPlatformOwner) {
      loadOwnerStats();
    }
  }, [user]);

  const loadOwnerStats = async () => {
    try {
      const users = await base44.entities.User.list();
      const companies = await base44.entities.Company.list();
      const invoices = await base44.entities.Invoice.list();
      
      const revenue = invoices
        .filter(i => i.status === 'مدفوعة')
        .reduce((sum, i) => sum + (i.total_amount || 0), 0);

      setStats({
        totalUsers: users.length,
        totalCompanies: companies.length,
        totalRevenue: revenue,
        activeSubscriptions: companies.filter(c => c.subscription_status === 'active').length
      });
    } catch (error) {
      console.error('Error loading owner stats:', error);
    }
  };

  if (!user?.isPlatformOwner) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
    >
      <Card className="bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 text-white border-0 shadow-2xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
                <Crown className="w-10 h-10 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold flex items-center gap-2">
                  <Crown className="w-6 h-6" />
                  لوحة المالك
                </CardTitle>
                <p className="text-white/90">مرحباً بك، {user.full_name}</p>
              </div>
            </div>
            <Badge className="bg-white/20 text-white border-white/30 px-4 py-2">
              مالك المنصة
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/10 backdrop-blur-xl rounded-xl p-4 text-center">
              <Users className="w-8 h-8 mx-auto mb-2" />
              <p className="text-3xl font-bold">{stats.totalUsers}</p>
              <p className="text-sm text-white/80">مستخدم</p>
            </div>
            <div className="bg-white/10 backdrop-blur-xl rounded-xl p-4 text-center">
              <Building2 className="w-8 h-8 mx-auto mb-2" />
              <p className="text-3xl font-bold">{stats.totalCompanies}</p>
              <p className="text-sm text-white/80">شركة</p>
            </div>
            <div className="bg-white/10 backdrop-blur-xl rounded-xl p-4 text-center">
              <TrendingUp className="w-8 h-8 mx-auto mb-2" />
              <p className="text-3xl font-bold">{(stats.totalRevenue / 1000).toFixed(1)}K</p>
              <p className="text-sm text-white/80">إجمالي الإيرادات</p>
            </div>
            <div className="bg-white/10 backdrop-blur-xl rounded-xl p-4 text-center">
              <Zap className="w-8 h-8 mx-auto mb-2" />
              <p className="text-3xl font-bold">{stats.activeSubscriptions}</p>
              <p className="text-sm text-white/80">اشتراك نشط</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}