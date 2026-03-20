import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, Activity, DollarSign, BarChart3, Zap, AlertTriangle, Brain, Target, TrendingDown } from "lucide-react";
import { motion } from "framer-motion";
import { detectLanguage } from "../utils/LanguageDetector";

export default function EnhancedFinanceAgent({ status = "active", insights = [], alerts = [] }) {
  const [forecast, setForecast] = useState(null);
  const [anomalies, setAnomalies] = useState([]);
  const [reconciling, setReconciling] = useState(false);
  const [forecastLoading, setForecastLoading] = useState(false);
  const [cashFlowPrediction, setCashFlowPrediction] = useState(null);
  const [fraudDetection, setFraudDetection] = useState(null);
  const [autoOptimization, setAutoOptimization] = useState(null);
  const [scenarioAnalysis, setScenarioAnalysis] = useState(null);

  useEffect(() => {
    performAdvancedForecasting();
    detectTransactionAnomalies();
    predictCashFlowDisruptions();
    runFraudDetection();
    optimizeFinancialOperations();
    runScenarioAnalysis();
  }, []);

  // 1. Advanced Forecasting with ML
  const performAdvancedForecasting = async () => {
    setForecastLoading(true);
    try {
      const invoices = await base44.entities.Invoice.list('-created_date', 200);
      const payments = await base44.entities.Payment.list('-created_date', 200);
      const expenses = await base44.entities.Expense.list('-created_date', 100);
      
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `كمحلل مالي متقدم مع قدرات ML، قم بتحليل عميق:
        
        البيانات:
        - فواتير: ${invoices.length}
        - مدفوعات: ${payments.length}
        - مصروفات: ${expenses.length}
        - إجمالي الفواتير: ${invoices.reduce((s, i) => s + (i.total_amount || 0), 0)} AED
        - إجمالي المدفوعات: ${payments.reduce((s, p) => s + (p.amount || 0), 0)} AED
        
        المطلوب:
        1. توقع الإيرادات للـ 3 أشهر القادمة (شهر بشهر)
        2. تحليل الاتجاهات الموسمية
        3. معدل النمو المتوقع
        4. نقاط التحول المتوقعة
        5. تحليل التدفق النقدي المتوقع
        6. التوصيات الاستراتيجية
        
        استخدم نماذج إحصائية متقدمة`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            monthly_forecasts: { 
              type: "array", 
              items: { 
                type: "object",
                properties: {
                  month: { type: "string" },
                  predicted_revenue: { type: "number" },
                  confidence_level: { type: "number" }
                }
              } 
            },
            growth_rate: { type: "number" },
            seasonal_trends: { type: "array", items: { type: "string" } },
            turning_points: { type: "array", items: { type: "string" } },
            cash_flow_prediction: { type: "string" },
            strategic_recommendations: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setForecast(analysis);
    } catch (error) {
      console.error("Forecasting error:", error);
    } finally {
      setForecastLoading(false);
    }
  };

  // 2. Cash Flow Disruption Prediction
  const predictCashFlowDisruptions = async () => {
    try {
      const invoices = await base44.entities.Invoice.list();
      const payments = await base44.entities.Payment.list();
      const expenses = await base44.entities.Expense.list();
      
      const prediction = await base44.integrations.Core.InvokeLLM({
        prompt: `تنبأ باضطرابات التدفق النقدي:
        
        البيانات:
        - فواتير معلقة: ${invoices.filter(i => i.status === 'مرسلة').length}
        - مدفوعات قادمة: ${payments.filter(p => p.status === 'معلق').length}
        - مصروفات شهرية: ${expenses.length}
        
        حلل:
        1. متى قد تحدث أزمة سيولة
        2. الفجوات المتوقعة في التدفق النقدي
        3. تأثير الفواتير المتأخرة
        4. استراتيجيات التخفيف الموصى بها
        5. خطط الطوارئ المالية
        
        قدم توقعات دقيقة مع خطط عمل`,
        response_json_schema: {
          type: "object",
          properties: {
            disruption_risk: { type: "string" },
            predicted_shortfalls: { type: "array", items: { type: "object" } },
            mitigation_strategies: { type: "array", items: { type: "string" } },
            contingency_plans: { type: "array", items: { type: "string" } },
            action_timeline: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setCashFlowPrediction(prediction);
      
      if (prediction.disruption_risk === 'high') {
        await base44.entities.RARELog.create({
          user_email: (await base44.auth.me()).email,
          log_type: "financial_alert",
          title: "Cash Flow Disruption Predicted",
          description: JSON.stringify(prediction.mitigation_strategies),
          severity: "high"
        });
      }
    } catch (error) {
      console.error("Cash flow prediction error:", error);
    }
  };

  // 3. Advanced Fraud Detection
  const runFraudDetection = async () => {
    try {
      const payments = await base44.entities.Payment.list('-created_date', 300);
      const invoices = await base44.entities.Invoice.list('-created_date', 300);
      
      const detection = await base44.integrations.Core.InvokeLLM({
        prompt: `كنظام كشف احتيال متقدم، افحص المعاملات:
        
        البيانات:
        - مدفوعات: ${payments.length}
        - فواتير: ${invoices.length}
        
        ابحث عن:
        1. معاملات مكررة مشبوهة
        2. أنماط دفع غير طبيعية
        3. تناقضات في المبالغ
        4. تغييرات مفاجئة في سلوك الدفع
        5. علاقات غير اعتيادية بين الفواتير والمدفوعات
        6. محاولات التلاعب المحتملة
        
        صنف كل حالة حسب مستوى الشك`,
        response_json_schema: {
          type: "object",
          properties: {
            fraud_incidents: { type: "array", items: { type: "object" } },
            fraud_risk_score: { type: "number" },
            patterns_detected: { type: "array", items: { type: "string" } },
            investigation_required: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setFraudDetection(detection);
    } catch (error) {
      console.error("Fraud detection error:", error);
    }
  };

  // 4. Smart Financial Optimization
  const optimizeFinancialOperations = async () => {
    try {
      const expenses = await base44.entities.Expense.list();
      const invoices = await base44.entities.Invoice.list();
      
      const optimization = await base44.integrations.Core.InvokeLLM({
        prompt: `قدم توصيات لتحسين العمليات المالية:
        
        حلل:
        1. فرص تقليل التكاليف
        2. تحسين توقيت المدفوعات
        3. استراتيجيات تحصيل الديون
        4. تحسين هيكل التسعير
        5. فرص الاستثمار
        6. تقليل المخاطر المالية
        
        قدم توصيات قابلة للتنفيذ فوراً`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            cost_reduction_opportunities: { type: "array", items: { type: "object" } },
            payment_timing_optimization: { type: "array", items: { type: "string" } },
            debt_collection_strategies: { type: "array", items: { type: "string" } },
            pricing_recommendations: { type: "array", items: { type: "string" } },
            estimated_savings: { type: "number" }
          }
        }
      });
      
      setAutoOptimization(optimization);
    } catch (error) {
      console.error("Optimization error:", error);
    }
  };

  // 5. Scenario Analysis & What-if Modeling
  const runScenarioAnalysis = async () => {
    try {
      const invoices = await base44.entities.Invoice.list();
      
      const scenarios = await base44.integrations.Core.InvokeLLM({
        prompt: `قم بتحليل سيناريوهات "ماذا لو":
        
        السيناريوهات:
        1. ماذا لو تأخرت 30% من الفواتير؟
        2. ماذا لو زادت التكاليف بنسبة 20%؟
        3. ماذا لو دخل منافس جديد للسوق؟
        4. ماذا لو فقدنا عميل رئيسي؟
        5. ماذا لو تم تخفيض الأسعار 15%؟
        
        لكل سيناريو، قدم:
        - التأثير المتوقع
        - الاستراتيجيات الوقائية
        - خطة العمل`,
        response_json_schema: {
          type: "object",
          properties: {
            scenarios: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  scenario: { type: "string" },
                  impact: { type: "string" },
                  probability: { type: "number" },
                  mitigation: { type: "string" }
                }
              }
            }
          }
        }
      });
      
      setScenarioAnalysis(scenarios);
    } catch (error) {
      console.error("Scenario analysis error:", error);
    }
  };

  const detectTransactionAnomalies = async () => {
    try {
      const payments = await base44.entities.Payment.list();
      const amounts = payments.map(p => p.amount || 0);
      const avg = amounts.reduce((a, b) => a + b, 0) / Math.max(amounts.length, 1);
      const stdDev = Math.sqrt(amounts.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / Math.max(amounts.length, 1));
      
      const detected = payments.filter(p => Math.abs((p.amount || 0) - avg) > 2 * stdDev);
      setAnomalies(detected);
    } catch (error) {
      console.error("Anomaly detection error:", error);
    }
  };

  const autoReconcileInvoices = async () => {
    setReconciling(true);
    try {
      const invoices = await base44.entities.Invoice.list();
      const payments = await base44.entities.Payment.list();
      
      let matched = 0;
      for (const invoice of invoices) {
        const matchingPayment = payments.find(p => 
          p.invoice_id === invoice.id || 
          Math.abs((p.amount || 0) - (invoice.total_amount || 0)) < 0.01
        );
        
        if (matchingPayment && invoice.status !== 'مدفوعة') {
          await base44.entities.Invoice.update(invoice.id, { status: 'مدفوعة' });
          matched++;
        }
      }
      
      alert(`تم تطابق ${matched} فاتورة تلقائياً`);
    } catch (error) {
      console.error("Reconciliation error:", error);
    } finally {
      setReconciling(false);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          Enhanced Finance Agent
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 1. Advanced ML Forecasting */}
        <div className="bg-white rounded-xl p-4 border-2 border-green-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Brain className="w-4 h-4 text-green-600" />
            التنبؤ المالي بالذكاء الاصطناعي
          </h4>
          {forecastLoading ? (
            <div className="text-center py-4">
              <Activity className="w-6 h-6 animate-spin mx-auto text-green-600" />
              <p className="text-xs text-gray-500 mt-2">تحليل متقدم جاري...</p>
            </div>
          ) : forecast && (
            <div className="space-y-2">
              {forecast.monthly_forecasts?.slice(0, 3).map((month, i) => (
                <div key={i} className="flex justify-between items-center p-2 bg-green-50 rounded">
                  <span className="text-sm font-semibold">{month.month}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-green-700">{month.predicted_revenue?.toLocaleString()} AED</span>
                    <Badge className="bg-blue-600 text-white text-xs">
                      {month.confidence_level}% ثقة
                    </Badge>
                  </div>
                </div>
              ))}
              <Badge className="bg-green-600 text-white w-full justify-center mt-2">
                نمو متوقع: +{forecast.growth_rate}%
              </Badge>
            </div>
          )}
        </div>

        {/* 2. Cash Flow Disruption Prediction */}
        <div className="bg-white rounded-xl p-4 border-2 border-green-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-orange-600" />
            توقع اضطرابات التدفق النقدي
          </h4>
          {cashFlowPrediction ? (
            <div className="space-y-2">
              <div className="p-2 bg-orange-50 border border-orange-200 rounded">
                <p className="text-sm font-semibold">مستوى المخاطر: {cashFlowPrediction.disruption_risk}</p>
              </div>
              {cashFlowPrediction.mitigation_strategies?.slice(0, 3).map((strategy, i) => (
                <div key={i} className="flex items-start gap-2 text-xs bg-blue-50 p-2 rounded">
                  <Target className="w-3 h-3 text-blue-600 mt-0.5" />
                  <span className="text-gray-700">{strategy}</span>
                </div>
              ))}
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-orange-600 mx-auto" />
          )}
        </div>

        {/* 3. Fraud Detection System */}
        <div className="bg-white rounded-xl p-4 border-2 border-green-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            كشف الاحتيال المتقدم
          </h4>
          {fraudDetection ? (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm">معدل المخاطر</span>
                <Badge className={fraudDetection.fraud_risk_score > 50 ? 'bg-red-600' : 'bg-green-600'}>
                  {fraudDetection.fraud_risk_score}/100
                </Badge>
              </div>
              {fraudDetection.fraud_incidents?.length > 0 && (
                <div className="p-2 bg-red-50 border border-red-200 rounded">
                  <p className="text-xs text-red-700 font-semibold">
                    🚨 {fraudDetection.fraud_incidents.length} حالة احتيال محتملة
                  </p>
                </div>
              )}
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-red-600 mx-auto" />
          )}
        </div>

        {/* 4. Auto Financial Optimization */}
        <div className="bg-white rounded-xl p-4 border-2 border-green-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-purple-600" />
            التحسين المالي الذكي
          </h4>
          {autoOptimization ? (
            <div className="space-y-2">
              <div className="p-2 bg-purple-50 rounded">
                <p className="text-sm font-semibold text-purple-700">
                  💰 توفير متوقع: {autoOptimization.estimated_savings?.toLocaleString()} AED
                </p>
              </div>
              {autoOptimization.cost_reduction_opportunities?.slice(0, 2).map((opp, i) => (
                <div key={i} className="text-xs bg-green-50 p-2 rounded">
                  ✓ {opp.opportunity || opp}
                </div>
              ))}
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-purple-600 mx-auto" />
          )}
        </div>

        {/* 5. Scenario Analysis */}
        <div className="bg-white rounded-xl p-4 border-2 border-green-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-600" />
            تحليل السيناريوهات
          </h4>
          {scenarioAnalysis ? (
            <div className="space-y-2">
              {scenarioAnalysis.scenarios?.slice(0, 2).map((scenario, i) => (
                <div key={i} className="p-2 bg-cyan-50 border border-cyan-200 rounded">
                  <p className="text-xs font-semibold">{scenario.scenario}</p>
                  <p className="text-xs text-gray-600 mt-1">التأثير: {scenario.impact}</p>
                  <Badge className="mt-1 bg-orange-600 text-white text-xs">
                    احتمال: {scenario.probability}%
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-cyan-600 mx-auto" />
          )}
        </div>

        {/* Transaction Anomaly Detection */}
        <div className="bg-white rounded-xl p-4 border-2 border-green-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-600" />
            كشف الشذوذ في المعاملات
          </h4>
          {anomalies.length > 0 ? (
            <div className="space-y-2">
              <p className="text-sm text-orange-700">تم اكتشاف {anomalies.length} معاملة غير عادية</p>
              {anomalies.slice(0, 2).map((anomaly, i) => (
                <div key={i} className="p-2 bg-orange-50 border border-orange-200 rounded text-xs">
                  <p className="font-semibold">دفعة #{anomaly.payment_number}</p>
                  <p className="text-gray-600">{anomaly.amount} AED - يتجاوز المتوسط</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-2">
              <CheckCircle className="w-6 h-6 text-green-600 mx-auto" />
              <p className="text-xs text-gray-500 mt-1">لا توجد معاملات شاذة</p>
            </div>
          )}
        </div>

        {/* Auto Reconciliation */}
        <div className="bg-white rounded-xl p-4 border-2 border-green-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-green-600" />
            تسوية الفواتير التلقائية
          </h4>
          <Button
            onClick={autoReconcileInvoices}
            disabled={reconciling}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600"
          >
            {reconciling ? (
              <>
                <Activity className="w-4 h-4 ml-2 animate-spin" />
                جاري التسوية الذكية...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 ml-2" />
                تسوية ذكية فورية
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}