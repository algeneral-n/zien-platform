import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Database, Activity, Zap, CheckCircle, TrendingUp, BarChart3, Brain, Eye, Sparkles } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { detectLanguage } from "../utils/LanguageDetector";

export default function EnhancedDataAgent({ status = "active" }) {
  const [qualityScore, setQualityScore] = useState(0);
  const [cleansingProgress, setCleansingProgress] = useState(0);
  const [predictiveAnalysis, setPredictiveAnalysis] = useState(null);
  const [autoCleanseActive, setAutoCleanseActive] = useState(false);
  const [autoVisualizations, setAutoVisualizations] = useState([]);
  const [dataInsights, setDataInsights] = useState(null);
  const [dataMining, setDataMining] = useState(null);
  const [correlationAnalysis, setCorrelationAnalysis] = useState(null);

  useEffect(() => {
    analyzePredictiveQuality();
    generateAutoVisualizations();
    extractDataInsights();
    performDataMining();
    analyzeCorrelations();
  }, []);

  const analyzePredictiveQuality = async () => {
    try {
      const invoices = await base44.entities.Invoice.list();
      const validInvoices = invoices.filter(i => i.client_name && i.invoice_number && i.total_amount);
      const score = Math.round((validInvoices.length / Math.max(invoices.length, 1)) * 100);
      
      setQualityScore(score);
      
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `قم بتحليل جودة البيانات التنبؤي:
        - سجلات: ${invoices.length}
        - صالحة: ${validInvoices.length}
        - جودة: ${score}%
        
        تنبأ:
        1. المشاكل المستقبلية المحتملة
        2. تأثير جودة البيانات على القرارات
        3. فرص التحسين
        4. خطط الصيانة الوقائية`,
        response_json_schema: {
          type: "object",
          properties: {
            predicted_issues: { type: "array", items: { type: "string" } },
            quality_impact: { type: "string" },
            improvement_opportunities: { type: "array", items: { type: "string" } },
            recommendations: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setPredictiveAnalysis(analysis);
    } catch (error) {
      console.error("Quality analysis error:", error);
    }
  };

  // 1. Auto Visualization Generation
  const generateAutoVisualizations = async () => {
    try {
      const [invoices, payments, expenses] = await Promise.all([
        base44.entities.Invoice.list('-created_date', 50),
        base44.entities.Payment.list('-created_date', 50),
        base44.entities.Expense.list('-created_date', 50)
      ]);
      
      // Generate complex visualizations automatically
      const vizData = await base44.integrations.Core.InvokeLLM({
        prompt: `كمحلل بيانات، أنشئ بيانات رسوم بيانية معقدة:
        
        البيانات المتاحة:
        - فواتير: ${invoices.length}
        - مدفوعات: ${payments.length}
        - مصروفات: ${expenses.length}
        
        أنشئ بيانات لـ:
        1. رسم بياني خطي للإيرادات الشهرية
        2. مخطط دائري لتوزيع المصروفات
        3. رسم بياني عمودي للمقارنة
        4. تحليل الاتجاهات
        
        قدم البيانات بصيغة قابلة للعرض مباشرة`,
        response_json_schema: {
          type: "object",
          properties: {
            revenue_trend: { type: "array", items: { type: "object" } },
            expense_distribution: { type: "array", items: { type: "object" } },
            comparison_data: { type: "array", items: { type: "object" } },
            insights: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setAutoVisualizations([
        { type: 'line', data: vizData.revenue_trend, title: 'اتجاه الإيرادات' },
        { type: 'pie', data: vizData.expense_distribution, title: 'توزيع المصروفات' },
        { type: 'bar', data: vizData.comparison_data, title: 'تحليل مقارن' }
      ]);
    } catch (error) {
      console.error("Auto visualization error:", error);
    }
  };

  // 2. Deep Data Insights Extraction
  const extractDataInsights = async () => {
    try {
      const entities = await Promise.all([
        base44.entities.Invoice.list(),
        base44.entities.Contract.list(),
        base44.entities.Payment.list(),
        base44.entities.CRMContact.list()
      ]);
      
      const insights = await base44.integrations.Core.InvokeLLM({
        prompt: `استخرج رؤى عميقة من البيانات:
        
        قواعد البيانات:
        - فواتير: ${entities[0].length}
        - عقود: ${entities[1].length}
        - مدفوعات: ${entities[2].length}
        - جهات اتصال: ${entities[3].length}
        
        استخرج:
        1. الأنماط الخفية في البيانات
        2. العلاقات غير الواضحة بين الكيانات
        3. الاتجاهات الناشئة
        4. الفرص غير المستغلة
        5. نقاط القوة والضعف في البيانات
        6. توصيات استراتيجية قائمة على البيانات`,
        response_json_schema: {
          type: "object",
          properties: {
            hidden_patterns: { type: "array", items: { type: "string" } },
            entity_relationships: { type: "array", items: { type: "string" } },
            emerging_trends: { type: "array", items: { type: "string" } },
            untapped_opportunities: { type: "array", items: { type: "string" } },
            data_driven_recommendations: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setDataInsights(insights);
    } catch (error) {
      console.error("Insights extraction error:", error);
    }
  };

  // 3. Intelligent Data Mining
  const performDataMining = async () => {
    try {
      const invoices = await base44.entities.Invoice.list();
      const payments = await base44.entities.Payment.list();
      
      const mining = await base44.integrations.Core.InvokeLLM({
        prompt: `قم بتنقيب البيانات لاكتشاف معلومات قيمة:
        
        نقّب عن:
        1. العملاء الأكثر ربحية (تحليل RFM)
        2. أنماط الدفع الموسمية
        3. المنتجات/الخدمات الأكثر طلباً
        4. احتمالية فقدان العملاء (Churn Prediction)
        5. فرص البيع المتقاطع
        6. نقاط التحول في العلاقات التجارية
        
        قدم رؤى قابلة للتنفيذ`,
        response_json_schema: {
          type: "object",
          properties: {
            top_clients: { type: "array", items: { type: "object" } },
            seasonal_patterns: { type: "array", items: { type: "string" } },
            churn_predictions: { type: "array", items: { type: "object" } },
            cross_sell_opportunities: { type: "array", items: { type: "string" } },
            actionable_insights: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setDataMining(mining);
    } catch (error) {
      console.error("Data mining error:", error);
    }
  };

  // 4. Advanced Correlation Analysis
  const analyzeCorrelations = async () => {
    try {
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `حلل العلاقات والارتباطات بين مختلف البيانات:
        
        ابحث عن:
        1. العلاقة بين حجم الفاتورة ووقت الدفع
        2. تأثير الموسم على الإيرادات
        3. العلاقة بين نوع العقد ومعدل التجديد
        4. ارتباط رضا العملاء بحجم التعاملات
        5. تأثير طريقة الدفع على سرعة التحصيل
        
        استخدم معامل الارتباط وتحليل الانحدار`,
        response_json_schema: {
          type: "object",
          properties: {
            correlations: { 
              type: "array", 
              items: { 
                type: "object",
                properties: {
                  variables: { type: "string" },
                  correlation_strength: { type: "number" },
                  insight: { type: "string" }
                }
              } 
            },
            key_findings: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setCorrelationAnalysis(analysis);
    } catch (error) {
      console.error("Correlation analysis error:", error);
    }
  };

  const startAutoCleansing = async () => {
    setAutoCleanseActive(true);
    setCleansingProgress(0);
    
    try {
      const invoices = await base44.entities.Invoice.list();
      let cleaned = 0;
      
      for (let i = 0; i < invoices.length; i++) {
        const invoice = invoices[i];
        const updates = {};
        let needsUpdate = false;
        
        if (!invoice.client_name || invoice.client_name.trim() === '') {
          updates.client_name = 'عميل غير محدد';
          needsUpdate = true;
        }
        
        if (needsUpdate) {
          await base44.entities.Invoice.update(invoice.id, updates);
          cleaned++;
        }
        
        setCleansingProgress(Math.round(((i + 1) / invoices.length) * 100));
      }
      
      alert(`تم تنظيف ${cleaned} سجل`);
      analyzePredictiveQuality();
    } catch (error) {
      console.error("Auto cleansing error:", error);
    } finally {
      setAutoCleanseActive(false);
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center">
            <Database className="w-6 h-6 text-white" />
          </div>
          Enhanced Data Agent
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 1. Auto Complex Visualizations */}
        <div className="bg-white rounded-xl p-4 border-2 border-blue-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            رسوم بيانية تلقائية معقدة
          </h4>
          {autoVisualizations.length > 0 ? (
            <div className="space-y-4">
              {autoVisualizations.map((viz, i) => (
                <div key={i} className="border rounded-lg p-3">
                  <p className="text-xs font-semibold mb-2">{viz.title}</p>
                  {viz.type === 'line' && viz.data?.length > 0 && (
                    <ResponsiveContainer width="100%" height={150}>
                      <LineChart data={viz.data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" style={{ fontSize: '10px' }} />
                        <YAxis style={{ fontSize: '10px' }} />
                        <Tooltip />
                        <Line type="monotone" dataKey="value" stroke="#06b6d4" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                  {viz.type === 'pie' && viz.data?.length > 0 && (
                    <ResponsiveContainer width="100%" height={150}>
                      <PieChart>
                        <Pie data={viz.data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={50} label>
                          {viz.data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                  {viz.type === 'bar' && viz.data?.length > 0 && (
                    <ResponsiveContainer width="100%" height={150}>
                      <BarChart data={viz.data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="category" style={{ fontSize: '10px' }} />
                        <YAxis style={{ fontSize: '10px' }} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#10b981" />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-blue-600 mx-auto" />
          )}
        </div>

        {/* 2. Deep Data Insights */}
        <div className="bg-white rounded-xl p-4 border-2 border-blue-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Eye className="w-4 h-4 text-purple-600" />
            رؤى البيانات العميقة
          </h4>
          {dataInsights ? (
            <div className="space-y-2">
              <div className="p-2 bg-purple-50 rounded">
                <p className="text-xs font-semibold text-purple-700">الأنماط الخفية:</p>
                {dataInsights.hidden_patterns?.slice(0, 2).map((pattern, i) => (
                  <p key={i} className="text-xs text-gray-700 mt-1">• {pattern}</p>
                ))}
              </div>
              <div className="p-2 bg-green-50 rounded">
                <p className="text-xs font-semibold text-green-700">فرص غير مستغلة:</p>
                {dataInsights.untapped_opportunities?.slice(0, 2).map((opp, i) => (
                  <p key={i} className="text-xs text-gray-700 mt-1">💡 {opp}</p>
                ))}
              </div>
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-purple-600 mx-auto" />
          )}
        </div>

        {/* 3. Intelligent Data Mining */}
        <div className="bg-white rounded-xl p-4 border-2 border-blue-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Brain className="w-4 h-4 text-orange-600" />
            تنقيب البيانات الذكي
          </h4>
          {dataMining ? (
            <div className="space-y-2">
              <div className="p-2 bg-orange-50 rounded">
                <p className="text-xs font-semibold text-orange-700">العملاء الأكثر قيمة:</p>
                {dataMining.top_clients?.slice(0, 2).map((client, i) => (
                  <p key={i} className="text-xs text-gray-700 mt-1">
                    ⭐ {client.name || `عميل ${i + 1}`} - {client.value || 'N/A'}
                  </p>
                ))}
              </div>
              <div className="p-2 bg-red-50 rounded">
                <p className="text-xs font-semibold text-red-700">توقع فقدان العملاء:</p>
                {dataMining.churn_predictions?.slice(0, 2).map((churn, i) => (
                  <p key={i} className="text-xs text-gray-700 mt-1">
                    ⚠️ {churn.client || `Client ${i + 1}`} - {churn.probability || 'N/A'}% احتمال
                  </p>
                ))}
              </div>
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-orange-600 mx-auto" />
          )}
        </div>

        {/* 4. Correlation Analysis */}
        <div className="bg-white rounded-xl p-4 border-2 border-blue-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-600" />
            تحليل الارتباطات
          </h4>
          {correlationAnalysis ? (
            <div className="space-y-2">
              {correlationAnalysis.correlations?.slice(0, 3).map((corr, i) => (
                <div key={i} className="p-2 bg-cyan-50 border border-cyan-200 rounded">
                  <p className="text-xs font-semibold">{corr.variables}</p>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-xs text-gray-600">{corr.insight}</span>
                    <Badge className="bg-cyan-600 text-white text-xs">
                      {corr.correlation_strength > 0 ? '+' : ''}{corr.correlation_strength}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-cyan-600 mx-auto" />
          )}
        </div>

        {/* Predictive Quality Analysis */}
        <div className="bg-white rounded-xl p-4 border-2 border-blue-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            تحليل جودة البيانات التنبؤي
          </h4>
          <div className="mb-3">
            <div className="flex justify-between text-sm mb-2">
              <span>نقاط الجودة</span>
              <span className="font-bold text-blue-700">{qualityScore}%</span>
            </div>
            <Progress value={qualityScore} className="h-2" />
          </div>
          
          {predictiveAnalysis && (
            <div className="space-y-2 mt-3">
              <p className="text-xs font-semibold text-gray-700">مشاكل متوقعة:</p>
              {predictiveAnalysis.predicted_issues?.slice(0, 2).map((issue, i) => (
                <div key={i} className="text-xs text-orange-700 bg-orange-50 p-2 rounded">
                  • {issue}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Auto Data Cleansing */}
        <div className="bg-white rounded-xl p-4 border-2 border-blue-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-blue-600" />
            تنظيف البيانات التلقائي الذكي
          </h4>
          
          {autoCleanseActive && (
            <div className="mb-3">
              <div className="flex justify-between text-xs mb-1">
                <span>جاري التنظيف الذكي...</span>
                <span>{cleansingProgress}%</span>
              </div>
              <Progress value={cleansingProgress} className="h-2" />
            </div>
          )}
          
          <Button
            onClick={startAutoCleansing}
            disabled={autoCleanseActive}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600"
          >
            {autoCleanseActive ? (
              <>
                <Activity className="w-4 h-4 ml-2 animate-spin" />
                تنظيف ذكي جاري...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 ml-2" />
                تنظيف ذكي شامل
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}