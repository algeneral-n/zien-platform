import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { 
  BarChart3, Users, Building2, Activity, Settings, 
  TrendingUp, RefreshCw, Shield, Bell, Search,
  Calendar, FileText, CreditCard, CheckCircle, AlertTriangle,
  Clock, Download, Filter, Eye, Plug, Database, Globe
} from "lucide-react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import UsageAnalytics from "../components/owner/UsageAnalytics";
import UserManagementPanel from "../components/owner/UserManagementPanel";
import IntegrationMonitor from "../components/owner/IntegrationMonitor";
import SyncLogsViewer from "../components/owner/SyncLogsViewer";
import CompanySettings from "../components/owner/CompanySettings";

export default function OwnerDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState("7d");
  const [user, setUser] = useState(null);
  const [company, setCompany] = useState(null);

  useEffect(() => {
    loadUserAndCompany();
  }, []);

  const loadUserAndCompany = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);

      const companies = await base44.entities.Company.filter({ admin_email: userData.email });
      if (companies.length > 0) {
        setCompany(companies[0]);
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  // إحصائيات عامة
  const { data: stats } = useQuery({
    queryKey: ['owner-stats', company?.id],
    queryFn: async () => {
      if (!company) return null;

      const [users, invoices, contracts, payments, employees, projects] = await Promise.all([
        base44.entities.User.list(),
        base44.entities.Invoice.filter({ company_id: company.id }),
        base44.entities.Contract.filter({ company_id: company.id }),
        base44.entities.Payment.filter({ company_id: company.id }),
        base44.entities.Employee.filter({ company_id: company.id }),
        base44.entities.Project.filter({ company_id: company.id })
      ]);

      const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
      const activeContracts = contracts.filter(c => c.status === 'active').length;
      const pendingInvoices = invoices.filter(i => i.status === 'pending').length;

      return {
        totalUsers: users.length,
        totalInvoices: invoices.length,
        totalContracts: contracts.length,
        activeContracts,
        pendingInvoices,
        totalPayments: payments.length,
        totalRevenue,
        totalEmployees: employees.length,
        totalProjects: projects.length,
        activeProjects: projects.filter(p => p.status === 'in_progress').length
      };
    },
    enabled: !!company
  });

  // سجلات النشاط
  const { data: activityLogs } = useQuery({
    queryKey: ['activity-logs', company?.id],
    queryFn: async () => {
      if (!company) return [];
      return base44.entities.UserActivityLog.filter({}, '-timestamp', 50);
    },
    enabled: !!company
  });

  // سجلات المزامنة
  const { data: syncLogs } = useQuery({
    queryKey: ['sync-logs', company?.id],
    queryFn: async () => {
      if (!company) return [];
      try {
        return await base44.entities.SyncLog.filter({ company_id: company.id }, '-created_date', 20);
      } catch {
        return [];
      }
    },
    enabled: !!company
  });

  // التكاملات
  const { data: integrations } = useQuery({
    queryKey: ['integrations', company?.id],
    queryFn: async () => {
      if (!company) return [];
      try {
        return await base44.entities.Integration.filter({ company_id: company.id });
      } catch {
        return [];
      }
    },
    enabled: !!company
  });

  const language = localStorage.getItem('language') || 'ar';
  const isRTL = language === 'ar';

  const statCards = [
    { label: isRTL ? 'المستخدمين' : 'Users', value: stats?.totalUsers || 0, icon: Users, color: 'from-blue-500 to-cyan-500', change: '+12%' },
    { label: isRTL ? 'الموظفين' : 'Employees', value: stats?.totalEmployees || 0, icon: Users, color: 'from-green-500 to-emerald-500', change: '+5%' },
    { label: isRTL ? 'الفواتير' : 'Invoices', value: stats?.totalInvoices || 0, icon: FileText, color: 'from-purple-500 to-pink-500', change: '+8%' },
    { label: isRTL ? 'العقود النشطة' : 'Active Contracts', value: stats?.activeContracts || 0, icon: FileText, color: 'from-orange-500 to-red-500', change: '+3%' },
    { label: isRTL ? 'المشاريع' : 'Projects', value: stats?.totalProjects || 0, icon: Building2, color: 'from-indigo-500 to-purple-500', change: '+15%' },
    { label: isRTL ? 'الإيرادات' : 'Revenue', value: `${(stats?.totalRevenue || 0).toLocaleString()} AED`, icon: CreditCard, color: 'from-yellow-500 to-orange-500', change: '+22%' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 p-4 md:p-6" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-white flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              {isRTL ? 'لوحة تحكم المالك' : 'Owner Dashboard'}
            </h1>
            <p className="text-gray-400 mt-1">
              {isRTL ? `مرحباً، ${user?.full_name || 'المالك'} - ${company?.name || 'شركتك'}` : `Welcome, ${user?.full_name || 'Owner'} - ${company?.name || 'Your Company'}`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder={isRTL ? "بحث..." : "Search..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10 bg-gray-800 border-gray-700 text-white w-48"
              />
            </div>
            <Button variant="outline" className="border-gray-700 text-gray-300">
              <Filter className="w-4 h-4 mr-2" />
              {isRTL ? 'فلترة' : 'Filter'}
            </Button>
            <Button className="bg-gradient-to-r from-cyan-500 to-blue-600">
              <Download className="w-4 h-4 mr-2" />
              {isRTL ? 'تصدير' : 'Export'}
            </Button>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="bg-gray-800/50 border-gray-700 hover:border-cyan-500/50 transition-all">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                    <stat.icon className="w-5 h-5 text-white" />
                  </div>
                  <Badge className="bg-green-500/20 text-green-400 text-xs">{stat.change}</Badge>
                </div>
                <p className="text-2xl font-black text-white">{stat.value}</p>
                <p className="text-xs text-gray-400">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-gray-800 border border-gray-700 p-1 flex-wrap">
          <TabsTrigger value="overview" className="data-[state=active]:bg-cyan-600">
            <BarChart3 className="w-4 h-4 mr-2" />
            {isRTL ? 'نظرة عامة' : 'Overview'}
          </TabsTrigger>
          <TabsTrigger value="analytics" className="data-[state=active]:bg-cyan-600">
            <TrendingUp className="w-4 h-4 mr-2" />
            {isRTL ? 'التحليلات' : 'Analytics'}
          </TabsTrigger>
          <TabsTrigger value="users" className="data-[state=active]:bg-cyan-600">
            <Users className="w-4 h-4 mr-2" />
            {isRTL ? 'المستخدمين' : 'Users'}
          </TabsTrigger>
          <TabsTrigger value="integrations" className="data-[state=active]:bg-cyan-600">
            <Plug className="w-4 h-4 mr-2" />
            {isRTL ? 'التكاملات' : 'Integrations'}
          </TabsTrigger>
          <TabsTrigger value="sync" className="data-[state=active]:bg-cyan-600">
            <RefreshCw className="w-4 h-4 mr-2" />
            {isRTL ? 'المزامنة' : 'Sync'}
          </TabsTrigger>
          <TabsTrigger value="settings" className="data-[state=active]:bg-cyan-600">
            <Settings className="w-4 h-4 mr-2" />
            {isRTL ? 'الإعدادات' : 'Settings'}
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Activity Chart */}
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-cyan-400" />
                  {isRTL ? 'نشاط المستخدمين' : 'User Activity'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={[
                    { name: 'Sat', views: 400, actions: 240 },
                    { name: 'Sun', views: 300, actions: 139 },
                    { name: 'Mon', views: 520, actions: 380 },
                    { name: 'Tue', views: 478, actions: 390 },
                    { name: 'Wed', views: 589, actions: 480 },
                    { name: 'Thu', views: 639, actions: 380 },
                    { name: 'Fri', views: 450, actions: 250 },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="name" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none' }} />
                    <Line type="monotone" dataKey="views" stroke="#06B6D4" strokeWidth={2} />
                    <Line type="monotone" dataKey="actions" stroke="#8B5CF6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Revenue Chart */}
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-green-400" />
                  {isRTL ? 'الإيرادات الشهرية' : 'Monthly Revenue'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={[
                    { month: 'Jan', revenue: 45000 },
                    { month: 'Feb', revenue: 52000 },
                    { month: 'Mar', revenue: 48000 },
                    { month: 'Apr', revenue: 61000 },
                    { month: 'May', revenue: 55000 },
                    { month: 'Jun', revenue: 67000 },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="month" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none' }} />
                    <Bar dataKey="revenue" fill="url(#colorRevenue)" radius={[4, 4, 0, 0]} />
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" />
                        <stop offset="100%" stopColor="#059669" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-purple-400" />
                {isRTL ? 'النشاط الأخير' : 'Recent Activity'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {activityLogs?.slice(0, 10).map((log, index) => (
                  <motion.div
                    key={log.id || index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center gap-3 p-3 bg-gray-700/30 rounded-lg"
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      log.activity_type === 'page_view' ? 'bg-blue-500/20 text-blue-400' :
                      log.activity_type === 'action' ? 'bg-green-500/20 text-green-400' :
                      'bg-purple-500/20 text-purple-400'
                    }`}>
                      {log.activity_type === 'page_view' ? <Eye className="w-4 h-4" /> :
                       log.activity_type === 'action' ? <CheckCircle className="w-4 h-4" /> :
                       <Activity className="w-4 h-4" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-white text-sm font-medium">
                        {log.user_email?.split('@')[0] || 'User'}
                      </p>
                      <p className="text-gray-400 text-xs">
                        {log.page_name || log.activity_type}
                      </p>
                    </div>
                    <span className="text-gray-500 text-xs">
                      {log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : '--:--'}
                    </span>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <UsageAnalytics companyId={company?.id} language={language} />
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users">
          <UserManagementPanel companyId={company?.id} language={language} />
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations">
          <IntegrationMonitor companyId={company?.id} language={language} integrations={integrations} />
        </TabsContent>

        {/* Sync Tab */}
        <TabsContent value="sync">
          <SyncLogsViewer companyId={company?.id} language={language} syncLogs={syncLogs} />
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings">
          <CompanySettings company={company} language={language} onUpdate={loadUserAndCompany} />
        </TabsContent>
      </Tabs>
    </div>
  );
}