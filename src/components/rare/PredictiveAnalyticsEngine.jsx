import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, TrendingDown, AlertTriangle, CheckCircle, 
  Brain, BarChart3, DollarSign, Users, Clock, Zap,
  Target, Activity, ArrowUpRight, ArrowDownRight
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { motion } from "framer-motion";

/**
 * محرك التحليلات التنبؤية - RARE AI
 * يحلل البيانات المالية والتشغيلية ويتنبأ بالاتجاهات
 */
export default function PredictiveAnalyticsEngine({ companyId }) {
  const [analyzing, setAnalyzing] = useState(false);
  const [insights, setInsights] = useState(null);

  // جلب البيانات
  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices', companyId],
    queryFn: () => companyId 
      ? base44.entities.Invoice.filter({ company_id: companyId })
      : base44.entities.Invoice.list()
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['payments', companyId],
    queryFn: () => companyId
      ? base44.entities.Payment.filter({ company_id: companyId })
      : base44.entities.Payment.list()
  });

  const { data: expenses = [] } = useQuery({
    queryKey: ['expenses', companyId],
    queryFn: () => companyId
      ? base44.entities.Expense.filter({ company_id: companyId })
      : base44.entities.Expense.list()
  });

  // تحليل الاتجاهات المالية
  const analyzeFinancialTrends = async () => {
    setAnalyzing(true);
    
    try {
      // تحليل الإيرادات
      const monthlyRevenue = calculateMonthlyRevenue(invoices);
      const monthlyExpenses = calculateMonthlyExpenses(expenses);
      const cashFlow = monthlyRevenue.map((r, i) => ({
        month: r.month,
        revenue: r.amount,
        expenses: monthlyExpenses[i]?.amount || 0,
        profit: r.amount - (monthlyExpenses[i]?.amount || 0)
      }));

      // استخدام RARE AI للتنبؤ
      const aiAnalysis = await base44.integrations.Core.InvokeLLM({
        prompt: `
          أنت RARE AI - محلل مالي خبير. قم بتحليل البيانات المالية التالية وتقديم تنبؤات:
          
          البيانات الشهرية:
          ${JSON.stringify(cashFlow, null, 2)}
          
          عدد الفواتير: ${invoices.length}
          عدد المدفوعات: ${payments.length}
          إجمالي المصروفات: ${expenses.reduce((sum, e) => sum + e.amount, 0)}
          
          قدم تحليلاً شاملاً يتضمن:
          1. اتجاه الإيرادات (صاعد/هابط/ثابت)
          2. التنبؤ بالأشهر الثلاثة القادمة
          3. اكتشاف الاختناقات المحتملة
          4. توصيات للتحسين
          5. تحذيرات من المخاطر
          6. فرص النمو
        `,
        response_json_schema: {
          type: "object",
          properties: {
            trend_direction: { type: "string", enum: ["up", "down", "stable"] },
            trend_percentage: { type: "number" },
            next_3_months_forecast: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  month: { type: "string" },
                  predicted_revenue: { type: "number" },
                  confidence: { type: "number" }
                }
              }
            },
            bottlenecks: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  area: { type: "string" },
                  severity: { type: "string", enum: ["low", "medium", "high"] },
                  description: { type: "string" },
                  impact: { type: "string" }
                }
              }
            },
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  priority: { type: "string", enum: ["low", "medium", "high"] },
                  expected_impact: { type: "string" }
                }
              }
            },
            risks: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  risk: { type: "string" },
                  probability: { type: "string", enum: ["low", "medium", "high"] },
                  mitigation: { type: "string" }
                }
              }
            },
            opportunities: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  opportunity: { type: "string" },
                  potential_value: { type: "string" },
                  action_needed: { type: "string" }
                }
              }
            },
            health_score: { type: "number" },
            summary: { type: "string" }
          }
        }
      });

      setInsights({
        cashFlow,
        aiAnalysis,
        stats: {
          totalRevenue: invoices.reduce((sum, i) => sum + (i.total_amount || 0), 0),
          totalExpenses: expenses.reduce((sum, e) => sum + e.amount, 0),
          avgInvoiceValue: invoices.length > 0 ? invoices.reduce((sum, i) => sum + (i.total_amount || 0), 0) / invoices.length : 0,
          paymentRate: invoices.length > 0 ? (invoices.filter(i => i.status === "مدفوعة").length / invoices.length * 100) : 0
        }
      });

      toast.success("✅ تم التحليل بنجاح");
    } catch (error) {
      console.error("Analysis error:", error);
      toast.error("فشل التحليل");
    } finally {
      setAnalyzing(false);
    }
  };

  const calculateMonthlyRevenue = (invoices) => {
    const monthly = {};
    invoices.forEach(inv => {
      const month = inv.issue_date ? inv.issue_date.substring(0, 7) : new Date().toISOString().substring(0, 7);
      if (!monthly[month]) monthly[month] = 0;
      monthly[month] += inv.total_amount || 0;
    });
    return Object.entries(monthly).map(([month, amount]) => ({ month, amount })).sort((a, b) => a.month.localeCompare(b.month));
  };

  const calculateMonthlyExpenses = (expenses) => {
    const monthly = {};
    expenses.forEach(exp => {
      const month = exp.expense_date ? exp.expense_date.substring(0, 7) : new Date().toISOString().substring(0, 7);
      if (!monthly[month]) monthly[month] = 0;
      monthly[month] += exp.amount || 0;
    });
    return Object.entries(monthly).map(([month, amount]) => ({ month, amount })).sort((a, b) => a.month.localeCompare(b.month));
  };

  const severityColors = {
    low: "bg-green-100 text-green-800 border-green-300",
    medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
    high: "bg-red-100 text-red-800 border-red-300"
  };

  const priorityColors = {
    low: "from-green-500 to-emerald-600",
    medium: "from-yellow-500 to-orange-600",
    high: "from-red-500 to-rose-600"
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* زر التحليل */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">🤖 التحليلات التنبؤية - RARE AI</h2>
        <Button 
          onClick={analyzeFinancialTrends}
          disabled={analyzing}
          className="bg-gradient-to-r from-purple-600 to-pink-600"
        >
          {analyzing ? (
            <>
              <RefreshCw className="w-4 h-4 ml-2 animate-spin" />
              جاري التحليل...
            </>
          ) : (
            <>
              <Brain className="w-4 h-4 ml-2" />
              تحليل شامل
            </>
          )}
        </Button>
      </div>

      {!insights ? (
        <Card>
          <CardContent className="p-12 text-center text-gray-500">
            <Brain className="w-20 h-20 mx-auto mb-4 opacity-20" />
            <p>اضغط "تحليل شامل" لبدء التحليلات التنبؤية</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* مؤشر الصحة المالية */}
          <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg opacity-90 mb-2">مؤشر الصحة المالية</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-bold">{insights.aiAnalysis.health_score}</span>
                    <span className="text-2xl opacity-80">/100</span>
                  </div>
                </div>
                <Activity className="w-16 h-16 opacity-50" />
              </div>
              <p className="text-sm mt-4 opacity-90">{insights.aiAnalysis.summary}</p>
            </CardContent>
          </Card>

          {/* الإحصائيات */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <DollarSign className="w-8 h-8 text-green-600 mb-2" />
                <h3 className="text-2xl font-bold">{insights.stats.totalRevenue.toLocaleString()}</h3>
                <p className="text-sm text-gray-600">إجمالي الإيرادات</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <DollarSign className="w-8 h-8 text-red-600 mb-2" />
                <h3 className="text-2xl font-bold">{insights.stats.totalExpenses.toLocaleString()}</h3>
                <p className="text-sm text-gray-600">إجمالي المصروفات</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <BarChart3 className="w-8 h-8 text-blue-600 mb-2" />
                <h3 className="text-2xl font-bold">{insights.stats.avgInvoiceValue.toLocaleString()}</h3>
                <p className="text-sm text-gray-600">متوسط الفاتورة</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <CheckCircle className="w-8 h-8 text-purple-600 mb-2" />
                <h3 className="text-2xl font-bold">{insights.stats.paymentRate.toFixed(1)}%</h3>
                <p className="text-sm text-gray-600">نسبة التحصيل</p>
              </CardContent>
            </Card>
          </div>

          {/* رسم بياني */}
          <Card>
            <CardHeader>
              <CardTitle>التدفق النقدي الشهري</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={insights.cashFlow}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="revenue" stroke="#10b981" fill="#10b981" fillOpacity={0.2} name="الإيرادات" />
                  <Area type="monotone" dataKey="expenses" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} name="المصروفات" />
                  <Area type="monotone" dataKey="profit" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} name="الربح" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* التنبؤات */}
          <Card>
            <CardHeader>
              <CardTitle>📈 التنبؤ للأشهر الثلاثة القادمة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {insights.aiAnalysis.next_3_months_forecast.map((forecast, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
                    <div>
                      <p className="font-bold">{forecast.month}</p>
                      <p className="text-sm text-gray-600">ثقة: {(forecast.confidence * 100).toFixed(0)}%</p>
                    </div>
                    <div className="text-left">
                      <p className="text-2xl font-bold text-blue-600">
                        {forecast.predicted_revenue.toLocaleString()} د.إ
                      </p>
                      <p className="text-xs text-gray-500">إيرادات متوقعة</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* الاختناقات */}
          {insights.aiAnalysis.bottlenecks.length > 0 && (
            <Card className="border-2 border-orange-300">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-6 h-6 text-orange-600" />
                  ⚠️ اختناقات محتملة
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {insights.aiAnalysis.bottlenecks.map((bottleneck, i) => (
                  <div key={i} className={`p-4 rounded-lg border-2 ${severityColors[bottleneck.severity]}`}>
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-bold">{bottleneck.area}</h4>
                      <Badge className={severityColors[bottleneck.severity]}>
                        {bottleneck.severity === "high" ? "عالي" : bottleneck.severity === "medium" ? "متوسط" : "منخفض"}
                      </Badge>
                    </div>
                    <p className="text-sm mb-2">{bottleneck.description}</p>
                    <p className="text-xs opacity-80">التأثير: {bottleneck.impact}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* التوصيات */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-6 h-6 text-blue-600" />
                💡 توصيات التحسين
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {insights.aiAnalysis.recommendations.map((rec, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`p-4 rounded-lg bg-gradient-to-r ${priorityColors[rec.priority]} text-white`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-bold">{rec.title}</h4>
                    <Badge className="bg-white/20">
                      {rec.priority === "high" ? "🔥 عاجل" : rec.priority === "medium" ? "⚡ مهم" : "✓ عادي"}
                    </Badge>
                  </div>
                  <p className="text-sm opacity-90 mb-2">{rec.description}</p>
                  <p className="text-xs opacity-80">التأثير المتوقع: {rec.expected_impact}</p>
                </motion.div>
              ))}
            </CardContent>
          </Card>

          {/* المخاطر */}
          {insights.aiAnalysis.risks.length > 0 && (
            <Card className="border-2 border-red-300">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-700">
                  <AlertTriangle className="w-6 h-6" />
                  🚨 تحذيرات المخاطر
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {insights.aiAnalysis.risks.map((risk, i) => (
                  <div key={i} className="p-4 bg-red-50 rounded-lg border border-red-200">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-bold text-red-900">{risk.risk}</h4>
                      <Badge className={severityColors[risk.probability]}>
                        احتمالية: {risk.probability === "high" ? "عالية" : risk.probability === "medium" ? "متوسطة" : "منخفضة"}
                      </Badge>
                    </div>
                    <p className="text-sm text-red-800">التخفيف: {risk.mitigation}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* الفرص */}
          {insights.aiAnalysis.opportunities.length > 0 && (
            <Card className="border-2 border-green-300">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <TrendingUp className="w-6 h-6" />
                  🌟 فرص النمو
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {insights.aiAnalysis.opportunities.map((opp, i) => (
                  <div key={i} className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <h4 className="font-bold text-green-900 mb-2">{opp.opportunity}</h4>
                    <p className="text-sm text-green-800 mb-1">القيمة المحتملة: {opp.potential_value}</p>
                    <p className="text-xs text-green-700">الإجراء المطلوب: {opp.action_needed}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}