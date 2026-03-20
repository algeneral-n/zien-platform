import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, Download, Loader2, TrendingUp, DollarSign, 
  Users, Calendar, BarChart3, CheckCircle 
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

export default function RAREReportGenerator({ companyId }) {
  const [loading, setLoading] = useState(false);
  const [reportType, setReportType] = useState("financial");
  const [reportPeriod, setReportPeriod] = useState("monthly");
  const [generatedReport, setGeneratedReport] = useState(null);

  const reportTypes = [
    { value: "financial", label: "تقرير مالي شامل", icon: DollarSign, color: "from-green-500 to-emerald-600" },
    { value: "invoices", label: "تقرير الفواتير", icon: FileText, color: "from-blue-500 to-cyan-600" },
    { value: "contracts", label: "تقرير العقود", icon: BarChart3, color: "from-purple-500 to-pink-600" },
    { value: "clients", label: "تقرير العملاء", icon: Users, color: "from-orange-500 to-red-600" },
    { value: "performance", label: "تقرير الأداء", icon: TrendingUp, color: "from-indigo-500 to-purple-600" }
  ];

  const generateReport = async () => {
    setLoading(true);
    try {
      // Fetch all relevant data
      const [invoices, contracts, payments, company] = await Promise.all([
        base44.entities.Invoice.filter({ company_id: companyId }),
        base44.entities.Contract.filter({ company_id: companyId }),
        base44.entities.Payment.filter({ company_id: companyId }),
        base44.entities.Company.filter({ id: companyId })
      ]);

      // Prepare data summary
      const dataSummary = {
        company: company[0],
        invoices_count: invoices.length,
        invoices_total: invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0),
        invoices_paid: invoices.filter(i => i.status === "مدفوعة").length,
        invoices_pending: invoices.filter(i => i.status === "معلقة").length,
        contracts_count: contracts.length,
        contracts_active: contracts.filter(c => c.status === "نشط").length,
        payments_count: payments.length,
        payments_total: payments.reduce((sum, p) => sum + (p.amount || 0), 0),
        period: reportPeriod
      };

      // Use AI to generate comprehensive report
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت محلل مالي خبير. قم بإنشاء تقرير ${reportType === 'financial' ? 'مالي شامل' : reportType === 'invoices' ? 'للفواتير' : reportType === 'contracts' ? 'للعقود' : reportType === 'clients' ? 'للعملاء' : 'للأداء'} احترافي ومفصل للشركة.

البيانات:
- الشركة: ${dataSummary.company?.name || 'غير محدد'}
- عدد الفواتير: ${dataSummary.invoices_count}
- إجمالي الفواتير: ${dataSummary.invoices_total} AED
- فواتير مدفوعة: ${dataSummary.invoices_paid}
- فواتير معلقة: ${dataSummary.invoices_pending}
- عدد العقود: ${dataSummary.contracts_count}
- عقود نشطة: ${dataSummary.contracts_active}
- عدد الدفعات: ${dataSummary.payments_count}
- إجمالي الدفعات: ${dataSummary.payments_total} AED
- الفترة: ${reportPeriod}

قدم تقريراً يتضمن:
1. ملخص تنفيذي
2. تحليل البيانات الرئيسية
3. المؤشرات المالية
4. نقاط القوة والضعف
5. التوصيات والتحسينات المقترحة
6. التوقعات المستقبلية

يجب أن يكون التقرير:
- احترافي ومنظم
- يحتوي على أرقام وإحصائيات دقيقة
- يقدم رؤى قيمة وقابلة للتنفيذ
- مكتوب بلغة عربية رسمية`,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            executive_summary: { type: "string" },
            key_findings: {
              type: "array",
              items: { type: "string" }
            },
            financial_metrics: {
              type: "object",
              properties: {
                revenue: { type: "string" },
                collection_rate: { type: "string" },
                outstanding: { type: "string" }
              }
            },
            strengths: {
              type: "array",
              items: { type: "string" }
            },
            weaknesses: {
              type: "array",
              items: { type: "string" }
            },
            recommendations: {
              type: "array",
              items: { type: "string" }
            },
            forecast: { type: "string" }
          }
        }
      });

      setGeneratedReport(response);
      
      // Log the report generation
      await base44.asServiceRole.entities.AnalyticsEvent.create({
        user_email: (await base44.auth.me()).email,
        event_type: 'report_generated',
        event_data: { report_type: reportType, company_id: companyId },
        timestamp: new Date().toISOString()
      });

      toast.success('تم إنشاء التقرير بنجاح');
    } catch (error) {
      console.error("Report generation error:", error);
      toast.error('فشل في إنشاء التقرير');
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    if (!generatedReport) return;

    const reportText = `
${generatedReport.title}
${'='.repeat(50)}

الملخص التنفيذي:
${generatedReport.executive_summary}

النتائج الرئيسية:
${generatedReport.key_findings?.map((f, i) => `${i + 1}. ${f}`).join('\n')}

المؤشرات المالية:
- الإيرادات: ${generatedReport.financial_metrics?.revenue}
- معدل التحصيل: ${generatedReport.financial_metrics?.collection_rate}
- المستحقات: ${generatedReport.financial_metrics?.outstanding}

نقاط القوة:
${generatedReport.strengths?.map((s, i) => `${i + 1}. ${s}`).join('\n')}

نقاط الضعف:
${generatedReport.weaknesses?.map((w, i) => `${i + 1}. ${w}`).join('\n')}

التوصيات:
${generatedReport.recommendations?.map((r, i) => `${i + 1}. ${r}`).join('\n')}

التوقعات المستقبلية:
${generatedReport.forecast}

${'='.repeat(50)}
تم إنشاء التقرير بواسطة RARE AI
`;

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `تقرير_${reportType}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const selectedType = reportTypes.find(r => r.value === reportType);
  const Icon = selectedType?.icon || FileText;

  return (
    <div className="space-y-6">
      <Card className="border-2 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-6 h-6 text-purple-600" />
            مولد التقارير الآلي
            <Badge className="mr-auto bg-purple-100 text-purple-700">AI Powered</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">
                نوع التقرير
              </label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {reportTypes.map((type) => {
                    const TypeIcon = type.icon;
                    return (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <TypeIcon className="w-4 h-4" />
                          {type.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">
                الفترة الزمنية
              </label>
              <Select value={reportPeriod} onValueChange={setReportPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">أسبوعي</SelectItem>
                  <SelectItem value="monthly">شهري</SelectItem>
                  <SelectItem value="quarterly">ربع سنوي</SelectItem>
                  <SelectItem value="yearly">سنوي</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button 
            onClick={generateReport}
            disabled={loading}
            className={`w-full bg-gradient-to-r ${selectedType?.color}`}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                جاري إنشاء التقرير...
              </>
            ) : (
              <>
                <Icon className="w-4 h-4 ml-2" />
                إنشاء تقرير {selectedType?.label}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Generated Report Display */}
      {generatedReport && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-2 border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  {generatedReport.title}
                </span>
                <Button
                  onClick={downloadReport}
                  variant="outline"
                  size="sm"
                  className="border-green-300 text-green-700"
                >
                  <Download className="w-4 h-4 ml-2" />
                  تحميل
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Executive Summary */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">الملخص التنفيذي</h3>
                <p className="text-gray-700 leading-relaxed">{generatedReport.executive_summary}</p>
              </div>

              {/* Key Findings */}
              {generatedReport.key_findings && generatedReport.key_findings.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">النتائج الرئيسية</h3>
                  <ul className="space-y-2">
                    {generatedReport.key_findings.map((finding, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{finding}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Financial Metrics */}
              {generatedReport.financial_metrics && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <p className="text-sm text-blue-600 mb-1">الإيرادات</p>
                    <p className="text-lg font-bold text-blue-900">{generatedReport.financial_metrics.revenue}</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <p className="text-sm text-green-600 mb-1">معدل التحصيل</p>
                    <p className="text-lg font-bold text-green-900">{generatedReport.financial_metrics.collection_rate}</p>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-4">
                    <p className="text-sm text-orange-600 mb-1">المستحقات</p>
                    <p className="text-lg font-bold text-orange-900">{generatedReport.financial_metrics.outstanding}</p>
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {generatedReport.recommendations && generatedReport.recommendations.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">التوصيات</h3>
                  <div className="space-y-2">
                    {generatedReport.recommendations.map((rec, idx) => (
                      <div key={idx} className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                        <p className="text-sm text-purple-900">{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Forecast */}
              {generatedReport.forecast && (
                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-4 border border-indigo-200">
                  <h3 className="text-lg font-bold text-indigo-900 mb-2">التوقعات المستقبلية</h3>
                  <p className="text-gray-700 leading-relaxed">{generatedReport.forecast}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}