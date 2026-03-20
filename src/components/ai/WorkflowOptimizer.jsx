import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Zap, Sparkles, Loader2, TrendingUp, AlertCircle, CheckCircle, Lightbulb } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function WorkflowOptimizer({ currentLanguage = 'ar' }) {
  const [analyzing, setAnalyzing] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [appliedSuggestions, setAppliedSuggestions] = useState([]);

  const t = (ar, en) => currentLanguage === 'ar' ? ar : en;

  const analyzeWorkflow = async () => {
    setAnalyzing(true);
    try {
      const user = await base44.auth.me();
      
      // Fetch user's recent activity
      const [tasks, projects, invoices, contracts] = await Promise.all([
        base44.entities.Task.filter({ created_by: user.email }, '-created_date', 50).catch(() => []),
        base44.entities.Project.filter({ created_by: user.email }, '-created_date', 20).catch(() => []),
        base44.entities.Invoice.filter({ created_by: user.email }, '-created_date', 20).catch(() => []),
        base44.entities.Contract.filter({ created_by: user.email }, '-created_date', 20).catch(() => [])
      ]);

      const prompt = currentLanguage === 'ar'
        ? `قم بتحليل بيانات العمل التالية واقترح تحسينات لسير العمل:

المهام: ${tasks.length} مهمة
- مكتملة: ${tasks.filter(t => t.status === 'completed' || t.status === 'مكتمل').length}
- قيد التنفيذ: ${tasks.filter(t => t.status === 'in_progress' || t.status === 'قيد التنفيذ').length}
- متأخرة: ${tasks.filter(t => t.due_date && new Date(t.due_date) < new Date()).length}

المشاريع: ${projects.length} مشروع
الفواتير: ${invoices.length} فاتورة
العقود: ${contracts.length} عقد

قدم 5 اقتراحات عملية محددة لتحسين الإنتاجية والكفاءة.`
        : `Analyze the following work data and suggest workflow improvements:

Tasks: ${tasks.length} tasks
- Completed: ${tasks.filter(t => t.status === 'completed').length}
- In Progress: ${tasks.filter(t => t.status === 'in_progress').length}
- Overdue: ${tasks.filter(t => t.due_date && new Date(t.due_date) < new Date()).length}

Projects: ${projects.length} projects
Invoices: ${invoices.length} invoices
Contracts: ${contracts.length} contracts

Provide 5 specific actionable suggestions to improve productivity and efficiency.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            suggestions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  impact: { 
                    type: "string", 
                    enum: ["high", "medium", "low"],
                    description: "Expected impact level"
                  },
                  category: { 
                    type: "string",
                    enum: ["automation", "organization", "communication", "time_management", "prioritization"],
                    description: "Suggestion category"
                  },
                  action_steps: {
                    type: "array",
                    items: { type: "string" },
                    description: "Steps to implement"
                  }
                }
              }
            }
          }
        }
      });

      setSuggestions(result.suggestions || []);
      toast.success(t('تم تحليل سير العمل', 'Workflow analyzed'));
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error(t('فشل التحليل', 'Analysis failed'));
    } finally {
      setAnalyzing(false);
    }
  };

  const applySuggestion = (index) => {
    setAppliedSuggestions([...appliedSuggestions, index]);
    toast.success(t('تم تطبيق الاقتراح', 'Suggestion applied'));
  };

  const getCategoryIcon = (category) => {
    const icons = {
      automation: Zap,
      organization: CheckCircle,
      communication: Mail,
      time_management: TrendingUp,
      prioritization: AlertCircle
    };
    return icons[category] || Lightbulb;
  };

  const getCategoryColor = (category) => {
    const colors = {
      automation: 'from-purple-500 to-pink-500',
      organization: 'from-blue-500 to-cyan-500',
      communication: 'from-green-500 to-emerald-500',
      time_management: 'from-orange-500 to-amber-500',
      prioritization: 'from-red-500 to-rose-500'
    };
    return colors[category] || 'from-gray-500 to-slate-500';
  };

  const getImpactBadge = (impact) => {
    const badges = {
      high: { text: t('تأثير عالي', 'High Impact'), className: 'bg-red-100 text-red-700' },
      medium: { text: t('تأثير متوسط', 'Medium Impact'), className: 'bg-yellow-100 text-yellow-700' },
      low: { text: t('تأثير منخفض', 'Low Impact'), className: 'bg-blue-100 text-blue-700' }
    };
    return badges[impact] || badges.medium;
  };

  return (
    <Card className="border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-purple-900">
          <Zap className="w-6 h-6 text-purple-600" />
          {t('محسّن سير العمل الذكي', 'Smart Workflow Optimizer')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-200">
          <p className="text-sm text-gray-700">
            {t(
              'سأقوم بتحليل نشاطك الأخير واقتراح طرق لتحسين الإنتاجية والكفاءة',
              'I will analyze your recent activity and suggest ways to improve productivity and efficiency'
            )}
          </p>
        </div>

        <Button
          onClick={analyzeWorkflow}
          disabled={analyzing}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-600"
        >
          {analyzing ? (
            <>
              <Loader2 className="w-5 h-5 ml-2 animate-spin" />
              {t('جاري التحليل...', 'Analyzing...')}
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 ml-2" />
              {t('تحليل وتحسين', 'Analyze & Optimize')}
            </>
          )}
        </Button>

        {suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3 pt-4 border-t"
          >
            <h4 className="font-bold text-gray-900">{t('اقتراحات التحسين', 'Optimization Suggestions')}</h4>
            
            <AnimatePresence>
              {suggestions.map((suggestion, index) => {
                const CategoryIcon = getCategoryIcon(suggestion.category);
                const impactBadge = getImpactBadge(suggestion.impact);
                const isApplied = appliedSuggestions.includes(index);

                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`bg-white rounded-lg p-4 border-2 ${
                      isApplied ? 'border-green-300 bg-green-50' : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 bg-gradient-to-br ${getCategoryColor(suggestion.category)} rounded-lg flex items-center justify-center flex-shrink-0`}>
                        <CategoryIcon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-bold text-gray-900">{suggestion.title}</h5>
                          <Badge className={impactBadge.className}>
                            {impactBadge.text}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-700 mb-3">{suggestion.description}</p>
                        
                        {suggestion.action_steps && suggestion.action_steps.length > 0 && (
                          <div className="bg-gray-50 rounded-lg p-3 mb-3">
                            <p className="text-xs font-semibold text-gray-600 mb-2">
                              {t('خطوات التطبيق', 'Implementation Steps')}:
                            </p>
                            <ul className="space-y-1">
                              {suggestion.action_steps.map((step, i) => (
                                <li key={i} className="text-xs text-gray-700 flex items-start gap-2">
                                  <span className="text-purple-600">{i + 1}.</span>
                                  {step}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <Button
                          size="sm"
                          onClick={() => applySuggestion(index)}
                          disabled={isApplied}
                          variant={isApplied ? "outline" : "default"}
                          className={isApplied ? "bg-green-50 text-green-700" : "bg-purple-600"}
                        >
                          {isApplied ? (
                            <>
                              <CheckCircle className="w-4 h-4 ml-2" />
                              {t('تم التطبيق', 'Applied')}
                            </>
                          ) : (
                            <>
                              <Zap className="w-4 h-4 ml-2" />
                              {t('تطبيق', 'Apply')}
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}