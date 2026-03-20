import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, Activity, Shield, TrendingUp, AlertTriangle, CheckCircle, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function RAREMasterBrain() {
  const [systemHealth, setSystemHealth] = useState(null);
  const [monitoring, setMonitoring] = useState(true);

  const { data: companies } = useQuery({
    queryKey: ['companies_all'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const { data: users } = useQuery({
    queryKey: ['users_all'],
    queryFn: () => base44.entities.User.list(),
    initialData: []
  });

  const { data: rareLogs } = useQuery({
    queryKey: ['rare_logs_critical'],
    queryFn: () => base44.entities.RARELog.filter({ severity: "critical" }, '-created_date', 10),
    initialData: []
  });

  const { data: approvals } = useQuery({
    queryKey: ['admin_approvals_pending'],
    queryFn: () => base44.entities.AdminApproval.filter({ status: "pending" }, '-created_date'),
    initialData: []
  });

  useEffect(() => {
    analyzeSystemHealth();
    const interval = setInterval(analyzeSystemHealth, 10000);
    return () => clearInterval(interval);
  }, [companies, users, rareLogs, approvals]);

  const analyzeSystemHealth = async () => {
    try {
      const criticalIssues = rareLogs.filter(log => !log.auto_resolved).length;
      const pendingApprovals = approvals.length;
      const activeUsers = users.filter(u => {
        const lastLogin = new Date(u.updated_date);
        const now = new Date();
        return (now - lastLogin) < 86400000; // 24 hours
      }).length;

      const healthScore = Math.max(0, 100 - (criticalIssues * 10) - (pendingApprovals * 5));

      setSystemHealth({
        score: healthScore,
        status: healthScore > 80 ? "excellent" : healthScore > 60 ? "good" : healthScore > 40 ? "warning" : "critical",
        metrics: {
          totalCompanies: companies.length,
          activeCompanies: companies.filter(c => c.status === "نشط").length,
          totalUsers: users.length,
          activeUsers: activeUsers,
          criticalAlerts: criticalIssues,
          pendingApprovals: pendingApprovals,
          systemUptime: "99.9%",
          responseTime: "45ms"
        }
      });
    } catch (error) {
      console.error("Error analyzing system health:", error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "excellent": return "text-green-600";
      case "good": return "text-[#00B4D8]";
      case "warning": return "text-yellow-600";
      default: return "text-red-600";
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case "excellent": return "bg-green-50 border-green-200";
      case "good": return "bg-cyan-50 border-[#00B4D8]/30";
      case "warning": return "bg-yellow-50 border-yellow-200";
      default: return "bg-red-50 border-red-200";
    }
  };

  if (!systemHealth) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Activity className="w-12 h-12 text-[#00B4D8] mx-auto mb-4 animate-spin" />
          <p>جاري تحليل صحة النظام...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <Card className={`border-2 ${getStatusBg(systemHealth.status)}`}>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#1e3a8a] to-[#0f172a] rounded-lg flex items-center justify-center">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">RARE Master Brain</h2>
                  <p className="text-sm text-slate-600">مراقبة النظام الشاملة</p>
                </div>
              </div>
              <Badge className={`${
                systemHealth.status === "excellent" ? "bg-green-600" :
                systemHealth.status === "good" ? "bg-[#00B4D8]" :
                systemHealth.status === "warning" ? "bg-yellow-600" : "bg-red-600"
              } text-white text-lg px-4 py-2`}>
                {systemHealth.score}%
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-white rounded-lg border border-slate-200">
                <TrendingUp className="w-8 h-8 text-[#00B4D8] mx-auto mb-2" />
                <p className="text-2xl font-bold text-slate-900">{systemHealth.metrics.totalCompanies}</p>
                <p className="text-xs text-gray-600">إجمالي الشركات</p>
              </div>

              <div className="text-center p-4 bg-white rounded-lg border border-slate-200">
                <Activity className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-slate-900">{systemHealth.metrics.activeUsers}</p>
                <p className="text-xs text-gray-600">مستخدم نشط</p>
              </div>

              <div className="text-center p-4 bg-white rounded-lg border border-slate-200">
                <Shield className="w-8 h-8 text-[#0077B6] mx-auto mb-2" />
                <p className="text-2xl font-bold text-slate-900">{systemHealth.metrics.systemUptime}</p>
                <p className="text-xs text-gray-600">وقت التشغيل</p>
              </div>

              <div className="text-center p-4 bg-white rounded-lg border border-slate-200">
                <Zap className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-slate-900">{systemHealth.metrics.responseTime}</p>
                <p className="text-xs text-gray-600">وقت الاستجابة</p>
              </div>
            </div>

            {systemHealth.metrics.criticalAlerts > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-red-50 border-2 border-red-200 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                  <p className="font-bold text-red-600">
                    {systemHealth.metrics.criticalAlerts} تنبيه حرج يحتاج إجراء فوري
                  </p>
                </div>
              </motion.div>
            )}

            {systemHealth.status === "excellent" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-green-50 border-2 border-green-200 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <p className="font-bold text-green-600">
                    النظام يعمل بكفاءة ممتازة - لا توجد مشاكل
                  </p>
                </div>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#00B4D8]" />
              آخر التنبيهات الأمنية
            </CardTitle>
          </CardHeader>
          <CardContent>
            {rareLogs.length === 0 ? (
              <div className="text-center py-6">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                <p className="text-sm text-gray-600">لا توجد تنبيهات حرجة</p>
              </div>
            ) : (
              <div className="space-y-2">
                {rareLogs.slice(0, 5).map((log, idx) => (
                  <div key={idx} className="p-3 bg-red-50 rounded-lg border border-red-200">
                    <p className="text-sm font-bold text-red-900">{log.title}</p>
                    <p className="text-xs text-red-700">{log.description?.substring(0, 80)}...</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#00B4D8]" />
              الموافقات المعلقة
            </CardTitle>
          </CardHeader>
          <CardContent>
            {approvals.length === 0 ? (
              <div className="text-center py-6">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                <p className="text-sm text-gray-600">لا توجد موافقات معلقة</p>
              </div>
            ) : (
              <div className="space-y-2">
                {approvals.slice(0, 5).map((approval, idx) => (
                  <div key={idx} className="p-3 bg-cyan-50 rounded-lg border border-[#00B4D8]/30">
                    <p className="text-sm font-bold text-slate-900">{approval.action_description}</p>
                    <p className="text-xs text-slate-600">{approval.reason}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}