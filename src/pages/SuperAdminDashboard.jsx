import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Building2, Users, FileText, DollarSign, TrendingUp,
  Activity, Shield, Zap, Crown, AlertTriangle, CheckCircle
} from "lucide-react";
import { motion } from "framer-motion";
import SystemAnalytics from "../components/admin/SystemAnalytics";
import SubscriptionManager from "../components/admin/SubscriptionManager";
import TenantMonitor from "../components/admin/TenantMonitor";

export default function SuperAdminDashboard() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const { data: companies = [] } = useQuery({
    queryKey: ['all_companies'],
    queryFn: () => base44.entities.Company.list('-created_date', 1000),
    enabled: !!user
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['all_invoices'],
    queryFn: () => base44.entities.Invoice.list('-created_date', 1000),
    enabled: !!user
  });

  const { data: contracts = [] } = useQuery({
    queryKey: ['all_contracts'],
    queryFn: () => base44.entities.Contract.list('-created_date', 1000),
    enabled: !!user
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['all_payments'],
    queryFn: () => base44.entities.Payment.list('-created_date', 1000),
    enabled: !!user
  });

  // Check if user is super admin
  if (!user || user.email !== 'algeneral.n.s@gmail.com') {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600">ليس لديك صلاحية للوصول لهذه الصفحة</p>
        </CardContent>
      </Card>
    );
  }

  // Calculate stats
  const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
  const activeCompanies = companies.filter(c => c.status === 'نشط').length;
  const paidSubscriptions = companies.filter(c => 
    c.subscription_tier !== 'free' && c.subscription_status === 'active'
  ).length;

  const stats = [
    {
      title: "إجمالي الشركات",
      value: companies.length,
      icon: Building2,
      color: "from-blue-500 to-cyan-500",
      change: "+12%"
    },
    {
      title: "الشركات النشطة",
      value: activeCompanies,
      icon: Activity,
      color: "from-green-500 to-emerald-500",
      change: "+8%"
    },
    {
      title: "الاشتراكات المدفوعة",
      value: paidSubscriptions,
      icon: Crown,
      color: "from-purple-500 to-pink-500",
      change: "+23%"
    },
    {
      title: "إجمالي الإيرادات",
      value: `${totalRevenue.toLocaleString('ar-SA')} AED`,
      icon: DollarSign,
      color: "from-orange-500 to-red-500",
      change: "+15%"
    },
    {
      title: "إجمالي الفواتير",
      value: invoices.length,
      icon: FileText,
      color: "from-indigo-500 to-blue-500",
      change: "+18%"
    },
    {
      title: "العقود النشطة",
      value: contracts.filter(c => c.status === 'نشط').length,
      icon: Shield,
      color: "from-cyan-500 to-teal-500",
      change: "+10%"
    }
  ];

  const tabs = [
    { id: "overview", label: "نظرة عامة", icon: Activity },
    { id: "tenants", label: "الشركات", icon: Building2 },
    { id: "subscriptions", label: "الاشتراكات", icon: Crown },
    { id: "analytics", label: "التحليلات", icon: TrendingUp }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">👑 لوحة المؤسس</h1>
          <p className="text-gray-600">مرحباً {user?.full_name}</p>
        </div>
        <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-lg px-4 py-2">
          Super Admin
        </Badge>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b-2 border-gray-200 pb-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-t-lg transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="border-2 border-gray-200 hover:shadow-xl transition-all">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                          <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                          <Badge className="mt-2 bg-green-100 text-green-700">
                            {stat.change}
                          </Badge>
                        </div>
                        <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>النشاط الأخير</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {companies.slice(0, 5).map((company) => (
                  <div key={company.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Building2 className="w-8 h-8 text-[#00B4D8]" />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{company.name}</p>
                      <p className="text-sm text-gray-600">{company.admin_email}</p>
                    </div>
                    <Badge className="bg-green-100 text-green-700">
                      {company.subscription_tier}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "tenants" && <TenantMonitor companies={companies} />}
      {activeTab === "subscriptions" && <SubscriptionManager companies={companies} />}
      {activeTab === "analytics" && <SystemAnalytics companies={companies} invoices={invoices} payments={payments} />}
    </div>
  );
}