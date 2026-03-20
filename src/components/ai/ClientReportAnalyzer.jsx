import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, TrendingDown, BarChart3, DollarSign, 
  Clock, Target, Loader2, Download
} from "lucide-react";
import { motion } from "framer-motion";

export default function ClientReportAnalyzer({ clientEmail }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (clientEmail) {
      analyzeClient();
    }
  }, [clientEmail]);

  const analyzeClient = async () => {
    setLoading(true);
    try {
      // Fetch client data
      const [invoices, contracts, payments, projects] = await Promise.all([
        base44.entities.Invoice.filter({ client_email: clientEmail }),
        base44.entities.Contract.filter({ client_email: clientEmail }),
        base44.entities.Payment.filter({ client_email: clientEmail }),
        base44.entities.Project.filter({ client_email: clientEmail }).catch(() => [])
      ]);

      // AI Analysis
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت محلل أعمال خبير. حلل بيانات العميل التالية وقدم تقرير شامل:

الفواتير: ${invoices.length} فاتورة، إجمالي ${invoices.reduce((sum, i) => sum + (i.total_amount || 0), 0)} درهم
العقود: ${contracts.length} عقد
المدفوعات: ${payments.length} دفعة، ${payments.filter(p => p.status === "مكتمل").length} مكتملة
المشاريع: ${projects.length} مشروع

حلل:
1. الأداء المالي (مدفوعات، متأخرات)
2. جودة التعامل (التزام بالدفع، عقود منتهية)
3. فرص النمو (خدمات إضافية محتملة)
4. المخاطر (تأخير دفع، عقود قريبة من الانتهاء)
5. توصيات عملية لتحسين العلاقة`,
        response_json_schema: {
          type: "object",
          properties: {
            overall_score: { type: "number" },
            financial_health: { type: "string" },
            payment_reliability: { type: "string" },
            growth_opportunities: { type: "array", items: { type: "string" } },
            risks: { type: "array", items: { type: "string" } },
            recommendations: { type: "array", items: { type: "string" } },
            next_actions: { type: "array", items: { type: "string" } }
          }
        }
      });

      setAnalysis({
        ...response,
        stats: {
          invoices: invoices.length,
          contracts: contracts.length,
          payments: payments.length,
          totalRevenue: invoices.reduce((sum, i) => sum + (i.total_amount || 0), 0),
          paidPayments: payments.filter(p => p.status === "مكتمل").length
        }
      });

    } catch (error) {
      console.error("Analysis error:", error);
    } finally {
      setLoading(false);
    }
  };

  const exportReport = () => {
    const report = `
تقرير تحليل العميل - ${clientEmail}
التاريخ: ${new Date().toLocaleDateString('ar-SA')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 الإحصائيات:
- الفواتير: ${analysis.stats.invoices}
- العقود: ${analysis.stats.contracts}
- المدفوعات: ${analysis.stats.payments}
- إجمالي الإيرادات: ${analysis.stats.totalRevenue.toLocaleString()} درهم

💯 التقييم الشامل: ${analysis.overall_score}/100

💰 الصحة المالية:
${analysis.financial_health}

🎯 موثوقية الدفع:
${analysis.payment_reliability}

📈 فرص النمو:
${analysis.growth_opportunities.map((o, i) => `${i + 1}. ${o}`).join('\n')}

⚠️ المخاطر:
${analysis.risks.map((r, i) => `${i + 1}. ${r}`).join('\n')}

✅ التوصيات:
${analysis.recommendations.map((r, i) => `${i + 1}. ${r}`).join('\n')}

🎯 الإجراءات التالية:
${analysis.next_actions.map((a, i) => `${i + 1}. ${a}`).join('\n')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
تقرير مُنشأ بواسطة ZIEN AI Analytics
    `;

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `client-report-${clientEmail}.txt`;
    a.click();
  };

  if (loading) {
    return (
      <Card className="border-2 border-blue-200">
        <CardContent className="p-8 text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">جاري تحليل بيانات العميل بالذكاء الاصطناعي...</p>
        </CardContent>
      </Card>
    );
  }

  if (!analysis) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Score Card */}
      <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-purple-600" />
              تحليل شامل للعميل
            </span>
            <Button onClick={exportReport} variant="outline" size="sm">
              <Download className="w-4 h-4 ml-2" />
              تصدير التقرير
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center mb-6">
            <div className="text-6xl font-bold text-purple-600 mb-2">
              {analysis.overall_score}/100
            </div>
            <p className="text-gray-600">التقييم الشامل</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-3 mb-6">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">{analysis.stats.invoices}</p>
              <p className="text-xs text-gray-600">فاتورة</p>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">{analysis.stats.contracts}</p>
              <p className="text-xs text-gray-600">عقد</p>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <p className="text-2xl font-bold text-purple-600">{analysis.stats.payments}</p>
              <p className="text-xs text-gray-600">دفعة</p>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <p className="text-lg font-bold text-orange-600">
                {(analysis.stats.totalRevenue / 1000).toFixed(0)}K
              </p>
              <p className="text-xs text-gray-600">الإيرادات</p>
            </div>
          </div>

          {/* Health Status */}
          <div className="space-y-3 mb-6">
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm font-semibold text-green-900 mb-1">💰 الصحة المالية:</p>
              <p className="text-sm text-green-800">{analysis.financial_health}</p>
            </div>
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm font-semibold text-blue-900 mb-1">🎯 موثوقية الدفع:</p>
              <p className="text-sm text-blue-800">{analysis.payment_reliability}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Growth Opportunities */}
      <Card className="border-2 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-700">
            <TrendingUp className="w-5 h-5" />
            فرص النمو
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {analysis.growth_opportunities.map((opportunity, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <Badge variant="outline" className="bg-green-50 text-green-700 mt-0.5">
                  {i + 1}
                </Badge>
                <span className="text-gray-700">{opportunity}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Risks */}
      {analysis.risks.length > 0 && (
        <Card className="border-2 border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <TrendingDown className="w-5 h-5" />
              المخاطر المحتملة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analysis.risks.map((risk, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <Badge variant="outline" className="bg-red-50 text-red-700 mt-0.5">
                    ⚠️
                  </Badge>
                  <span className="text-gray-700">{risk}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      <Card className="border-2 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-700">
            <Target className="w-5 h-5" />
            التوصيات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {analysis.recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <Badge variant="outline" className="bg-blue-50 text-blue-700 mt-0.5">
                  ✓
                </Badge>
                <span className="text-gray-700">{rec}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Next Actions */}
      <Card className="border-2 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-700">
            <Clock className="w-5 h-5" />
            الإجراءات التالية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {analysis.next_actions.map((action, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <Badge variant="outline" className="bg-purple-50 text-purple-700 mt-0.5">
                  {i + 1}
                </Badge>
                <span className="text-gray-700 font-medium">{action}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </motion.div>
  );
}