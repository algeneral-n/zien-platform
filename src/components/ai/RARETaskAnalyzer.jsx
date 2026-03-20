import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, TrendingUp, Users, Clock, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function RARETaskAnalyzer({ tasks, employees, onAutoAssign, onAutoSchedule }) {
  const [analyzing, setAnalyzing] = useState(false);
  const [insights, setInsights] = useState(null);

  const analyzeWithRARE = async () => {
    setAnalyzing(true);
    try {
      const tasksSummary = tasks.map(t => ({
        title: t.title,
        category: t.category,
        priority: t.priority,
        deadline: t.deadline,
        estimated_hours: t.estimated_hours,
        assigned_to: t.assigned_to,
        status: t.status
      }));

      const employeesSummary = employees?.map(e => ({
        email: e.email || e.user_email,
        name: e.name || e.full_name,
        position: e.position,
        skills: e.skills
      })) || [];

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت RARE AI - محلل مهام ذكي. حلل هذه البيانات:

المهام (${tasks.length}):
${JSON.stringify(tasksSummary, null, 2)}

الموظفون المتاحون (${employeesSummary.length}):
${JSON.stringify(employeesSummary, null, 2)}

قدم:
1. تصنيف ذكي لكل مهمة (development/design/marketing/sales/hr/finance)
2. تقدير زمني دقيق لكل مهمة (بالساعات)
3. ترتيب الأولويات بناء على الموعد النهائي والأهمية
4. اقتراح التعيين الأمثل للموظفين بناء على المهارات
5. تحذيرات من المواعيد الحرجة
6. توصيات لتحسين الكفاءة`,
        response_json_schema: {
          type: "object",
          properties: {
            auto_categorization: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  task_title: { type: "string" },
                  suggested_category: { type: "string" },
                  confidence: { type: "number" }
                }
              }
            },
            time_estimates: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  task_title: { type: "string" },
                  estimated_hours: { type: "number" },
                  reasoning: { type: "string" }
                }
              }
            },
            priority_ranking: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  task_title: { type: "string" },
                  priority_score: { type: "number" },
                  reason: { type: "string" }
                }
              }
            },
            smart_assignments: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  task_title: { type: "string" },
                  recommended_employee: { type: "string" },
                  match_score: { type: "number" },
                  reason: { type: "string" }
                }
              }
            },
            critical_warnings: {
              type: "array",
              items: { type: "string" }
            },
            optimization_tips: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      });

      setInsights(result);
    } catch (error) {
      console.error("Error analyzing tasks:", error);
    } finally {
      setAnalyzing(false);
    }
  };

  const applyAutoAssignment = () => {
    if (insights?.smart_assignments && onAutoAssign) {
      onAutoAssign(insights.smart_assignments);
    }
  };

  const applyAutoSchedule = () => {
    if (insights?.priority_ranking && onAutoSchedule) {
      onAutoSchedule(insights.priority_ranking);
    }
  };

  return (
    <Card className="border-2 border-[#00B4D8]/30 bg-gradient-to-br from-cyan-50 to-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-lg flex items-center justify-center">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">RARE Task Analyzer</h3>
            <p className="text-sm text-gray-600">تحليل ذكي وتعيين تلقائي للمهام</p>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!insights ? (
          <div className="text-center py-8">
            <Button
              onClick={analyzeWithRARE}
              disabled={analyzing}
              className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white px-8"
            >
              {analyzing ? (
                <>
                  <Brain className="w-5 h-5 ml-2 animate-spin" />
                  جاري التحليل بواسطة RARE...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 ml-2" />
                  تحليل المهام بالذكاء الاصطناعي
                </>
              )}
            </Button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Critical Warnings */}
            {insights.critical_warnings?.length > 0 && (
              <div className="p-4 bg-red-50 border-2 border-red-200 rounded-lg">
                <h4 className="font-bold text-red-900 mb-2 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  تحذيرات حرجة
                </h4>
                <ul className="space-y-1">
                  {insights.critical_warnings.map((warning, idx) => (
                    <li key={idx} className="text-sm text-red-700">⚠️ {warning}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Smart Assignments */}
            {insights.smart_assignments?.length > 0 && (
              <div className="p-4 bg-cyan-50 border-2 border-[#00B4D8]/30 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-gray-900 flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#00B4D8]" />
                    التعيين الذكي للموظفين
                  </h4>
                  <Button
                    size="sm"
                    onClick={applyAutoAssignment}
                    className="bg-[#00B4D8] hover:bg-[#0077B6]"
                  >
                    تطبيق التعيينات
                  </Button>
                </div>
                <div className="space-y-2">
                  {insights.smart_assignments.map((assignment, idx) => (
                    <div key={idx} className="p-3 bg-white rounded-lg border border-[#00B4D8]/20">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm">{assignment.task_title}</span>
                        <Badge className="bg-green-100 text-green-700">
                          {Math.round(assignment.match_score)}% Match
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600">
                        👤 {assignment.recommended_employee}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{assignment.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Priority Ranking */}
            {insights.priority_ranking?.length > 0 && (
              <div className="p-4 bg-yellow-50 border-2 border-yellow-200 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-gray-900 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-yellow-600" />
                    ترتيب الأولويات
                  </h4>
                  <Button
                    size="sm"
                    onClick={applyAutoSchedule}
                    className="bg-yellow-600 hover:bg-yellow-700"
                  >
                    تطبيق الترتيب
                  </Button>
                </div>
                <div className="space-y-2">
                  {insights.priority_ranking.slice(0, 5).map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-2 bg-white rounded">
                      <Badge className="bg-yellow-600 text-white">{idx + 1}</Badge>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.task_title}</p>
                        <p className="text-xs text-gray-600">{item.reason}</p>
                      </div>
                      <Badge variant="outline">{item.priority_score}/10</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Optimization Tips */}
            {insights.optimization_tips?.length > 0 && (
              <div className="p-4 bg-green-50 border-2 border-green-200 rounded-lg">
                <h4 className="font-bold text-green-900 mb-2">💡 توصيات التحسين</h4>
                <ul className="space-y-1">
                  {insights.optimization_tips.map((tip, idx) => (
                    <li key={idx} className="text-sm text-green-700">✓ {tip}</li>
                  ))}
                </ul>
              </div>
            )}

            <Button
              variant="outline"
              onClick={() => setInsights(null)}
              className="w-full"
            >
              تحليل جديد
            </Button>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}