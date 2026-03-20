import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Brain, TrendingUp, AlertTriangle, Target, Zap, Search, Database, Shield } from "lucide-react";
import { motion } from "framer-motion";

export default function AdvancedAnalytics() {
  const [user, setUser] = useState(null);
  const [query, setQuery] = useState("");
  const [insights, setInsights] = useState(null);
  const [predictions, setPredictions] = useState(null);
  const [trends, setTrends] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    loadUser();
    loadInsights();
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const loadInsights = async () => {
    try {
      // Load data from all entities
      const [invoices, tasks, logs, companies] = await Promise.all([
        base44.entities.Invoice.list(),
        base44.entities.Task.list(),
        base44.entities.RARELog.list('-created_date', 100),
        base44.entities.Company.list()
      ]);

      // Generate AI insights
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `كمحلل بيانات ذكي، قم بتحليل البيانات التالية وإنشاء رؤى:
        
        الفواتير: ${invoices.length} فاتورة، إجمالي ${invoices.reduce((sum, i) => sum + (i.total_amount || 0), 0)} درهم
        المهام: ${tasks.length} مهمة، منها ${tasks.filter(t => t.status === 'completed').length} مكتملة
        التهديدات الأمنية: ${logs.filter(l => l.log_type === 'security_alert').length}
        الشركات: ${companies.length}
        
        قدم:
        1. أهم 3 اتجاهات
        2. توقعات للشهر القادم
        3. توصيات استراتيجية
        4. تحذيرات مهمة`,
        response_json_schema: {
          type: "object",
          properties: {
            trends: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  impact: { type: "string" }
                }
              }
            },
            predictions: {
              type: "object",
              properties: {
                revenue_forecast: { type: "number" },
                task_completion_rate: { type: "number" },
                security_risk_level: { type: "string" }
              }
            },
            recommendations: {
              type: "array",
              items: { type: "string" }
            },
            alerts: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      });

      setInsights(response);
      setPredictions(response.predictions);
      setTrends(response.trends || []);
    } catch (error) {
      console.error('Error loading insights:', error);
    }
  };

  const handleNaturalQuery = async () => {
    if (!query.trim()) return;
    
    setIsAnalyzing(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `كمحلل بيانات، أجب على هذا السؤال بناءً على بيانات النظام:
        
        السؤال: ${query}
        
        قدم إجابة مفصلة مع أرقام وإحصائيات إن أمكن.`,
        add_context_from_internet: false
      });

      setInsights({
        ...insights,
        query_result: response
      });
    } catch (error) {
      console.error('Query error:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const revenueData = [
    { month: 'يناير', revenue: 45000, predicted: 48000 },
    { month: 'فبراير', revenue: 52000, predicted: 54000 },
    { month: 'مارس', revenue: 48000, predicted: 51000 },
    { month: 'أبريل', revenue: 61000, predicted: 63000 },
    { month: 'مايو', revenue: 55000, predicted: 58000 },
    { month: 'يونيو', revenue: null, predicted: predictions?.revenue_forecast || 62000 }
  ];

  const threatData = [
    { name: 'منخفض', value: 65, color: '#22c55e' },
    { name: 'متوسط', value: 25, color: '#f59e0b' },
    { name: 'عالي', value: 10, color: '#ef4444' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-cyan-500 to-blue-600 rounded-3xl p-8 text-white shadow-2xl"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
            <Brain className="w-10 h-10 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-4xl font-bold mb-2">التحليلات الذكية</h1>
            <p className="text-lg text-white/90">رؤى تنبؤية مدعومة بالذكاء الاصطناعي</p>
          </div>
        </div>
      </motion.div>

      {/* Natural Language Query */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-6 h-6 text-blue-600" />
            استعلام بلغة طبيعية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="اسأل أي سؤال عن بياناتك... مثلاً: ما هو معدل نمو الإيرادات؟"
              onKeyPress={(e) => e.key === 'Enter' && handleNaturalQuery()}
            />
            <Button onClick={handleNaturalQuery} disabled={isAnalyzing}>
              {isAnalyzing ? <Zap className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            </Button>
          </div>
          {insights?.query_result && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{insights.query_result}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="predictions" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="predictions">توقعات</TabsTrigger>
          <TabsTrigger value="trends">اتجاهات</TabsTrigger>
          <TabsTrigger value="alerts">تحذيرات</TabsTrigger>
          <TabsTrigger value="recommendations">توصيات</TabsTrigger>
        </TabsList>

        <TabsContent value="predictions" className="space-y-6">
          {/* Revenue Forecast */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-green-600" />
                توقعات الإيرادات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="#3b82f6" name="فعلي" strokeWidth={2} />
                  <Line type="monotone" dataKey="predicted" stroke="#10b981" name="متوقع" strokeWidth={2} strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Predictions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <Target className="w-12 h-12 text-green-600 mx-auto mb-3" />
                <p className="text-sm text-gray-600 mb-1">معدل إنجاز المهام المتوقع</p>
                <p className="text-3xl font-bold text-green-600">{predictions?.task_completion_rate || 85}%</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Shield className="w-12 h-12 text-blue-600 mx-auto mb-3" />
                <p className="text-sm text-gray-600 mb-1">مستوى المخاطر الأمنية</p>
                <Badge className={`text-lg ${
                  predictions?.security_risk_level === 'low' ? 'bg-green-100 text-green-700' : 
                  predictions?.security_risk_level === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {predictions?.security_risk_level || 'منخفض'}
                </Badge>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Database className="w-12 h-12 text-purple-600 mx-auto mb-3" />
                <p className="text-sm text-gray-600 mb-1">نمو البيانات المتوقع</p>
                <p className="text-3xl font-bold text-purple-600">+23%</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          {trends.map((trend, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-cyan-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg mb-2">{trend.title}</h3>
                      <p className="text-gray-600 mb-2">{trend.description}</p>
                      <Badge className="bg-cyan-100 text-cyan-700">
                        تأثير: {trend.impact}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          {insights?.alerts?.map((alert, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-l-4 border-orange-500">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-6 h-6 text-orange-600" />
                    <p className="text-gray-700">{alert}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          {insights?.recommendations?.map((rec, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-l-4 border-green-500">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Zap className="w-6 h-6 text-green-600" />
                    <p className="text-gray-700">{rec}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </TabsContent>
      </Tabs>

      {/* Threat Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-red-600" />
            توزيع التهديدات الأمنية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={threatData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => `${entry.name}: ${entry.value}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {threatData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}