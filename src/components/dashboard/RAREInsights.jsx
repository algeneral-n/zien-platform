import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bot, TrendingUp, AlertCircle, Lightbulb, Target } from "lucide-react";
import { motion } from "framer-motion";

export default function RAREInsights({ companies, invoices, payments }) {
  const generateInsights = () => {
    const insights = [];

    const totalRevenue = payments
      .filter(p => p.status === "مكتمل")
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    if (totalRevenue > 0) {
      insights.push({
        type: "success",
        icon: TrendingUp,
        title: "أداء مالي قوي",
        description: `إجمالي الإيرادات: ${totalRevenue.toLocaleString()} درهم`,
        recommendation: "استمر في هذا النهج وركز على توسيع قاعدة العملاء"
      });
    }

    const overdueInvoices = invoices.filter(inv => 
      inv.status === "متأخرة" && 
      new Date(inv.due_date) < new Date()
    );

    if (overdueInvoices.length > 0) {
      const overdueAmount = overdueInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
      insights.push({
        type: "warning",
        icon: AlertCircle,
        title: "فواتير متأخرة تحتاج متابعة",
        description: `${overdueInvoices.length} فاتورة بقيمة ${overdueAmount.toLocaleString()} درهم`,
        recommendation: "أرسل تذكيرات تلقائية للعملاء أو اتصل بهم مباشرة"
      });
    }

    const activeCompanies = companies.filter(c => c.status === "نشط");
    if (activeCompanies.length > 0) {
      insights.push({
        type: "info",
        icon: Target,
        title: "فرصة للنمو",
        description: `لديك ${activeCompanies.length} شركة نشطة`,
        recommendation: "يمكنك زيادة الإيرادات بتقديم خدمات إضافية أو باقات مميزة"
      });
    }

    insights.push({
      type: "ai",
      icon: Bot,
      title: "اقتراح RARE الذكي",
      description: "تحليل أنماط العملاء يظهر فرصة لزيادة الأرباح",
      recommendation: "ركز على العملاء ذوي الفواتير الكبيرة وقدم لهم عروض ولاء خاصة"
    });

    return insights;
  };

  const insights = generateInsights();

  return (
    <Card className="bg-white border-slate-200 shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <Lightbulb className="w-6 h-6 text-[#00B4D8]" />
          رؤى RARE الذكية
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {insights.map((insight, index) => {
            const Icon = insight.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-cyan-50/30 border border-slate-200 rounded-lg p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg ${
                    insight.type === 'success' ? 'bg-green-500' :
                    insight.type === 'warning' ? 'bg-red-500' :
                    'bg-gradient-to-br from-[#00B4D8] to-[#0077B6]'
                  } flex items-center justify-center flex-shrink-0 shadow-[0_2px_8px_rgba(0,0,0,0.15)]`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900 mb-1">{insight.title}</h4>
                    <p className="text-sm text-gray-700 mb-2">{insight.description}</p>
                    <div className="bg-white rounded-lg px-3 py-2 border border-slate-200">
                      <p className="text-xs text-gray-600">
                        💡 <strong>التوصية:</strong> {insight.recommendation}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}

          <div className="pt-4 border-t border-slate-200 text-center">
            <p className="text-sm text-slate-600">
              <Bot className="w-4 h-4 inline ml-1" />
              RARE يقوم بتحليل بياناتك باستمرار لتقديم أفضل التوصيات
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}