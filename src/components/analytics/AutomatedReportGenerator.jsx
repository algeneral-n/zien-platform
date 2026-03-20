import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, Download, Mail, Calendar, Clock, 
  TrendingUp, DollarSign, Users, Target, Sparkles, CheckCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function AutomatedReportGenerator({ 
  invoices, 
  payments, 
  expenses, 
  contracts, 
  companies,
  crmContacts,
  language = 'ar' 
}) {
  const [generating, setGenerating] = useState(false);
  const [report, setReport] = useState(null);

  const generateComprehensiveReport = async () => {
    setGenerating(true);

    try {
      // Prepare comprehensive business data
      const businessData = {
        period: {
          start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          end: new Date().toISOString().split('T')[0]
        },
        financial: {
          total_revenue: invoices.reduce((sum, i) => sum + (i.total_amount || 0), 0),
          total_payments: payments.filter(p => p.status === 'مكتمل').reduce((sum, p) => sum + (p.amount || 0), 0),
          total_expenses: expenses.filter(e => e.status === 'paid').reduce((sum, e) => sum + (e.amount || 0), 0),
          invoice_count: invoices.length,
          payment_count: payments.length,
          expense_count: expenses.length
        },
        customers: {
          total: new Set(invoices.map(i => i.client_email).filter(Boolean)).size,
          active_contracts: contracts.filter(c => c.status === 'نشط').length,
          new_customers: calculateNewCustomers()
        },
        operations: {
          avg_invoice_value: invoices.length > 0 ? invoices.reduce((sum, i) => sum + (i.total_amount || 0), 0) / invoices.length : 0,
          avg_payment_time: calculateAvgPaymentTime(),
          collection_rate: calculateCollectionRate()
        }
      };

      // Generate AI-powered comprehensive report
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: language === 'ar'
          ? `قم بإنشاء تقرير أعمال شامل وتفصيلي بناءً على البيانات التالية:

${JSON.stringify(businessData, null, 2)}

التقرير يجب أن يتضمن:

1. **الملخص التنفيذي**: نظرة عامة على الأداء الإجمالي
2. **التحليل المالي**: 
   - تحليل الإيرادات والمصروفات
   - الربحية والتدفق النقدي
   - المقارنات الزمنية
3. **تحليل العملاء**:
   - معدلات النمو
   - سلوك الدفع
   - القطاعات الرئيسية
4. **الأداء التشغيلي**:
   - كفاءة العمليات
   - مؤشرات الأداء
   - نقاط القوة والضعف
5. **التوقعات والتوصيات**:
   - التنبؤات قصيرة المدى
   - استراتيجيات النمو
   - خطوات عملية

استخدم لغة احترافية ومصطلحات تجارية دقيقة. قدم رؤى عميقة وتوصيات قابلة للتنفيذ.`
          : `Generate a comprehensive and detailed business report based on the following data:

${JSON.stringify(businessData, null, 2)}

The report must include:

1. **Executive Summary**: Overview of overall performance
2. **Financial Analysis**:
   - Revenue and expense analysis
   - Profitability and cash flow
   - Time comparisons
3. **Customer Analysis**:
   - Growth rates
   - Payment behavior
   - Key segments
4. **Operational Performance**:
   - Operational efficiency
   - Performance indicators
   - Strengths and weaknesses
5. **Forecasts and Recommendations**:
   - Short-term predictions
   - Growth strategies
   - Actionable steps

Use professional language and precise business terminology. Provide deep insights and actionable recommendations.`,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            generated_date: { type: "string" },
            executive_summary: {
              type: "object",
              properties: {
                overview: { type: "string" },
                key_highlights: { type: "array", items: { type: "string" } },
                overall_rating: { type: "string" }
              }
            },
            financial_analysis: {
              type: "object",
              properties: {
                revenue_analysis: { type: "string" },
                expense_analysis: { type: "string" },
                profitability: { type: "string" },
                cash_flow: { type: "string" },
                key_metrics: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      metric: { type: "string" },
                      value: { type: "string" },
                      trend: { type: "string" },
                      insight: { type: "string" }
                    }
                  }
                }
              }
            },
            customer_analysis: {
              type: "object",
              properties: {
                growth_analysis: { type: "string" },
                behavior_insights: { type: "string" },
                segmentation: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      segment: { type: "string" },
                      size: { type: "string" },
                      value: { type: "string" },
                      trend: { type: "string" }
                    }
                  }
                }
              }
            },
            operational_performance: {
              type: "object",
              properties: {
                efficiency_analysis: { type: "string" },
                strengths: { type: "array", items: { type: "string" } },
                weaknesses: { type: "array", items: { type: "string" } },
                opportunities: { type: "array", items: { type: "string" } }
              }
            },
            forecasts_and_recommendations: {
              type: "object",
              properties: {
                short_term_forecast: { type: "string" },
                growth_strategies: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      strategy: { type: "string" },
                      description: { type: "string" },
                      expected_impact: { type: "string" },
                      priority: { type: "string" }
                    }
                  }
                },
                action_items: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      action: { type: "string" },
                      timeline: { type: "string" },
                      responsibility: { type: "string" }
                    }
                  }
                }
              }
            }
          }
        }
      });

      setReport(response);
      toast.success(language === 'ar' ? 'تم إنشاء التقرير بنجاح!' : 'Report generated successfully!');

    } catch (error) {
      console.error('Report generation error:', error);
      toast.error(language === 'ar' ? 'فشل إنشاء التقرير' : 'Report generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const calculateNewCustomers = () => {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentInvoices = invoices.filter(i => new Date(i.created_date) >= thirtyDaysAgo);
    return new Set(recentInvoices.map(i => i.client_email).filter(Boolean)).size;
  };

  const calculateAvgPaymentTime = () => {
    let totalDays = 0;
    let count = 0;

    payments.forEach(payment => {
      const invoice = invoices.find(inv => inv.id === payment.invoice_id);
      if (invoice && payment.payment_date) {
        const days = (new Date(payment.payment_date) - new Date(invoice.created_date)) / (1000 * 60 * 60 * 24);
        if (days >= 0) {
          totalDays += days;
          count++;
        }
      }
    });

    return count > 0 ? Math.round(totalDays / count) : 0;
  };

  const calculateCollectionRate = () => {
    const totalInvoiced = invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
    const totalPaid = payments.filter(p => p.status === 'مكتمل').reduce((sum, p) => sum + (p.amount || 0), 0);
    return totalInvoiced > 0 ? Math.round((totalPaid / totalInvoiced) * 100) : 0;
  };

  const downloadReport = () => {
    const reportText = JSON.stringify(report, null, 2);
    const blob = new Blob([reportText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `business-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(language === 'ar' ? 'تم تحميل التقرير!' : 'Report downloaded!');
  };

  const emailReport = async () => {
    try {
      const user = await base44.auth.me();
      await base44.integrations.Core.SendEmail({
        to: user.email,
        subject: language === 'ar' ? 'تقرير الأعمال الشامل' : 'Comprehensive Business Report',
        body: `
          <h1>${report.title}</h1>
          <p><strong>${language === 'ar' ? 'تاريخ الإنشاء:' : 'Generated:'}</strong> ${report.generated_date}</p>
          <h2>${language === 'ar' ? 'الملخص التنفيذي' : 'Executive Summary'}</h2>
          <p>${report.executive_summary.overview}</p>
          <hr>
          <p>${language === 'ar' ? 'للحصول على التقرير الكامل، يرجى تسجيل الدخول إلى النظام.' : 'For the full report, please log in to the system.'}</p>
        `
      });
      toast.success(language === 'ar' ? 'تم إرسال التقرير بالبريد الإلكتروني!' : 'Report emailed!');
    } catch (error) {
      toast.error(language === 'ar' ? 'فشل إرسال التقرير' : 'Failed to email report');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-lg">
                <Sparkles className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-1">
                  {language === 'ar' ? 'مولد التقارير الآلي' : 'Automated Report Generator'}
                </h2>
                <p className="text-white/90">
                  {language === 'ar' 
                    ? 'تقارير شاملة مدعومة بالذكاء الاصطناعي مع رؤى عميقة'
                    : 'AI-powered comprehensive reports with deep insights'}
                </p>
              </div>
            </div>
            <Button
              onClick={generateComprehensiveReport}
              disabled={generating}
              className="bg-white text-purple-600 hover:bg-white/90"
            >
              {generating ? (
                <>
                  <Clock className="w-4 h-4 mr-2 animate-spin" />
                  {language === 'ar' ? 'جاري الإنشاء...' : 'Generating...'}
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4 mr-2" />
                  {language === 'ar' ? 'إنشاء تقرير' : 'Generate Report'}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Report Display */}
      {report && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Report Header */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{report.title}</h1>
                  <p className="text-gray-600 mt-1">
                    {language === 'ar' ? 'تم الإنشاء في:' : 'Generated on:'} {report.generated_date}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={downloadReport}>
                    <Download className="w-4 h-4 mr-2" />
                    {language === 'ar' ? 'تحميل' : 'Download'}
                  </Button>
                  <Button variant="outline" onClick={emailReport}>
                    <Mail className="w-4 h-4 mr-2" />
                    {language === 'ar' ? 'إرسال' : 'Email'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Executive Summary */}
          <Card className="border-2 border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-600" />
                {language === 'ar' ? 'الملخص التنفيذي' : 'Executive Summary'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">{report.executive_summary.overview}</p>
              <div className="space-y-2">
                {report.executive_summary.key_highlights.map((highlight, idx) => (
                  <div key={idx} className="flex items-start gap-2 p-3 bg-purple-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{highlight}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg">
                <p className="font-bold text-purple-900">
                  {language === 'ar' ? 'التقييم العام:' : 'Overall Rating:'} {report.executive_summary.overall_rating}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Financial Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-600" />
                {language === 'ar' ? 'التحليل المالي' : 'Financial Analysis'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-bold text-gray-900 mb-2">
                  {language === 'ar' ? 'تحليل الإيرادات' : 'Revenue Analysis'}
                </h4>
                <p className="text-gray-700">{report.financial_analysis.revenue_analysis}</p>
              </div>
              
              <div>
                <h4 className="font-bold text-gray-900 mb-2">
                  {language === 'ar' ? 'تحليل المصروفات' : 'Expense Analysis'}
                </h4>
                <p className="text-gray-700">{report.financial_analysis.expense_analysis}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.financial_analysis.key_metrics.map((metric, idx) => (
                  <div key={idx} className="p-4 border-2 border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold text-gray-900">{metric.metric}</p>
                      <Badge className={
                        metric.trend === 'positive' ? 'bg-green-100 text-green-800' :
                        metric.trend === 'negative' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }>
                        {metric.trend}
                      </Badge>
                    </div>
                    <p className="text-2xl font-bold text-[#00B4D8] mb-2">{metric.value}</p>
                    <p className="text-sm text-gray-600">{metric.insight}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Customer Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                {language === 'ar' ? 'تحليل العملاء' : 'Customer Analysis'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-bold text-gray-900 mb-2">
                  {language === 'ar' ? 'تحليل النمو' : 'Growth Analysis'}
                </h4>
                <p className="text-gray-700">{report.customer_analysis.growth_analysis}</p>
              </div>

              <div>
                <h4 className="font-bold text-gray-900 mb-2">
                  {language === 'ar' ? 'رؤى السلوك' : 'Behavior Insights'}
                </h4>
                <p className="text-gray-700">{report.customer_analysis.behavior_insights}</p>
              </div>

              {report.customer_analysis.segmentation.length > 0 && (
                <div>
                  <h4 className="font-bold text-gray-900 mb-3">
                    {language === 'ar' ? 'التقسيم' : 'Segmentation'}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {report.customer_analysis.segmentation.map((seg, idx) => (
                      <div key={idx} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="font-semibold text-blue-900">{seg.segment}</p>
                        <p className="text-sm text-blue-700 mt-1">
                          {language === 'ar' ? 'الحجم:' : 'Size:'} {seg.size} | 
                          {language === 'ar' ? ' القيمة:' : ' Value:'} {seg.value}
                        </p>
                        <Badge className="mt-2">{seg.trend}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Operational Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-orange-600" />
                {language === 'ar' ? 'الأداء التشغيلي' : 'Operational Performance'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">{report.operational_performance.efficiency_analysis}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h4 className="font-bold text-green-700 mb-2 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    {language === 'ar' ? 'نقاط القوة' : 'Strengths'}
                  </h4>
                  <ul className="space-y-1">
                    {report.operational_performance.strengths.map((item, idx) => (
                      <li key={idx} className="text-sm text-gray-700">• {item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-bold text-red-700 mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    {language === 'ar' ? 'نقاط الضعف' : 'Weaknesses'}
                  </h4>
                  <ul className="space-y-1">
                    {report.operational_performance.weaknesses.map((item, idx) => (
                      <li key={idx} className="text-sm text-gray-700">• {item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-bold text-blue-700 mb-2 flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    {language === 'ar' ? 'الفرص' : 'Opportunities'}
                  </h4>
                  <ul className="space-y-1">
                    {report.operational_performance.opportunities.map((item, idx) => (
                      <li key={idx} className="text-sm text-gray-700">• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Forecasts & Recommendations */}
          <Card className="border-2 border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-green-600" />
                {language === 'ar' ? 'التوقعات والتوصيات' : 'Forecasts & Recommendations'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="font-bold text-green-900 mb-2">
                  {language === 'ar' ? 'التوقعات قصيرة المدى' : 'Short-term Forecast'}
                </h4>
                <p className="text-green-800">{report.forecasts_and_recommendations.short_term_forecast}</p>
              </div>

              <div>
                <h4 className="font-bold text-gray-900 mb-3">
                  {language === 'ar' ? 'استراتيجيات النمو' : 'Growth Strategies'}
                </h4>
                <div className="grid grid-cols-1 gap-3">
                  {report.forecasts_and_recommendations.growth_strategies.map((strategy, idx) => (
                    <div key={idx} className="p-4 border-2 border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-bold text-gray-900">{strategy.strategy}</h5>
                        <Badge className={
                          strategy.priority === 'high' ? 'bg-red-100 text-red-800' :
                          strategy.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }>
                          {strategy.priority}
                        </Badge>
                      </div>
                      <p className="text-gray-700 mb-2">{strategy.description}</p>
                      <p className="text-sm text-gray-600">
                        {language === 'ar' ? 'التأثير المتوقع:' : 'Expected Impact:'} {strategy.expected_impact}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-gray-900 mb-3">
                  {language === 'ar' ? 'خطوات العمل' : 'Action Items'}
                </h4>
                <div className="space-y-2">
                  {report.forecasts_and_recommendations.action_items.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{item.action}</p>
                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {item.timeline}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {item.responsibility}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}