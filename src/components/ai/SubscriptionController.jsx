import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bot, Sparkles, TrendingUp, AlertTriangle, CheckCircle, Crown, Zap, DollarSign, Target } from "lucide-react";
import { motion } from "framer-motion";

export default function SubscriptionController() {
  const [analyzing, setAnalyzing] = useState(false);
  const [insights, setInsights] = useState(null);

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
    initialData: []
  });

  const analyzeSubscriptions = async () => {
    setAnalyzing(true);
    try {
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت محلل اشتراكات متقدم وخبير في نمو SaaS وإدارة الإيرادات.

**البيانات الإجمالية:**
📊 إجمالي الشركات: ${companies.length}
👥 إجمالي المستخدمين: ${users.length}

**توزيع الاشتراكات:**
- 🆓 مجاني: ${companies.filter(c => c.subscription_tier === 'free').length} (${Math.round(companies.filter(c => c.subscription_tier === 'free').length / companies.length * 100)}%)
- 🚀 Starter: ${companies.filter(c => c.subscription_tier === 'starter').length} (${Math.round(companies.filter(c => c.subscription_tier === 'starter').length / companies.length * 100)}%)
- 💼 Business: ${companies.filter(c => c.subscription_tier === 'business').length} (${Math.round(companies.filter(c => c.subscription_tier === 'business').length / companies.length * 100)}%)
- 👑 Pro: ${companies.filter(c => c.subscription_tier === 'pro').length} (${Math.round(companies.filter(c => c.subscription_tier === 'pro').length / companies.length * 100)}%)

**الإيرادات الشهرية المتوقعة:**
- Starter: ${companies.filter(c => c.subscription_tier === 'starter').length * 299} AED
- Business: ${companies.filter(c => c.subscription_tier === 'business').length * 899} AED
- Pro: ${companies.filter(c => c.subscription_tier === 'pro').length * 1999} AED
**الإجمالي: ${(companies.filter(c => c.subscription_tier === 'starter').length * 299) + (companies.filter(c => c.subscription_tier === 'business').length * 899) + (companies.filter(c => c.subscription_tier === 'pro').length * 1999)} AED/شهر**

**المطلوب - تحليل استراتيجي شامل:**

1. **تحليل الوضع الحالي (Current State Analysis):**
   - تقييم صحة قاعدة الاشتراكات (0-100)
   - معدل التحويل من Free إلى Paid
   - متوسط القيمة الدائمة للعميل (LTV)
   - معدل الإلغاء المتوقع (Churn Rate)

2. **فرص الترقية الذهبية (Golden Upgrade Opportunities):**
   - حدد 5-10 شركات مرشحة للترقية
   - لكل شركة:
     * اسم الشركة
     * المستوى الحالي
     * المستوى المقترح
     * السبب التفصيلي
     * الإيرادات المحتملة شهرياً
     * احتمالية القبول (0-100%)

3. **مخاطر الإلغاء الحرجة (Critical Churn Risks):**
   - الشركات في خطر عالي (3-7 شركات)
   - لكل شركة:
     * اسم الشركة
     * مستوى الخطر (high/medium/low)
     * المؤشرات الحمراء
     * الإجراء الموصى به فوراً
     * احتمالية الإلغاء خلال 30 يوم

4. **استراتيجيات زيادة الإيرادات:**
   - 5-7 استراتيجيات قابلة للتنفيذ
   - لكل استراتيجية: الوصف، التأثير المتوقع، التكلفة، الوقت المطلوب

5. **خطة العمل الفورية (30 يوم):**
   - أسبوع 1: الإجراءات
   - أسبوع 2: الإجراءات
   - أسبوع 3: الإجراءات
   - أسبوع 4: الإجراءات

6. **التوقعات المستقبلية (3-6 أشهر):**
   - الإيرادات المتوقعة
   - عدد العملاء الجدد المتوقع
   - معدل النمو

قدم التحليل في JSON:`,
        response_json_schema: {
          type: "object",
          properties: {
            overall_health: { 
              type: "object",
              properties: {
                score: { type: "number" },
                status: { type: "string" },
                trend: { type: "string" }
              }
            },
            upgrade_candidates: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  company_name: { type: "string" },
                  current_tier: { type: "string" },
                  suggested_tier: { type: "string" },
                  reason: { type: "string" },
                  potential_revenue: { type: "number" },
                  acceptance_probability: { type: "number" }
                }
              }
            },
            churn_risks: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  company_name: { type: "string" },
                  risk_level: { type: "string" },
                  reason: { type: "string" },
                  action_needed: { type: "string" },
                  churn_probability: { type: "number" }
                }
              }
            },
            revenue_strategies: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  strategy: { type: "string" },
                  expected_impact: { type: "string" },
                  cost: { type: "string" },
                  timeline: { type: "string" }
                }
              }
            },
            recommendations: { type: "array", items: { type: "string" } },
            action_plan: {
              type: "object",
              properties: {
                week1: { type: "array", items: { type: "string" } },
                week2: { type: "array", items: { type: "string" } },
                week3: { type: "array", items: { type: "string" } },
                week4: { type: "array", items: { type: "string" } }
              }
            },
            forecast: {
              type: "object",
              properties: {
                revenue_3months: { type: "number" },
                revenue_6months: { type: "number" },
                new_customers: { type: "number" },
                growth_rate: { type: "number" }
              }
            }
          }
        }
      });

      setInsights(analysis);
    } catch (error) {
      alert("فشل التحليل");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="w-6 h-6 text-purple-600" />
          متحكم الاشتراكات بالذكاء الاصطناعي
          <Badge className="bg-purple-100 text-purple-700">
            <Sparkles className="w-3 h-3 ml-1" />
            AI Powered
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl">
            <p className="text-3xl font-bold text-gray-700">{companies.filter(c => c.subscription_tier === 'free').length}</p>
            <p className="text-xs text-gray-600 mt-1">مجاني</p>
          </div>
          <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-cyan-100 rounded-xl">
            <p className="text-3xl font-bold text-blue-700">{companies.filter(c => c.subscription_tier === 'starter').length}</p>
            <p className="text-xs text-gray-600 mt-1">Starter</p>
          </div>
          <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl">
            <p className="text-3xl font-bold text-green-700">{companies.filter(c => c.subscription_tier === 'business').length}</p>
            <p className="text-xs text-gray-600 mt-1">Business</p>
          </div>
          <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-pink-100 rounded-xl">
            <p className="text-3xl font-bold text-purple-700">{companies.filter(c => c.subscription_tier === 'pro').length}</p>
            <p className="text-xs text-gray-600 mt-1">Pro</p>
          </div>
        </div>

        <Button
          onClick={analyzeSubscriptions}
          disabled={analyzing}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-lg py-6"
        >
          {analyzing ? (
            <>
              <Loader2 className="w-5 h-5 ml-2 animate-spin" />
              جاري التحليل...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 ml-2" />
              تحليل ذكي للاشتراكات
            </>
          )}
        </Button>

        {insights && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Overall Health */}
            {insights.overall_health && (
              <div className={`border-2 rounded-xl p-6 ${
                insights.overall_health.score >= 80 ? 'bg-green-50 border-green-300' :
                insights.overall_health.score >= 60 ? 'bg-yellow-50 border-yellow-300' :
                'bg-red-50 border-red-300'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-xl">صحة النظام الإجمالية</h3>
                  <div className="text-4xl font-bold">
                    {insights.overall_health.score}/100
                  </div>
                </div>
                <p className="text-sm mb-2">
                  <strong>الحالة:</strong> {insights.overall_health.status}
                </p>
                <p className="text-sm">
                  <strong>الاتجاه:</strong> {insights.overall_health.trend}
                </p>
              </div>
            )}

            {/* Revenue Strategies */}
            {insights.revenue_strategies?.length > 0 && (
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-purple-600" />
                  استراتيجيات زيادة الإيرادات
                </h3>
                <div className="space-y-3">
                  {insights.revenue_strategies.map((strategy, i) => (
                    <div key={i} className="bg-white p-4 rounded-lg border border-purple-200">
                      <p className="font-semibold text-purple-900 mb-2">{strategy.strategy}</p>
                      <div className="grid grid-cols-3 gap-2 text-xs text-gray-600">
                        <span>📈 {strategy.expected_impact}</span>
                        <span>💰 {strategy.cost}</span>
                        <span>⏱️ {strategy.timeline}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Forecast */}
            {insights.forecast && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  التوقعات المستقبلية
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-blue-600">{insights.forecast.revenue_3months?.toLocaleString()}</p>
                    <p className="text-xs text-gray-600 mt-1">إيرادات 3 أشهر</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-green-600">{insights.forecast.revenue_6months?.toLocaleString()}</p>
                    <p className="text-xs text-gray-600 mt-1">إيرادات 6 أشهر</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-purple-600">{insights.forecast.new_customers}</p>
                    <p className="text-xs text-gray-600 mt-1">عملاء جدد</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-orange-600">{insights.forecast.growth_rate}%</p>
                    <p className="text-xs text-gray-600 mt-1">معدل النمو</p>
                  </div>
                </div>
              </div>
            )}

            {/* Upgrade Candidates */}
            {insights.upgrade_candidates?.length > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  مرشحون للترقية ({insights.upgrade_candidates.length})
                </h3>
                <div className="space-y-3">
                  {insights.upgrade_candidates.map((candidate, i) => (
                    <div key={i} className="bg-white p-4 rounded-lg border border-green-200 hover:shadow-lg transition-shadow">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-bold">{candidate.company_name}</p>
                          <p className="text-sm text-gray-600">
                            {candidate.current_tier} → {candidate.suggested_tier}
                          </p>
                        </div>
                        <div className="text-left">
                          <Badge className="bg-green-500 text-white mb-1">
                            +{candidate.potential_revenue} AED/شهر
                          </Badge>
                          {candidate.acceptance_probability && (
                            <p className="text-xs text-gray-600">
                              احتمالية: {candidate.acceptance_probability}%
                            </p>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-gray-700">{candidate.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Churn Risks */}
            {insights.churn_risks?.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                  مخاطر الإلغاء ({insights.churn_risks.length})
                </h3>
                <div className="space-y-3">
                  {insights.churn_risks.map((risk, i) => (
                    <div key={i} className="bg-white p-4 rounded-lg border border-red-200 hover:shadow-lg transition-shadow">
                      <div className="flex items-start justify-between mb-2">
                        <p className="font-bold">{risk.company_name}</p>
                        <div className="text-left">
                          <Badge className={
                            risk.risk_level === "high" ? "bg-red-500 text-white" :
                            risk.risk_level === "medium" ? "bg-orange-500 text-white" :
                            "bg-yellow-500 text-white"
                          }>
                            {risk.risk_level === "high" ? "خطر عالي" :
                             risk.risk_level === "medium" ? "خطر متوسط" :
                             "خطر منخفض"}
                          </Badge>
                          {risk.churn_probability && (
                            <p className="text-xs text-gray-600 mt-1">
                              احتمالية: {risk.churn_probability}%
                            </p>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 mb-2">{risk.reason}</p>
                      <div className="bg-red-50 border border-red-200 rounded-lg p-2 mt-2">
                        <p className="text-sm text-red-700 font-semibold">⚡ {risk.action_needed}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-600" />
                التوصيات الاستراتيجية
              </h3>
              <ul className="space-y-2">
                {insights.recommendations?.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Button onClick={() => setInsights(null)} variant="outline" className="w-full">
              تحليل جديد
            </Button>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}