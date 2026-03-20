import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, FileText, List, Lightbulb, Loader2, CheckCircle, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AIContractAnalyzer({ contract, onUpdate }) {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [activeTab, setActiveTab] = useState("summary");

  const analyzeContract = async () => {
    setLoading(true);
    try {
      const contractText = `
عنوان العقد: ${contract.title}
العميل: ${contract.client_name}
القيمة: ${contract.contract_value} ${contract.currency}
المدة: من ${contract.start_date} إلى ${contract.end_date}
الشروط: ${contract.terms || 'غير محدد'}
شروط الدفع: ${JSON.stringify(contract.payment_terms || {})}
جهات الاتصال: ${JSON.stringify(contract.contact_persons || [])}
      `;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت محلل قانوني ذكي متخصص في العقود. حلل العقد التالي:

${contractText}

قدم تحليلاً شاملاً يتضمن:
1. ملخص تنفيذي للعقد (3-4 جمل)
2. الشروط الرئيسية (النقاط الأساسية)
3. المخاطر المحتملة
4. التوصيات والبنود المقترحة لتحسين العقد
5. تقييم شامل (نقاط القوة والضعف)`,
        response_json_schema: {
          type: "object",
          properties: {
            summary: { type: "string" },
            key_terms: { 
              type: "array",
              items: { 
                type: "object",
                properties: {
                  term: { type: "string" },
                  description: { type: "string" },
                  importance: { type: "string" }
                }
              }
            },
            risks: { 
              type: "array",
              items: {
                type: "object",
                properties: {
                  risk: { type: "string" },
                  severity: { type: "string" },
                  mitigation: { type: "string" }
                }
              }
            },
            suggestions: { 
              type: "array",
              items: {
                type: "object",
                properties: {
                  clause: { type: "string" },
                  reason: { type: "string" }
                }
              }
            },
            evaluation: {
              type: "object",
              properties: {
                strengths: { type: "array", items: { type: "string" } },
                weaknesses: { type: "array", items: { type: "string" } },
                overall_score: { type: "number" }
              }
            }
          }
        }
      });

      setAnalysis(result);
    } catch (error) {
      console.error('Analysis error:', error);
      alert('حدث خطأ في التحليل');
    } finally {
      setLoading(false);
    }
  };

  const applySuggestion = (suggestion) => {
    const updatedTerms = contract.terms 
      ? `${contract.terms}\n\n${suggestion.clause}`
      : suggestion.clause;
    
    onUpdate({ ...contract, terms: updatedTerms });
  };

  return (
    <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Brain className="w-6 h-6 text-purple-600" />
            محلل العقود الذكي
          </span>
          <Button
            onClick={analyzeContract}
            disabled={loading}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                جاري التحليل...
              </>
            ) : (
              <>
                <Brain className="w-4 h-4 ml-2" />
                تحليل العقد
              </>
            )}
          </Button>
        </CardTitle>
      </CardHeader>

      {analysis && (
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-4 mb-4">
              <TabsTrigger value="summary">
                <FileText className="w-4 h-4 ml-2" />
                الملخص
              </TabsTrigger>
              <TabsTrigger value="terms">
                <List className="w-4 h-4 ml-2" />
                الشروط
              </TabsTrigger>
              <TabsTrigger value="risks">
                <AlertTriangle className="w-4 h-4 ml-2" />
                المخاطر
              </TabsTrigger>
              <TabsTrigger value="suggestions">
                <Lightbulb className="w-4 h-4 ml-2" />
                المقترحات
              </TabsTrigger>
            </TabsList>

            {/* Summary Tab */}
            <TabsContent value="summary">
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-lg border border-purple-200">
                  <h3 className="font-bold text-purple-900 mb-2 flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    ملخص تنفيذي
                  </h3>
                  <p className="text-gray-700 leading-relaxed">{analysis.summary}</p>
                </div>

                {analysis.evaluation && (
                  <div className="bg-white p-4 rounded-lg border border-purple-200">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-purple-900">التقييم الشامل</h3>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-purple-600">
                          {analysis.evaluation.overall_score}/10
                        </span>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-semibold text-green-700 mb-2">✓ نقاط القوة:</p>
                        <ul className="space-y-1">
                          {analysis.evaluation.strengths?.map((strength, i) => (
                            <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                              {strength}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-orange-700 mb-2">⚠ نقاط الضعف:</p>
                        <ul className="space-y-1">
                          {analysis.evaluation.weaknesses?.map((weakness, i) => (
                            <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                              <AlertTriangle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                              {weakness}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Key Terms Tab */}
            <TabsContent value="terms">
              <div className="space-y-3">
                {analysis.key_terms?.map((term, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="bg-white border-2 border-purple-100">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-bold text-purple-900">{term.term}</h4>
                          <Badge className={
                            term.importance === 'high' ? 'bg-red-100 text-red-700' :
                            term.importance === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-blue-100 text-blue-700'
                          }>
                            {term.importance === 'high' ? 'عالي' : 
                             term.importance === 'medium' ? 'متوسط' : 'منخفض'}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-700">{term.description}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            {/* Risks Tab */}
            <TabsContent value="risks">
              <div className="space-y-3">
                {analysis.risks?.map((risk, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="bg-white border-2 border-orange-100">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <AlertTriangle className={`w-5 h-5 flex-shrink-0 ${
                            risk.severity === 'high' ? 'text-red-600' :
                            risk.severity === 'medium' ? 'text-orange-600' :
                            'text-yellow-600'
                          }`} />
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-bold text-gray-900">{risk.risk}</h4>
                              <Badge className={
                                risk.severity === 'high' ? 'bg-red-500 text-white' :
                                risk.severity === 'medium' ? 'bg-orange-500 text-white' :
                                'bg-yellow-500 text-white'
                              }>
                                {risk.severity === 'high' ? 'خطورة عالية' : 
                                 risk.severity === 'medium' ? 'خطورة متوسطة' : 'خطورة منخفضة'}
                              </Badge>
                            </div>
                            <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                              <p className="text-xs font-semibold text-green-800 mb-1">💡 الحل المقترح:</p>
                              <p className="text-sm text-green-700">{risk.mitigation}</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            {/* Suggestions Tab */}
            <TabsContent value="suggestions">
              <div className="space-y-3">
                {analysis.suggestions?.map((suggestion, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="bg-white border-2 border-blue-100">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <Lightbulb className="w-5 h-5 text-blue-600 flex-shrink-0" />
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-900 mb-2">{suggestion.clause}</h4>
                            <p className="text-sm text-gray-700 mb-3">{suggestion.reason}</p>
                            <Button
                              size="sm"
                              onClick={() => applySuggestion(suggestion)}
                              className="bg-gradient-to-r from-blue-600 to-cyan-600"
                            >
                              <CheckCircle className="w-4 h-4 ml-2" />
                              إضافة للعقد
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      )}
    </Card>
  );
}