import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion } from "framer-motion";
import {
  Cloud, Calendar, Music, Mail, Users, CheckCircle,
  TrendingUp, Activity, Settings, Zap, BarChart3,
  Eye, RefreshCw, Sparkles, Database, Bell
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import SmartIntegrationsManager from "../components/rare/SmartIntegrationsManager";
import EmailIntegration from "../components/rare/EmailIntegration";
import CRMIntegration from "../components/rare/CRMIntegration";
import ProjectManagementIntegration from "../components/rare/ProjectManagementIntegration";
import CalendarIntegration from "../components/rare/CalendarIntegration";
import WeatherIntegration from "../components/rare/WeatherIntegration";
import MusicIntegration from "../components/rare/MusicIntegration";
import { toast } from "sonner";

export default function IntegrationsDashboard() {
  const [user, setUser] = useState(null);
  const [enabledIntegrations, setEnabledIntegrations] = useState([]);
  const [usageStats, setUsageStats] = useState({});
  const [integrationData, setIntegrationData] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);

      const enabled = await SmartIntegrationsManager.loadEnabledIntegrations(userData.email);
      setEnabledIntegrations(enabled);

      const stats = SmartIntegrationsManager.getUsageStats(userData.email);
      setUsageStats(stats);

      // جلب بيانات من كل تكامل
      await loadIntegrationData(enabled, userData.email);

      setLoading(false);
    } catch (error) {
      console.error('Load dashboard error:', error);
      setLoading(false);
    }
  };

  const loadIntegrationData = async (integrations, userEmail) => {
    const data = {};

    try {
      if (integrations.includes('email')) {
        const emails = await EmailIntegration.getRecentEmails(userEmail, 10);
        data.email = {
          unread: emails.filter(e => e.unread).length,
          total: emails.length,
          recent: emails.slice(0, 3)
        };
      }

      if (integrations.includes('calendar')) {
        const events = await CalendarIntegration.getTodayEvents(userEmail);
        data.calendar = {
          today: events.length,
          upcoming: events.filter(e => new Date(e.start?.dateTime) > new Date()).length,
          recent: events.slice(0, 3)
        };
      }

      if (integrations.includes('crm')) {
        const leads = await CRMIntegration.getActiveLeads(userEmail);
        data.crm = {
          activeLeads: leads.length,
          recent: leads.slice(0, 5)
        };
      }

      if (integrations.includes('tasks')) {
        const tasks = await ProjectManagementIntegration.getActiveTasks(userEmail);
        data.tasks = {
          active: tasks.length,
          pending: tasks.filter(t => t.status === 'pending').length,
          inProgress: tasks.filter(t => t.status === 'in_progress').length
        };
      }

      setIntegrationData(data);
    } catch (error) {
      console.error('Load integration data error:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
    toast.success('تم التحديث');
  };

  const handleToggleIntegration = async (integration) => {
    if (enabledIntegrations.includes(integration)) {
      await SmartIntegrationsManager.disableIntegration(integration, user.email);
      setEnabledIntegrations(prev => prev.filter(i => i !== integration));
      toast.success(`تم تعطيل ${integration}`);
    } else {
      await SmartIntegrationsManager.enableIntegration(integration, user.email);
      setEnabledIntegrations(prev => [...prev, integration]);
      toast.success(`تم تفعيل ${integration}`);
    }
  };

  const integrations = [
    {
      id: 'weather',
      name: 'الطقس',
      icon: Cloud,
      color: 'from-blue-500 to-cyan-500',
      description: 'تنبيهات طقس ذكية وتوقعات مخصصة'
    },
    {
      id: 'calendar',
      name: 'التقويم',
      icon: Calendar,
      color: 'from-purple-500 to-pink-500',
      description: 'إدارة المواعيد والاجتماعات تلقائياً'
    },
    {
      id: 'music',
      name: 'الموسيقى',
      icon: Music,
      color: 'from-green-500 to-emerald-500',
      description: 'قوائم تشغيل ذكية حسب المزاج'
    },
    {
      id: 'email',
      name: 'البريد',
      icon: Mail,
      color: 'from-red-500 to-orange-500',
      description: 'قراءة وإنشاء رسائل البريد الإلكتروني'
    },
    {
      id: 'crm',
      name: 'CRM',
      icon: Users,
      color: 'from-indigo-500 to-blue-500',
      description: 'إدارة العملاء والعلاقات'
    },
    {
      id: 'tasks',
      name: 'المهام',
      icon: CheckCircle,
      color: 'from-cyan-500 to-blue-500',
      description: 'إنشاء وتتبع المهام والمشاريع'
    },
    {
      id: 'traffic',
      name: 'المرور',
      icon: TrendingUp,
      color: 'from-orange-500 to-red-500',
      description: 'تنبيهات زحام في الوقت الفعلي'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
              🔗 لوحة التكاملات الذكية
            </h1>
            <p className="text-gray-600">إدارة وتخصيص جميع تكاملات RARE AI</p>
          </div>
          <Button onClick={handleRefresh} disabled={refreshing} className="bg-purple-600">
            <RefreshCw className={`w-4 h-4 ml-2 ${refreshing ? 'animate-spin' : ''}`} />
            تحديث
          </Button>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Zap className="w-8 h-8 text-purple-600" />
                <Badge className="bg-purple-600 text-white">
                  {enabledIntegrations.length}/{integrations.length}
                </Badge>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                {enabledIntegrations.length}
              </h3>
              <p className="text-sm text-gray-600">تكاملات نشطة</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Activity className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                {Object.values(usageStats).reduce((sum, stat) => sum + stat.count, 0)}
              </h3>
              <p className="text-sm text-gray-600">إجمالي الاستخدامات</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <BarChart3 className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                {Object.keys(usageStats).length}
              </h3>
              <p className="text-sm text-gray-600">تكاملات مستخدمة</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid grid-cols-3 mb-6">
            <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
            <TabsTrigger value="stats">الإحصائيات</TabsTrigger>
            <TabsTrigger value="settings">الإعدادات</TabsTrigger>
          </TabsList>

          {/* نظرة عامة */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {integrations.map(integration => {
                const Icon = integration.icon;
                const isEnabled = enabledIntegrations.includes(integration.id);
                const stats = usageStats[integration.id];

                return (
                  <motion.div
                    key={integration.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card className={`${isEnabled ? 'border-2 border-green-500' : 'border-gray-200'}`}>
                      <CardHeader>
                        <div className="flex items-center justify-between mb-3">
                          <div className={`w-12 h-12 bg-gradient-to-br ${integration.color} rounded-xl flex items-center justify-center`}>
                            <Icon className="w-6 h-6 text-white" />
                          </div>
                          <Switch
                            checked={isEnabled}
                            onCheckedChange={() => handleToggleIntegration(integration.id)}
                          />
                        </div>
                        <CardTitle className="text-lg">{integration.name}</CardTitle>
                        <p className="text-sm text-gray-600">{integration.description}</p>
                      </CardHeader>
                      <CardContent>
                        {isEnabled ? (
                          <div className="space-y-2">
                            <Badge className="bg-green-100 text-green-800 w-full justify-center">
                              ✅ مفعّل
                            </Badge>
                            {stats && (
                              <div className="text-xs text-gray-600 space-y-1">
                                <p>الاستخدامات: {stats.count}</p>
                                <p>آخر استخدام: {stats.lastUsed ? new Date(stats.lastUsed).toLocaleString('ar-SA') : '-'}</p>
                              </div>
                            )}
                            {integrationData[integration.id] && (
                              <div className="mt-3 pt-3 border-t">
                                {integration.id === 'email' && (
                                  <div className="text-xs">
                                    <p className="font-bold text-gray-700 mb-1">📧 غير مقروءة: {integrationData.email.unread}</p>
                                  </div>
                                )}
                                {integration.id === 'calendar' && (
                                  <div className="text-xs">
                                    <p className="font-bold text-gray-700 mb-1">📅 اليوم: {integrationData.calendar.today}</p>
                                  </div>
                                )}
                                {integration.id === 'crm' && (
                                  <div className="text-xs">
                                    <p className="font-bold text-gray-700 mb-1">👥 عملاء محتملون: {integrationData.crm.activeLeads}</p>
                                  </div>
                                )}
                                {integration.id === 'tasks' && (
                                  <div className="text-xs">
                                    <p className="font-bold text-gray-700 mb-1">✅ نشطة: {integrationData.tasks.active}</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-800 w-full justify-center">
                            غير مفعّل
                          </Badge>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </TabsContent>

          {/* الإحصائيات */}
          <TabsContent value="stats">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-purple-600" />
                    استخدام التكاملات
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-3">
                      {Object.entries(usageStats).map(([integration, stats]) => {
                        const integrationInfo = integrations.find(i => i.id === integration);
                        const Icon = integrationInfo?.icon;

                        return (
                          <div key={integration} className="p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                {Icon && <Icon className="w-4 h-4 text-purple-600" />}
                                <span className="font-bold text-sm capitalize">{integration}</span>
                              </div>
                              <Badge className="bg-purple-100 text-purple-800">
                                {stats.count}×
                              </Badge>
                            </div>
                            <div className="text-xs text-gray-600">
                              <p>أول استخدام: {new Date(stats.firstUsed).toLocaleDateString('ar-SA')}</p>
                              <p>آخر استخدام: {stats.lastUsed ? new Date(stats.lastUsed).toLocaleString('ar-SA') : '-'}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="w-5 h-5 text-blue-600" />
                    البيانات الحية
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-4">
                      {integrationData.email && (
                        <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                          <h4 className="font-bold text-sm text-red-800 mb-2 flex items-center gap-2">
                            <Mail className="w-4 h-4" />
                            البريد الإلكتروني
                          </h4>
                          <p className="text-xs text-gray-700 mb-2">
                            📧 {integrationData.email.unread} رسائل غير مقروءة من {integrationData.email.total}
                          </p>
                          {integrationData.email.recent.map((email, i) => (
                            <p key={i} className="text-xs text-gray-600 truncate">
                              • {email.subject}
                            </p>
                          ))}
                        </div>
                      )}

                      {integrationData.calendar && (
                        <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                          <h4 className="font-bold text-sm text-purple-800 mb-2 flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            التقويم
                          </h4>
                          <p className="text-xs text-gray-700 mb-2">
                            📅 {integrationData.calendar.today} موعد اليوم
                          </p>
                          {integrationData.calendar.recent.map((event, i) => (
                            <p key={i} className="text-xs text-gray-600 truncate">
                              • {event.summary}
                            </p>
                          ))}
                        </div>
                      )}

                      {integrationData.crm && (
                        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <h4 className="font-bold text-sm text-blue-800 mb-2 flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            CRM
                          </h4>
                          <p className="text-xs text-gray-700 mb-2">
                            👥 {integrationData.crm.activeLeads} عملاء محتملون
                          </p>
                          {integrationData.crm.recent.map((lead, i) => (
                            <p key={i} className="text-xs text-gray-600 truncate">
                              • {lead.client_name}
                            </p>
                          ))}
                        </div>
                      )}

                      {integrationData.tasks && (
                        <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                          <h4 className="font-bold text-sm text-green-800 mb-2 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" />
                            المهام
                          </h4>
                          <div className="grid grid-cols-2 gap-2 text-xs text-gray-700">
                            <p>نشطة: {integrationData.tasks.active}</p>
                            <p>معلقة: {integrationData.tasks.pending}</p>
                            <p>قيد التنفيذ: {integrationData.tasks.inProgress}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* الإعدادات */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-purple-600" />
                  إعدادات التكاملات المتقدمة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {integrations.map(integration => {
                    const isEnabled = enabledIntegrations.includes(integration.id);
                    const Icon = integration.icon;

                    return (
                      <div key={integration.id} className="p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 bg-gradient-to-br ${integration.color} rounded-lg flex items-center justify-center`}>
                              <Icon className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-900">{integration.name}</h4>
                              <p className="text-xs text-gray-600">{integration.description}</p>
                            </div>
                          </div>
                          <Switch
                            checked={isEnabled}
                            onCheckedChange={() => handleToggleIntegration(integration.id)}
                          />
                        </div>

                        {isEnabled && (
                          <div className="pl-13 space-y-2 text-sm">
                            <div className="flex items-center justify-between py-2 border-t">
                              <span className="text-gray-700">تنبيهات تلقائية</span>
                              <Switch defaultChecked />
                            </div>
                            <div className="flex items-center justify-between py-2 border-t">
                              <span className="text-gray-700">مزامنة في الخلفية</span>
                              <Switch defaultChecked />
                            </div>
                            <div className="flex items-center justify-between py-2 border-t">
                              <span className="text-gray-700">تحديثات فورية</span>
                              <Switch defaultChecked />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}