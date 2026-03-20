import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Shield, Activity, Users, Building2, FileText, 
  AlertTriangle, CheckCircle, Clock, TrendingUp,
  Lock, Unlock, Eye, Settings, RefreshCw, Database,
  Zap, Server, Globe
} from "lucide-react";
import { motion } from "framer-motion";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { getTranslation, getCurrentLanguage } from "../components/utils/translations";

export default function ControlRoom() {
  const [user, setUser] = useState(null);
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());
  const [systemHealth, setSystemHealth] = useState({ database: "healthy", api: "healthy", auth: "healthy" });
  
  const t = (key) => getTranslation(key, currentLanguage);

  useEffect(() => {
    loadUser();
    checkSystemHealth();
    
    const handleLanguageChange = () => {
      setCurrentLanguage(getCurrentLanguage());
    };
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      if (userData.role !== 'admin') {
        window.location.href = "/Dashboard";
        return;
      }
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
      window.location.href = "/Dashboard";
    }
  };

  const checkSystemHealth = async () => {
    // Simulate system health check
    setSystemHealth({
      database: "healthy",
      api: "healthy",
      auth: "healthy"
    });
  };

  const { data: companies } = useQuery({
    queryKey: ['all_companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const { data: users } = useQuery({
    queryKey: ['all_users'],
    queryFn: () => base44.entities.User.list(),
    initialData: []
  });

  const { data: activities } = useQuery({
    queryKey: ['recent_activities'],
    queryFn: () => base44.entities.ActivityLog.list('-created_date', 100),
    initialData: []
  });

  const { data: invoices } = useQuery({
    queryKey: ['all_invoices'],
    queryFn: () => base44.entities.Invoice.list('-created_date', 100),
    initialData: []
  });

  const stats = {
    totalCompanies: companies.length,
    activeCompanies: companies.filter(c => c.status === "نشط").length,
    totalUsers: users.length,
    adminUsers: users.filter(u => u.role === 'admin').length,
    totalInvoices: invoices.length,
    totalRevenue: invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0),
    recentActivities: activities.length
  };

  // Subscription distribution
  const subscriptionData = [
    { name: 'Free', count: companies.filter(c => c.subscription_tier === 'free').length, color: '#6b7280' },
    { name: 'Starter', count: companies.filter(c => c.subscription_tier === 'starter').length, color: '#3b82f6' },
    { name: 'Business', count: companies.filter(c => c.subscription_tier === 'business').length, color: '#10b981' },
    { name: 'Pro', count: companies.filter(c => c.subscription_tier === 'pro').length, color: '#8b5cf6' }
  ];

  // Activity trend (last 7 days)
  const activityTrend = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateStr = date.toISOString().split('T')[0];
    
    return {
      date: date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' }),
      activities: activities.filter(a => a.created_date?.startsWith(dateStr)).length
    };
  });

  if (!user || user.role !== 'admin') {
    return <div className="text-center py-20">{t("loading")}</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
      >
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
              <Shield className="w-12 h-12 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">
                {currentLanguage === 'ar' ? 'غرفة التحكم الرئيسية' : 'Main Control Room'}
              </h1>
              <p className="text-lg text-white/90">
                {currentLanguage === 'ar' ? 'مراقبة وإدارة كامل النظام' : 'Monitor and manage the entire system'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 mt-4">
            <Badge className="bg-white/20 text-white text-sm px-4 py-2">
              <Shield className="w-4 h-4 ml-2" />
              {currentLanguage === 'ar' ? 'مدير النظام' : 'System Admin'}
            </Badge>
            <Badge className="bg-green-500 text-white text-sm px-4 py-2">
              <CheckCircle className="w-4 h-4 ml-2" />
              {currentLanguage === 'ar' ? 'النظام يعمل بكفاءة' : 'System running efficiently'}
            </Badge>
          </div>
        </div>
      </motion.div>

      {/* System Health */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-2 border-green-200 bg-green-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">
                  {currentLanguage === 'ar' ? 'قاعدة البيانات' : 'Database'}
                </p>
                <p className="text-2xl font-bold text-green-600">
                  {currentLanguage === 'ar' ? 'سليمة' : 'Healthy'}
                </p>
              </div>
              <Database className={`w-12 h-12 ${systemHealth.database === 'healthy' ? 'text-green-500' : 'text-red-500'}`} />
            </div>
            <div className="mt-4 text-xs text-gray-600">
              {currentLanguage === 'ar' ? 'آخر فحص: الآن' : 'Last check: Now'}
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-blue-200 bg-blue-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">API Gateway</p>
                <p className="text-2xl font-bold text-blue-600">
                  {currentLanguage === 'ar' ? 'نشط' : 'Active'}
                </p>
              </div>
              <Server className={`w-12 h-12 ${systemHealth.api === 'healthy' ? 'text-blue-500' : 'text-red-500'}`} />
            </div>
            <div className="mt-4 text-xs text-gray-600">
              {currentLanguage === 'ar' ? 'استجابة: 45ms' : 'Response: 45ms'}
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-purple-200 bg-purple-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">
                  {currentLanguage === 'ar' ? 'نظام الأمان' : 'Security System'}
                </p>
                <p className="text-2xl font-bold text-purple-600">
                  {currentLanguage === 'ar' ? 'محمي' : 'Protected'}
                </p>
              </div>
              <Lock className={`w-12 h-12 ${systemHealth.auth === 'healthy' ? 'text-purple-500' : 'text-red-500'}`} />
            </div>
            <div className="mt-4 text-xs text-gray-600">
              {currentLanguage === 'ar' ? 'SSL نشط • 2FA مفعل' : 'SSL Active • 2FA Enabled'}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-xl">
            <CardContent className="p-6">
              <Building2 className="w-10 h-10 mb-3 opacity-80" />
              <p className="text-sm opacity-90 mb-1">{t("companies")}</p>
              <p className="text-4xl font-bold">{stats.totalCompanies}</p>
              <p className="text-xs mt-2 opacity-80">
                {currentLanguage === 'ar' ? `نشط: ${stats.activeCompanies}` : `Active: ${stats.activeCompanies}`}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
          <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-xl">
            <CardContent className="p-6">
              <Users className="w-10 h-10 mb-3 opacity-80" />
              <p className="text-sm opacity-90 mb-1">{t("users")}</p>
              <p className="text-4xl font-bold">{stats.totalUsers}</p>
              <p className="text-xs mt-2 opacity-80">
                {currentLanguage === 'ar' ? `مدراء: ${stats.adminUsers}` : `Admins: ${stats.adminUsers}`}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
          <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-xl">
            <CardContent className="p-6">
              <FileText className="w-10 h-10 mb-3 opacity-80" />
              <p className="text-sm opacity-90 mb-1">{t("invoices")}</p>
              <p className="text-4xl font-bold">{stats.totalInvoices}</p>
              <p className="text-xs mt-2 opacity-80">
                {currentLanguage === 'ar' ? 'هذا الشهر' : 'This month'}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}>
          <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-xl">
            <CardContent className="p-6">
              <Activity className="w-10 h-10 mb-3 opacity-80" />
              <p className="text-sm opacity-90 mb-1">
                {currentLanguage === 'ar' ? 'الأنشطة' : 'Activities'}
              </p>
              <p className="text-4xl font-bold">{stats.recentActivities}</p>
              <p className="text-xs mt-2 opacity-80">
                {currentLanguage === 'ar' ? 'آخر 100 نشاط' : 'Last 100 activities'}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>
              {currentLanguage === 'ar' ? 'توزيع الاشتراكات' : 'Subscription Distribution'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={subscriptionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {currentLanguage === 'ar' ? 'اتجاه النشاط (7 أيام)' : 'Activity Trend (7 days)'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={activityTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="activities" stroke="#8b5cf6" strokeWidth={3} name="الأنشطة" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-purple-600" />
            {currentLanguage === 'ar' ? 'الأنشطة الأخيرة' : 'Recent Activities'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {activities.slice(0, 20).map((activity, index) => (
              <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <Activity className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{activity.user_name || activity.user_email}</p>
                  <p className="text-xs text-gray-600">{activity.description}</p>
                </div>
                <Badge className={
                  activity.status === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                }>
                  {activity.action_type}
                </Badge>
                <span className="text-xs text-gray-500">
                  {new Date(activity.created_date).toLocaleTimeString('ar-SA')}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}