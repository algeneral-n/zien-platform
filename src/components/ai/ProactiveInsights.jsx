import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Brain, 
  TrendingUp, 
  AlertTriangle, 
  Lightbulb, 
  Target,
  X,
  ChevronRight,
  Sparkles
} from "lucide-react";

export default function ProactiveInsights({ companyId }) {
  const [insights, setInsights] = useState([]);
  const [dismissed, setDismissed] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch company data for analysis
  const { data: invoices } = useQuery({
    queryKey: ['invoices', companyId],
    queryFn: () => base44.entities.Invoice.filter({ company_id: companyId }, '-created_date', 50),
    initialData: [],
    enabled: !!companyId
  });

  const { data: quotes } = useQuery({
    queryKey: ['quotes', companyId],
    queryFn: () => base44.entities.Quote.filter({ company_id: companyId }, '-created_date', 50),
    initialData: [],
    enabled: !!companyId
  });

  const { data: leads } = useQuery({
    queryKey: ['leads', companyId],
    queryFn: () => base44.entities.Lead?.filter({ company_id: companyId }, '-created_date', 50) || [],
    initialData: [],
    enabled: !!companyId
  });

  useEffect(() => {
    if (companyId && invoices.length > 0) {
      generateInsights();
    }
  }, [companyId, invoices, quotes, leads]);

  const generateInsights = async () => {
    setLoading(true);
    try {
      // Analyze data trends
      const now = new Date();
      const thirtyDaysAgo = new Date(now.setDate(now.getDate() - 30));
      
      const recentInvoices = invoices.filter(inv => 
        new Date(inv.created_date) > thirtyDaysAgo
      );

      const overdue = invoices.filter(inv => 
        inv.status === 'معلقة' && 
        new Date(inv.due_date) < new Date()
      );

      const hotLeads = leads.filter(lead => 
        lead.engagement_level === 'hot' && 
        lead.status === 'qualified'
      );

      const newInsights = [];

      // Revenue trend insight
      if (recentInvoices.length > 0) {
        const totalRevenue = recentInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
        const avgRevenue = totalRevenue / recentInvoices.length;
        
        newInsights.push({
          id: 'revenue-trend',
          type: 'trend',
          priority: 'high',
          title: 'اتجاه الإيرادات',
          message: `متوسط الإيرادات في آخر 30 يوم: ${avgRevenue.toFixed(2)} درهم. ${
            avgRevenue > 5000 ? 'أداء ممتاز! 🎉' : 'هناك فرصة للتحسين'
          }`,
          action: 'عرض التفاصيل',
          icon: TrendingUp,
          color: 'from-green-500 to-emerald-600'
        });
      }

      // Overdue invoices alert
      if (overdue.length > 0) {
        newInsights.push({
          id: 'overdue-alert',
          type: 'alert',
          priority: 'critical',
          title: 'فواتير متأخرة',
          message: `لديك ${overdue.length} فاتورة متأخرة. إجمالي المبلغ: ${
            overdue.reduce((sum, inv) => sum + inv.total_amount, 0).toFixed(2)
          } درهم`,
          action: 'متابعة الآن',
          icon: AlertTriangle,
          color: 'from-red-500 to-orange-600'
        });
      }

      // Hot leads opportunity
      if (hotLeads.length > 0) {
        newInsights.push({
          id: 'hot-leads',
          type: 'opportunity',
          priority: 'high',
          title: 'فرص مبيعات ساخنة',
          message: `لديك ${hotLeads.length} عميل محتمل بدرجة عالية من الاهتمام. قيمة متوقعة: ${
            hotLeads.reduce((sum, lead) => sum + (lead.estimated_value || 0), 0).toFixed(2)
          } درهم`,
          action: 'عرض العملاء',
          icon: Target,
          color: 'from-orange-500 to-red-600'
        });
      }

      // AI-powered suggestion
      if (invoices.length > 10) {
        const response = await base44.integrations.Core.InvokeLLM({
          prompt: `بناءً على البيانات التالية، قدم 3 توصيات قصيرة لتحسين الأعمال:
- عدد الفواتير: ${invoices.length}
- فواتير متأخرة: ${overdue.length}
- عملاء محتملون ساخنون: ${hotLeads.length}
قدم التوصيات في نقاط موجزة باللغة العربية.`,
          response_json_schema: {
            type: "object",
            properties: {
              recommendations: {
                type: "array",
                items: { type: "string" }
              }
            }
          }
        });

        if (response.recommendations) {
          newInsights.push({
            id: 'ai-suggestion',
            type: 'suggestion',
            priority: 'medium',
            title: 'توصيات ذكية',
            message: response.recommendations.join(' • '),
            action: 'تطبيق',
            icon: Lightbulb,
            color: 'from-purple-500 to-indigo-600'
          });
        }
      }

      setInsights(newInsights);
    } catch (error) {
      console.error("Error generating insights:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDismiss = (insightId) => {
    setDismissed([...dismissed, insightId]);
  };

  const visibleInsights = insights.filter(insight => !dismissed.includes(insight.id));

  if (loading) {
    return (
      <Card className="border-2 border-blue-400">
        <CardContent className="p-6 text-center">
          <Brain className="w-12 h-12 text-blue-600 animate-pulse mx-auto mb-3" />
          <p className="text-gray-600">جاري تحليل البيانات...</p>
        </CardContent>
      </Card>
    );
  }

  if (visibleInsights.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-3">
        <Brain className="w-6 h-6 text-purple-600" />
        <h3 className="text-lg font-bold text-gray-900">رؤى استباقية من RARE</h3>
        <Sparkles className="w-5 h-5 text-yellow-500" />
      </div>

      <AnimatePresence>
        {visibleInsights.map((insight, index) => {
          const Icon = insight.icon;
          
          return (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 100 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`bg-gradient-to-r ${insight.color} text-white border-2 border-blue-400 shadow-lg hover:shadow-xl transition-all`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 border-2 border-blue-400">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-lg">{insight.title}</h4>
                          <Badge className="bg-white/30 text-white">
                            {insight.priority === 'critical' ? 'عاجل' : insight.priority === 'high' ? 'مهم' : 'توصية'}
                          </Badge>
                        </div>
                        <p className="text-sm text-white/90 leading-relaxed">{insight.message}</p>
                        <Button
                          size="sm"
                          className="mt-3 bg-white/20 hover:bg-white/30 text-white border border-white/40"
                        >
                          {insight.action}
                          <ChevronRight className="w-4 h-4 mr-1" />
                        </Button>
                      </div>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDismiss(insight.id)}
                      className="text-white hover:bg-white/20 flex-shrink-0 border-2 border-blue-400"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}