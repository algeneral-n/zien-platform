import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, TrendingUp, Users, DollarSign, Target, ArrowRight, Sparkles, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";

export default function SmartRecommendations({ user, invoices, payments, companies, usage }) {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && invoices?.length > 0) {
      generateRecommendations();
    }
  }, [user, invoices, payments, usage]);

  const generateRecommendations = async () => {
    setLoading(true);
    try {
      const userBehavior = {
        total_logins: usage?.total_logins || 0,
        invoices_created: invoices?.length || 0,
        payments_made: payments?.filter(p => p.status === "مكتمل").length || 0,
        companies_managed: companies?.length || 0,
        last_login: new Date().toISOString(),
        active_days: Math.floor((Date.now() - new Date(user.created_date).getTime()) / (1000 * 60 * 60 * 24))
      };

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت مساعد ذكي متخصص في تقديم توصيات للمستخدمين بناءً على سلوكهم.

بيانات المستخدم:
- عدد تسجيلات الدخول: ${userBehavior.total_logins}
- عدد الفواتير المنشأة: ${userBehavior.invoices_created}
- عدد المدفوعات المكتملة: ${userBehavior.payments_made}
- عدد الشركات المدارة: ${userBehavior.companies_managed}
- عدد الأيام النشطة: ${userBehavior.active_days}

قدم 8 توصيات ذكية ومخصصة لتحسين تجربة المستخدم وزيادة استخدامه للمنصة. كل توصية يجب أن تحتوي على:
- عنوان جذاب
- وصف قصير
- نوع (feature/optimization/upsell/engagement)
- أولوية (high/medium/low)
- صفحة الانتقال (Dashboard/Invoices/Payments/Reports/AIAssistant/Subscriptions)
- أيقونة (lightbulb/trending-up/users/dollar-sign/target/sparkles)`,
        response_json_schema: {
          type: "object",
          properties: {
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  type: { 
                    type: "string",
                    enum: ["feature", "optimization", "upsell", "engagement"]
                  },
                  priority: {
                    type: "string",
                    enum: ["high", "medium", "low"]
                  },
                  action_page: { type: "string" },
                  icon: { type: "string" }
                }
              }
            }
          }
        }
      });

      setRecommendations(response.recommendations || []);
    } catch (error) {
      console.error("Error generating recommendations:", error);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (iconName) => {
    const icons = {
      "lightbulb": Lightbulb,
      "trending-up": TrendingUp,
      "users": Users,
      "dollar-sign": DollarSign,
      "target": Target,
      "sparkles": Sparkles
    };
    return icons[iconName] || Lightbulb;
  };

  const getPriorityBadge = (priority) => {
    const styles = {
      high: "bg-red-100 text-red-800 border-red-200",
      medium: "bg-cyan-100 text-cyan-800 border-cyan-200",
      low: "bg-slate-100 text-slate-800 border-slate-200"
    };
    const labels = {
      high: "عالية",
      medium: "متوسطة",
      low: "منخفضة"
    };
    return (
      <Badge className={`${styles[priority]} border shadow-sm`}>
        {labels[priority]}
      </Badge>
    );
  };

  if (loading) {
    return (
      <Card className="bg-cyan-50 border-2 border-[#00B4D8]/30 shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
        <CardContent className="p-8 text-center">
          <RefreshCw className="w-12 h-12 text-[#00B4D8] mx-auto mb-4 animate-spin" />
          <h3 className="text-lg font-bold text-slate-900">جاري تحليل سلوكك...</h3>
          <p className="text-sm text-slate-600">نُعد لك توصيات مخصصة</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white border-0 shadow-[0_4px_20px_rgba(0,0,0,0.15)]">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                  <Lightbulb className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">التوصيات الذكية</h2>
                  <p className="text-sm text-white/90">مخصصة بناءً على سلوكك واستخدامك</p>
                </div>
              </div>
              <Button
                onClick={generateRecommendations}
                variant="outline"
                className="bg-white/20 border-white/30 text-white hover:bg-white/30"
              >
                <RefreshCw className="w-4 h-4 ml-2" />
                تحديث
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recommendations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {recommendations.map((rec, index) => {
          const Icon = getIcon(rec.icon);
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-2 border-slate-200 hover:border-[#00B4D8] hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-all duration-300 group">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-lg flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    {getPriorityBadge(rec.priority)}
                  </div>

                  <h3 className="font-bold text-lg text-gray-900 mb-2 group-hover:text-[#00B4D8] transition-colors">
                    {rec.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                    {rec.description}
                  </p>

                  <Button
                    onClick={() => window.location.href = createPageUrl(rec.action_page)}
                    variant="outline"
                    className="w-full justify-between group-hover:bg-cyan-50 group-hover:border-[#00B4D8] group-hover:text-[#00B4D8]"
                  >
                    <span>اتخاذ الإجراء</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}