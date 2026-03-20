import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Settings, TrendingUp, DollarSign, Users, FileText,
  Calendar, Bell, Activity, Crown, Loader2
} from "lucide-react";
import { motion } from "framer-motion";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function UnifiedDashboard({ user }) {
  const [widgets, setWidgets] = useState([
    { id: 'revenue', visible: true, order: 1 },
    { id: 'users', visible: true, order: 2 },
    { id: 'invoices', visible: true, order: 3 },
    { id: 'rare', visible: true, order: 4 },
    { id: 'subscription', visible: true, order: 5 },
    { id: 'activity', visible: true, order: 6 }
  ]);

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['unified_dashboard', user?.email],
    queryFn: async () => {
      const [invoices, payments, users, companies, activities, subscriptions] = await Promise.all([
        base44.entities.Invoice.list('-created_date', 50),
        base44.entities.Payment.list('-created_date', 50),
        base44.entities.User.list('-created_date', 20),
        base44.entities.Company.list(),
        base44.entities.AnalyticsEvent.list('-created_date', 100),
        base44.entities.TenantSubscription.list()
      ]);

      return {
        totalRevenue: payments.filter(p => p.status === 'مكتمل').reduce((sum, p) => sum + (p.amount || 0), 0),
        pendingInvoices: invoices.filter(i => i.status === 'معلقة').length,
        totalUsers: users.length,
        activeCompanies: companies.filter(c => c.status === 'نشط').length,
        recentActivities: activities.slice(0, 10),
        activeSubscriptions: subscriptions.filter(s => s.auto_renew).length,
        chartData: generateChartData(invoices, payments)
      };
    },
    enabled: !!user
  });

  const generateChartData = (invoices, payments) => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return {
        date: date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' }),
        invoices: invoices.filter(inv => {
          const invDate = new Date(inv.created_date);
          return invDate.toDateString() === date.toDateString();
        }).length,
        payments: payments.filter(pay => {
          const payDate = new Date(pay.created_date);
          return payDate.toDateString() === date.toDateString();
        }).reduce((sum, p) => sum + (p.amount || 0), 0) / 1000
      };
    });
    return last7Days;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-12 h-12 text-[#00B4D8] animate-spin" />
      </div>
    );
  }

  const widgetComponents = {
    revenue: (
      <Card className="hover:shadow-lg transition-all">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-600">إجمالي الإيرادات</span>
            <DollarSign className="w-5 h-5 text-green-600" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-gray-900">
            {dashboardData?.totalRevenue?.toLocaleString()} AED
          </p>
          <p className="text-xs text-green-600 mt-1">↑ 12% عن الشهر الماضي</p>
        </CardContent>
      </Card>
    ),
    users: (
      <Card className="hover:shadow-lg transition-all">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-600">المستخدمين النشطين</span>
            <Users className="w-5 h-5 text-blue-600" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-gray-900">{dashboardData?.totalUsers}</p>
          <p className="text-xs text-blue-600 mt-1">{dashboardData?.activeCompanies} شركة نشطة</p>
        </CardContent>
      </Card>
    ),
    invoices: (
      <Card className="hover:shadow-lg transition-all">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-600">الفواتير المعلقة</span>
            <FileText className="w-5 h-5 text-orange-600" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-gray-900">{dashboardData?.pendingInvoices}</p>
          <p className="text-xs text-gray-600 mt-1">تحتاج متابعة</p>
        </CardContent>
      </Card>
    ),
    rare: (
      <Card className="hover:shadow-lg transition-all border-2 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="text-sm font-semibold text-purple-600">RARE Assistant</span>
            <Activity className="w-5 h-5 text-purple-600" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-gray-900">98.5%</p>
          <p className="text-xs text-purple-600 mt-1">معدل الدقة</p>
          <Button size="sm" className="mt-3 w-full bg-gradient-to-r from-purple-500 to-pink-600">
            فتح RARE
          </Button>
        </CardContent>
      </Card>
    ),
    subscription: (
      <Card className="hover:shadow-lg transition-all">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-600">اشتراكات نشطة</span>
            <Crown className="w-5 h-5 text-yellow-600" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-gray-900">{dashboardData?.activeSubscriptions}</p>
          <p className="text-xs text-gray-600 mt-1">اشتراكات متجددة</p>
        </CardContent>
      </Card>
    ),
    activity: (
      <Card className="col-span-full hover:shadow-lg transition-all">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-gray-600" />
            النشاط الأخير
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {dashboardData?.recentActivities?.slice(0, 5).map((activity, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">{activity.event_type}</span>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(activity.timestamp).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">لوحة التحكم المركزية</h2>
          <p className="text-sm text-gray-600">نظرة شاملة على جميع العمليات</p>
        </div>
        <Button variant="outline" size="sm">
          <Settings className="w-4 h-4 ml-2" />
          تخصيص
        </Button>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {widgets
          .filter(w => w.visible)
          .sort((a, b) => a.order - b.order)
          .map((widget, index) => (
            <motion.div
              key={widget.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              {widgetComponents[widget.id]}
            </motion.div>
          ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>نشاط الفواتير</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={dashboardData?.chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="invoices" stroke="#00B4D8" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>المدفوعات (بالآلاف)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={dashboardData?.chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="payments" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}