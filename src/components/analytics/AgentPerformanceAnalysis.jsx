import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp, Activity, Award, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

export default function AgentPerformanceAnalysis({ approvals, communications, timeRange }) {
  // Agent performance metrics
  const agentMetrics = calculateAgentMetrics(approvals, communications);
  
  // Performance over time
  const performanceOverTime = calculatePerformanceOverTime(approvals);

  // Success rates by agent
  const successRateData = Object.entries(agentMetrics).map(([agent, metrics]) => ({
    agent: agent.split(' ')[0],
    rate: metrics.successRate,
    total: metrics.total
  }));

  // Response times
  const responseTimeData = Object.entries(agentMetrics).map(([agent, metrics]) => ({
    agent: agent.split(' ')[0],
    avgTime: metrics.avgResponseTime
  }));

  // Action distribution
  const actionDistribution = calculateActionDistribution(approvals);

  return (
    <div className="space-y-6">
      {/* Agent Performance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(agentMetrics).slice(0, 4).map(([agent, metrics], index) => (
          <motion.div
            key={agent}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className={getAgentCardStyle(agent)}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-sm">{agent.split(' ')[0]}</h4>
                  {metrics.successRate >= 80 && (
                    <Award className="w-5 h-5 text-yellow-500" />
                  )}
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">إجمالي الإجراءات</span>
                    <span className="font-semibold">{metrics.total}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">معدل النجاح</span>
                    <Badge className={metrics.successRate >= 80 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}>
                      {metrics.successRate}%
                    </Badge>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">متوسط الاستجابة</span>
                    <span className="font-semibold">{metrics.avgResponseTime} دقيقة</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">معلق</span>
                    <span className="font-semibold text-orange-600">{metrics.pending}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Success Rate by Agent */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              معدل النجاح حسب الوكيل
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={successRateData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="agent" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="rate" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Response Time Comparison */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              متوسط وقت الاستجابة (بالدقائق)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={responseTimeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="agent" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="avgTime" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Action Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              توزيع أنواع الإجراءات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={actionDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {actionDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Performance Over Time */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-purple-600" />
              الأداء عبر الزمن
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={performanceOverTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="success" stroke="#10b981" name="نجح" strokeWidth={2} />
                <Line type="monotone" dataKey="pending" stroke="#f59e0b" name="معلق" strokeWidth={2} />
                <Line type="monotone" dataKey="rejected" stroke="#ef4444" name="مرفوض" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Performance Insights */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
        <CardContent className="p-6">
          <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            رؤى الأداء
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InsightCard
              title="الوكيل الأكثر كفاءة"
              value={getMostEfficient(agentMetrics)?.agent || 'N/A'}
              subtitle={`معدل نجاح ${getMostEfficient(agentMetrics)?.rate || 0}%`}
              icon={Award}
              color="text-green-600"
            />
            <InsightCard
              title="الأسرع استجابة"
              value={getFastest(agentMetrics)?.agent || 'N/A'}
              subtitle={`${getFastest(agentMetrics)?.time || 0} دقيقة`}
              icon={Activity}
              color="text-blue-600"
            />
            <InsightCard
              title="الأكثر نشاطاً"
              value={getMostActive(agentMetrics)?.agent || 'N/A'}
              subtitle={`${getMostActive(agentMetrics)?.count || 0} إجراء`}
              icon={TrendingUp}
              color="text-purple-600"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function calculateAgentMetrics(approvals, communications) {
  const metrics = {};

  approvals.forEach(approval => {
    const agent = approval.requested_by || 'Unknown';
    
    if (!metrics[agent]) {
      metrics[agent] = {
        total: 0,
        executed: 0,
        pending: 0,
        rejected: 0,
        totalResponseTime: 0,
        responseCount: 0
      };
    }

    metrics[agent].total++;

    if (approval.status === 'executed') metrics[agent].executed++;
    if (approval.status === 'pending') metrics[agent].pending++;
    if (approval.status === 'rejected') metrics[agent].rejected++;

    // Calculate response time
    if (approval.approved_at && approval.created_date) {
      const responseTime = new Date(approval.approved_at) - new Date(approval.created_date);
      metrics[agent].totalResponseTime += responseTime;
      metrics[agent].responseCount++;
    }
  });

  // Calculate percentages and averages
  Object.keys(metrics).forEach(agent => {
    const m = metrics[agent];
    m.successRate = m.total > 0 ? Math.round((m.executed / m.total) * 100) : 0;
    m.avgResponseTime = m.responseCount > 0 
      ? Math.round(m.totalResponseTime / m.responseCount / (1000 * 60))
      : 0;
  });

  return metrics;
}

function calculatePerformanceOverTime(approvals) {
  const dailyData = {};

  approvals.forEach(approval => {
    const date = new Date(approval.created_date).toLocaleDateString('ar-SA');
    
    if (!dailyData[date]) {
      dailyData[date] = { date, success: 0, pending: 0, rejected: 0 };
    }

    if (approval.status === 'executed') dailyData[date].success++;
    if (approval.status === 'pending') dailyData[date].pending++;
    if (approval.status === 'rejected') dailyData[date].rejected++;
  });

  return Object.values(dailyData).slice(-7);
}

function calculateActionDistribution(approvals) {
  const distribution = {};

  approvals.forEach(approval => {
    const type = approval.action_type || 'unknown';
    distribution[type] = (distribution[type] || 0) + 1;
  });

  const colors = {
    security_action: '#ef4444',
    financial_adjustment: '#10b981',
    data_modification: '#3b82f6',
    bulk_operation: '#f59e0b',
    system_update: '#8b5cf6'
  };

  return Object.entries(distribution).map(([type, count]) => ({
    name: type.replace(/_/g, ' '),
    value: count,
    color: colors[type] || '#6b7280'
  }));
}

function getAgentCardStyle(agent) {
  if (agent.includes('Security')) return 'bg-gradient-to-br from-red-50 to-rose-50 border-red-200';
  if (agent.includes('Finance')) return 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200';
  if (agent.includes('Data')) return 'bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200';
  if (agent.includes('Company')) return 'bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200';
  return 'bg-gradient-to-br from-gray-50 to-slate-50 border-gray-200';
}

function getMostEfficient(metrics) {
  let best = null;
  Object.entries(metrics).forEach(([agent, m]) => {
    if (!best || m.successRate > best.rate) {
      best = { agent: agent.split(' ')[0], rate: m.successRate };
    }
  });
  return best;
}

function getFastest(metrics) {
  let fastest = null;
  Object.entries(metrics).forEach(([agent, m]) => {
    if (m.avgResponseTime > 0 && (!fastest || m.avgResponseTime < fastest.time)) {
      fastest = { agent: agent.split(' ')[0], time: m.avgResponseTime };
    }
  });
  return fastest;
}

function getMostActive(metrics) {
  let mostActive = null;
  Object.entries(metrics).forEach(([agent, m]) => {
    if (!mostActive || m.total > mostActive.count) {
      mostActive = { agent: agent.split(' ')[0], count: m.total };
    }
  });
  return mostActive;
}

function InsightCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="bg-white rounded-xl p-4 border-2 border-blue-200">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-xs text-gray-600">{title}</p>
          <p className={`text-lg font-bold ${color}`}>{value}</p>
        </div>
      </div>
      <p className="text-xs text-gray-600">{subtitle}</p>
    </div>
  );
}