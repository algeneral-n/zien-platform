import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, Users, TrendingUp, Award, AlertCircle, BookOpen } from "lucide-react";
import { motion } from "framer-motion";

export default function RAREHRAnalyzer({ employees, attendance, salaries }) {
  const [analyzing, setAnalyzing] = useState(false);
  const [insights, setInsights] = useState(null);

  const analyzeWithRARE = async () => {
    setAnalyzing(true);
    try {
      const employeeSummary = employees.map(e => ({
        name: e.name,
        position: e.position,
        department: e.department,
        skills: e.skills,
        hire_date: e.hire_date,
        performance_score: e.performance_score || 0
      }));

      const attendanceSummary = attendance.reduce((acc, a) => {
        if (!acc[a.employee_id]) {
          acc[a.employee_id] = { present: 0, absent: 0, late: 0 };
        }
        if (a.status === "present") acc[a.employee_id].present++;
        if (a.status === "absent") acc[a.employee_id].absent++;
        if (a.status === "late") acc[a.employee_id].late++;
        return acc;
      }, {});

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت RARE AI - محلل موارد بشرية ذكي. حلل هذه البيانات:

الموظفون (${employees.length}):
${JSON.stringify(employeeSummary, null, 2)}

إحصائيات الحضور:
${JSON.stringify(attendanceSummary, null, 2)}

الرواتب (${salaries.length}):
إجمالي: ${salaries.reduce((sum, s) => sum + (s.net_salary || 0), 0)} درهم

قدم تحليل شامل:
1. التنبؤ بأداء كل موظف (0-100) مع السبب
2. خطط تدريب مخصصة لكل موظف (3 مهارات محددة)
3. تحديد المرشحين للترقية مع المبررات
4. تحذيرات من المخاطر (غيابات متكررة، أداء منخفض)
5. توصيات لتحسين بيئة العمل
6. تحليل تنافسية الرواتب`,
        response_json_schema: {
          type: "object",
          properties: {
            performance_predictions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  employee_name: { type: "string" },
                  predicted_score: { type: "number" },
                  trend: { type: "string" },
                  reasoning: { type: "string" }
                }
              }
            },
            training_plans: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  employee_name: { type: "string" },
                  skills_to_develop: {
                    type: "array",
                    items: { type: "string" }
                  },
                  priority: { type: "string" },
                  estimated_duration: { type: "string" }
                }
              }
            },
            promotion_candidates: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  employee_name: { type: "string" },
                  readiness_score: { type: "number" },
                  justification: { type: "string" }
                }
              }
            },
            risk_alerts: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  employee_name: { type: "string" },
                  risk_type: { type: "string" },
                  severity: { type: "string" },
                  recommendation: { type: "string" }
                }
              }
            },
            workplace_improvements: {
              type: "array",
              items: { type: "string" }
            },
            salary_analysis: {
              type: "object",
              properties: {
                competitiveness: { type: "string" },
                concerns: {
                  type: "array",
                  items: { type: "string" }
                }
              }
            }
          }
        }
      });

      setInsights(result);
    } catch (error) {
      console.error("Error analyzing HR data:", error);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <Card className="border-2 border-purple-300 bg-gradient-to-br from-purple-50 to-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-lg flex items-center justify-center">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">RARE HR Intelligence</h3>
            <p className="text-sm text-gray-600">تحليلات تنبؤية وخطط تطوير مخصصة</p>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!insights ? (
          <div className="text-center py-8">
            <Button
              onClick={analyzeWithRARE}
              disabled={analyzing}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-8"
            >
              {analyzing ? (
                <>
                  <Brain className="w-5 h-5 ml-2 animate-spin" />
                  جاري التحليل العميق...
                </>
              ) : (
                <>
                  <TrendingUp className="w-5 h-5 ml-2" />
                  تحليل الموارد البشرية بالذكاء الاصطناعي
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
            {/* Risk Alerts */}
            {insights.risk_alerts?.length > 0 && (
              <div className="p-4 bg-red-50 border-2 border-red-200 rounded-lg">
                <h4 className="font-bold text-red-900 mb-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  تحذيرات المخاطر
                </h4>
                <div className="space-y-2">
                  {insights.risk_alerts.map((alert, idx) => (
                    <div key={idx} className="p-3 bg-white rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm">{alert.employee_name}</span>
                        <Badge className={
                          alert.severity === "high" ? "bg-red-600" :
                          alert.severity === "medium" ? "bg-orange-500" : "bg-yellow-500"
                        }>
                          {alert.risk_type}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600">{alert.recommendation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Performance Predictions */}
            {insights.performance_predictions?.length > 0 && (
              <div className="p-4 bg-cyan-50 border-2 border-cyan-200 rounded-lg">
                <h4 className="font-bold text-cyan-900 mb-3 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  التنبؤ بالأداء
                </h4>
                <div className="space-y-2">
                  {insights.performance_predictions.map((pred, idx) => (
                    <div key={idx} className="p-3 bg-white rounded-lg flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{pred.employee_name}</p>
                        <p className="text-xs text-gray-600">{pred.reasoning}</p>
                      </div>
                      <div className="text-center">
                        <Badge className={
                          pred.predicted_score >= 80 ? "bg-green-600" :
                          pred.predicted_score >= 60 ? "bg-yellow-600" : "bg-red-600"
                        }>
                          {pred.predicted_score}%
                        </Badge>
                        <p className="text-xs text-gray-500 mt-1">{pred.trend}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Training Plans */}
            {insights.training_plans?.length > 0 && (
              <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
                <h4 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  خطط التدريب المخصصة
                </h4>
                <div className="space-y-2">
                  {insights.training_plans.map((plan, idx) => (
                    <div key={idx} className="p-3 bg-white rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">{plan.employee_name}</span>
                        <Badge variant="outline">{plan.estimated_duration}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {plan.skills_to_develop.map((skill, sidx) => (
                          <Badge key={sidx} className="bg-blue-100 text-blue-700 text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Promotion Candidates */}
            {insights.promotion_candidates?.length > 0 && (
              <div className="p-4 bg-green-50 border-2 border-green-200 rounded-lg">
                <h4 className="font-bold text-green-900 mb-3 flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  مرشحون للترقية
                </h4>
                <div className="space-y-2">
                  {insights.promotion_candidates.map((candidate, idx) => (
                    <div key={idx} className="p-3 bg-white rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm">{candidate.employee_name}</span>
                        <Badge className="bg-green-600">
                          {candidate.readiness_score}% Ready
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600">{candidate.justification}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Workplace Improvements */}
            {insights.workplace_improvements?.length > 0 && (
              <div className="p-4 bg-yellow-50 border-2 border-yellow-200 rounded-lg">
                <h4 className="font-bold text-yellow-900 mb-2">💡 تحسينات بيئة العمل</h4>
                <ul className="space-y-1">
                  {insights.workplace_improvements.map((tip, idx) => (
                    <li key={idx} className="text-sm text-yellow-700">✓ {tip}</li>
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