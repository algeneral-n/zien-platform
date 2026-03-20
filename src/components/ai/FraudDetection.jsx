import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, AlertTriangle, CheckCircle, XCircle, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function FraudDetection({ document, type }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyzeFraud = async () => {
    setLoading(true);
    try {
      const documentInfo = type === 'payment'
        ? `دفع ${document.payment_number}
المبلغ: ${document.amount} ${document.currency}
طريقة الدفع: ${document.payment_method}
الرقم المرجعي: ${document.reference_number}
تاريخ الدفع: ${document.payment_date}`
        : `فاتورة ${document.invoice_number}
العميل: ${document.client_name}
المبلغ: ${document.total_amount} ${document.currency}
تاريخ الإصدار: ${document.issue_date}
تاريخ الاستحقاق: ${document.due_date}`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت نظام كشف احتيال متقدم. حلل ${type === 'payment' ? 'الدفع' : 'الفاتورة'} التالي للكشف عن مخاطر الاحتيال:

${documentInfo}

قيّم المخاطر بناءً على:
1. الأنماط غير العادية في المبلغ أو التوقيت
2. معلومات مشبوهة أو ناقصة
3. مقارنة مع المعاملات السابقة
4. علامات تحذير محتملة

قدم:
- مستوى المخاطر (low/medium/high)
- نسبة الثقة
- علامات التحذير المكتشفة
- توصيات الإجراءات`,
        response_json_schema: {
          type: "object",
          properties: {
            risk_level: { type: "string" },
            confidence_score: { type: "number" },
            warning_signs: { type: "array", items: { type: "string" } },
            recommendations: { type: "array", items: { type: "string" } },
            is_suspicious: { type: "boolean" }
          }
        }
      });

      setAnalysis(result);

      // Log if suspicious
      if (result.is_suspicious) {
        await base44.entities.AuditLog.create({
          user_email: 'system',
          action_type: 'fraud_detection',
          entity_type: type === 'payment' ? 'Payment' : 'Invoice',
          entity_id: document.id,
          severity: 'critical',
          changes: { fraud_analysis: result }
        });
      }
    } catch (error) {
      console.error('Fraud detection error:', error);
      toast.error('فشل تحليل الاحتيال');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = () => {
    if (!analysis) return 'gray';
    if (analysis.risk_level === 'high') return 'red';
    if (analysis.risk_level === 'medium') return 'orange';
    return 'green';
  };

  const getRiskIcon = () => {
    if (!analysis) return Shield;
    if (analysis.risk_level === 'high') return XCircle;
    if (analysis.risk_level === 'medium') return AlertTriangle;
    return CheckCircle;
  };

  const RiskIcon = getRiskIcon();
  const riskColor = getRiskColor();

  return (
    <Card className={`border-2 border-${riskColor}-200 ${analysis?.is_suspicious ? 'bg-red-50/30' : ''}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className={`w-5 h-5 text-${riskColor}-600`} />
          كشف الاحتيال AI
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!analysis ? (
          <Button 
            onClick={analyzeFraud} 
            disabled={loading}
            className="w-full bg-gradient-to-r from-red-500 to-orange-600"
          >
            {loading ? (
              <>
                <Shield className="w-4 h-4 ml-2 animate-pulse" />
                جاري التحليل...
              </>
            ) : (
              <>
                <Eye className="w-4 h-4 ml-2" />
                فحص مخاطر الاحتيال
              </>
            )}
          </Button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RiskIcon className={`w-6 h-6 text-${riskColor}-600`} />
                <Badge className={`bg-${riskColor}-100 text-${riskColor}-700`}>
                  {analysis.risk_level === 'high' ? 'مخاطر عالية' :
                   analysis.risk_level === 'medium' ? 'مخاطر متوسطة' : 'مخاطر منخفضة'}
                </Badge>
              </div>
              <span className="text-sm font-semibold text-gray-600">
                ثقة: {analysis.confidence_score}%
              </span>
            </div>

            {analysis.is_suspicious && (
              <div className="bg-red-100 border-2 border-red-300 p-3 rounded-lg">
                <p className="text-sm font-bold text-red-800 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  ⚠️ معاملة مشبوهة - تحتاج مراجعة فورية
                </p>
              </div>
            )}

            {analysis.warning_signs?.length > 0 && (
              <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
                <p className="text-sm font-semibold text-orange-800 mb-2">
                  🚨 علامات التحذير:
                </p>
                <ul className="space-y-1">
                  {analysis.warning_signs.map((sign, i) => (
                    <li key={i} className="text-sm text-orange-700">• {sign}</li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.recommendations?.length > 0 && (
              <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                <p className="text-sm font-semibold text-blue-800 mb-2">
                  💡 التوصيات:
                </p>
                <ul className="space-y-1">
                  {analysis.recommendations.map((rec, i) => (
                    <li key={i} className="text-sm text-blue-700">• {rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}