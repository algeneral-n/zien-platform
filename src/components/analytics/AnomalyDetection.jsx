import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  AlertTriangle, AlertCircle, CheckCircle, Activity,
  TrendingUp, TrendingDown, DollarSign, Users, Clock, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function AnomalyDetection({ invoices, payments, expenses, contracts, activityLogs, language = 'ar' }) {
  const [anomalies, setAnomalies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    detectAnomalies();
  }, [invoices, payments, expenses]);

  const detectAnomalies = async () => {
    setLoading(true);
    setAnalyzing(true);

    try {
      // Prepare metrics for analysis
      const metrics = prepareMetrics();
      
      // Get AI-powered anomaly detection
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: language === 'ar'
          ? `قم بتحليل البيانات التالية واكتشف أي انحرافات أو أنماط غير طبيعية:

المقاييس الحالية:
${JSON.stringify(metrics, null, 2)}

ابحث عن:
1. تغيرات مفاجئة في الإيرادات
2. أنماط دفع غير عادية
3. زيادة غير متوقعة في المصروفات
4. انحرافات في سلوك العملاء
5. مؤشرات احتيال محتملة
6. اتجاهات خطيرة في الأداء

لكل انحراف، حدد:
- نوع الانحراف
- مستوى الخطورة (critical, high, medium, low)
- الوصف التفصيلي
- السبب المحتمل
- التوصيات للمعالجة`
          : `Analyze the following data and detect any anomalies or unusual patterns:

Current metrics:
${JSON.stringify(metrics, null, 2)}

Look for:
1. Sudden revenue changes
2. Unusual payment patterns
3. Unexpected expense increases
4. Customer behavior deviations
5. Potential fraud indicators
6. Dangerous performance trends

For each anomaly, specify:
- Anomaly type
- Severity level (critical, high, medium, low)
- Detailed description
- Probable cause
- Remediation recommendations`,
        response_json_schema: {
          type: "object",
          properties: {
            anomalies: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  type: { type: "string" },
                  severity: { type: "string" },
                  title: { type: "string" },
                  description: { type: "string" },
                  affected_metric: { type: "string" },
                  current_value: { type: "number" },
                  expected_value: { type: "number" },
                  deviation_percentage: { type: "number" },
                  probable_cause: { type: "string" },
                  recommendations: {
                    type: "array",
                    items: { type: "string" }
                  },
                  detected_at: { type: "string" }
                }
              }
            },
            overall_health_score: { type: "number" },
            risk_assessment: { type: "string" }
          }
        }
      });

      setAnomalies(response.anomalies || []);
      
      // Show notifications for critical anomalies
      const criticalAnomalies = response.anomalies.filter(a => a.severity === 'critical');
      if (criticalAnomalies.length > 0) {
        toast.error(
          language === 'ar' 
            ? `تم اكتشاف ${criticalAnomalies.length} انحراف حرج!` 
            : `${criticalAnomalies.length} critical anomalies detected!`,
          {
            duration: 5000,
            action: {
              label: language === 'ar' ? 'عرض' : 'View',
              onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' })
            }
          }
        );
      }

    } catch (error) {
      console.error('Anomaly detection error:', error);
      toast.error(language === 'ar' ? 'فشل اكتشاف الانحرافات' : 'Anomaly detection failed');
    } finally {
      setLoading(false);
      setAnalyzing(false);
    }
  };

  const prepareMetrics = () => {
    const now = new Date();
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const last60Days = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Current period
    const currentInvoices = invoices.filter(i => new Date(i.created_date) >= last30Days);
    const currentPayments = payments.filter(p => new Date(p.payment_date || p.created_date) >= last30Days);
    const currentExpenses = expenses.filter(e => new Date(e.expense_date || e.created_date) >= last30Days);

    // Previous period
    const previousInvoices = invoices.filter(i => {
      const date = new Date(i.created_date);
      return date >= last60Days && date < last30Days;
    });
    const previousPayments = payments.filter(p => {
      const date = new Date(p.payment_date || p.created_date);
      return date >= last60Days && date < last30Days;
    });
    const previousExpenses = expenses.filter(e => {
      const date = new Date(e.expense_date || e.created_date);
      return date >= last60Days && date < last30Days;
    });

    const currentRevenue = currentInvoices.reduce((sum, i) => sum + (i.total_amount || 0), 0);
    const previousRevenue = previousInvoices.reduce((sum, i) => sum + (i.total_amount || 0), 0);
    
    const currentPaymentTotal = currentPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const previousPaymentTotal = previousPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    
    const currentExpenseTotal = currentExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const previousExpenseTotal = previousExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);

    return {
      revenue: {
        current: currentRevenue,
        previous: previousRevenue,
        change_percentage: previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue * 100).toFixed(2) : 0,
        invoice_count_current: currentInvoices.length,
        invoice_count_previous: previousInvoices.length
      },
      payments: {
        current: currentPaymentTotal,
        previous: previousPaymentTotal,
        change_percentage: previousPaymentTotal > 0 ? ((currentPaymentTotal - previousPaymentTotal) / previousPaymentTotal * 100).toFixed(2) : 0,
        payment_count_current: currentPayments.length,
        payment_count_previous: previousPayments.length,
        avg_payment_time: calculateAvgPaymentTime(currentInvoices, currentPayments)
      },
      expenses: {
        current: currentExpenseTotal,
        previous: previousExpenseTotal,
        change_percentage: previousExpenseTotal > 0 ? ((currentExpenseTotal - previousExpenseTotal) / previousExpenseTotal * 100).toFixed(2) : 0,
        expense_count_current: currentExpenses.length,
        expense_count_previous: previousExpenses.length
      },
      customers: {
        current_active: new Set(currentInvoices.map(i => i.client_email).filter(Boolean)).size,
        previous_active: new Set(previousInvoices.map(i => i.client_email).filter(Boolean)).size,
        new_customers: calculateNewCustomers(currentInvoices, previousInvoices)
      },
      contracts: {
        active: contracts.filter(c => c.status === 'نشط' || c.status === 'active').length,
        expiring_soon: contracts.filter(c => {
          const endDate = new Date(c.end_date);
          const daysUntilExpiry = (endDate - now) / (1000 * 60 * 60 * 24);
          return daysUntilExpiry > 0 && daysUntilExpiry <= 30;
        }).length
      }
    };
  };

  const calculateAvgPaymentTime = (invoices, payments) => {
    let totalDays = 0;
    let count = 0;

    payments.forEach(payment => {
      const invoice = invoices.find(inv => inv.id === payment.invoice_id);
      if (invoice) {
        const invoiceDate = new Date(invoice.created_date);
        const paymentDate = new Date(payment.payment_date || payment.created_date);
        const days = (paymentDate - invoiceDate) / (1000 * 60 * 60 * 24);
        if (days >= 0) {
          totalDays += days;
          count++;
        }
      }
    });

    return count > 0 ? Math.round(totalDays / count) : 0;
  };

  const calculateNewCustomers = (current, previous) => {
    const currentEmails = new Set(current.map(i => i.client_email).filter(Boolean));
    const previousEmails = new Set(previous.map(i => i.client_email).filter(Boolean));
    return [...currentEmails].filter(email => !previousEmails.has(email)).length;
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-300';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical': return AlertTriangle;
      case 'high': return AlertCircle;
      case 'medium': return Activity;
      case 'low': return CheckCircle;
      default: return Activity;
    }
  };

  const getMetricIcon = (metric) => {
    if (metric.includes('revenue') || metric.includes('payment')) return DollarSign;
    if (metric.includes('customer')) return Users;
    if (metric.includes('time')) return Clock;
    return Activity;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-20 text-center">
          <Activity className="w-16 h-16 text-[#00B4D8] mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">
            {language === 'ar' ? 'جاري تحليل البيانات واكتشاف الانحرافات...' : 'Analyzing data and detecting anomalies...'}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {language === 'ar' ? 'اكتشاف الانحرافات' : 'Anomaly Detection'}
          </h2>
          <p className="text-gray-600 mt-1">
            {language === 'ar' 
              ? `تم اكتشاف ${anomalies.length} انحراف في البيانات`
              : `${anomalies.length} anomalies detected in data`}
          </p>
        </div>
        <Button
          onClick={detectAnomalies}
          disabled={analyzing}
          className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6]"
        >
          <Zap className="w-4 h-4 mr-2" />
          {language === 'ar' ? 'إعادة التحليل' : 'Re-analyze'}
        </Button>
      </div>

      {/* Anomalies Grid */}
      {anomalies.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {language === 'ar' ? 'لا توجد انحرافات!' : 'No Anomalies Detected!'}
            </h3>
            <p className="text-gray-600">
              {language === 'ar' 
                ? 'جميع المقاييس ضمن النطاق الطبيعي'
                : 'All metrics are within normal range'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          <AnimatePresence>
            {anomalies.map((anomaly, idx) => {
              const SeverityIcon = getSeverityIcon(anomaly.severity);
              const MetricIcon = getMetricIcon(anomaly.affected_metric);

              return (
                <motion.div
                  key={anomaly.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card className={`border-2 ${getSeverityColor(anomaly.severity)}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-lg ${getSeverityColor(anomaly.severity)}`}>
                          <SeverityIcon className="w-6 h-6" />
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-lg font-bold text-gray-900">{anomaly.title}</h3>
                              <p className="text-sm text-gray-600">{anomaly.type}</p>
                            </div>
                            <Badge className={getSeverityColor(anomaly.severity)}>
                              {anomaly.severity}
                            </Badge>
                          </div>

                          <p className="text-gray-700 mb-4">{anomaly.description}</p>

                          {/* Metrics */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <MetricIcon className="w-4 h-4 text-gray-500" />
                                <p className="text-xs text-gray-600">
                                  {language === 'ar' ? 'المقياس المتأثر' : 'Affected Metric'}
                                </p>
                              </div>
                              <p className="font-semibold">{anomaly.affected_metric}</p>
                            </div>
                            
                            <div>
                              <p className="text-xs text-gray-600 mb-1">
                                {language === 'ar' ? 'القيمة الحالية' : 'Current Value'}
                              </p>
                              <p className="text-2xl font-bold text-red-600">
                                {anomaly.current_value?.toLocaleString()}
                              </p>
                            </div>
                            
                            <div>
                              <p className="text-xs text-gray-600 mb-1">
                                {language === 'ar' ? 'القيمة المتوقعة' : 'Expected Value'}
                              </p>
                              <p className="text-2xl font-bold text-green-600">
                                {anomaly.expected_value?.toLocaleString()}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 mb-4">
                            {anomaly.deviation_percentage > 0 ? (
                              <TrendingUp className="w-5 h-5 text-red-600" />
                            ) : (
                              <TrendingDown className="w-5 h-5 text-green-600" />
                            )}
                            <span className="font-semibold">
                              {Math.abs(anomaly.deviation_percentage)}% {language === 'ar' ? 'انحراف' : 'deviation'}
                            </span>
                          </div>

                          {/* Probable Cause */}
                          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-sm font-semibold text-blue-900 mb-1">
                              {language === 'ar' ? 'السبب المحتمل:' : 'Probable Cause:'}
                            </p>
                            <p className="text-sm text-blue-800">{anomaly.probable_cause}</p>
                          </div>

                          {/* Recommendations */}
                          {anomaly.recommendations && anomaly.recommendations.length > 0 && (
                            <div>
                              <p className="font-semibold text-gray-900 mb-2">
                                {language === 'ar' ? 'التوصيات:' : 'Recommendations:'}
                              </p>
                              <ul className="space-y-2">
                                {anomaly.recommendations.map((rec, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                                    <span className="text-sm text-gray-700">{rec}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}