import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Plug, TrendingUp, Zap, CheckCircle, Loader2, 
  ArrowRight, Star, ExternalLink 
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function RAREIntegrationSuggestions({ companyId }) {
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    analyzeSuggestions();
  }, [companyId]);

  const analyzeSuggestions = async () => {
    setLoading(true);
    setAnalyzing(true);
    try {
      // Fetch usage data
      const [invoices, contracts, payments, activityLogs, company] = await Promise.all([
        base44.entities.Invoice.filter({ company_id: companyId }),
        base44.entities.Contract.filter({ company_id: companyId }),
        base44.entities.Payment.filter({ company_id: companyId }),
        base44.entities.UserActivityLog.list('-created_date', 100),
        base44.entities.Company.filter({ id: companyId })
      ]);

      // Analyze usage patterns
      const usagePatterns = {
        invoice_frequency: invoices.length,
        contract_count: contracts.length,
        payment_methods: [...new Set(payments.map(p => p.payment_method))],
        active_features: activityLogs.reduce((acc, log) => {
          if (log.action_type === 'page_view') {
            acc[log.action_details?.page] = (acc[log.action_details?.page] || 0) + 1;
          }
          return acc;
        }, {}),
        industry: company[0]?.name || 'general'
      };

      // Use AI to suggest integrations
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت مستشار تقني خبير. حلل أنماط استخدام الشركة واقترح تكاملات ستفيدها.

البيانات:
- عدد الفواتير: ${usagePatterns.invoice_frequency}
- عدد العقود: ${usagePatterns.contract_count}
- طرق الدفع المستخدمة: ${usagePatterns.payment_methods.join(', ')}
- الصفحات الأكثر زيارة: ${Object.entries(usagePatterns.active_features).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([page, count]) => `${page} (${count})`).join(', ')}

اقترح 5-7 تكاملات من التالي بناءً على استخدامهم:
- Stripe (بوابة دفع)
- PayPal (دفع إلكتروني)
- Mailchimp (تسويق بالبريد)
- Slack (تواصل فريق)
- Google Calendar (تقويم)
- Salesforce (CRM)
- QuickBooks (محاسبة)
- DocuSign (توقيع إلكتروني)
- Zapier (أتمتة)
- WhatsApp Business (تواصل)

كل اقتراح يجب أن يحتوي على:
- name: اسم التكامل
- reason: لماذا مناسب لهم (3-4 أسطر)
- benefits: 3 فوائد رئيسية
- priority: high/medium/low
- estimated_roi: نسبة عائد الاستثمار المتوقع
- implementation_ease: easy/medium/hard`,
        response_json_schema: {
          type: "object",
          properties: {
            suggestions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  reason: { type: "string" },
                  benefits: {
                    type: "array",
                    items: { type: "string" }
                  },
                  priority: { type: "string" },
                  estimated_roi: { type: "string" },
                  implementation_ease: { type: "string" }
                }
              }
            }
          }
        }
      });

      setSuggestions(response.suggestions || []);
      
      // Log analysis
      await base44.asServiceRole.entities.AnalyticsEvent.create({
        user_email: (await base44.auth.me()).email,
        event_type: 'integration_analysis',
        event_data: { company_id: companyId, suggestions_count: response.suggestions?.length || 0 },
        timestamp: new Date().toISOString()
      });

      toast.success('تم تحليل التكاملات المقترحة');
    } catch (error) {
      console.error("Integration analysis error:", error);
      toast.error('فشل في تحليل التكاملات');
    } finally {
      setLoading(false);
      setAnalyzing(false);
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

  const getEaseColor = (ease) => {
    switch (ease) {
      case 'easy': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'hard': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <Card className="border-2 border-purple-200">
        <CardContent className="p-12 text-center">
          <Loader2 className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">جاري تحليل أنماط الاستخدام...</p>
          <p className="text-sm text-gray-500 mt-2">قد يستغرق هذا بضع ثوان</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="border-2 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Plug className="w-6 h-6 text-purple-600" />
              التكاملات المقترحة
            </span>
            <div className="flex items-center gap-2">
              <Badge className="bg-purple-100 text-purple-700">AI Powered</Badge>
              <Button
                onClick={analyzeSuggestions}
                disabled={analyzing}
                variant="outline"
                size="sm"
                className="border-purple-300"
              >
                {analyzing ? (
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4 ml-2" />
                )}
                إعادة التحليل
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-4">
            بناءً على تحليل استخدامك للمنصة، إليك التكاملات التي ستساعدك في تحسين الكفاءة وزيادة الإنتاجية
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {suggestions.map((suggestion, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="hover:shadow-xl transition-all border-2 border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                      <Plug className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        {suggestion.name}
                        {index < 3 && <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className={`${getPriorityColor(suggestion.priority)} border text-xs`}>
                          {suggestion.priority === 'high' ? 'أولوية عالية' : 
                           suggestion.priority === 'medium' ? 'أولوية متوسطة' : 'أولوية منخفضة'}
                        </Badge>
                        <span className={`text-xs font-semibold ${getEaseColor(suggestion.implementation_ease)}`}>
                          • {suggestion.implementation_ease === 'easy' ? 'سهل التطبيق' :
                              suggestion.implementation_ease === 'medium' ? 'متوسط التطبيق' : 'صعب التطبيق'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-purple-300 text-purple-700"
                  >
                    <ExternalLink className="w-4 h-4 ml-2" />
                    استكشف
                  </Button>
                </div>

                <p className="text-gray-700 mb-4 leading-relaxed">{suggestion.reason}</p>

                <div className="space-y-2 mb-4">
                  <h4 className="text-sm font-bold text-gray-900">الفوائد الرئيسية:</h4>
                  {suggestion.benefits?.map((benefit, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{benefit}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-3 border border-green-200">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-semibold text-green-900">
                      عائد استثمار متوقع: {suggestion.estimated_roi}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    className="bg-gradient-to-r from-purple-500 to-pink-600"
                  >
                    تفعيل الآن
                    <ArrowRight className="w-4 h-4 mr-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}