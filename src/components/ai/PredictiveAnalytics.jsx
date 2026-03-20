import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, AlertTriangle, CheckCircle, Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function PredictiveAnalytics({ type }) {
  const [predictions, setPredictions] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    generatePredictions();
  }, [type]);

  const generatePredictions = async () => {
    setLoading(true);
    try {
      let data = [];
      let prompt = '';

      if (type === 'contracts') {
        data = await base44.entities.Contract.list();
        prompt = `حلل العقود التالية وقدم تنبؤات:
${data.map(c => `- ${c.title}: قيمة ${c.contract_value} ${c.currency}, ينتهي ${c.end_date}, تجديد تلقائي: ${c.auto_renew ? 'نعم' : 'لا'}`).join('\n')}

تنبأ بـ:
1. العقود المرشحة للتجديد في الشهر القادم
2. العقود عالية المخاطر (قيمة عالية وبدون تجديد تلقائي)
3. الإيرادات المتوقعة من التجديدات`;
      } else if (type === 'invoices') {
        data = await base44.entities.Invoice.list();
        prompt = `حلل الفواتير التالية وقدم تنبؤات:
${data.map(i => `- فاتورة ${i.invoice_number}: ${i.total_amount} ${i.currency}, حالة ${i.status}, استحقاق ${i.due_date}`).join('\n')}

تنبأ بـ:
1. الفواتير المتوقع تأخرها في الدفع
2. معدل التحصيل المتوقع للشهر القادم
3. العملاء الذين يحتاجون متابعة`;
      }

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            renewal_candidates: { type: "array", items: { type: "string" } },
            high_risk_items: { type: "array", items: { type: "string" } },
            revenue_prediction: { type: "string" },
            recommendations: { type: "array", items: { type: "string" } }
          }
        }
      });

      setPredictions(result);
    } catch (error) {
      console.error('Prediction error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <TrendingUp className="w-12 h-12 text-blue-600 animate-pulse mx-auto mb-3" />
          <p className="text-sm text-gray-600">جاري التحليل التنبؤي...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          التحليلات التنبؤية
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {predictions?.renewal_candidates?.length > 0 && (
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <p className="text-sm font-semibold text-green-800 mb-2 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              {type === 'contracts' ? 'مرشحة للتجديد' : 'دفع متوقع'}
            </p>
            <ul className="space-y-1">
              {predictions.renewal_candidates.map((item, i) => (
                <li key={i} className="text-sm text-green-700">• {item}</li>
              ))}
            </ul>
          </div>
        )}

        {predictions?.high_risk_items?.length > 0 && (
          <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
            <p className="text-sm font-semibold text-orange-800 mb-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              تحتاج انتباه
            </p>
            <ul className="space-y-1">
              {predictions.high_risk_items.map((item, i) => (
                <li key={i} className="text-sm text-orange-700">• {item}</li>
              ))}
            </ul>
          </div>
        )}

        {predictions?.revenue_prediction && (
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <p className="text-sm font-semibold text-blue-800 mb-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              التوقعات المالية
            </p>
            <p className="text-sm text-blue-700">{predictions.revenue_prediction}</p>
          </div>
        )}

        {predictions?.recommendations?.length > 0 && (
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <p className="text-sm font-semibold text-purple-800 mb-2">💡 التوصيات:</p>
            <ul className="space-y-1">
              {predictions.recommendations.map((rec, i) => (
                <li key={i} className="text-sm text-purple-700">• {rec}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}