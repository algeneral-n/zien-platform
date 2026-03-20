import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, 
  Activity, 
  AlertTriangle, 
  CheckCircle,
  Eye,
  Lock,
  Users,
  FileText,
  TrendingUp,
  Bell,
  Zap,
  Brain,
  Building2,
  Clock,
  DollarSign
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useLanguage } from "../hooks/useLanguage";

export default function EnhancedRAREMonitor({ companyId }) {
  const queryClient = useQueryClient();
  const { t, isRTL } = useLanguage();
  const [isDark, setIsDark] = React.useState(false);
  React.useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // مراقبة الأمن
  const { data: auditLogs = [] } = useQuery({
    queryKey: ['auditLogs', companyId],
    queryFn: () => base44.entities.AuditLog.filter({ company_id: companyId }),
    initialData: []
  });

  const { data: rareLogs = [] } = useQuery({
    queryKey: ['rareLogs', companyId],
    queryFn: () => base44.entities.RARELog.filter({ company_id: companyId }),
    initialData: []
  });

  const { data: activityLogs = [] } = useQuery({
    queryKey: ['activityLogs', companyId],
    queryFn: () => base44.entities.ActivityLog.filter({ company_id: companyId }),
    initialData: []
  });

  const { data: companies = [] } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list()
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees', companyId],
    queryFn: () => base44.entities.Employee.filter({ company_id: companyId })
  });

  // تحليل الأمن
  const securityAnalysis = {
    totalEvents: auditLogs.length,
    criticalEvents: auditLogs.filter(log => log.severity === "critical").length,
    failedLogins: auditLogs.filter(log => log.action_type === "login_failed").length,
    suspiciousActivity: auditLogs.filter(log => 
      log.severity === "high" || log.action_type?.includes("unauthorized")
    ).length,
    recentAlerts: auditLogs.filter(log => {
      const logDate = new Date(log.timestamp);
      const dayAgo = new Date();
      dayAgo.setDate(dayAgo.getDate() - 1);
      return logDate > dayAgo;
    }).length
  };

  // تحليل الاشتراكات
  const subscriptionAnalysis = {
    totalCompanies: companies.length,
    activeSubscriptions: companies.filter(c => c.subscription_status === "active").length,
    trialCompanies: companies.filter(c => c.subscription_status === "trial").length,
    expiredSubscriptions: companies.filter(c => c.subscription_status === "expired").length,
    revenue: companies.reduce((sum, c) => {
      const tierPrices = { free: 0, starter: 300, business: 1000, pro: 5000 };
      return sum + (tierPrices[c.subscription_tier] || 0);
    }, 0)
  };

  // تحليل نشاط RARE
  const rareAnalysis = {
    totalInteractions: rareLogs.length,
    todayInteractions: rareLogs.filter(log => {
      const logDate = new Date(log.timestamp);
      const today = new Date();
      return logDate.toDateString() === today.toDateString();
    }).length,
    successRate: rareLogs.length > 0 
      ? ((rareLogs.filter(log => log.status === "success").length / rareLogs.length) * 100).toFixed(1)
      : 0,
    avgResponseTime: rareLogs.length > 0
      ? (rareLogs.reduce((sum, log) => sum + (log.response_time || 0), 0) / rareLogs.length).toFixed(2)
      : 0
  };

  // تحليل نشاط المستخدمين
  const userActivity = {
    activeUsers: activityLogs.filter(log => {
      const logDate = new Date(log.timestamp);
      const hourAgo = new Date();
      hourAgo.setHours(hourAgo.getHours() - 1);
      return logDate > hourAgo;
    }).length,
    totalActions: activityLogs.length,
    topActions: activityLogs.reduce((acc, log) => {
      acc[log.action_type] = (acc[log.action_type] || 0) + 1;
      return acc;
    }, {})
  };

  const glassCard = isDark 
    ? 'bg-gradient-to-br from-[#1a4a6e]/60 to-[#143c5a]/50 border-2 border-[#5bc0eb]/40 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(91,192,235,0.2),0_0_30px_rgba(91,192,235,0.1)]'
    : 'bg-gradient-to-br from-white/90 to-[#e8f4fc]/80 border-2 border-[#3B7DD8]/25 backdrop-blur-2xl shadow-[0_20px_50px_rgba(59,125,216,0.15),inset_0_1px_0_rgba(255,255,255,0.9)]';

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl p-5 md:p-6 ${glassCard}`}
      >
        <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
          <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
            <h2 className={`text-2xl md:text-3xl font-black ${isDark ? 'text-white' : 'text-[#1a3a5c]'}`}>
              {t('advancedMonitorCenter')}
            </h2>
            <p className={`text-sm md:text-base ${isDark ? 'text-[#7ab8d9]' : 'text-[#5a8ab8]'}`}>
              {isRTL ? "مراقبة شاملة للنظام والأمن والاشتراكات والتقارير" : "Comprehensive monitoring for system, security, subscriptions & reports"}
            </p>
          </div>
          <div className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center ${
            isDark ? 'bg-gradient-to-b from-[#1a4a6e]/80 to-[#0d2847]/90 border-2 border-[#5bc0eb]/60 shadow-[0_4px_20px_rgba(91,192,235,0.25),0_0_15px_rgba(91,192,235,0.15)]' : 'bg-[#3B7DD8]/10 border-2 border-[#3B7DD8]/30'
          }`}>
            <Brain className={`w-8 h-8 md:w-10 md:h-10 ${isDark ? 'text-[#5bc0eb]' : 'text-[#3B7DD8]'}`} />
          </div>
        </div>
      </motion.div>

      <Tabs defaultValue="security" className="relative z-10">
        <TabsList className={`grid w-full grid-cols-5 mb-4 ${isDark ? 'bg-[#1a4a6e]/40 border border-[#3a8cc2]/20' : 'bg-white/60 border border-[#3B7DD8]/10'}`}>
          <TabsTrigger value="security">
            <Shield className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
            {t('security')}
          </TabsTrigger>
          <TabsTrigger value="subscriptions">
            <TrendingUp className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
            {t('subscriptions')}
          </TabsTrigger>
          <TabsTrigger value="rare">
            <Brain className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
            {t('rareAI')}
          </TabsTrigger>
          <TabsTrigger value="activity">
            <Activity className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
            {t('activity')}
          </TabsTrigger>
          <TabsTrigger value="reports">
            <FileText className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
            {t('reports')}
          </TabsTrigger>
        </TabsList>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Eye, label: t('totalEvents'), value: securityAnalysis.totalEvents, color: 'blue' },
              { icon: AlertTriangle, label: t('criticalEvents'), value: securityAnalysis.criticalEvents, color: 'red' },
              { icon: Lock, label: t('failedLogins'), value: securityAnalysis.failedLogins, color: 'orange' },
              { icon: Bell, label: t('todayAlerts'), value: securityAnalysis.recentAlerts, color: 'yellow' }
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`p-4 rounded-2xl ${glassCard}`}
              >
                <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
                    <span className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-[#1a3a5c]'}`}>{stat.value}</span>
                    <p className={`text-sm ${isDark ? 'text-[#7ab8d9]' : 'text-[#5a8ab8]'}`}>{stat.label}</p>
                  </div>
                  <stat.icon className={`w-8 h-8 text-${stat.color}-500`} />
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div className={`rounded-2xl p-5 ${glassCard}`}>
            <h3 className={`text-lg font-bold mb-4 ${isRTL ? 'text-right' : 'text-left'} ${isDark ? 'text-white' : 'text-[#1a3a5c]'}`}>
              {t('recentSecurityEvents')}
            </h3>
            {auditLogs.slice(0, 10).map((log) => (
              <div key={log.id} className={`flex items-center justify-between p-3 border-b last:border-b-0 ${isRTL ? 'flex-row-reverse' : 'flex-row'} ${isDark ? 'border-[#3a8cc2]/20' : 'border-[#3B7DD8]/10'}`}>
                <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
                    <p className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-[#1a3a5c]'}`}>{log.action_type}</p>
                    <p className={`text-xs ${isDark ? 'text-[#7ab8d9]' : 'text-[#5a8ab8]'}`}>{log.user_email} - {new Date(log.timestamp).toLocaleString(isRTL ? 'ar' : 'en')}</p>
                  </div>
                  <div>
                    {log.severity === "critical" ? (
                      <AlertTriangle className="w-5 h-5 text-red-500" />
                    ) : log.severity === "high" ? (
                      <AlertTriangle className="w-5 h-5 text-orange-500" />
                    ) : (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    )}
                  </div>
                </div>
                <Badge className={
                  log.severity === "critical" ? "bg-red-500" :
                  log.severity === "high" ? "bg-orange-500" :
                  log.severity === "medium" ? "bg-yellow-500" :
                  "bg-green-500"
                }>
                  {log.severity}
                </Badge>
              </div>
            ))}
          </motion.div>
        </TabsContent>

        {/* Subscriptions Tab */}
        <TabsContent value="subscriptions" className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { icon: Building2, label: t('totalCompanies'), value: subscriptionAnalysis.totalCompanies, color: 'blue' },
              { icon: CheckCircle, label: t('activeSubscriptions'), value: subscriptionAnalysis.activeSubscriptions, color: 'green' },
              { icon: Clock, label: t('trialCompanies'), value: subscriptionAnalysis.trialCompanies, color: 'yellow' },
              { icon: AlertTriangle, label: t('expiredSubscriptions'), value: subscriptionAnalysis.expiredSubscriptions, color: 'red' },
              { icon: DollarSign, label: t('monthlyRevenue'), value: subscriptionAnalysis.revenue.toLocaleString(), color: 'purple' }
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`p-4 rounded-2xl ${glassCard}`}
              >
                <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
                    <span className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-[#1a3a5c]'}`}>{stat.value}</span>
                    <p className={`text-sm ${isDark ? 'text-[#7ab8d9]' : 'text-[#5a8ab8]'}`}>{stat.label}</p>
                  </div>
                  <stat.icon className={`w-8 h-8 text-${stat.color}-500`} />
                </div>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        {/* {t('rareAI')} Tab */}
        <TabsContent value="rare" className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Brain, label: t('totalInteractions'), value: rareAnalysis.totalInteractions, color: 'purple' },
              { icon: Zap, label: t('today'), value: rareAnalysis.todayInteractions, color: 'blue' },
              { icon: CheckCircle, label: t('successRate'), value: `${rareAnalysis.successRate}%`, color: 'green' },
              { icon: Activity, label: t('avgResponseTime'), value: `${rareAnalysis.avgResponseTime}s`, color: 'orange' }
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`p-4 rounded-2xl ${glassCard}`}
              >
                <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
                    <span className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-[#1a3a5c]'}`}>{stat.value}</span>
                    <p className={`text-sm ${isDark ? 'text-[#7ab8d9]' : 'text-[#5a8ab8]'}`}>{stat.label}</p>
                  </div>
                  <stat.icon className={`w-8 h-8 text-${stat.color}-500`} />
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div className={`rounded-2xl p-5 ${glassCard}`}>
            <h3 className={`text-lg font-bold mb-4 ${isRTL ? 'text-right' : 'text-left'} ${isDark ? 'text-white' : 'text-[#1a3a5c]'}`}>
              {t('recentRareInteractions')}
            </h3>
            {rareLogs.slice(0, 10).map((log) => (
              <div key={log.id} className={`flex items-center justify-between p-3 border-b last:border-b-0 ${isRTL ? 'flex-row-reverse' : 'flex-row'} ${isDark ? 'border-[#3a8cc2]/20' : 'border-[#3B7DD8]/10'}`}>
                <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
                    <p className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-[#1a3a5c]'}`}>{log.action_type}</p>
                    <p className={`text-xs ${isDark ? 'text-[#7ab8d9]' : 'text-[#5a8ab8]'}`}>
                      {log.user_email} - {new Date(log.timestamp).toLocaleString(isRTL ? 'ar' : 'en')}
                    </p>
                  </div>
                  <Brain className={`w-5 h-5 ${isDark ? 'text-[#5bc0eb]' : 'text-[#3B7DD8]'}`} />
                </div>
                <Badge className={log.status === "success" ? "bg-green-500" : "bg-red-500"}>
                  {log.status}
                </Badge>
              </div>
            ))}
          </motion.div>
        </TabsContent>

        {/* Activity Tab */}
        <TabsContent value="activity" className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { icon: Users, label: t('activeUsersLastHour'), value: userActivity.activeUsers, color: 'green' },
              { icon: Activity, label: t('totalActions'), value: userActivity.totalActions, color: 'blue' }
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`p-4 rounded-2xl ${glassCard}`}
              >
                <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
                    <span className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-[#1a3a5c]'}`}>{stat.value}</span>
                    <p className={`text-sm ${isDark ? 'text-[#7ab8d9]' : 'text-[#5a8ab8]'}`}>{stat.label}</p>
                  </div>
                  <stat.icon className={`w-8 h-8 text-${stat.color}-500`} />
                </div>
              </motion.div>
            ))}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className={`p-4 rounded-2xl ${glassCard}`}
            >
              <p className={`text-sm mb-2 ${isRTL ? 'text-right' : 'text-left'} ${isDark ? 'text-[#7ab8d9]' : 'text-[#5a8ab8]'}`}>
                {t('topActions')}
              </p>
              <div className="space-y-1">
                {Object.entries(userActivity.topActions)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 3)
                  .map(([action, count], i) => (
                    <div key={i} className={`flex justify-between text-xs ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                      <span className={`${isDark ? 'text-[#7ab8d9]' : 'text-[#5a8ab8]'}`}>{action}</span>
                      <span className={`font-bold ${isDark ? 'text-white' : 'text-[#1a3a5c]'}`}>{count}</span>
                    </div>
                  ))}
              </div>
            </motion.div>
          </div>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { icon: Shield, title: t('securityReport'), desc: t('securityReportDesc'), borderColor: 'border-red-500/60' },
              { icon: TrendingUp, title: t('subscriptionsReport'), desc: t('subscriptionsReportDesc'), borderColor: 'border-green-500/60' },
              { icon: Brain, title: t('rareAIReport'), desc: t('rareAIReportDesc'), borderColor: 'border-purple-500/60' }
            ].map((report, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className={`p-5 rounded-2xl cursor-pointer ${glassCard}`}
              >
                <div className={`flex items-center gap-2 mb-3 ${isRTL ? 'flex-row-reverse justify-start' : 'flex-row justify-start'}`}>
                  <h3 className={`font-bold ${isDark ? 'text-white' : 'text-[#1a3a5c]'}`}>{report.title}</h3>
                  <report.icon className={`w-5 h-5 ${isDark ? 'text-[#5bc0eb]' : 'text-[#3B7DD8]'}`} />
                </div>
                <p className={`text-sm mb-4 ${isRTL ? 'text-right' : 'text-left'} ${isDark ? 'text-[#7ab8d9]' : 'text-[#5a8ab8]'}`}>{report.desc}</p>
                <Button className={`w-full flex items-center justify-center gap-2 ${isRTL ? 'flex-row-reverse' : 'flex-row'} ${isDark ? 'bg-gradient-to-b from-[#1a4a6e]/80 to-[#0d2847]/90 text-white/90 hover:border-opacity-80' : 'bg-white text-[#1a3a5c]'} border-2 ${report.borderColor} shadow-[0_4px_15px_rgba(0,0,0,0.2)]`}>
                  <span>{t('generateReport')}</span>
                  <FileText className={`w-4 h-4`} />
                </Button>
              </motion.div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}