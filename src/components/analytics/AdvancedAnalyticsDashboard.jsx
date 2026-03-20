import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  TrendingUp, Users, Eye, MousePointer, Clock, Zap,
  BarChart3, PieChart, Activity, Target, Brain, Sparkles
} from "lucide-react";
import { motion } from "framer-motion";
import { BarChart, Bar, PieChart as RePieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function AdvancedAnalyticsDashboard({ user }) {
  const [insights, setInsights] = useState(null);
  const [timeRange, setTimeRange] = useState(7);

  const { data: events = [] } = useQuery({
    queryKey: ['analytics_events', timeRange],
    queryFn: async () => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - timeRange);
      
      const allEvents = await base44.entities.AnalyticsEvent.list('-created_date', 1000);
      return allEvents.filter(e => new Date(e.created_date) >= startDate);
    }
  });

  useEffect(() => {
    if (events.length > 0) {
      generateInsights();
    }
  }, [events]);

  const generateInsights = async () => {
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت محلل بيانات خبير. قم بتحليل بيانات الاستخدام التالية وتقديم رؤى قيمة:

إجمالي الأحداث: ${events.length}
أنواع الأحداث: ${JSON.stringify(getEventTypeStats())}
الميزات الأكثر استخداماً: ${JSON.stringify(getTopFeatures())}
أوقات الذروة: ${JSON.stringify(getPeakHours())}

قدم:
1. أهم 3 رؤى عن سلوك المستخدمين
2. توصيات لتحسين تجربة المستخدم (3 توصيات)
3. ميزات يجب تطويرها بناءً على الاستخدام
4. تنبؤات لمدة 30 يوم قادمة`,
        response_json_schema: {
          type: "object",
          properties: {
            key_insights: {
              type: "array",
              items: { type: "string" }
            },
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  priority: { type: "string" }
                }
              }
            },
            features_to_develop: {
              type: "array",
              items: { type: "string" }
            },
            predictions: {
              type: "object",
              properties: {
                growth_rate: { type: "string" },
                expected_users: { type: "number" },
                trending_features: { type: "array", items: { type: "string" } }
              }
            }
          }
        }
      });

      setInsights(response);
    } catch (error) {
      console.error("Generate insights error:", error);
    }
  };

  const getEventTypeStats = () => {
    const stats = {};
    events.forEach(e => {
      stats[e.event_type] = (stats[e.event_type] || 0) + 1;
    });
    return Object.entries(stats).map(([name, value]) => ({ name, value }));
  };

  const getTopFeatures = () => {
    const features = {};
    events.filter(e => e.feature_name).forEach(e => {
      features[e.feature_name] = (features[e.feature_name] || 0) + 1;
    });
    return Object.entries(features)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value]) => ({ name, value }));
  };

  const getPeakHours = () => {
    const hours = {};
    events.forEach(e => {
      const hour = new Date(e.created_date).getHours();
      hours[hour] = (hours[hour] || 0) + 1;
    });
    return Object.entries(hours)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([hour, count]) => ({ hour: `${hour}:00`, count }));
  };

  const getPageViews = () => {
    const pages = {};
    events.filter(e => e.event_type === 'page_view').forEach(e => {
      pages[e.page_name] = (pages[e.page_name] || 0) + 1;
    });
    return Object.entries(pages)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, value]) => ({ name, value }));
  };

  const getEngagementOverTime = () => {
    const daily = {};
    events.forEach(e => {
      const date = new Date(e.created_date).toLocaleDateString('ar-SA');
      daily[date] = (daily[date] || 0) + 1;
    });
    return Object.entries(daily).map(([date, count]) => ({ date, count }));
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF6B9D'];

  const totalEvents = events.length;
  const uniqueUsers = new Set(events.map(e => e.user_email)).size;
  const avgSessionDuration = events.filter(e => e.duration_seconds).reduce((acc, e) => acc + e.duration_seconds, 0) / events.filter(e => e.duration_seconds).length || 0;
  const featureAdoption = (events.filter(e => e.event_type === 'feature_used').length / totalEvents * 100).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Brain className="w-7 h-7 text-purple-600" />
            التحليلات المتقدمة
          </h2>
          <p className="text-gray-600 text-sm">رؤى ذكية مدعومة بالذكاء الاصطناعي</p>
        </div>
        
        <div className="flex gap-2">
          {[7, 30, 90].map(days => (
            <button
              key={days}
              onClick={() => setTimeRange(days)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeRange === days
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {days} يوم
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Activity className="w-8 h-8 opacity-80" />
              </div>
              <p className="text-sm opacity-90 mb-1">إجمالي الأحداث</p>
              <p className="text-3xl font-bold">{totalEvents.toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-8 h-8 opacity-80" />
              </div>
              <p className="text-sm opacity-90 mb-1">مستخدمون فريدون</p>
              <p className="text-3xl font-bold">{uniqueUsers}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Clock className="w-8 h-8 opacity-80" />
              </div>
              <p className="text-sm opacity-90 mb-1">متوسط مدة الجلسة</p>
              <p className="text-3xl font-bold">{avgSessionDuration.toFixed(0)}s</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Target className="w-8 h-8 opacity-80" />
              </div>
              <p className="text-sm opacity-90 mb-1">معدل استخدام الميزات</p>
              <p className="text-3xl font-bold">{featureAdoption}%</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* AI Insights */}
      {insights && (
        <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-purple-600" />
              رؤى الذكاء الاصطناعي
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-bold mb-2 text-purple-900">💡 رؤى رئيسية:</h4>
              <ul className="space-y-2">
                {insights.key_insights?.map((insight, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <span className="text-purple-600 font-bold">{idx + 1}.</span>
                    <span>{insight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-2 text-blue-900">🎯 توصيات للتحسين:</h4>
              <div className="space-y-2">
                {insights.recommendations?.map((rec, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-lg border border-blue-200">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className={
                        rec.priority === 'high' ? 'bg-red-100 text-red-700' :
                        rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }>
                        {rec.priority}
                      </Badge>
                      <span className="font-semibold text-sm">{rec.title}</span>
                    </div>
                    <p className="text-xs text-gray-600">{rec.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {insights.predictions && (
              <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                <h4 className="font-bold mb-2 text-green-900">📈 التنبؤات (30 يوم):</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <p className="text-xs text-gray-600">معدل النمو</p>
                    <p className="font-bold text-green-900">{insights.predictions.growth_rate}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">المستخدمون المتوقعون</p>
                    <p className="font-bold text-green-900">{insights.predictions.expected_users}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">ميزات رائجة</p>
                    <p className="font-bold text-green-900">{insights.predictions.trending_features?.join(', ')}</p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>توزيع أنواع الأحداث</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RePieChart>
                <Pie
                  data={getEventTypeStats()}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => entry.name}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {getEventTypeStats().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RePieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>الميزات الأكثر استخداماً</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getTopFeatures()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>الصفحات الأكثر زيارة</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getPageViews()} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip />
                <Bar dataKey="value" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>التفاعل عبر الزمن</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={getEngagementOverTime()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="count" stroke="#8884d8" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}