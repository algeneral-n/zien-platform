import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  LayoutGrid, 
  Settings, 
  Eye, 
  EyeOff,
  DollarSign,
  FileText,
  Clock,
  Building2,
  Users,
  Brain,
  CreditCard,
  TrendingUp,
  Activity,
  CheckCircle,
  Zap,
  ArrowRight,
  Star,
  BarChart3,
  MessageSquare,
  Shield,
  Plus
} from "lucide-react";
import { motion } from "framer-motion";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function RoleCustomizableDashboard({ user }) {
  const [editMode, setEditMode] = useState(false);
  const [widgetLayout, setWidgetLayout] = useState([]);
  const [currentLanguage] = useState(() => localStorage.getItem('language') || 'ar');

  const { data: dashboardData } = useQuery({
    queryKey: ['dashboard-data'],
    queryFn: async () => {
      const [invoices, contracts, payments, companies, notifications, activityLogs] = await Promise.all([
        base44.entities.Invoice.list('-created_date', 50),
        base44.entities.Contract.list('-created_date', 50),
        base44.entities.Payment.list('-created_date', 50),
        base44.entities.Company.list(),
        base44.entities.InAppNotification.filter({ user_email: user.email, is_read: false }),
        base44.entities.UserActivityLog.filter({ user_email: user.email }, '-created_date', 100)
      ]);

      return { invoices, contracts, payments, companies, notifications, activityLogs };
    }
  });

  const { data: settings } = useQuery({
    queryKey: ['dashboard-settings', user.email],
    queryFn: () => base44.entities.DashboardSettings.filter({ user_email: user.email })
  });

  useEffect(() => {
    if (settings && settings.length > 0) {
      setWidgetLayout(settings[0].widget_layout || getDefaultLayout());
    } else {
      setWidgetLayout(getDefaultLayout());
    }
  }, [settings]);

  const getDefaultLayout = () => {
    const isAdmin = user.role === 'admin' || user.email === 'algeneral.n.s@gmail.com';
    
    return isAdmin ? [
      { id: 'revenue', type: 'stat', visible: true, position: 0 },
      { id: 'invoices', type: 'stat', visible: true, position: 1 },
      { id: 'contracts', type: 'stat', visible: true, position: 2 },
      { id: 'companies', type: 'stat', visible: true, position: 3 },
      { id: 'revenue-chart', type: 'chart', visible: true, position: 4 },
      { id: 'contract-status', type: 'chart', visible: true, position: 5 },
      { id: 'recent-activity', type: 'list', visible: true, position: 6 },
      { id: 'rare-insights', type: 'ai', visible: true, position: 7 }
    ] : [
      { id: 'my-tasks', type: 'stat', visible: true, position: 0 },
      { id: 'my-invoices', type: 'stat', visible: true, position: 1 },
      { id: 'notifications', type: 'stat', visible: true, position: 2 },
      { id: 'activity', type: 'list', visible: true, position: 3 }
    ];
  };

  const saveLayout = async () => {
    try {
      const existing = settings && settings.length > 0 ? settings[0] : null;
      
      if (existing) {
        await base44.entities.DashboardSettings.update(existing.id, {
          widget_layout: widgetLayout
        });
      } else {
        await base44.entities.DashboardSettings.create({
          user_email: user.email,
          widget_layout: widgetLayout
        });
      }
      
      setEditMode(false);
    } catch (error) {
      console.error('Error saving layout:', error);
    }
  };

  const toggleWidget = (widgetId) => {
    setWidgetLayout(prev =>
      prev.map(w => w.id === widgetId ? { ...w, visible: !w.visible } : w)
    );
  };

  const calculateStats = () => {
    if (!dashboardData) return {};

    const totalRevenue = dashboardData.payments
      ?.filter(p => p.status === 'مكتمل')
      .reduce((sum, p) => sum + (p.amount || 0), 0) || 0;

    const pendingInvoices = dashboardData.invoices?.filter(i => i.status === 'معلقة').length || 0;
    const activeContracts = dashboardData.contracts?.filter(c => c.status === 'نشط').length || 0;
    const totalCompanies = dashboardData.companies?.length || 0;

    return { totalRevenue, pendingInvoices, activeContracts, totalCompanies };
  };

  const getFrequentlyUsedFeatures = () => {
    if (!dashboardData?.activityLogs) return [];

    const pageVisits = {};
    dashboardData.activityLogs.forEach(log => {
      if (log.activity_type === 'page_view') {
        const page = log.page_name;
        pageVisits[page] = (pageVisits[page] || 0) + 1;
      }
    });

    const sortedPages = Object.entries(pageVisits)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);

    const pageIcons = {
      'Invoices': FileText,
      'Contracts': FileText,
      'Payments': CreditCard,
      'Companies': Building2,
      'Reports': BarChart3,
      'Chat': MessageSquare,
      'HRSystem': Users,
      'RAREAI': Brain
    };

    return sortedPages.map(([page, count]) => ({
      page,
      count,
      icon: pageIcons[page] || Activity
    }));
  };

  const getPersonalizedInsights = () => {
    if (!dashboardData) return [];

    const insights = [];

    // Overdue invoices
    const overdueInvoices = dashboardData.invoices?.filter(i => 
      i.status === 'متأخرة'
    ).length || 0;
    if (overdueInvoices > 0) {
      insights.push({
        type: 'warning',
        icon: Clock,
        title: currentLanguage === 'ar' ? 'فواتير متأخرة' : 'Overdue Invoices',
        message: currentLanguage === 'ar' 
          ? `لديك ${overdueInvoices} فاتورة متأخرة تحتاج متابعة`
          : `You have ${overdueInvoices} overdue invoices that need follow-up`,
        action: 'Invoices'
      });
    }

    // Expiring contracts
    const expiringContracts = dashboardData.contracts?.filter(c => {
      if (!c.end_date) return false;
      const daysUntilExpiry = Math.floor((new Date(c.end_date) - new Date()) / (1000 * 60 * 60 * 24));
      return daysUntilExpiry > 0 && daysUntilExpiry <= 30;
    }).length || 0;

    if (expiringContracts > 0) {
      insights.push({
        type: 'info',
        icon: FileText,
        title: currentLanguage === 'ar' ? 'عقود ستنتهي قريباً' : 'Expiring Contracts',
        message: currentLanguage === 'ar'
          ? `${expiringContracts} عقود ستنتهي خلال 30 يوم`
          : `${expiringContracts} contracts expiring in 30 days`,
        action: 'Contracts'
      });
    }

    // Revenue trend
    if (dashboardData.payments?.length >= 2) {
      const recent = dashboardData.payments.slice(0, 10);
      const older = dashboardData.payments.slice(10, 20);
      const recentTotal = recent.reduce((sum, p) => sum + (p.amount || 0), 0);
      const olderTotal = older.reduce((sum, p) => sum + (p.amount || 0), 0);
      
      if (recentTotal > olderTotal * 1.2) {
        insights.push({
          type: 'success',
          icon: TrendingUp,
          title: currentLanguage === 'ar' ? 'نمو ممتاز!' : 'Excellent Growth!',
          message: currentLanguage === 'ar'
            ? 'إيراداتك تنمو بشكل ملحوظ هذا الشهر'
            : 'Your revenue is growing significantly this month',
          action: 'Reports'
        });
      }
    }

    return insights;
  };

  const stats = calculateStats();
  const frequentFeatures = getFrequentlyUsedFeatures();
  const personalizedInsights = getPersonalizedInsights();

  const widgetComponents = {
    revenue: () => (
      <Card className="dark:bg-gray-800 3d-mode:card-3d">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-600 dark:text-white">
              {currentLanguage === 'ar' ? 'إجمالي الإيرادات' : 'Total Revenue'}
            </p>
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalRevenue?.toLocaleString()} AED</p>
        </CardContent>
      </Card>
    ),
    invoices: () => (
      <Card className="dark:bg-gray-800 3d-mode:card-3d">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-600 dark:text-white">
              {currentLanguage === 'ar' ? 'الفواتير المعلقة' : 'Pending Invoices'}
            </p>
            <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
              <Clock className="w-6 h-6 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.pendingInvoices}</p>
        </CardContent>
      </Card>
    ),
    contracts: () => (
      <Card className="dark:bg-gray-800 3d-mode:card-3d">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-600 dark:text-white">
              {currentLanguage === 'ar' ? 'العقود النشطة' : 'Active Contracts'}
            </p>
            <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-violet-500 rounded-xl flex items-center justify-center shadow-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.activeContracts}</p>
        </CardContent>
      </Card>
    ),
    companies: () => (
      <Card className="dark:bg-gray-800 3d-mode:card-3d">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-600 dark:text-white">
              {currentLanguage === 'ar' ? 'الشركات المسجلة' : 'Registered Companies'}
            </p>
            <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-red-500 rounded-xl flex items-center justify-center shadow-lg">
              <Building2 className="w-6 h-6 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalCompanies}</p>
        </CardContent>
      </Card>
    ),
    'revenue-chart': () => (
      <Card className="dark:bg-gray-800 3d-mode:card-3d col-span-2">
        <CardHeader>
          <CardTitle className="dark:text-white">
            {currentLanguage === 'ar' ? 'الإيرادات الشهرية' : 'Monthly Revenue'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={dashboardData?.payments?.slice(0, 6).reverse().map((p, i) => ({
              name: `الشهر ${i + 1}`,
              amount: p.amount || 0
            }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="amount" stroke="#00B4D8" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    ),
    'contract-status': () => (
      <Card className="dark:bg-gray-800 3d-mode:card-3d">
        <CardHeader>
          <CardTitle className="dark:text-white">
            {currentLanguage === 'ar' ? 'حالة العقود' : 'Contract Status'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={[
                  { name: 'نشط', value: dashboardData?.contracts?.filter(c => c.status === 'نشط').length || 0, color: '#10b981' },
                  { name: 'منتهي', value: dashboardData?.contracts?.filter(c => c.status === 'منتهي').length || 0, color: '#ef4444' }
                ]}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label
              >
                {[
                  { color: '#10b981' },
                  { color: '#ef4444' }
                ].map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    ),
    'recent-activity': () => (
      <Card className="dark:bg-gray-800 3d-mode:card-3d col-span-2">
        <CardHeader>
          <CardTitle className="dark:text-white">
            {currentLanguage === 'ar' ? 'النشاط الأخير' : 'Recent Activity'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {dashboardData?.invoices?.slice(0, 5).map((invoice) => (
              <div key={invoice.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 3d-mode:bg-purple-900/30 rounded-lg">
                <div>
                  <p className="font-semibold dark:text-white">
                    {currentLanguage === 'ar' ? 'فاتورة' : 'Invoice'} #{invoice.invoice_number}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{invoice.client_name}</p>
                </div>
                <p className="font-bold dark:text-white">
                  {invoice.total_amount?.toLocaleString()} {invoice.currency}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    ),
    'rare-insights': () => (
      <Card className="dark:bg-gray-800 3d-mode:card-3d col-span-2 border-2 border-purple-400">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
            <Brain className="w-5 h-5" />
            {currentLanguage === 'ar' ? 'رؤى RARE الذكية المخصصة لك' : 'RARE Personalized Insights'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {personalizedInsights.length > 0 ? (
              personalizedInsights.slice(0, 2).map((insight, i) => {
                const Icon = insight.icon;
                return (
                  <div key={i} className="p-4 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Icon className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-bold text-purple-900 dark:text-purple-300 mb-1">
                          {insight.title}
                        </p>
                        <p className="text-sm text-gray-700 dark:text-white">
                          {insight.message}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-4 bg-purple-50 dark:bg-purple-900/30 rounded-lg text-center">
                <Brain className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 dark:text-white">
                  {currentLanguage === 'ar' 
                    ? 'سأبدأ بتقديم رؤى مخصصة بعد تحليل نشاطك' 
                    : "I'll start providing personalized insights after analyzing your activity"}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    ),
    'my-tasks': () => (
      <Card className="dark:bg-gray-800 3d-mode:card-3d">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-600 dark:text-white">
              {currentLanguage === 'ar' ? 'مهامي' : 'My Tasks'}
            </p>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {dashboardData?.invoices?.filter(i => i.created_by === user.email).length || 0}
          </p>
          <p className="text-xs text-gray-500 mt-2">
            {currentLanguage === 'ar' ? 'المهام النشطة' : 'Active Tasks'}
          </p>
        </CardContent>
      </Card>
    ),
    'my-invoices': () => (
      <Card className="dark:bg-gray-800 3d-mode:card-3d">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-600 dark:text-white">
              {currentLanguage === 'ar' ? 'فواتيري' : 'My Invoices'}
            </p>
            <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {dashboardData?.invoices?.filter(i => i.created_by === user.email).length || 0}
          </p>
        </CardContent>
      </Card>
    ),
    'notifications': () => (
      <Card className="dark:bg-gray-800 3d-mode:card-3d">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-600 dark:text-white">
              {currentLanguage === 'ar' ? 'الإشعارات' : 'Notifications'}
            </p>
            <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
              <Activity className="w-6 h-6 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {dashboardData?.notifications?.length || 0}
          </p>
        </CardContent>
      </Card>
    ),
    'activity': () => (
      <Card className="dark:bg-gray-800 3d-mode:card-3d col-span-2">
        <CardHeader>
          <CardTitle className="dark:text-white">
            {currentLanguage === 'ar' ? 'نشاطي الأخير' : 'My Recent Activity'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {dashboardData?.activityLogs?.slice(0, 5).map((log, i) => (
              <div key={i} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#00B4D8]" />
                  <span className="text-sm dark:text-white">{log.page_name || log.activity_type}</span>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(log.created_date).toLocaleDateString('ar-SA')}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  };

  const visibleWidgets = widgetLayout
    .filter(w => w.visible)
    .sort((a, b) => a.position - b.position);

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            {currentLanguage === 'ar' ? `مرحباً ${user.full_name}!` : `Welcome ${user.full_name}!`}
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            {currentLanguage === 'ar' ? 'لوحة التحكم المخصصة لك' : 'Your Personalized Dashboard'}
          </p>
        </div>
        <Button
          onClick={() => editMode ? saveLayout() : setEditMode(true)}
          variant={editMode ? "default" : "outline"}
          className={editMode ? "bg-green-600 hover:bg-green-700" : ""}
        >
          <Settings className="w-4 h-4 ml-2" />
          {editMode 
            ? (currentLanguage === 'ar' ? 'حفظ' : 'Save')
            : (currentLanguage === 'ar' ? 'تخصيص' : 'Customize')}
        </Button>
      </div>

      {/* Personalized Insights */}
      {personalizedInsights.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {personalizedInsights.map((insight, i) => {
            const Icon = insight.icon;
            const colors = {
              warning: 'from-yellow-500 to-orange-500',
              info: 'from-blue-500 to-cyan-500',
              success: 'from-green-500 to-emerald-500'
            };

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className={`border-2 ${
                  insight.type === 'warning' ? 'border-orange-300 bg-orange-50/50' :
                  insight.type === 'info' ? 'border-blue-300 bg-blue-50/50' :
                  'border-green-300 bg-green-50/50'
                } dark:bg-gray-800`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 bg-gradient-to-br ${colors[insight.type]} rounded-lg flex items-center justify-center flex-shrink-0`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm text-gray-900 dark:text-white mb-1">{insight.title}</h4>
                        <p className="text-xs text-gray-700 dark:text-gray-300 mb-2">{insight.message}</p>
                        <Link to={createPageUrl(insight.action)}>
                          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs">
                            {currentLanguage === 'ar' ? 'عرض' : 'View'}
                            <ArrowRight className="w-3 h-3 mr-1" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Quick Actions - Frequently Used Features */}
      {frequentFeatures.length > 0 && (
        <Card className="border-2 border-[#00B4D8] dark:bg-gray-800">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Zap className="w-5 h-5 text-[#00B4D8]" />
              {currentLanguage === 'ar' ? 'وصول سريع للميزات المفضلة' : 'Quick Access to Favorite Features'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {frequentFeatures.map((feature, i) => {
                const Icon = feature.icon;
                return (
                  <Link key={i} to={createPageUrl(feature.page)}>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="p-4 bg-gradient-to-br from-[#00B4D8]/10 to-[#0077B6]/10 hover:from-[#00B4D8]/20 hover:to-[#0077B6]/20 rounded-xl border-2 border-[#00B4D8]/30 cursor-pointer transition-all"
                    >
                      <Icon className="w-6 h-6 text-[#0077B6] mx-auto mb-2" />
                      <p className="text-xs font-semibold text-center text-gray-900 dark:text-white">
                        {feature.page}
                      </p>
                      <Badge className="w-full mt-2 bg-[#00B4D8]/20 text-[#0077B6] text-xs justify-center">
                        {feature.count} {currentLanguage === 'ar' ? 'زيارة' : 'visits'}
                      </Badge>
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Mode Toggle */}
      {editMode && (
        <Card className="border-2 border-blue-400 dark:bg-gray-800">
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-2">
              {widgetLayout.map(widget => (
                <Button
                  key={widget.id}
                  onClick={() => toggleWidget(widget.id)}
                  variant={widget.visible ? "default" : "outline"}
                  size="sm"
                  className="gap-2"
                >
                  {widget.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  {widget.id}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Widgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {visibleWidgets.map((widget, index) => {
          const Component = widgetComponents[widget.id];
          return Component ? (
            <motion.div
              key={widget.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={widget.type === 'chart' || widget.type === 'list' || widget.type === 'ai' ? 'col-span-1 md:col-span-2' : ''}
            >
              {Component()}
            </motion.div>
          ) : null;
        })}
      </div>
    </div>
  );
}