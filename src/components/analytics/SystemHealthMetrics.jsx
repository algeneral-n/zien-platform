import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, CheckCircle, AlertTriangle, Zap } from "lucide-react";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function SystemHealthMetrics({ approvals, logs, communications }) {
  const healthScore = calculateHealthScore(approvals, logs);
  const activityData = calculateActivityData(approvals, communications);
  const errorRateData = calculateErrorRate(logs);

  return (
    <div className="space-y-6">
      {/* Health Score */}
      <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
        <CardContent className="p-8 text-center">
          <div className="w-32 h-32 mx-auto mb-4 relative">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="#d1fae5"
                strokeWidth="12"
                fill="none"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="#10b981"
                strokeWidth="12"
                fill="none"
                strokeDasharray={`${(healthScore.score / 100) * 351.86} 351.86`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-4xl font-bold text-green-600">{healthScore.score}%</span>
            </div>
          </div>
          <h3 className="text-2xl font-bold text-green-900 mb-2">صحة النظام</h3>
          <p className="text-green-700">{healthScore.status}</p>
        </CardContent>
      </Card>

      {/* Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" />
            نشاط النظام عبر الزمن
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={activityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="actions" stackId="1" stroke="#3b82f6" fill="#3b82f6" name="إجراءات" />
              <Area type="monotone" dataKey="communications" stackId="1" stroke="#8b5cf6" fill="#8b5cf6" name="تواصل" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Error Rate */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            معدل الأخطاء والتنبيهات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={errorRateData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="errors" stroke="#ef4444" strokeWidth={2} name="أخطاء" />
              <Line type="monotone" dataKey="warnings" stroke="#f59e0b" strokeWidth={2} name="تحذيرات" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

function calculateHealthScore(approvals, logs) {
  const successRate = approvals.length > 0
    ? (approvals.filter(a => a.status === 'executed').length / approvals.length) * 100
    : 100;
  
  const criticalIssues = logs.filter(l => l.severity === 'critical' && !l.auto_resolved).length;
  const healthPenalty = criticalIssues * 5;
  
  const score = Math.max(0, Math.min(100, Math.round(successRate - healthPenalty)));
  
  let status;
  if (score >= 90) status = 'ممتاز - النظام يعمل بكفاءة عالية';
  else if (score >= 75) status = 'جيد - أداء مستقر مع بعض التحسينات الممكنة';
  else if (score >= 60) status = 'متوسط - يحتاج انتباه ومراجعة';
  else status = 'يحتاج تدخل فوري - مشاكل حرجة';

  return { score, status };
}

function calculateActivityData(approvals, communications) {
  const dailyData = {};

  approvals.forEach(a => {
    const date = new Date(a.created_date).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' });
    if (!dailyData[date]) dailyData[date] = { date, actions: 0, communications: 0 };
    dailyData[date].actions++;
  });

  communications.forEach(c => {
    const date = new Date(c.created_date).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' });
    if (!dailyData[date]) dailyData[date] = { date, actions: 0, communications: 0 };
    dailyData[date].communications++;
  });

  return Object.values(dailyData).slice(-7);
}

function calculateErrorRate(logs) {
  const dailyData = {};

  logs.forEach(log => {
    const date = new Date(log.created_date).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' });
    if (!dailyData[date]) dailyData[date] = { date, errors: 0, warnings: 0 };
    
    if (log.severity === 'critical' || log.severity === 'high') {
      dailyData[date].errors++;
    } else {
      dailyData[date].warnings++;
    }
  });

  return Object.values(dailyData).slice(-7);
}