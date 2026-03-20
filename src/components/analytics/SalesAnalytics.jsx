import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, TrendingUp, DollarSign, Target, Zap } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";

export default function SalesAnalytics({ companyId }) {
  const [analyzing, setAnalyzing] = useState(false);
  const [insights, setInsights] = useState(null);

  const { data: invoices } = useQuery({
    queryKey: ['invoices', companyId],
    queryFn: () => companyId 
      ? base44.entities.Invoice.filter({ company_id: companyId })
      : base44.entities.Invoice.list(),
    initialData: []
  });

  const { data: quotes } = useQuery({
    queryKey: ['quotes', companyId],
    queryFn: () => companyId 
      ? base44.entities.Quote.filter({ company_id: companyId })
      : base44.entities.Quote.list(),
    initialData: []
  });

  const analyzeSales = async () => {
    setAnalyzing(true);
    try {
      const totalRevenue = invoices
        .filter(i => i.status === "مدفوعة")
        .reduce((sum, i) => sum + (i.total_amount || 0), 0);

      const monthlyData = invoices.reduce((acc, inv) => {
        const month = new Date(inv.issue_date).toLocaleString('ar', { month: 'short' });
        if (!acc[month]) acc[month] = 0;
        acc[month] += inv.total_amount || 0;
        return acc;
      }, {});

      const conversionRate = quotes.length > 0 
        ? ((invoices.length / quotes.length) * 100).toFixed(1)
        : 0;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت RARE AI - محلل مبيعات ذكي. حلل هذه البيانات:

إجمالي الإيرادات: ${totalRevenue} درهم
عدد الفواتير: ${invoices.length}
عدد العروض: ${quotes.length}
معدل التحويل: ${conversionRate}%

البيانات الشهرية:
${JSON.stringify(monthlyData, null, 2)}

قدم:
1. تقييم الأداء العام (ممتاز/جيد/متوسط/ضعيف)
2. توقعات المبيعات للشهر القادم
3. فرص نمو محددة (5 نقاط)
4. تحذيرات ومخاطر محتملة
5. توصيات لزيادة المبيعات (5 توصيات عملية)
6. تحليل معدل التحويل وكيفية تحسينه`,
        response_json_schema: {
          type: "object",
          properties: {
            performance_rating: { type: "string" },
            score: { type: "number" },
            next_month_forecast: {
              type: "object",
              properties: {
                expected_revenue: { type: "number" },
                confidence: { type: "number" },
                reasoning: { type: "string" }
              }
            },
            growth_opportunities: {
              type: "array",
              items: { type: "string" }
            },
            risks: {
              type: "array",
              items: { type: "string" }
            },
            recommendations: {
              type: "array",
              items: { type: "string" }
            },
            conversion_analysis: {
              type: "object",
              properties: {
                current_rate: { type: "string" },
                target_rate: { type: "string" },
                improvement_steps: {
                  type: "array",
                  items: { type: "string" }
                }
              }
            }
          }
        }
      });

      setInsights({
        ...result,
        metrics: {
          totalRevenue,
          totalInvoices: invoices.length,
          totalQuotes: quotes.length,
          conversionRate: `${conversionRate}%`,
          monthlyData: Object.entries(monthlyData).map(([month, revenue]) => ({
            month,
            revenue
          }))
        }
      });

    } catch (error) {
      console.error("Error analyzing sales:", error);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-2 border-cyan-300 bg-gradient-to-br from-cyan-50 to-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-600 to-blue-600 rounded-lg flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold">RARE Sales Intelligence</h3>
              <p className="text-sm text-gray-600">تحليلات مبيعات متقدمة بالذكاء الاصطناعي</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!insights ? (
            <div className="text-center py-8">
              <Button
                onClick={analyzeSales}
                disabled={analyzing}
                className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-8"
              >
                {analyzing ? (
                  <>
                    <Brain className="w-5 h-5 ml-2 animate-spin" />
                    جاري التحليل...
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5 ml-2" />
                    تحليل المبيعات بالذكاء الاصطناعي
                  </>
                )}
              </Button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Performance Score */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
                  <CardContent className="p-4 text-center">
                    <DollarSign className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-2xl font-bold">{(insights.metrics.totalRevenue / 1000).toFixed(0)}K</p>
                    <p className="text-xs opacity-90">إجمالي الإيرادات</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
                  <CardContent className="p-4 text-center">
                    <Target className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-2xl font-bold">{insights.score}%</p>
                    <p className="text-xs opacity-90">تقييم الأداء</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-2xl font-bold">{insights.metrics.conversionRate}</p>
                    <p className="text-xs opacity-90">معدل التحويل</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
                  <CardContent className="p-4 text-center">
                    <Zap className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-2xl font-bold">{(insights.next_month_forecast.expected_revenue / 1000).toFixed(0)}K</p>
                    <p className="text-xs opacity-90">التوقع الشهري</p>
                  </CardContent>
                </Card>
              </div>

              {/* Monthly Revenue Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>الإيرادات الشهرية</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={insights.metrics.monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="revenue" fill="#00B4D8" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Growth Opportunities */}
              <Card className="border-2 border-green-200 bg-green-50">
                <CardHeader>
                  <CardTitle className="text-green-900">💡 فرص النمو</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {insights.growth_opportunities.map((opp, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <span className="text-green-600 mt-1">✓</span>
                        <span>{opp}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card className="border-2 border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="text-blue-900">🎯 توصيات لزيادة المبيعات</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {insights.recommendations.map((rec, idx) => (
                      <div key={idx} className="p-3 bg-white rounded-lg">
                        <p className="text-sm font-medium text-gray-900">
                          {idx + 1}. {rec}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Conversion Analysis */}
              <Card className="border-2 border-purple-200 bg-purple-50">
                <CardHeader>
                  <CardTitle className="text-purple-900">📊 تحليل معدل التحويل</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">المعدل الحالي</span>
                      <Badge className="bg-purple-600">{insights.conversion_analysis.current_rate}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">الهدف المقترح</span>
                      <Badge className="bg-green-600">{insights.conversion_analysis.target_rate}</Badge>
                    </div>
                    <div className="mt-4">
                      <p className="text-sm font-bold mb-2">خطوات التحسين:</p>
                      <ul className="space-y-1">
                        {insights.conversion_analysis.improvement_steps.map((step, idx) => (
                          <li key={idx} className="text-sm flex items-start gap-2">
                            <span className="text-purple-600">{idx + 1}.</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Button variant="outline" onClick={() => setInsights(null)} className="w-full">
                تحليل جديد
              </Button>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}