import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, TrendingUp, TrendingDown, AlertCircle, 
  DollarSign, Users, Calendar, Sparkles, Loader2
} from "lucide-react";
import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function PredictiveAnalytics({ companyId }) {
  const [predicting, setPredicting] = useState(false);
  const [predictions, setPredictions] = useState(null);

  const runPrediction = async () => {
    setPredicting(true);
    try {
      // Fetch company data
      const company = await base44.entities.Company.filter({ id: companyId });
      const invoices = await base44.entities.Invoice.filter({ company_id: companyId });
      const payments = await base44.entities.Payment.filter({ company_id: companyId });
      const activities = await base44.entities.ActivityLog.filter({ 
        entity_type: "Company",
        entity_id: companyId 
      });

      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت نموذج تنبؤ متقدم للاشتراكات. حلل البيانات التاريخية واعمل توقعات:

**الشركة:** ${company[0]?.name}
**المستوى:** ${company[0]?.subscription_tier}

**بيانات الاستخدام:**
- الفواتير (آخر 90 يوم): ${invoices.length}
- المدفوعات: ${payments.length}
- الأنشطة: ${activities.length}

**البيانات التفصيلية:**
${JSON.stringify({
  invoices_last_month: invoices.filter(i => {
    const days = (new Date() - new Date(i.created_date)) / (1000*60*60*24);
    return days <= 30;
  }).length,
  total_revenue: invoices.reduce((sum, i) => sum + (i.total_amount || 0), 0),
  avg_invoice_value: invoices.length > 0 ? invoices.reduce((sum, i) => sum + (i.total_amount || 0), 0) / invoices.length : 0
})}

قدم توقعات للـ 6 أشهر القادمة:
1. احتمالية البقاء (retention probability)
2. الإيرادات المتوقعة شهرياً
3. احتمالية الترقية للمستوى الأعلى
4. خطر الإلغاء شهرياً
5. توصيات للحفاظ على العميل`,
        response_json_schema: {
          type: "object",
          properties: {
            retention_probability: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  month: { type: "string" },
                  probability: { type: "number" }
                }
              }
            },
            revenue_forecast: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  month: { type: "string" },
                  expected_revenue: { type: "number" },
                  confidence: { type: "number" }
                }
              }
            },
            upgrade_probability: { type: "number" },
            churn_risk_timeline: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  month: { type: "string" },
                  risk_level: { type: "number" }
                }
              }
            },
            retention_recommendations: {
              type: "array",
              items: { type: "string" }
            },
            key_insights: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      });

      setPredictions(analysis);
    } catch (error) {
      console.error("Error:", error);
      alert("فشل التحليل التنبؤي");
    } finally {
      setPredicting(false);
    }
  };

  return (
    <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-2xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-6 h-6 text-purple-600" />
            التحليل التنبؤي المتقدم
            <Badge className="bg-purple-100 text-purple-700">
              <Sparkles className="w-3 h-3 ml-1" />
              Predictive AI
            </Badge>
          </CardTitle>
          <Button
            onClick={runPrediction}
            disabled={predicting || !companyId}
            className="bg-gradient-to-r from-purple-600 to-pink-600"
          >
            {predicting ? (
              <Loader2 className="w-4 h-4 ml-2 animate-spin" />
            ) : (
              <Brain className="w-4 h-4 ml-2" />
            )}
            تحليل تنبؤي
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {!predictions ? (
          <div className="text-center py-20">
            <Brain className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">اضغط على "تحليل تنبؤي" لرؤية التوقعات المستقبلية</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Key Insights */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <h4 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                رؤى رئيسية
              </h4>
              <ul className="space-y-2">
                {predictions.key_insights?.map((insight, i) => (
                  <li key={i} className="text-sm text-blue-800 flex items-start gap-2">
                    <span className="text-blue-600 font-bold">•</span>
                    <span>{insight}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Retention Probability Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">احتمالية البقاء (6 أشهر)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={predictions.retention_probability}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="probability" stroke="#10b981" strokeWidth={3} name="الاحتمالية %" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Revenue Forecast */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">توقعات الإيرادات</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={predictions.revenue_forecast}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="expected_revenue" stroke="#8b5cf6" strokeWidth={3} name="الإيرادات المتوقعة" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Upgrade Probability */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-6">
              <div className="flex items-center gap-4">
                <TrendingUp className="w-12 h-12 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600 mb-1">احتمالية الترقية</p>
                  <p className="text-4xl font-bold text-green-600">{predictions.upgrade_probability}%</p>
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
              <h4 className="font-bold text-purple-900 mb-4 flex items-center gap-2">
                <Target className="w-5 h-5" />
                توصيات الحفاظ على العميل
              </h4>
              <ul className="space-y-2">
                {predictions.retention_recommendations?.map((rec, i) => (
                  <li key={i} className="text-sm text-purple-800 flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}