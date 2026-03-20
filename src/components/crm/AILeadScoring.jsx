import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, TrendingUp, Zap, Target } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function AILeadScoring({ contactId, companyId }) {
  const queryClient = useQueryClient();

  const { data: score, isLoading } = useQuery({
    queryKey: ['lead_score', contactId],
    queryFn: async () => {
      const scores = await base44.entities.LeadScore.filter({ contact_id: contactId });
      return scores[0] || null;
    }
  });

  const { data: interactions } = useQuery({
    queryKey: ['crm_interactions', contactId],
    queryFn: () => base44.entities.CRMInteraction.filter({ contact_id: contactId }),
    initialData: []
  });

  const { data: meetings } = useQuery({
    queryKey: ['crm_meetings', contactId],
    queryFn: () => base44.entities.CRMMeeting.filter({ contact_id: contactId }),
    initialData: []
  });

  const calculateScoreMutation = useMutation({
    mutationFn: async ({ contactId, contactName }) => {
      // حساب مقاييس التفاعل
      const emailInteractions = interactions.filter(i => i.interaction_type === 'email');
      const successfulInteractions = interactions.filter(i => i.outcome === 'successful');
      const completedMeetings = meetings.filter(m => m.status === 'completed');
      
      const lastInteraction = interactions[0];
      const daysSinceLastInteraction = lastInteraction 
        ? Math.floor((Date.now() - new Date(lastInteraction.interaction_date)) / (1000 * 60 * 60 * 24))
        : 999;

      // حساب النقاط
      let calculatedScore = 0;
      calculatedScore += successfulInteractions.length * 10;
      calculatedScore += completedMeetings.length * 20;
      calculatedScore += emailInteractions.length * 5;
      
      if (daysSinceLastInteraction < 7) calculatedScore += 15;
      else if (daysSinceLastInteraction < 30) calculatedScore += 10;
      else if (daysSinceLastInteraction > 90) calculatedScore -= 20;

      calculatedScore = Math.min(100, Math.max(0, calculatedScore));

      // تصنيف العميل
      let category = 'cold';
      if (calculatedScore >= 75) category = 'qualified';
      else if (calculatedScore >= 50) category = 'hot';
      else if (calculatedScore >= 25) category = 'warm';

      // احتمالية التحويل
      const conversionRate = calculatedScore * 0.8;

      // استخدام AI للحصول على توصيات
      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: `بناءً على البيانات التالية للعميل:
- النقاط: ${calculatedScore}
- عدد التفاعلات: ${interactions.length}
- الاجتماعات المكتملة: ${completedMeetings.length}
- آخر تفاعل منذ: ${daysSinceLastInteraction} يوم

اقترح 3 إجراءات محددة لزيادة فرص التحويل (باللغة العربية، جمل قصيرة):`,
        response_json_schema: {
          type: "object",
          properties: {
            actions: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      });

      const scoreData = {
        company_id: companyId,
        contact_id: contactId,
        contact_name: contactName,
        score: calculatedScore,
        score_category: category,
        engagement_metrics: {
          email_opens: emailInteractions.length,
          email_clicks: 0,
          meetings_attended: completedMeetings.length,
          total_interactions: interactions.length,
          last_interaction_days: daysSinceLastInteraction
        },
        predicted_conversion_rate: conversionRate,
        recommended_actions: aiResponse.actions || [],
        last_calculated: new Date().toISOString()
      };

      if (score?.id) {
        return await base44.entities.LeadScore.update(score.id, scoreData);
      } else {
        return await base44.entities.LeadScore.create(scoreData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lead_score'] });
      toast.success("تم حساب تقييم العميل بنجاح");
    }
  });

  const handleCalculate = () => {
    const contactData = { contactId, contactName: "العميل" };
    calculateScoreMutation.mutate(contactData);
  };

  const categoryColors = {
    cold: "bg-gray-100 text-gray-800",
    warm: "bg-yellow-100 text-yellow-800",
    hot: "bg-orange-100 text-orange-800",
    qualified: "bg-green-100 text-green-800"
  };

  const categoryLabels = {
    cold: "بارد",
    warm: "دافئ",
    hot: "ساخن",
    qualified: "مؤهل"
  };

  if (isLoading) {
    return (
      <div className="text-center py-4">
        <div className="inline-block animate-spin rounded-full h-6 w-6 border-t-4 border-b-4 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="bg-gradient-to-br from-purple-50 to-pink-50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-600" />
              <h3 className="font-bold">تقييم العميل بالذكاء الاصطناعي</h3>
            </div>
            <Button
              onClick={handleCalculate}
              size="sm"
              disabled={calculateScoreMutation.isPending}
              className="bg-gradient-to-r from-purple-500 to-pink-600"
            >
              <Zap className="w-4 h-4 ml-2" />
              {calculateScoreMutation.isPending ? 'جاري الحساب...' : 'حساب'}
            </Button>
          </div>

          {score ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">النقاط الإجمالية</p>
                  <p className="text-3xl font-bold text-purple-600">{score.score}/100</p>
                </div>
                <Badge className={`${categoryColors[score.score_category]} px-4 py-2 text-lg`}>
                  {categoryLabels[score.score_category]}
                </Badge>
              </div>

              <div className="p-3 bg-white rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <p className="text-sm font-semibold">احتمالية التحويل</p>
                </div>
                <p className="text-2xl font-bold text-green-600">{score.predicted_conversion_rate?.toFixed(1)}%</p>
              </div>

              {score.recommended_actions?.length > 0 && (
                <div className="p-3 bg-white rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-4 h-4 text-orange-600" />
                    <p className="text-sm font-semibold">الإجراءات الموصى بها</p>
                  </div>
                  <ul className="space-y-1">
                    {score.recommended_actions.map((action, i) => (
                      <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                        <span className="text-purple-600">•</span>
                        {action}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-xs text-gray-500">
                آخر تحديث: {new Date(score.last_calculated).toLocaleString('ar-SA')}
              </p>
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500">
              <p className="text-sm">اضغط "حساب" لتقييم هذا العميل</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}