import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Crown, Users, Building2, DollarSign, Activity, 
  TrendingUp, AlertTriangle, CheckCircle, Zap,
  BarChart3, Shield, Settings, Bell, Eye
} from "lucide-react";
import { motion } from "framer-motion";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { toast } from "sonner";

export default function PlatformOwnerDashboard() {
  const [user, setUser] = useState(null);
  const [timeRange, setTimeRange] = useState('30d');

  useEffect(() => {
    checkOwnerAccess();
  }, []);

  const checkOwnerAccess = async () => {
    try {
      const userData = await base44.auth.me();
      if (userData.email !== 'algeneral.n.s@gmail.com') {
        toast.error('غير مصرح - للمالك فقط');
        window.location.href = '/';
        return;
      }
      setUser(userData);
    } catch (error) {
      console.error("Error:", error);
      window.location.href = '/';
    }
  };

  // Fetch all platform data
  const { data: allUsers = [] } = useQuery({
    queryKey: ['all_users'],
    queryFn: () => base44.entities.User.list(),
    enabled: !!user
  });

  const { data: allCompanies = [] } = useQuery({
    queryKey: ['all_companies'],
    queryFn: () => base44.entities.Company.list(),
    enabled: !!user
  });

  const { data: allInvoices = [] } = useQuery({
    queryKey: ['all_invoices'],
    queryFn: () => base44.entities.Invoice.list(),
    enabled: !!user
  });

  const { data: allContracts = [] } = useQuery({
    queryKey: ['all_contracts'],
    queryFn: () => base44.entities.Contract.list(),
    enabled: !!user
  });

  const { data: activityLogs = [] } = useQuery({
    queryKey: ['activity_logs'],
    queryFn: () => base44.entities.UserActivityLog.list('-created_date', 100),
    enabled: !!user
  });

  const { data: subscriptions = [] } = useQuery({
    queryKey: ['subscriptions'],
    queryFn: () => base44.entities.TenantSubscription.list(),
    enabled: !!user
  });

  // Calculate platform stats
  const platformStats = {
    totalUsers: allUsers.length,
    activeUsers: allUsers.filter(u => {
      const lastActivity = activityLogs.find(log => log.user_email === u.email);
      if (!lastActivity) return false;
      const daysSinceActive = (Date.now() - new Date(lastActivity.created_date)) / (1000 * 60 * 60 * 24);
      return daysSinceActive <= 7;
    }).length,
    totalCompanies: allCompanies.length,
    activeCompanies: allCompanies.filter(c => c.status === 'نشط').length,
    totalRevenue: allInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0),
    activeContracts: allContracts.filter(c => c.status === 'نشط').length,
    paidSubscriptions: subscriptions.filter(s => s.current_plan !== 'free').length
  };

  // Subscription distribution
  const subscriptionData = [
    { name: 'Free', value: subscriptions.filter(s => s.current_plan === 'free').length, color: '#6b7280' },
    { name: 'Starter', value: subscriptions.filter(s => s.current_plan === 'starter').length, color: '#00B4D8' },
    { name: 'Business', value: subscriptions.filter(s => s.current_plan === 'business').length, color: '#0077B6' },
    { name: 'Professional', value: subscriptions.filter(s => s.current_plan === 'professional').length, color: '#03045E' }
  ];

  // Activity trend (last 7 days)
  const activityTrend = [...Array(7)].map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateStr = date.toISOString().split('T')[0];
    
    return {
      date: date.toLocaleDateString('ar-SA', { weekday: 'short' }),
      activities: activityLogs.filter(log => 
        log.created_date?.startsWith(dateStr)
      ).length
    };
  });

  const statCards = [
    { 
      title: 'إجمالي المستخدمين', 
      value: platformStats.totalUsers, 
      subValue: `${platformStats.activeUsers} نشط`,
      icon: Users, 
      color: 'from-blue-500 to-cyan-500',
      trend: '+12%'
    },
    { 
      title: 'الشركات المسجلة', 
      value: platformStats.totalCompanies,
      subValue: `${platformStats.activeCompanies} نشط`,
      icon: Building2, 
      color: 'from-purple-500 to-pink-500',
      trend: '+8%'
    },
    { 
      title: 'الإيرادات الكلية', 
      value: `${(platformStats.totalRevenue / 1000).toFixed(1)}K`,
      subValue: 'AED',
      icon: DollarSign, 
      color: 'from-green-500 to-emerald-500',
      trend: '+24%'
    },
    { 
      title: 'الاشتراكات المدفوعة', 
      value: platformStats.paidSubscriptions,
      subValue: `من ${subscriptions.length}`,
      icon: Crown, 
      color: 'from-yellow-500 to-orange-500',
      trend: '+15%'
    }
  ];

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">جاري التحقق من الصلاحيات...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header */}
      <motion.div 
        initial={{ y: -20 }}
        animate={{ y: 0 }}
        className="bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 rounded-2xl p-8 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center"
            >
              <Crown className="w-10 h-10" />
            </motion.div>
            <div>
              <h1 className="text-3xl font-bold">لوحة تحكم مالك المنصة</h1>
              <p className="text-yellow-100">مرحباً {user.full_name} - تحكم كامل في المنصة</p>
            </div>
          </div>
          <Badge className="bg-white text-orange-600 text-lg px-4 py-2">
            <Zap className="w-5 h-5 ml-2" />
            صلاحيات كاملة
          </Badge>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
            >
              <Card className="hover:shadow-2xl transition-all border-2">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <Badge className="bg-green-100 text-green-700">
                      {stat.trend}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-4xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.subValue}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid grid-cols-4 w-full max-w-2xl">
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="users">المستخدمين</TabsTrigger>
          <TabsTrigger value="companies">الشركات</TabsTrigger>
          <TabsTrigger value="activity">النشاطات</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Activity Trend */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    اتجاه النشاط (7 أيام)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={activityTrend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="activities" stroke="#00B4D8" strokeWidth={3} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            {/* Subscription Distribution */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    توزيع الاشتراكات
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={subscriptionData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label
                      >
                        {subscriptionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* System Health */}
          <Card className="border-2 border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700">
                <CheckCircle className="w-5 h-5" />
                صحة النظام
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'وقت التشغيل', value: '99.9%', status: 'success' },
                  { label: 'استجابة API', value: '< 200ms', status: 'success' },
                  { label: 'التخزين', value: '45% مستخدم', status: 'success' },
                  { label: 'الأخطاء', value: '0.01%', status: 'warning' }
                ].map((metric, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className={`p-4 rounded-lg ${
                      metric.status === 'success' ? 'bg-green-50' : 'bg-yellow-50'
                    }`}
                  >
                    <p className="text-xs text-gray-600 mb-1">{metric.label}</p>
                    <p className={`text-2xl font-bold ${
                      metric.status === 'success' ? 'text-green-700' : 'text-yellow-700'
                    }`}>
                      {metric.value}
                    </p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>إدارة المستخدمين</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {allUsers.slice(0, 10).map((u, i) => (
                  <motion.div
                    key={u.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div>
                      <p className="font-semibold">{u.full_name}</p>
                      <p className="text-sm text-gray-600">{u.email}</p>
                    </div>
                    <Badge className={u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}>
                      {u.role}
                    </Badge>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Companies Tab */}
        <TabsContent value="companies">
          <Card>
            <CardHeader>
              <CardTitle>الشركات المسجلة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {allCompanies.slice(0, 10).map((company, i) => (
                  <motion.div
                    key={company.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="font-semibold">{company.name}</p>
                      <p className="text-sm text-gray-600">{company.admin_email}</p>
                    </div>
                    <Badge className={company.subscription_tier === 'free' ? 'bg-gray-100' : 'bg-green-100 text-green-700'}>
                      {company.subscription_tier}
                    </Badge>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Activity Tab */}
        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>سجل النشاطات الأخير</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {activityLogs.slice(0, 15).map((log, i) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg text-sm"
                  >
                    <Activity className="w-4 h-4 text-blue-600" />
                    <div className="flex-1">
                      <p className="font-medium">{log.user_email}</p>
                      <p className="text-gray-600">{log.activity_type} - {log.page_name}</p>
                    </div>
                    <p className="text-xs text-gray-500">
                      {new Date(log.created_date).toLocaleString('ar-SA')}
                    </p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}