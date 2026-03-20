import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, TrendingUp, AlertCircle, Lightbulb, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

export default function RARECompanyBrain({ companyId }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const { data: invoices } = useQuery({
    queryKey: ['company_invoices', companyId],
    queryFn: () => base44.entities.Invoice.filter({ company_id: companyId }),
    initialData: [],
    enabled: !!companyId
  });

  const { data: payments } = useQuery({
    queryKey: ['company_payments', companyId],
    queryFn: () => base44.entities.Payment.filter({ company_id: companyId }),
    initialData: [],
    enabled: !!companyId
  });

  const { data: contracts } = useQuery({
    queryKey: ['company_contracts', companyId],
    queryFn: () => base44.entities.Contract.filter({ company_id: companyId }),
    initialData: [],
    enabled: !!companyId
  });

  useEffect(() => {
    if (companyId && invoices.length > 0) {
      analyzeCompany();
    }
  }, [companyId, invoices, payments, contracts]);

  const analyzeCompany = async () => {
    setLoading(true);
    try {
      const totalRevenue = payments
        .filter(p => p.status === "مكتمل")
        .reduce((sum, p) => sum + (p.amount || 0), 0);

      const pendingInvoices = invoices.filter(i => i.status === "معلقة").length;
      const overdueInvoices = invoices.filter(i => {
        if (!i.due_date) return false;
        return new Date(i.due_date) < new Date() && i.status !== "مدفوعة";
      }).length;

      const activeContracts = contracts.filter(c => c.status === "نشط").length;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `كمحلل أعمال ذكي، قم بتحليل هذه البيانات:
        
        - إجمالي الإيرادات: ${totalRevenue} درهم
        - عدد الفواتير: ${invoices.length}
        - فواتير معلقة: ${pendingInvoices}
        - فواتير متأخرة: ${overdueInvoices}
        - عقود نشطة: ${activeContracts}
        - عدد المدفوعات: ${payments.length}
        
        قدم:
        1. تقييم عام للصحة المالية (ممتاز/جيد/متوسط/ضعيف)
        2. 5 توصيات عملية لتحسين الأداء
        3. 3 تحذيرات مهمة إن وجدت
        4. فرص نمو محتملة`,
        response_json_schema: {
          type: "object",
          properties: {
            health_status: { type: "string" },
            score: { type: "number" },
            recommendations: { type: "array", items: { type: "string" } },
            warnings: { type: "array", items: { type: "string" } },
            opportunities: { type: "array", items: { type: "string" } }
          }
        }
      });

      setAnalysis({
        ...response,
        metrics: {
          totalRevenue,
          pendingInvoices,
          overdueInvoices,
          activeContracts,
          totalInvoices: invoices.length,
          totalPayments: payments.length
        }
      });
    } catch (error) {
      console.error("Error analyzing company:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!companyId) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">اختر شركة للحصول على التحليل الذكي</p>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <RefreshCw className="w-12 h-12 text-[#00B4D8] mx-auto mb-4 animate-spin" />
          <p>جاري تحليل بيانات الشركة بواسطة RARE...</p>
        </CardContent>
      </Card>
    );
  }

  if (!analysis) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Button onClick={analyzeCompany} className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6]">
            <Building2 className="w-5 h-5 ml-2" />
            تحليل الشركة بواسطة RARE
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Building2 className="w-10 h-10" />
                <div>
                  <h3 className="text-2xl font-bold">RARE Company Brain</h3>
                  <p className="text-sm text-white/90">تحليل ذكي للشركة</p>
                </div>
              </div>
              <Badge className="bg-white/20 text-white text-lg px-4 py-2">
                {analysis.score}%
              </Badge>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-[#00B4D8]">{analysis.metrics.totalRevenue.toLocaleString()}</p>
            <p className="text-xs text-gray-600">إجمالي الإيرادات</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-slate-900">{analysis.metrics.totalInvoices}</p>
            <p className="text-xs text-gray-600">إجمالي الفواتير</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{analysis.metrics.activeContracts}</p>
            <p className="text-xs text-gray-600">عقود نشطة</p>
          </CardContent>
        </Card>
      </div>

      {analysis.warnings?.length > 0 && (
        <Card className="border-2 border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-900">
              <AlertCircle className="w-5 h-5" />
              تحذيرات مهمة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analysis.warnings.map((warning, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-red-800">
                  <span className="text-red-600 mt-1">⚠️</span>
                  <span>{warning}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card className="border-2 border-[#00B4D8]/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <Lightbulb className="w-5 h-5 text-[#00B4D8]" />
            التوصيات الذكية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {analysis.recommendations?.map((rec, idx) => (
              <li key={idx} className="flex items-start gap-2 p-3 bg-cyan-50 rounded-lg">
                <span className="text-[#00B4D8] font-bold">{idx + 1}</span>
                <span className="text-sm text-gray-700">{rec}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card className="border-2 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <TrendingUp className="w-5 h-5 text-green-600" />
            فرص النمو
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {analysis.opportunities?.map((opp, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="text-green-600">💡</span>
                <span>{opp}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Button 
        onClick={analyzeCompany} 
        variant="outline" 
        className="w-full"
      >
        <RefreshCw className="w-4 h-4 ml-2" />
        إعادة التحليل
      </Button>
    </div>
  );
}