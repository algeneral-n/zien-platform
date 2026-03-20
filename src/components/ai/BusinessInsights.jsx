import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Lightbulb, TrendingUp, AlertTriangle, Target, 
  Zap, CheckCircle, X, Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../hooks/useLanguage";

export default function BusinessInsights() {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState([]);
  const { t, currentLang: currentLanguage } = useLanguage();

  useEffect(() => {
    generateInsights();
    const interval = setInterval(generateInsights, 300000); // Every 5 minutes
    
    const handleLanguageChange = () => {
      // This is now handled by the useLanguage hook
      generateInsights();
    };
    window.addEventListener('languageChanged', handleLanguageChange);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('languageChanged', handleLanguageChange);
    };
  }, []);

  const generateInsights = async () => {
    try {
      const user = await base44.auth.me();
      
      // Fetch business data
      const [invoices, contracts, payments, companies] = await Promise.all([
        base44.entities.Invoice.filter({ created_by: user.email }, '-created_date', 100),
        base44.entities.Contract.filter({ created_by: user.email }),
        base44.entities.Payment.filter({ created_by: user.email }, '-created_date', 100),
        base44.entities.Company.filter({ admin_email: user.email })
      ]);

      // AI Analysis
      const language = currentLanguage;
      const isArabic = language === 'ar' || language === 'ur';
      
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: isArabic 
          ? `أنت مستشار أعمال خبير. حلل البيانات التالية وقدم 5-7 رؤى استباقية عملية:

البيانات:
- ${invoices.length} فاتورة، ${invoices.filter(i => i.status === "متأخرة").length} متأخرة
- ${contracts.length} عقد، ${contracts.filter(c => c.status === "نشط").length} نشط
- ${payments.length} دفعة، معدل التحصيل ${((payments.filter(p => p.status === "مكتمل").length / payments.length) * 100).toFixed(0)}%
- ${companies.length} شركة مسجلة

قدم رؤى استباقية مثل:
- فرص لزيادة الإيرادات
- تحذيرات من مخاطر محتملة
- اقتراحات لتحسين التدفق النقدي
- توصيات لتحسين الكفاءة
- اتجاهات مهمة في البيانات

كل رؤية يجب أن تحتوي على:
- title: عنوان جذاب
- description: شرح مختصر
- priority: high/medium/low
- category: revenue/risk/efficiency/growth
- action: إجراء محدد ومباشر`
          : `You are an expert business consultant. Analyze the following data and provide 5-7 actionable insights:

Data:
- ${invoices.length} invoices, ${invoices.filter(i => i.status === "متأخرة").length} overdue
- ${contracts.length} contracts, ${contracts.filter(c => c.status === "نشط").length} active
- ${payments.length} payments, collection rate ${((payments.filter(p => p.status === "مكتمل").length / payments.length) * 100).toFixed(0)}%
- ${companies.length} registered companies

Provide proactive insights such as:
- Revenue growth opportunities
- Potential risk warnings
- Cash flow improvement suggestions
- Efficiency recommendations
- Important data trends

Each insight must include:
- title: catchy title
- description: brief explanation
- priority: high/medium/low
- category: revenue/risk/efficiency/growth
- action: specific direct action`,
        response_json_schema: {
          type: "object",
          properties: {
            insights: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  priority: { type: "string" },
                  category: { type: "string" },
                  action: { type: "string" }
                }
              }
            }
          }
        }
      });

      setInsights(response.insights || []);
      
    } catch (error) {
      console.error("Insights generation error:", error);
    } finally {
      setLoading(false);
    }
  };

  const dismissInsight = (index) => {
    setDismissed([...dismissed, index]);
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'revenue': return TrendingUp;
      case 'risk': return AlertTriangle;
      case 'efficiency': return Zap;
      case 'growth': return Target;
      default: return Lightbulb;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'revenue': return 'from-green-500 to-emerald-600';
      case 'risk': return 'from-red-500 to-orange-600';
      case 'efficiency': return 'from-blue-500 to-cyan-600';
      case 'growth': return 'from-purple-500 to-pink-600';
      default: return 'from-gray-500 to-slate-600';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const visibleInsights = insights.filter((_, i) => !dismissed.includes(i));

  if (loading) {
    return (
      <Card className="border-2 border-purple-200">
        <CardContent className="p-8 text-center">
          <Loader2 className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">{(currentLanguage === 'ar' || currentLanguage === 'ur') ? 'جاري تحليل بياناتك...' : 'Analyzing your data...'}</p>
        </CardContent>
      </Card>
    );
  }

  if (visibleInsights.length === 0) {
    return null;
  }

  return (
    <Card className="border-2 border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-purple-700">
          <Lightbulb className="w-6 h-6" />
          {(currentLanguage === 'ar' || currentLanguage === 'ur') ? 'رؤى الأعمال الذكية' : 'Smart Business Insights'}
          <Badge variant="outline" className={`${currentLanguage === 'ar' || currentLanguage === 'ur' ? 'mr-auto' : 'ml-auto'} bg-purple-50 text-purple-700`}>
            AI Powered
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <AnimatePresence>
          {visibleInsights.map((insight, index) => {
            const Icon = getCategoryIcon(insight.category);
            const gradientColor = getCategoryColor(insight.category);
            
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                <div className="bg-gradient-to-br from-white to-gray-50 border-2 border-gray-200 rounded-xl p-4 hover:shadow-lg transition-all">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => dismissInsight(index)}
                    className="absolute top-2 left-2 h-6 w-6 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </Button>

                  <div className="flex items-start gap-3 mb-3">
                    <div className={`w-12 h-12 bg-gradient-to-br ${gradientColor} rounded-xl flex items-center justify-center shadow-lg flex-shrink-0`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-gray-900">{insight.title}</h4>
                        <Badge className={`${getPriorityColor(insight.priority)} border text-xs`}>
                          {insight.priority === 'high' 
                            ? (currentLanguage === 'ar' || currentLanguage === 'ur' ? 'عاجل' : 'Urgent')
                            : insight.priority === 'medium' 
                            ? (currentLanguage === 'ar' || currentLanguage === 'ur' ? 'متوسط' : 'Medium')
                            : (currentLanguage === 'ar' || currentLanguage === 'ur' ? 'عادي' : 'Low')}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{insight.description}</p>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm font-semibold text-blue-900 mb-1 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      {(currentLanguage === 'ar' || currentLanguage === 'ur') ? 'الإجراء المقترح:' : 'Suggested Action:'}
                    </p>
                    <p className="text-sm text-blue-800">{insight.action}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        <div className="text-center pt-2">
          <Button
            onClick={generateInsights}
            variant="outline"
            size="sm"
            className="border-purple-300 text-purple-700 hover:bg-purple-50"
          >
            <Loader2 className={`w-4 h-4 ${currentLanguage === 'ar' || currentLanguage === 'ur' ? 'ml-2' : 'mr-2'}`} />
            {(currentLanguage === 'ar' || currentLanguage === 'ur') ? 'تحديث الرؤى' : 'Refresh Insights'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}