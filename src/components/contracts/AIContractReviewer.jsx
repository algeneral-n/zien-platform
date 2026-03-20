import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, AlertTriangle, CheckCircle, FileText, Loader2, Brain } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function AIContractReviewer({ contract, onReviewComplete }) {
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState(null);

  const analyzeContract = async () => {
    setLoading(true);
    try {
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت خبير قانوني متخصص في مراجعة العقود. قم بتحليل العقد التالي بعناية:

عنوان العقد: ${contract.title}
العميل: ${contract.client_name}
القيمة: ${contract.contract_value} ${contract.currency}
الشروط: ${contract.terms || 'غير محددة'}
تاريخ البداية: ${contract.start_date}
تاريخ النهاية: ${contract.end_date}

قم بتقديم تحليل شامل يتضمن:
1. تقييم المخاطر (عالي، متوسط، منخفض)
2. البنود الرئيسية والمهمة
3. المخاطر المحتملة والثغرات القانونية
4. التوصيات لتحسين العقد
5. البنود المفقودة التي يجب إضافتها
6. تقييم العدالة للطرفين`,
        response_json_schema: {
          type: "object",
          properties: {
            risk_level: { 
              type: "string",
              enum: ["high", "medium", "low"]
            },
            risk_score: {
              type: "number",
              description: "درجة المخاطر من 0-100"
            },
            key_clauses: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  clause: { type: "string" },
                  importance: { type: "string", enum: ["critical", "important", "moderate"] }
                }
              }
            },
            risks: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  risk: { type: "string" },
                  severity: { type: "string", enum: ["high", "medium", "low"] },
                  mitigation: { type: "string" }
                }
              }
            },
            recommendations: {
              type: "array",
              items: { type: "string" }
            },
            missing_clauses: {
              type: "array",
              items: { type: "string" }
            },
            fairness_assessment: {
              type: "string",
              description: "تقييم العدالة للطرفين"
            },
            overall_assessment: {
              type: "string",
              description: "التقييم الشامل"
            }
          }
        }
      });

      setReview(analysis);
      
      // Store review in database
      await base44.entities.Contract.update(contract.id, {
        metadata: {
          ...contract.metadata,
          ai_review: analysis,
          last_review_date: new Date().toISOString()
        }
      });

      toast.success("تم تحليل العقد بنجاح");
      if (onReviewComplete) onReviewComplete(analysis);
      
    } catch (error) {
      console.error("Error analyzing contract:", error);
      toast.error("فشل تحليل العقد");
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'high': return 'from-red-500 to-red-700';
      case 'medium': return 'from-yellow-500 to-orange-500';
      case 'low': return 'from-green-500 to-green-700';
      default: return 'from-gray-500 to-gray-700';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'high': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'medium': return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case 'low': return <Shield className="w-5 h-5 text-green-600" />;
      default: return <Shield className="w-5 h-5 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Button */}
      {!review && (
        <Card className="border-2 border-purple-200">
          <CardContent className="p-6">
            <div className="text-center">
              <Brain className="w-16 h-16 text-purple-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                المراجعة الذكية للعقود
              </h3>
              <p className="text-gray-600 mb-4">
                دع الذكاء الاصطناعي يحلل العقد ويكتشف المخاطر والثغرات
              </p>
              <Button
                onClick={analyzeContract}
                disabled={loading}
                className="bg-gradient-to-r from-purple-500 to-pink-500"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                    جاري التحليل...
                  </>
                ) : (
                  <>
                    <Brain className="w-5 h-5 ml-2" />
                    تحليل العقد بالذكاء الاصطناعي
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Review Results */}
      {review && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Risk Overview */}
          <Card className={`border-2 bg-gradient-to-r ${getRiskColor(review.risk_level)} text-white`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold mb-2">
                    مستوى المخاطر: {
                      review.risk_level === 'high' ? 'عالي' :
                      review.risk_level === 'medium' ? 'متوسط' : 'منخفض'
                    }
                  </h3>
                  <p className="text-white/90">درجة المخاطر: {review.risk_score}/100</p>
                </div>
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-4xl font-bold">{review.risk_score}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Overall Assessment */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-6 h-6 text-blue-600" />
                التقييم الشامل
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 leading-relaxed">{review.overall_assessment}</p>
            </CardContent>
          </Card>

          {/* Key Clauses */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-6 h-6 text-green-600" />
                البنود الرئيسية ({review.key_clauses?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {review.key_clauses?.map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                    <Badge className={`${
                      item.importance === 'critical' ? 'bg-red-500' :
                      item.importance === 'important' ? 'bg-yellow-500' : 'bg-blue-500'
                    } text-white`}>
                      {item.importance === 'critical' ? 'حرج' :
                       item.importance === 'important' ? 'مهم' : 'متوسط'}
                    </Badge>
                    <p className="flex-1 text-sm text-gray-700">{item.clause}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Risks */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                المخاطر المكتشفة ({review.risks?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {review.risks?.map((risk, i) => (
                  <div key={i} className="border-l-4 border-red-500 pl-4 py-2">
                    <div className="flex items-start gap-2 mb-2">
                      {getSeverityIcon(risk.severity)}
                      <h4 className="font-bold text-gray-900">{risk.risk}</h4>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      <strong>التخفيف:</strong> {risk.mitigation}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Missing Clauses */}
          {review.missing_clauses?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-6 h-6 text-orange-600" />
                  بنود مفقودة يُنصح بإضافتها ({review.missing_clauses.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {review.missing_clauses.map((clause, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <span className="text-orange-600 font-bold">•</span>
                      {clause}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-6 h-6 text-blue-600" />
                التوصيات ({review.recommendations?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {review.recommendations?.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-blue-600 font-bold">✓</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Fairness Assessment */}
          <Card className="border-2 border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-6 h-6 text-purple-600" />
                تقييم العدالة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">{review.fairness_assessment}</p>
            </CardContent>
          </Card>

          {/* Re-analyze Button */}
          <Button
            onClick={analyzeContract}
            disabled={loading}
            variant="outline"
            className="w-full"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                جاري إعادة التحليل...
              </>
            ) : (
              <>
                <Brain className="w-5 h-5 ml-2" />
                إعادة تحليل العقد
              </>
            )}
          </Button>
        </motion.div>
      )}
    </div>
  );
}