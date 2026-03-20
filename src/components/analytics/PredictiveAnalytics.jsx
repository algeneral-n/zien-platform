import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, TrendingDown, Brain, Sparkles, 
  AlertTriangle, CheckCircle, Clock, DollarSign, Users, Target
} from 'lucide-react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function PredictiveAnalytics({ invoices, payments, expenses, contracts, crmContacts, language = 'ar' }) {
  const [predictions, setPredictions] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    generatePredictions();
  }, [invoices, payments, expenses]);

  const generatePredictions = async () => {
    setLoading(true);
    try {
      // Prepare historical data
      const last6Months = prepareHistoricalData();
      
      // Get AI predictions
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: language === 'ar' 
          ? `بناءً على البيانات التاريخية التالية، قم بالتنبؤ بـ:
1. الإيرادات المتوقعة للأشهر الثلاثة القادمة
2. معدل نمو العملاء المتوقع
3. احتمالية فقدان العملاء (Churn Rate)
4. اتجاهات المبيعات
5. توصيات استراتيجية

البيانات التاريخية (آخر 6 أشهر):
${JSON.stringify(last6Months)}

معلومات إضافية:
- إجمالي الفواتير: ${invoices.length}
- العملاء النشطين: ${new Set(invoices.map(i => i.client_email).filter(Boolean)).size}
- معدل التحصيل: ${calculateCollectionRate()}%
- متوسط قيمة الفاتورة: ${calculateAvgInvoiceValue()}

قدم تنبؤات دقيقة مع تحليل الأسباب والتوصيات.`
          : `Based on the following historical data, predict:
1. Expected revenue for the next 3 months
2. Expected customer growth rate
3. Churn rate probability
4. Sales trends
5. Strategic recommendations

Historical data (last 6 months):
${JSON.stringify(last6Months)}

Additional info:
- Total invoices: ${invoices.length}
- Active customers: ${new Set(invoices.map(i => i.client_email).filter(Boolean)).size}
- Collection rate: ${calculateCollectionRate()}%
- Average invoice value: ${calculateAvgInvoiceValue()}

Provide accurate predictions with analysis and recommendations.`,
        response_json_schema: {
          type: "object",
          properties: {
            revenue_predictions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  month: { type: "string" },
                  predicted_revenue: { type: "number" },
                  confidence: { type: "number" },
                  factors: { type: "array", items: { type: "string" } }
                }
              }
            },
            customer_growth: {
              type: "object",
              properties: {
                expected_new_customers: { type: "number" },
                growth_rate: { type: "number" },
                trend: { type: "string" }
              }
            },
            churn_analysis: {
              type: "object",
              properties: {
                churn_rate: { type: "number" },
                risk_level: { type: "string" },
                at_risk_segments: { type: "array", items: { type: "string" } }
              }
            },
            sales_trends: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  category: { type: "string" },
                  trend: { type: "string" },
                  impact: { type: "string" }
                }
              }
            },
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  priority: { type: "string" },
                  expected_impact: { type: "string" }
                }
              }
            },
            overall_outlook: { type: "string" }
          }
        }
      });

      setPredictions(response);
    } catch (error) {
      console.error('Prediction error:', error);
    } finally {
      setLoading(false);
    }
  };

  const prepareHistoricalData = () => {
    const months = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      const monthInvoices = invoices.filter(inv => {
        const invDate = new Date(inv.created_date);
        return invDate.getFullYear() === date.getFullYear() && 
               invDate.getMonth() === date.getMonth();
      });
      
      const monthPayments = payments.filter(p => {
        const pDate = new Date(p.payment_date || p.created_date);
        return pDate.getFullYear() === date.getFullYear() && 
               pDate.getMonth() === date.getMonth();
      });

      months.push({
        month: monthKey,
        total_invoices: monthInvoices.length,
        total_revenue: monthInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0),
        total_payments: monthPayments.reduce((sum, p) => sum + (p.amount || 0), 0),
        unique_customers: new Set(monthInvoices.map(i => i.client_email).filter(Boolean)).size
      });
    }
    
    return months;
  };

  const calculateCollectionRate = () => {
    const totalInvoiced = invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
    const totalPaid = payments
      .filter(p => p.status === "مكتمل" || p.status === "completed")
      .reduce((sum, p) => sum + (p.amount || 0), 0);
    return totalInvoiced > 0 ? Math.round((totalPaid / totalInvoiced) * 100) : 0;
  };

  const calculateAvgInvoiceValue = () => {
    if (invoices.length === 0) return 0;
    const total = invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
    return Math.round(total / invoices.length);
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-20 text-center">
          <Brain className="w-16 h-16 text-[#00B4D8] mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">
            {language === 'ar' ? 'جاري تحليل البيانات والتنبؤ...' : 'Analyzing data and predicting...'}
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!predictions) return null;

  return (
    <div className="space-y-6">
      {/* Overall Outlook */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Sparkles className="w-8 h-8 flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold mb-2">
                  {language === 'ar' ? 'التوقعات العامة' : 'Overall Outlook'}
                </h3>
                <p className="text-white/90">{predictions.overall_outlook}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Predictions */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-[#00B4D8]" />
                {language === 'ar' ? 'توقعات الإيرادات' : 'Revenue Predictions'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={predictions.revenue_predictions}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="predicted_revenue" 
                    stroke="#00B4D8" 
                    strokeWidth={2}
                    name={language === 'ar' ? 'الإيرادات المتوقعة' : 'Predicted Revenue'}
                  />
                </LineChart>
              </ResponsiveContainer>
              
              <div className="mt-4 space-y-2">
                {predictions.revenue_predictions.map((pred, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-semibold">{pred.month}</p>
                      <p className="text-sm text-gray-600">
                        {language === 'ar' ? 'ثقة:' : 'Confidence:'} {pred.confidence}%
                      </p>
                    </div>
                    <p className="text-xl font-bold text-[#00B4D8]">
                      {pred.predicted_revenue.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Customer Growth */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-green-600" />
                {language === 'ar' ? 'نمو العملاء' : 'Customer Growth'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-gray-600">
                      {language === 'ar' ? 'عملاء جدد متوقعين' : 'Expected New Customers'}
                    </p>
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  </div>
                  <p className="text-4xl font-bold text-green-600">
                    +{predictions.customer_growth.expected_new_customers}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {language === 'ar' ? 'معدل النمو:' : 'Growth Rate:'} {predictions.customer_growth.growth_rate}%
                  </p>
                </div>

                <div className="p-4 border border-gray-200 rounded-lg">
                  <p className="font-semibold mb-2">
                    {language === 'ar' ? 'الاتجاه:' : 'Trend:'}
                  </p>
                  <p className="text-gray-700">{predictions.customer_growth.trend}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Churn Analysis */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                {language === 'ar' ? 'تحليل فقدان العملاء' : 'Churn Analysis'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">
                      {language === 'ar' ? 'معدل الفقدان المتوقع' : 'Expected Churn Rate'}
                    </p>
                    <p className="text-3xl font-bold">{predictions.churn_analysis.churn_rate}%</p>
                  </div>
                  <Badge className={getRiskColor(predictions.churn_analysis.risk_level)}>
                    {predictions.churn_analysis.risk_level}
                  </Badge>
                </div>

                {predictions.churn_analysis.at_risk_segments.length > 0 && (
                  <div>
                    <p className="font-semibold mb-2">
                      {language === 'ar' ? 'شرائح معرضة للخطر:' : 'At-Risk Segments:'}
                    </p>
                    <div className="space-y-2">
                      {predictions.churn_analysis.at_risk_segments.map((segment, idx) => (
                        <div key={idx} className="flex items-center gap-2 p-2 bg-red-50 rounded">
                          <AlertTriangle className="w-4 h-4 text-red-600" />
                          <span className="text-sm">{segment}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Sales Trends */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#00B4D8]" />
                {language === 'ar' ? 'اتجاهات المبيعات' : 'Sales Trends'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {predictions.sales_trends.map((trend, idx) => (
                  <div key={idx} className="p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold">{trend.category}</p>
                      <Badge className={
                        trend.trend === 'increasing' ? 'bg-green-100 text-green-800' :
                        trend.trend === 'decreasing' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }>
                        {trend.trend}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">{trend.impact}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Strategic Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-600" />
              {language === 'ar' ? 'التوصيات الاستراتيجية' : 'Strategic Recommendations'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {predictions.recommendations.map((rec, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + idx * 0.1 }}
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-[#00B4D8] transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-bold text-gray-900">{rec.title}</h4>
                    <Badge className={getPriorityColor(rec.priority)}>
                      {rec.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{rec.description}</p>
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-gray-700">
                      {language === 'ar' ? 'التأثير المتوقع:' : 'Expected Impact:'} {rec.expected_impact}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Refresh Button */}
      <div className="text-center">
        <Button
          onClick={generatePredictions}
          disabled={loading}
          className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6]"
        >
          <Brain className="w-4 h-4 mr-2" />
          {language === 'ar' ? 'تحديث التنبؤات' : 'Refresh Predictions'}
        </Button>
      </div>
    </div>
  );
}