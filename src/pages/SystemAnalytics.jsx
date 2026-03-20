import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  BarChart3, TrendingUp, Activity, AlertTriangle, Download,
  Zap, Clock, CheckCircle, XCircle, Brain, Target
} from "lucide-react";
import { motion } from "framer-motion";
import AgentPerformanceAnalysis from "../components/analytics/AgentPerformanceAnalysis";
import ApprovalTrendsAnalysis from "../components/analytics/ApprovalTrendsAnalysis";
import PredictiveInsights from "../components/analytics/PredictiveInsights";
import CustomReportBuilder from "../components/analytics/CustomReportBuilder";
import ExecutionTimeAnalysis from "../components/analytics/ExecutionTimeAnalysis";
import SystemHealthMetrics from "../components/analytics/SystemHealthMetrics";

export default function SystemAnalytics() {
  const [timeRange, setTimeRange] = useState("7days");
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch all data sources
  const { data: approvals, isLoading: approvalsLoading } = useQuery({
    queryKey: ['analytics_approvals', timeRange],
    queryFn: () => base44.entities.AdminApproval.list('-created_date', 500),
    initialData: []
  });

  const { data: logs, isLoading: logsLoading } = useQuery({
    queryKey: ['analytics_logs', timeRange],
    queryFn: () => base44.entities.RARELog.list('-created_date', 500),
    initialData: []
  });

  const { data: communications, isLoading: commsLoading } = useQuery({
    queryKey: ['analytics_communications', timeRange],
    queryFn: () => base44.entities.AgentCommunication.list('-created_date', 500),
    initialData: []
  });

  // Filter data by time range
  const filterByTimeRange = (items) => {
    const now = new Date();
    let cutoffDate;

    switch (timeRange) {
      case '24hours':
        cutoffDate = new Date(now - 24 * 60 * 60 * 1000);
        break;
      case '7days':
        cutoffDate = new Date(now - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30days':
        cutoffDate = new Date(now - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90days':
        cutoffDate = new Date(now - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        return items;
    }

    return items.filter(item => new Date(item.created_date) >= cutoffDate);
  };

  const filteredApprovals = filterByTimeRange(approvals);
  const filteredLogs = filterByTimeRange(logs);
  const filteredCommunications = filterByTimeRange(communications);

  // Calculate key metrics
  const metrics = {
    totalActions: filteredApprovals.length,
    avgApprovalTime: calculateAvgApprovalTime(filteredApprovals),
    successRate: calculateSuccessRate(filteredApprovals),
    criticalAlerts: filteredLogs.filter(l => l.severity === 'critical' && !l.auto_resolved).length,
    activeAgents: new Set(filteredCommunications.map(c => c.from_agent)).size,
    pendingApprovals: filteredApprovals.filter(a => a.status === 'pending').length
  };

  function calculateAvgApprovalTime(approvals) {
    const approved = approvals.filter(a => a.approved_at && a.created_date);
    if (approved.length === 0) return 0;

    const totalTime = approved.reduce((sum, a) => {
      const created = new Date(a.created_date);
      const approvedAt = new Date(a.approved_at);
      return sum + (approvedAt - created);
    }, 0);

    return Math.round(totalTime / approved.length / (1000 * 60)); // minutes
  }

  function calculateSuccessRate(approvals) {
    if (approvals.length === 0) return 0;
    const executed = approvals.filter(a => a.status === 'executed').length;
    return Math.round((executed / approvals.length) * 100);
  }

  const exportData = () => {
    const data = {
      timeRange,
      generatedAt: new Date().toISOString(),
      metrics,
      approvals: filteredApprovals,
      logs: filteredLogs,
      communications: filteredCommunications
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `system_analytics_${timeRange}_${Date.now()}.json`;
    link.click();
  };

  if (approvalsLoading || logsLoading || commsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Activity className="w-16 h-16 animate-spin text-purple-400 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">جاري تحميل بيانات التحليلات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
                <Brain className="w-10 h-10" />
                لوحة التحليلات المتقدمة
              </h1>
              <p className="text-lg text-white/90">
                رؤى عميقة وتحليلات تنبؤية لأداء النظام والوكلاء الذكيين
              </p>
            </div>
            <div className="flex gap-3">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-40 bg-white/20 backdrop-blur-xl border-white/30 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="24hours">آخر 24 ساعة</SelectItem>
                  <SelectItem value="7days">آخر 7 أيام</SelectItem>
                  <SelectItem value="30days">آخر 30 يوم</SelectItem>
                  <SelectItem value="90days">آخر 90 يوم</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                onClick={exportData}
                className="bg-white/20 backdrop-blur-xl hover:bg-white/30 border border-white/30"
              >
                <Download className="w-4 h-4 ml-2" />
                تصدير
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <MetricCard
          icon={Activity}
          label="إجمالي الإجراءات"
          value={metrics.totalActions}
          color="from-blue-500 to-cyan-500"
          delay={0}
        />
        <MetricCard
          icon={Clock}
          label="متوسط وقت الموافقة"
          value={`${metrics.avgApprovalTime} دقيقة`}
          color="from-purple-500 to-pink-500"
          delay={0.1}
        />
        <MetricCard
          icon={CheckCircle}
          label="معدل النجاح"
          value={`${metrics.successRate}%`}
          color="from-green-500 to-emerald-500"
          delay={0.2}
        />
        <MetricCard
          icon={AlertTriangle}
          label="تنبيهات حرجة"
          value={metrics.criticalAlerts}
          color="from-red-500 to-orange-500"
          delay={0.3}
        />
        <MetricCard
          icon={Zap}
          label="وكلاء نشطين"
          value={metrics.activeAgents}
          color="from-yellow-500 to-amber-500"
          delay={0.4}
        />
        <MetricCard
          icon={Target}
          label="معلقة"
          value={metrics.pendingApprovals}
          color="from-indigo-500 to-purple-500"
          delay={0.5}
        />
      </div>

      {/* Analytics Tabs */}
      <Card className="bg-white/80 backdrop-blur-xl shadow-2xl">
        <CardContent className="p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-2 md:grid-cols-6 w-full h-auto p-2 gap-1 bg-gradient-to-r from-blue-50 to-purple-50">
              <TabsTrigger value="overview" className="py-3">
                <BarChart3 className="w-4 h-4 ml-1" />
                <span className="hidden md:inline">نظرة عامة</span>
              </TabsTrigger>
              <TabsTrigger value="agents" className="py-3">
                <Activity className="w-4 h-4 ml-1" />
                <span className="hidden md:inline">الوكلاء</span>
              </TabsTrigger>
              <TabsTrigger value="approvals" className="py-3">
                <CheckCircle className="w-4 h-4 ml-1" />
                <span className="hidden md:inline">الموافقات</span>
              </TabsTrigger>
              <TabsTrigger value="predictions" className="py-3">
                <Brain className="w-4 h-4 ml-1" />
                <span className="hidden md:inline">تنبؤات</span>
              </TabsTrigger>
              <TabsTrigger value="execution" className="py-3">
                <Clock className="w-4 h-4 ml-1" />
                <span className="hidden md:inline">التنفيذ</span>
              </TabsTrigger>
              <TabsTrigger value="custom" className="py-3">
                <TrendingUp className="w-4 h-4 ml-1" />
                <span className="hidden md:inline">تقارير</span>
              </TabsTrigger>
            </TabsList>

            <div className="mt-6">
              <TabsContent value="overview">
                <SystemHealthMetrics 
                  approvals={filteredApprovals}
                  logs={filteredLogs}
                  communications={filteredCommunications}
                  timeRange={timeRange}
                />
              </TabsContent>

              <TabsContent value="agents">
                <AgentPerformanceAnalysis 
                  approvals={filteredApprovals}
                  communications={filteredCommunications}
                  timeRange={timeRange}
                />
              </TabsContent>

              <TabsContent value="approvals">
                <ApprovalTrendsAnalysis 
                  approvals={filteredApprovals}
                  timeRange={timeRange}
                />
              </TabsContent>

              <TabsContent value="predictions">
                <PredictiveInsights 
                  approvals={filteredApprovals}
                  logs={filteredLogs}
                  communications={filteredCommunications}
                />
              </TabsContent>

              <TabsContent value="execution">
                <ExecutionTimeAnalysis 
                  approvals={filteredApprovals}
                  timeRange={timeRange}
                />
              </TabsContent>

              <TabsContent value="custom">
                <CustomReportBuilder 
                  approvals={filteredApprovals}
                  logs={filteredLogs}
                  communications={filteredCommunications}
                />
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, color, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <Card className="hover:shadow-xl transition-all">
        <CardContent className="p-4">
          <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mb-3`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <p className="text-xs text-gray-600 mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}