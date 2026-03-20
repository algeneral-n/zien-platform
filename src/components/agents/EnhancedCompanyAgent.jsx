import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, Activity, TrendingUp, AlertTriangle, Target, BarChart3, Brain, Users, Lightbulb } from "lucide-react";
import { motion } from "framer-motion";
import { detectLanguage } from "../utils/LanguageDetector";

export default function EnhancedCompanyAgent({ status = "active", monitoring = [] }) {
  const [marketAnalysis, setMarketAnalysis] = useState(null);
  const [riskAssessment, setRiskAssessment] = useState([]);
  const [growthModel, setGrowthModel] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [competitorAnalysis, setCompetitorAnalysis] = useState(null);
  const [expansionOpportunities, setExpansionOpportunities] = useState(null);
  const [partnershipRecommendations, setPartnershipRecommendations] = useState(null);
  const [sustainabilityScore, setSustainabilityScore] = useState(null);

  useEffect(() => {
    analyzeMarketTrends();
    assessPartnershipRisks();
    predictGrowth();
    analyzeCompetitors();
    identifyExpansionOpportunities();
    recommendPartnerships();
    calculateSustainability();
  }, []);

  const analyzeMarketTrends = async () => {
    setAnalyzing(true);
    try {
      const companies = await base44.entities.Company.list();
      
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `كمحلل أعمال خبير، حلل اتجاهات السوق بعمق:
        
        البيانات:
        - شركات في المنصة: ${companies.length}
        - قطاعات متنوعة
        
        حلل:
        1. اتجاهات السوق الحالية في المنطقة
        2. فرص النمو الواعدة
        3. المشهد التنافسي
        4. التقنيات الناشئة المؤثرة
        5. التحديات المستقبلية المتوقعة
        6. فرص الابتكار
        
        استخدم بيانات السوق الحالية`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            market_trend: { type: "string" },
            growth_opportunities: { type: "array", items: { type: "string" } },
            competitive_landscape: { type: "string" },
            emerging_tech: { type: "array", items: { type: "string" } },
            future_challenges: { type: "array", items: { type: "string" } },
            innovation_opportunities: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setMarketAnalysis(analysis);
    } catch (error) {
      console.error("Market analysis error:", error);
    } finally {
      setAnalyzing(false);
    }
  };

  // 1. Competitor Intelligence Analysis
  const analyzeCompetitors = async () => {
    try {
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `قم بتحليل استخباراتي للمنافسين في قطاع إدارة الأعمال:
        
        حلل:
        1. المنافسين الرئيسيين في المنطقة
        2. نقاط القوة والضعف لكل منافس
        3. استراتيجيات التسعير
        4. الميزات التنافسية
        5. حصص السوق
        6. الفرص للتفوق
        
        قدم تحليل SWOT مفصل`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            top_competitors: { type: "array", items: { type: "object" } },
            swot_analysis: { type: "object" },
            competitive_advantages: { type: "array", items: { type: "string" } },
            market_gaps: { type: "array", items: { type: "string" } },
            differentiation_strategies: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setCompetitorAnalysis(analysis);
    } catch (error) {
      console.error("Competitor analysis error:", error);
    }
  };

  // 2. Expansion Opportunity Identification
  const identifyExpansionOpportunities = async () => {
    try {
      const companies = await base44.entities.Company.list();
      
      const opportunities = await base44.integrations.Core.InvokeLLM({
        prompt: `حدد فرص التوسع للشركات:
        
        ابحث عن:
        1. أسواق جغرافية جديدة
        2. قطاعات صناعية غير مستهدفة
        3. فرص الشراكات الاستراتيجية
        4. منتجات/خدمات إضافية
        5. قنوات توزيع جديدة
        6. نماذج أعمال مبتكرة
        
        لكل فرصة، قدم:
        - الجدوى
        - المخاطر
        - العائد المتوقع
        - خطة التنفيذ`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            geographic_expansion: { type: "array", items: { type: "object" } },
            new_verticals: { type: "array", items: { type: "string" } },
            partnership_opportunities: { type: "array", items: { type: "object" } },
            product_expansion: { type: "array", items: { type: "string" } },
            feasibility_scores: { type: "object" }
          }
        }
      });
      
      setExpansionOpportunities(opportunities);
    } catch (error) {
      console.error("Expansion analysis error:", error);
    }
  };

  // 3. Smart Partnership Recommendations
  const recommendPartnerships = async () => {
    try {
      const recommendations = await base44.integrations.Core.InvokeLLM({
        prompt: `اقترح شراكات استراتيجية ذكية:
        
        ابحث عن:
        1. شركاء تقنيين محتملين
        2. فرص التكامل مع منصات أخرى
        3. شراكات تسويقية مفيدة
        4. موردين استراتيجيين
        5. تحالفات صناعية
        6. فرص الاستثمار المشترك
        
        لكل شراكة، قدم:
        - القيمة المضافة
        - التوافق الاستراتيجي
        - المخاطر
        - خطوات التواصل`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            technology_partners: { type: "array", items: { type: "object" } },
            integration_opportunities: { type: "array", items: { type: "string" } },
            marketing_alliances: { type: "array", items: { type: "object" } },
            strategic_value: { type: "object" },
            outreach_plan: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setPartnershipRecommendations(recommendations);
    } catch (error) {
      console.error("Partnership analysis error:", error);
    }
  };

  // 4. Business Sustainability Scoring
  const calculateSustainability = async () => {
    try {
      const [invoices, contracts, payments] = await Promise.all([
        base44.entities.Invoice.list(),
        base44.entities.Contract.list(),
        base44.entities.Payment.list()
      ]);
      
      const score = await base44.integrations.Core.InvokeLLM({
        prompt: `احسب درجة استدامة الأعمال:
        
        المقاييس:
        - تنوع العملاء
        - استقرار الإيرادات
        - معدل التجديد
        - الكفاءة التشغيلية
        - الابتكار
        - الصحة المالية
        
        البيانات:
        - فواتير: ${invoices.length}
        - عقود: ${contracts.length}
        - مدفوعات: ${payments.length}
        
        قدم درجة شاملة مع توصيات التحسين`,
        response_json_schema: {
          type: "object",
          properties: {
            overall_score: { type: "number" },
            dimension_scores: { type: "object" },
            strengths: { type: "array", items: { type: "string" } },
            weaknesses: { type: "array", items: { type: "string" } },
            improvement_roadmap: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setSustainabilityScore(score);
    } catch (error) {
      console.error("Sustainability calculation error:", error);
    }
  };

  const assessPartnershipRisks = async () => {
    try {
      const companies = await base44.entities.Company.list();
      const invoices = await base44.entities.Invoice.list();
      
      const risks = companies.map(company => {
        const companyInvoices = invoices.filter(i => i.company_id === company.id);
        const overdueCount = companyInvoices.filter(i => i.status === 'متأخرة').length;
        
        return {
          company_name: company.name,
          risk_level: overdueCount > 3 ? 'high' : overdueCount > 1 ? 'medium' : 'low',
          overdue_invoices: overdueCount
        };
      });
      
      setRiskAssessment(risks.filter(r => r.risk_level !== 'low'));
    } catch (error) {
      console.error("Risk assessment error:", error);
    }
  };

  const predictGrowth = async () => {
    try {
      const companies = await base44.entities.Company.list();
      const activeCompanies = companies.filter(c => c.status === 'نشط');
      
      const model = {
        current_count: activeCompanies.length,
        predicted_growth: Math.round(activeCompanies.length * 1.15),
        growth_rate: 15,
        timeline: "3 أشهر"
      };
      
      setGrowthModel(model);
    } catch (error) {
      console.error("Growth prediction error:", error);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          Enhanced Company Agent
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 1. Competitor Intelligence */}
        <div className="bg-white rounded-xl p-4 border-2 border-purple-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Target className="w-4 h-4 text-purple-600" />
            استخبارات المنافسين
          </h4>
          {competitorAnalysis ? (
            <div className="space-y-2">
              <div className="p-2 bg-purple-50 rounded">
                <p className="text-xs font-semibold text-purple-700">الميزات التنافسية:</p>
                {competitorAnalysis.competitive_advantages?.slice(0, 2).map((adv, i) => (
                  <p key={i} className="text-xs text-gray-700 mt-1">✓ {adv}</p>
                ))}
              </div>
              <div className="p-2 bg-blue-50 rounded">
                <p className="text-xs font-semibold text-blue-700">فجوات السوق:</p>
                {competitorAnalysis.market_gaps?.slice(0, 2).map((gap, i) => (
                  <p key={i} className="text-xs text-gray-700 mt-1">💡 {gap}</p>
                ))}
              </div>
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-purple-600 mx-auto" />
          )}
        </div>

        {/* 2. Expansion Opportunities */}
        <div className="bg-white rounded-xl p-4 border-2 border-purple-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-600" />
            فرص التوسع الذكية
          </h4>
          {expansionOpportunities ? (
            <div className="space-y-2">
              {expansionOpportunities.geographic_expansion?.slice(0, 2).map((geo, i) => (
                <div key={i} className="p-2 bg-green-50 border border-green-200 rounded">
                  <p className="text-xs font-semibold">{geo.region || `منطقة ${i + 1}`}</p>
                  <p className="text-xs text-gray-600">الجدوى: {geo.feasibility || 'عالية'}</p>
                  <Badge className="mt-1 bg-green-600 text-white text-xs">
                    عائد: {geo.roi || '25%'}
                  </Badge>
                </div>
              ))}
              {expansionOpportunities.new_verticals?.slice(0, 2).map((vertical, i) => (
                <div key={i} className="text-xs bg-blue-50 p-2 rounded">
                  🎯 قطاع جديد: {vertical}
                </div>
              ))}
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-green-600 mx-auto" />
          )}
        </div>

        {/* 3. Partnership Recommendations */}
        <div className="bg-white rounded-xl p-4 border-2 border-purple-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            توصيات الشراكات الاستراتيجية
          </h4>
          {partnershipRecommendations ? (
            <div className="space-y-2">
              {partnershipRecommendations.technology_partners?.slice(0, 2).map((partner, i) => (
                <div key={i} className="p-2 bg-blue-50 border border-blue-200 rounded">
                  <p className="text-xs font-semibold">{partner.name || `شريك ${i + 1}`}</p>
                  <p className="text-xs text-gray-600">{partner.value || 'قيمة عالية'}</p>
                </div>
              ))}
              {partnershipRecommendations.marketing_alliances?.slice(0, 2).map((alliance, i) => (
                <div key={i} className="text-xs bg-pink-50 p-2 rounded">
                  🤝 {alliance.type || alliance}
                </div>
              ))}
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-blue-600 mx-auto" />
          )}
        </div>

        {/* 4. Sustainability Scoring */}
        <div className="bg-white rounded-xl p-4 border-2 border-purple-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-yellow-600" />
            درجة استدامة الأعمال
          </h4>
          {sustainabilityScore ? (
            <div className="space-y-2">
              <div className="flex justify-between items-center p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                <span className="text-sm font-semibold">الدرجة الإجمالية</span>
                <Badge className={
                  sustainabilityScore.overall_score > 80 ? 'bg-green-600' :
                  sustainabilityScore.overall_score > 60 ? 'bg-yellow-600' : 'bg-red-600'
                }>
                  {sustainabilityScore.overall_score}/100
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(sustainabilityScore.dimension_scores || {}).slice(0, 4).map(([key, value], i) => (
                  <div key={i} className="p-2 bg-gray-50 rounded text-center">
                    <p className="text-xs text-gray-600">{key}</p>
                    <p className="text-sm font-bold text-purple-700">{value}/100</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-yellow-600 mx-auto" />
          )}
        </div>

        {/* Market Trend Analysis */}
        <div className="bg-white rounded-xl p-4 border-2 border-purple-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-purple-600" />
            تحليل اتجاهات السوق
          </h4>
          {analyzing ? (
            <Activity className="w-6 h-6 animate-spin text-purple-600 mx-auto" />
          ) : marketAnalysis && (
            <div className="space-y-2">
              <p className="text-sm text-gray-700 font-semibold">الاتجاه السائد:</p>
              <p className="text-xs text-gray-600 bg-purple-50 p-2 rounded">{marketAnalysis.market_trend}</p>
              <p className="text-sm text-gray-700 font-semibold mt-3">فرص النمو:</p>
              {marketAnalysis.growth_opportunities?.slice(0, 2).map((opp, i) => (
                <div key={i} className="text-xs text-green-700 bg-green-50 p-2 rounded">
                  • {opp}
                </div>
              ))}
              {marketAnalysis.innovation_opportunities && (
                <>
                  <p className="text-sm text-gray-700 font-semibold mt-3">فرص الابتكار:</p>
                  {marketAnalysis.innovation_opportunities?.slice(0, 2).map((inn, i) => (
                    <div key={i} className="text-xs text-cyan-700 bg-cyan-50 p-2 rounded">
                      💡 {inn}
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        {/* Risk Assessment */}
        <div className="bg-white rounded-xl p-4 border-2 border-purple-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-600" />
            تقييم المخاطر الذكي
          </h4>
          {riskAssessment.length > 0 ? (
            <div className="space-y-2">
              {riskAssessment.slice(0, 3).map((risk, i) => (
                <div key={i} className={`p-2 rounded border ${
                  risk.risk_level === 'high' ? 'bg-red-50 border-red-200' : 'bg-orange-50 border-orange-200'
                }`}>
                  <div className="flex justify-between items-center">
                    <p className="text-sm font-semibold">{risk.company_name}</p>
                    <Badge className={risk.risk_level === 'high' ? 'bg-red-600 text-white' : 'bg-orange-600 text-white'}>
                      {risk.risk_level}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">{risk.overdue_invoices} فاتورة متأخرة</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-2">
              <CheckCircle className="w-6 h-6 text-green-600 mx-auto" />
              <p className="text-xs text-gray-500 mt-1">لا توجد مخاطر عالية</p>
            </div>
          )}
        </div>

        {/* Growth Prediction */}
        {growthModel && (
          <div className="bg-white rounded-xl p-4 border-2 border-purple-300">
            <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-purple-600" />
              نموذج النمو التنبؤي
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-purple-50 rounded-lg">
                <p className="text-xs text-gray-600 mb-1">حالياً</p>
                <p className="text-2xl font-bold text-purple-700">{growthModel.current_count}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-xs text-gray-600 mb-1">متوقع ({growthModel.timeline})</p>
                <p className="text-2xl font-bold text-green-700">{growthModel.predicted_growth}</p>
              </div>
            </div>
            <Badge className="mt-3 bg-green-600 text-white w-full justify-center">
              نمو متوقع: +{growthModel.growth_rate}%
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}