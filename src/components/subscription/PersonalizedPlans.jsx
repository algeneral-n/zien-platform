import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, Crown, Zap, Target, CheckCircle, 
  DollarSign, Users, FileText, Loader2
} from "lucide-react";
import { motion } from "framer-motion";

export default function PersonalizedPlans({ company, recommendation }) {
  const [generating, setGenerating] = useState(false);
  const [customPlan, setCustomPlan] = useState(null);

  const generatePersonalizedPlan = async () => {
    setGenerating(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت خبير في إنشاء خطط اشتراك مخصصة. أنشئ خطة مثالية للشركة:

**الشركة:** ${company.name}
**المستوى الحالي:** ${company.subscription_tier || 'free'}
**المستوى الموصى به:** ${recommendation.recommended_tier}

**الميزات المطلوبة:** ${recommendation.personalized_features?.join(', ')}

**بيانات الاستخدام:**
- الاتجاه: ${recommendation.usage_trend}
- خطر الإلغاء: ${recommendation.churn_risk}

قدم:
1. اسم خطة مخصصة جذاب
2. السعر الشهري الموصى به
3. الميزات المضمنة (5-8 ميزات)
4. الميزات الإضافية المتاحة
5. الفوائد الرئيسية (3-5)
6. عرض خاص لمدة محدودة`,
        response_json_schema: {
          type: "object",
          properties: {
            plan_name: { type: "string" },
            monthly_price: { type: "number" },
            annual_price: { type: "number" },
            included_features: {
              type: "array",
              items: { type: "string" }
            },
            bonus_features: {
              type: "array",
              items: { type: "string" }
            },
            key_benefits: {
              type: "array",
              items: { type: "string" }
            },
            limited_offer: {
              type: "object",
              properties: {
                discount: { type: "number" },
                valid_until: { type: "string" },
                message: { type: "string" }
              }
            }
          }
        }
      });

      setCustomPlan(response);
    } catch (error) {
      alert("فشل توليد الخطة");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-2xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Crown className="w-6 h-6 text-purple-600" />
            خطة مخصصة لـ {company?.name}
          </CardTitle>
          <Button
            onClick={generatePersonalizedPlan}
            disabled={generating}
            className="bg-gradient-to-r from-purple-600 to-pink-600"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 ml-2 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 ml-2" />
            )}
            توليد خطة
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {!customPlan ? (
          <div className="text-center py-12">
            <Crown className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">اضغط على "توليد خطة" لإنشاء خطة مخصصة</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            {/* Plan Header */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-8 rounded-2xl text-center">
              <Crown className="w-16 h-16 mx-auto mb-4 text-yellow-300" />
              <h2 className="text-3xl font-bold mb-2">{customPlan.plan_name}</h2>
              <div className="flex items-center justify-center gap-4 mt-4">
                <div>
                  <p className="text-sm opacity-80">شهري</p>
                  <p className="text-4xl font-bold">{customPlan.monthly_price} AED</p>
                </div>
                <div className="text-2xl">أو</div>
                <div>
                  <p className="text-sm opacity-80">سنوي</p>
                  <p className="text-4xl font-bold">{customPlan.annual_price} AED</p>
                  <p className="text-xs mt-1 bg-yellow-500 text-white px-3 py-1 rounded-full inline-block">
                    وفّر {Math.round(((customPlan.monthly_price * 12) - customPlan.annual_price) / (customPlan.monthly_price * 12) * 100)}%
                  </p>
                </div>
              </div>
            </div>

            {/* Limited Offer */}
            {customPlan.limited_offer && (
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-400 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <Zap className="w-8 h-8 text-yellow-600" />
                  <div>
                    <h3 className="font-bold text-yellow-900 text-xl">عرض محدود!</h3>
                    <p className="text-sm text-yellow-800">ينتهي في: {customPlan.limited_offer.valid_until}</p>
                  </div>
                </div>
                <p className="text-yellow-900 font-semibold text-lg mb-2">
                  خصم {customPlan.limited_offer.discount}% 🎉
                </p>
                <p className="text-sm text-yellow-800">{customPlan.limited_offer.message}</p>
              </div>
            )}

            {/* Included Features */}
            <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
              <h3 className="font-bold text-green-900 mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                الميزات المضمنة
              </h3>
              <ul className="space-y-2">
                {customPlan.included_features?.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-green-800">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Bonus Features */}
            {customPlan.bonus_features?.length > 0 && (
              <div className="bg-purple-50 border border-purple-200 rounded-2xl p-6">
                <h3 className="font-bold text-purple-900 mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  ميزات إضافية مجانية
                </h3>
                <ul className="space-y-2">
                  {customPlan.bonus_features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-purple-800">
                      <Sparkles className="w-4 h-4 text-purple-600 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Key Benefits */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
              <h3 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                <Target className="w-5 h-5" />
                الفوائد الرئيسية
              </h3>
              <ul className="space-y-2">
                {customPlan.key_benefits?.map((benefit, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-blue-800">
                    <Zap className="w-4 h-4 text-blue-600 mt-0.5" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                onClick={() => {
                  const planText = `خطة ${customPlan.plan_name}\n\n${customPlan.included_features.join('\n')}`;
                  navigator.clipboard.writeText(planText);
                  alert("تم النسخ!");
                }}
                variant="outline"
                className="flex-1"
              >
                نسخ الخطة
              </Button>
              <Button
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600"
              >
                <Send className="w-4 h-4 ml-2" />
                إرسال للعميل
              </Button>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}