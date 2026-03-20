import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, Users, Target, Zap, Activity, Eye, 
  MousePointer, Clock, BarChart3, Sparkles 
} from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function AdvancedDashboardAnalytics() {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  const { data: activityLogs } = useQuery({
    queryKey: ['activity_logs'],
    queryFn: () => base44.entities.UserActivityLog.list('-created_date', 100),
    initialData: []
  });

  useEffect(() => {
    generateInsights();
  }, [activityLogs]);

  const generateInsights = async () => {
    if (activityLogs.length === 0) return;

    try {
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `قم بتحليل بيانات نشاط المستخدمين التالية وقدم رؤى قابلة للتنفيذ:

${JSON.stringify(activityLogs.slice(0, 20), null, 2)}

حدد:
1. أنماط الاستخدام الشائعة
2. الميزات الأكثر والأقل استخداماً
3. توصيات لتحسين تجربة المستخدم
4. فرص لزيادة التفاعل

قدم 5-7 رؤى عملية بالعربية.`,
        response_json_schema: {
          type: "object",
          properties: {
            insights: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  priority: { type: "string" },
                  action: { type: "string" }
                }
              }
            }
          }
        }
      });

      setInsights(analysis.insights || []);
    } catch (error) {
      console.error('Generate insights error:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateMetrics = () => {
    const totalUsers = new Set(activityLogs.map(log => log.user_email)).size;
    const pageViews = activityLogs.filter(log => log.activity_type === 'page_view').length;
    const searches = activityLogs.filter(log => log.activity_type === 'search').length;
    const actions = activityLogs.filter(log => log.activity_type === 'action').length;
    
    const pageFrequency = {};
    activityLogs.forEach(log => {
      if (log.page_name) {
        pageFrequency[log.page_name] = (pageFrequency[log.page_name] || 0) + 1;
      }
    });

    const chartData = Object.entries(pageFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([page, count]) => ({ page, visits: count }));

    return { totalUsers, pageViews, searches, actions, chartData };
  };

  const metrics = calculateMetrics();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-blue-600" />
            </div>
            <p className="text-sm text-gray-600">المستخدمون النشطون</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{metrics.totalUsers}</p>
            <Badge className="mt-2 bg-blue-100 text-blue-700">
              <TrendingUp className="w-3 h-3 ml-1" />
              نشط
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Eye className="w-8 h-8 text-purple-600" />
            </div>
            <p className="text-sm text-gray-600">مشاهدات الصفحات</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{metrics.pageViews}</p>
            <Badge className="mt-2 bg-purple-100 text-purple-700">
              آخر 24 ساعة
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <MousePointer className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-sm text-gray-600">الإجراءات</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{metrics.actions}</p>
            <Badge className="mt-2 bg-green-100 text-green-700">
              <Activity className="w-3 h-3 ml-1" />
              تفاعل عالي
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Target className="w-8 h-8 text-orange-600" />
            </div>
            <p className="text-sm text-gray-600">عمليات البحث</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{metrics.searches}</p>
            <Badge className="mt-2 bg-orange-100 text-orange-700">
              استعلامات
            </Badge>
          </CardContent>
        </Card>
      </div>

      {metrics.chartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              الصفحات الأكثر زيارة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={metrics.chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="page" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="visits" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            رؤى ذكية وتوصيات
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-gray-600">جاري تحليل البيانات...</p>
          ) : insights.length > 0 ? (
            <div className="space-y-4">
              {insights.map((insight, idx) => (
                <Card key={idx} className="bg-white">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        insight.priority === 'high' ? 'bg-red-100' :
                        insight.priority === 'medium' ? 'bg-yellow-100' : 'bg-green-100'
                      }`}>
                        <Zap className={`w-5 h-5 ${
                          insight.priority === 'high' ? 'text-red-600' :
                          insight.priority === 'medium' ? 'text-yellow-600' : 'text-green-600'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 mb-1">{insight.title}</h4>
                        <p className="text-sm text-gray-600 mb-2">{insight.description}</p>
                        <Badge variant="outline" className="text-xs">
                          💡 {insight.action}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-600">لا توجد رؤى متاحة حالياً</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}