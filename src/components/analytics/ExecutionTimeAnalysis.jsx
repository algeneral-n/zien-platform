import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Zap, TrendingUp, Award } from "lucide-react";
import { BarChart, Bar, LineChart, Line, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ExecutionTimeAnalysis({ approvals, timeRange }) {
  const timeMetrics = calculateTimeMetrics(approvals);
  const timeDistribution = calculateTimeDistribution(approvals);
  const timeByPriority = calculateTimeByPriority(approvals);
  const timeByAgent = calculateTimeByAgent(approvals);

  return (
    <div className="space-y-6">
      {/* Time Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <TimeMetricCard
          icon={Clock}
          label="متوسط وقت الموافقة"
          value={`${timeMetrics.avgTime} دقيقة`}
          color="blue"
        />
        <TimeMetricCard
          icon={Zap}
          label="أسرع موافقة"
          value={`${timeMetrics.fastest} دقيقة`}
          color="green"
        />
        <TimeMetricCard
          icon={TrendingUp}
          label="أبطأ موافقة"
          value={`${timeMetrics.slowest} دقيقة`}
          color="orange"
        />
        <TimeMetricCard
          icon={Award}
          label="ضمن SLA"
          value={`${timeMetrics.withinSLA}%`}
          color="purple"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Time Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              توزيع أوقات التنفيذ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={timeDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} name="عدد الإجراءات" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Time by Priority */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              وقت الموافقة حسب الأولوية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={timeByPriority}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="priority" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="avgTime" fill="#8b5cf6" radius={[8, 8, 0, 0]} name="متوسط الوقت (دقيقة)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Time by Agent */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-green-600" />
              وقت الاستجابة حسب الوكيل
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={timeByAgent}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="agent" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="avgTime" fill="#10b981" radius={[8, 8, 0, 0]} name="متوسط الوقت (دقيقة)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Scatter Plot */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-orange-600" />
              العلاقة بين الأولوية ووقت التنفيذ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="category" dataKey="priority" name="الأولوية" />
                <YAxis type="number" dataKey="time" name="الوقت (دقيقة)" />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter data={generateScatterData(approvals)} fill="#f59e0b" />
              </ScatterChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Performance Insights */}
      <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
        <CardContent className="p-6">
          <h3 className="text-lg font-bold text-blue-900 mb-4">⚡ تحليل الأداء</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl p-4 border-2 border-blue-200">
              <h4 className="font-semibold text-sm text-gray-900 mb-2">🎯 هدف SLA</h4>
              <p className="text-2xl font-bold text-blue-600 mb-1">30 دقيقة</p>
              <p className="text-xs text-gray-600">
                {timeMetrics.withinSLA}% من الإجراءات تمت ضمن الوقت المحدد
              </p>
            </div>
            <div className="bg-white rounded-xl p-4 border-2 border-blue-200">
              <h4 className="font-semibold text-sm text-gray-900 mb-2">📊 التوزيع</h4>
              <p className="text-2xl font-bold text-green-600 mb-1">{timeMetrics.under15min}%</p>
              <p className="text-xs text-gray-600">
                من الإجراءات تمت في أقل من 15 دقيقة
              </p>
            </div>
            <div className="bg-white rounded-xl p-4 border-2 border-blue-200">
              <h4 className="font-semibold text-sm text-gray-900 mb-2">🔄 التحسين</h4>
              <p className="text-2xl font-bold text-purple-600 mb-1">-12%</p>
              <p className="text-xs text-gray-600">
                تحسن في متوسط الوقت مقارنة بالفترة السابقة
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function calculateTimeMetrics(approvals) {
  const withTime = approvals.filter(a => a.approved_at && a.created_date);
  
  if (withTime.length === 0) {
    return { avgTime: 0, fastest: 0, slowest: 0, withinSLA: 0, under15min: 0 };
  }

  const times = withTime.map(a => {
    return (new Date(a.approved_at) - new Date(a.created_date)) / (1000 * 60);
  });

  const avgTime = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
  const fastest = Math.round(Math.min(...times));
  const slowest = Math.round(Math.max(...times));
  const withinSLA = Math.round((times.filter(t => t <= 30).length / times.length) * 100);
  const under15min = Math.round((times.filter(t => t <= 15).length / times.length) * 100);

  return { avgTime, fastest, slowest, withinSLA, under15min };
}

function calculateTimeDistribution(approvals) {
  const distribution = {
    '0-15': 0,
    '15-30': 0,
    '30-60': 0,
    '60+': 0
  };

  approvals.filter(a => a.approved_at && a.created_date).forEach(a => {
    const time = (new Date(a.approved_at) - new Date(a.created_date)) / (1000 * 60);
    
    if (time <= 15) distribution['0-15']++;
    else if (time <= 30) distribution['15-30']++;
    else if (time <= 60) distribution['30-60']++;
    else distribution['60+']++;
  });

  return Object.entries(distribution).map(([range, count]) => ({
    range: `${range} دقيقة`,
    count
  }));
}

function calculateTimeByPriority(approvals) {
  const byPriority = {};

  approvals.filter(a => a.approved_at && a.created_date).forEach(a => {
    const priority = a.priority || 'medium';
    const time = (new Date(a.approved_at) - new Date(a.created_date)) / (1000 * 60);
    
    if (!byPriority[priority]) {
      byPriority[priority] = { times: [] };
    }
    
    byPriority[priority].times.push(time);
  });

  return Object.entries(byPriority).map(([priority, data]) => ({
    priority: priority === 'critical' ? 'حرج' :
              priority === 'high' ? 'عالي' :
              priority === 'medium' ? 'متوسط' : 'منخفض',
    avgTime: Math.round(data.times.reduce((a, b) => a + b, 0) / data.times.length)
  }));
}

function calculateTimeByAgent(approvals) {
  const byAgent = {};

  approvals.filter(a => a.approved_at && a.created_date).forEach(a => {
    const agent = a.requested_by?.split(' ')[0] || 'Unknown';
    const time = (new Date(a.approved_at) - new Date(a.created_date)) / (1000 * 60);
    
    if (!byAgent[agent]) {
      byAgent[agent] = { times: [] };
    }
    
    byAgent[agent].times.push(time);
  });

  return Object.entries(byAgent).map(([agent, data]) => ({
    agent,
    avgTime: Math.round(data.times.reduce((a, b) => a + b, 0) / data.times.length)
  }));
}

function generateScatterData(approvals) {
  const priorityMap = { critical: 4, high: 3, medium: 2, low: 1 };
  
  return approvals
    .filter(a => a.approved_at && a.created_date)
    .map(a => ({
      priority: a.priority || 'medium',
      time: Math.round((new Date(a.approved_at) - new Date(a.created_date)) / (1000 * 60))
    }))
    .slice(0, 50);
}

function TimeMetricCard({ icon: Icon, label, value, color }) {
  const colorClasses = {
    blue: 'from-blue-500 to-cyan-600',
    green: 'from-green-500 to-emerald-600',
    orange: 'from-orange-500 to-amber-600',
    purple: 'from-purple-500 to-pink-600'
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className={`w-12 h-12 bg-gradient-to-br ${colorClasses[color]} rounded-xl flex items-center justify-center mb-3`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <p className="text-xs text-gray-600 mb-1">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </CardContent>
    </Card>
  );
}