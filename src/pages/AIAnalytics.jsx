import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, TrendingUp, TrendingDown, Target, Zap,
  DollarSign, Users, FileText, AlertCircle,
  Sparkles, Loader2, Eye, BarChart3, PieChart,
  Calendar, Activity, CheckCircle, XCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { 
  LineChart, Line, BarChart, Bar, 
  PieChart as RechartsPie, Pie, Cell,
  AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from "recharts";

export default function AIAnalytics() {
  const [analyzing, setAnalyzing] = useState(false);
  const [insights, setInsights] = useState(null);
  const [timeRange, setTimeRange] = useState("30");
  const [fetchEnabled, setFetchEnabled] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  React.useEffect(() => {
    const t = setTimeout(() => setFetchEnabled(true), 800);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    if (typeof window !== 'undefined') {
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
    }
    return () => {
      clearTimeout(t);
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
    };
  }, []);

  const { data: companies } = useQuery({
    queryKey: ['companies', 'limited'],
    queryFn: () => base44.entities.Company.list('-created_date', 80),
    initialData: [],
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    enabled: fetchEnabled && isOnline,
    retry: (failureCount, error) => {
      const msg = String(error?.message || '');
      if (/rate limit/i.test(msg) || /429/.test(msg) || /network error/i.test(msg)) return failureCount < 2;
      return failureCount < 1;
    },
    retryDelay: (attempt) => Math.min(2000 * Math.pow(2, attempt) + Math.floor(Math.random()*500), 10000)
  });

  const { data: invoices } = useQuery({
    queryKey: ['invoices', 'limited'],
    queryFn: () => base44.entities.Invoice.list('-created_date', 100),
    initialData: [],
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    enabled: fetchEnabled && isOnline,
    retry: (failureCount, error) => {
      const msg = String(error?.message || '');
      if (/rate limit/i.test(msg) || /429/.test(msg) || /network error/i.test(msg)) return failureCount < 2;
      return failureCount < 1;
    },
    retryDelay: (attempt) => Math.min(2000 * Math.pow(2, attempt) + Math.floor(Math.random()*500), 10000)
  });

  const { data: payments } = useQuery({
    queryKey: ['payments', 'limited'],
    queryFn: () => base44.entities.Payment.list('-created_date', 100),
    initialData: [],
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    enabled: fetchEnabled && isOnline,
    retry: (failureCount, error) => {
      const msg = String(error?.message || '');
      if (/rate limit/i.test(msg) || /429/.test(msg) || /network error/i.test(msg)) return failureCount < 2;
      return failureCount < 1;
    },
    retryDelay: (attempt) => Math.min(2000 * Math.pow(2, attempt) + Math.floor(Math.random()*500), 10000)
  });

  const { data: activities } = useQuery({
    queryKey: ['activities', 'limited'],
    queryFn: () => base44.entities.ActivityLog.list('-created_date', 100),
    initialData: [],
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    enabled: fetchEnabled && isOnline,
    retry: (failureCount, error) => {
      const msg = String(error?.message || '');
      if (/rate limit/i.test(msg) || /429/.test(msg) || /network error/i.test(msg)) return failureCount < 2;
      return failureCount < 1;
    },
    retryDelay: (attempt) => Math.min(2000 * Math.pow(2, attempt) + Math.floor(Math.random()*500), 10000)
  });

  const runAIAnalysis = async () => {
    setAnalyzing(true);
    try {
      // Calculate metrics
      const totalRevenue = invoices.reduce((sum, i) => sum + (i.total_amount || 0), 0);
      const totalPayments = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
      const avgInvoiceValue = invoices.length > 0 ? totalRevenue / invoices.length : 0;
      
      const activeUsers = new Set(activities.map(a => a.user_email)).size;
      
      // Revenue by month
      const revenueByMonth = {};
      invoices.forEach(inv => {
        const month = inv.created_date?.substring(0, 7);
        if (month) {
          revenueByMonth[month] = (revenueByMonth[month] || 0) + (inv.total_amount || 0);
        }
      });

      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت محلل بيانات خبير ومدير تنفيذي. حلل بيانات الأعمال التالية وقدم رؤى استراتيجية:

**البيانات الأساسية:**
- إجمالي الشركات: ${companies.length}
- المستخدمون النشطون: ${activeUsers}
- إجمالي الفواتير: ${invoices.length}
- إجمالي المدفوعات: ${payments.length}

**المقاييس المالية:**
- إجمالي الإيرادات: ${totalRevenue.toFixed(2)} AED
- إجمالي المدفوعات: ${totalPayments.toFixed(2)} AED
- متوسط قيمة الفاتورة: ${avgInvoiceValue.toFixed(2)} AED
- الإيرادات الشهرية: ${JSON.stringify(revenueByMonth)}

**حالة الفواتير:**
- معلقة: ${invoices.filter(i => i.status === 'معلقة').length}
- مدفوعة: ${invoices.filter(i => i.status === 'مدفوعة').length}
- متأخرة: ${invoices.filter(i => i.status === 'متأخرة').length}

**المطلوب - تحليل شامل يتضمن:**

1. **ملخص تنفيذي:** تقييم شامل للوضع الحالي

2. **الصحة المالية:** درجة من 0-100 مع التبرير

3. **الاتجاهات الرئيسية (Key Trends):**
   - 5-7 اتجاهات مهمة
   - كل اتجاه مع: الوصف، التأثير، التوصية

4. **الفرص (Opportunities):**
   - 4-6 فرص لزيادة الإيرادات
   - كل فرصة مع: الوصف، القيمة المحتملة، الإجراء المطلوب

5. **المخاطر (Risks):**
   - 3-5 مخاطر محتملة
   - كل خطر مع: الوصف، الاحتمالية، خطة التخفيف

6. **توقعات الأشهر الـ 3 القادمة:**
   - الإيرادات المتوقعة شهرياً
   - عدد الفواتير المتوقع
   - معدل النمو

7. **توصيات استراتيجية فورية:**
   - 5-8 توصيات قابلة للتنفيذ
   - مرتبة حسب الأولوية والتأثير

8. **مؤشرات الأداء الرئيسية (KPIs):**
   - معدل التحصيل
   - متوسط وقت الدفع
   - معدل نمو الإيرادات
   - معدل الاحتفاظ بالعملاء

قدم التحليل بصيغة JSON:`,
        response_json_schema: {
          type: "object",
          properties: {
            executive_summary: { type: "string" },
            financial_health_score: { type: "number" },
            health_status: { type: "string" },
            key_trends: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  trend: { type: "string" },
                  impact: { type: "string" },
                  recommendation: { type: "string" }
                }
              }
            },
            opportunities: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  potential_value: { type: "number" },
                  action: { type: "string" }
                }
              }
            },
            risks: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  risk: { type: "string" },
                  probability: { type: "string" },
                  mitigation: { type: "string" }
                }
              }
            },
            forecast: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  month: { type: "string" },
                  revenue: { type: "number" },
                  invoices: { type: "number" }
                }
              }
            },
            recommendations: {
              type: "array",
              items: { type: "string" }
            },
            kpis: {
              type: "object",
              properties: {
                collection_rate: { type: "number" },
                avg_payment_time: { type: "number" },
                revenue_growth: { type: "number" },
                retention_rate: { type: "number" }
              }
            }
          }
        }
      });

      setInsights(analysis);
    } catch (error) {
      console.error("Error:", error);
      alert("فشل التحليل");
    } finally {
      setAnalyzing(false);
    }
  };

  // Quick Stats
  const stats = {
    totalRevenue: invoices.reduce((sum, i) => sum + (i.total_amount || 0), 0),
    totalPayments: payments.reduce((sum, p) => sum + (p.amount || 0), 0),
    pendingAmount: invoices.filter(i => i.status === 'معلقة').reduce((sum, i) => sum + (i.total_amount || 0), 0),
    activeCompanies: companies.filter(c => c.subscription_status === 'active').length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
      >
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 right-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-80 h-80 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
                <Brain className="w-12 h-12 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
                  لوحة التحليلات الذكية
                  <Sparkles className="w-8 h-8" />
                </h1>
                <p className="text-lg text-white/90">
                  رؤى استراتيجية مدعومة بالذكاء الاصطناعي
                </p>
              </div>
            </div>
            <Button
              onClick={runAIAnalysis}
              disabled={analyzing}
              className="bg-white/20 hover:bg-white/30 backdrop-blur-xl text-white border-2 border-white/40 shadow-xl"
              size="lg"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                  جاري التحليل...
                </>
              ) : (
                <>
                  <Brain className="w-5 h-5 ml-2" />
                  تحليل شامل بالذكاء الاصطناعي
                </>
              )}
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <CardContent className="p-6">
            <DollarSign className="w-10 h-10 text-blue-600 mb-3" />
            <p className="text-sm text-gray-600 mb-1">إجمالي الإيرادات</p>
            <p className="text-3xl font-bold text-blue-600">{(stats.totalRevenue / 1000).toFixed(0)}K</p>
            <p className="text-xs text-gray-500 mt-1">AED</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-6">
            <CheckCircle className="w-10 h-10 text-green-600 mb-3" />
            <p className="text-sm text-gray-600 mb-1">المدفوعات</p>
            <p className="text-3xl font-bold text-green-600">{(stats.totalPayments / 1000).toFixed(0)}K</p>
            <p className="text-xs text-gray-500 mt-1">AED</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
          <CardContent className="p-6">
            <Clock className="w-10 h-10 text-orange-600 mb-3" />
            <p className="text-sm text-gray-600 mb-1">مبالغ معلقة</p>
            <p className="text-3xl font-bold text-orange-600">{(stats.pendingAmount / 1000).toFixed(0)}K</p>
            <p className="text-xs text-gray-500 mt-1">AED</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-6">
            <Users className="w-10 h-10 text-purple-600 mb-3" />
            <p className="text-sm text-gray-600 mb-1">الشركات النشطة</p>
            <p className="text-3xl font-bold text-purple-600">{stats.activeCompanies}</p>
          </CardContent>
        </Card>
      </div>

      {!insights ? (
        <Card className="border-2 border-dashed border-purple-300 bg-purple-50/50">
          <CardContent className="p-20 text-center">
            <Brain className="w-24 h-24 text-purple-300 mx-auto mb-6" />
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              ابدأ التحليل الذكي
            </h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              اضغط على "تحليل شامل" أعلاه للحصول على رؤى استراتيجية عميقة مدعومة بالذكاء الاصطناعي
            </p>
          </CardContent>
        </Card>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          {/* Executive Summary */}
          <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-6 h-6 text-purple-600" />
                الملخص التنفيذي
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 leading-relaxed text-lg">
                {insights.executive_summary}
              </p>
            </CardContent>
          </Card>

          {/* Financial Health */}
          <Card className={`border-2 ${
            insights.financial_health_score >= 80 ? 'bg-green-50 border-green-300' :
            insights.financial_health_score >= 60 ? 'bg-yellow-50 border-yellow-300' :
            'bg-red-50 border-red-300'
          }`}>
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">الصحة المالية</h3>
                <div className="text-right">
                  <p className="text-5xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    {insights.financial_health_score}/100
                  </p>
                  <Badge className={
                    insights.financial_health_score >= 80 ? "bg-green-500 text-white" :
                    insights.financial_health_score >= 60 ? "bg-yellow-500 text-white" :
                    "bg-red-500 text-white"
                  }>
                    {insights.health_status}
                  </Badge>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div 
                  className="bg-gradient-to-r from-green-500 to-emerald-500 h-4 rounded-full transition-all duration-1000"
                  style={{ width: `${insights.financial_health_score}%` }}
                ></div>
              </div>
            </CardContent>
          </Card>

          {/* KPIs */}
          {insights.kpis && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-6 text-center">
                  <Target className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 mb-1">معدل التحصيل</p>
                  <p className="text-3xl font-bold text-blue-600">{insights.kpis.collection_rate}%</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Clock className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 mb-1">متوسط وقت الدفع</p>
                  <p className="text-3xl font-bold text-orange-600">{insights.kpis.avg_payment_time}</p>
                  <p className="text-xs text-gray-500">يوم</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 mb-1">نمو الإيرادات</p>
                  <p className="text-3xl font-bold text-green-600">+{insights.kpis.revenue_growth}%</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 mb-1">معدل الاحتفاظ</p>
                  <p className="text-3xl font-bold text-purple-600">{insights.kpis.retention_rate}%</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Forecast */}
          {insights.forecast && (
            <Card>
              <CardHeader>
                <CardTitle>توقعات الأشهر الـ 3 القادمة</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={insights.forecast}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#8b5cf6" 
                      fillOpacity={1} 
                      fill="url(#colorRevenue)"
                      name="الإيرادات المتوقعة"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Key Trends */}
          {insights.key_trends?.length > 0 && (
            <Card className="bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                  الاتجاهات الرئيسية
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {insights.key_trends.map((trend, i) => (
                    <div key={i} className="bg-white p-5 rounded-xl border-2 border-blue-200">
                      <h4 className="font-bold text-blue-900 mb-2">{trend.trend}</h4>
                      <p className="text-sm text-gray-700 mb-3">{trend.impact}</p>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-2">
                        <p className="text-xs text-blue-800">
                          <strong>التوصية:</strong> {trend.recommendation}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Opportunities */}
          {insights.opportunities?.length > 0 && (
            <Card className="bg-green-50 border-green-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-6 h-6 text-green-600" />
                  الفرص الذهبية
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {insights.opportunities.map((opp, i) => (
                    <div key={i} className="bg-white p-5 rounded-xl border-2 border-green-200 hover:shadow-lg transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-bold text-lg text-green-900">{opp.title}</h4>
                        <Badge className="bg-green-500 text-white">
                          +{opp.potential_value?.toLocaleString()} AED
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-700 mb-3">{opp.description}</p>
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <p className="text-sm text-green-800 flex items-center gap-2">
                          <CheckCircle className="w-4 h-4" />
                          <strong>الإجراء:</strong> {opp.action}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Risks */}
          {insights.risks?.length > 0 && (
            <Card className="bg-red-50 border-red-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                  المخاطر المحتملة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {insights.risks.map((risk, i) => (
                    <div key={i} className="bg-white p-4 rounded-xl border-2 border-red-200">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-bold text-red-900">{risk.risk}</h4>
                        <Badge className={
                          risk.probability === "high" || risk.probability === "عالية" ? "bg-red-500 text-white" :
                          risk.probability === "medium" || risk.probability === "متوسطة" ? "bg-orange-500 text-white" :
                          "bg-yellow-500 text-white"
                        }>
                          {risk.probability}
                        </Badge>
                      </div>
                      <div className="bg-red-50 border border-red-200 rounded-lg p-3 mt-2">
                        <p className="text-sm text-red-800">
                          <strong>خطة التخفيف:</strong> {risk.mitigation}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Strategic Recommendations */}
          {insights.recommendations?.length > 0 && (
            <Card className="bg-purple-50 border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-6 h-6 text-purple-600" />
                  التوصيات الاستراتيجية
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {insights.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-3 p-4 bg-white rounded-xl border-2 border-purple-200">
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white font-bold shrink-0">
                        {i + 1}
                      </div>
                      <p className="text-gray-800 flex-1">{rec}</p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </motion.div>
      )}
    </div>
  );
}