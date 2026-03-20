import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Check, ArrowRight, Lightbulb, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AIOnboardingWizard({ user }) {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tips, setTips] = useState([]);

  useEffect(() => {
    loadProgress();
  }, [user]);

  const loadProgress = async () => {
    setLoading(true);
    try {
      let userProgress = await base44.entities.OnboardingProgress.filter({ 
        user_email: user.email 
      });

      if (userProgress.length === 0) {
        // Create personalized onboarding
        const aiAnalysis = await base44.integrations.Core.InvokeLLM({
          prompt: `أنشئ مسار onboarding مخصص لمستخدم جديد:
الدور: ${user.role}
الشركة: شركة صغيرة

حدد:
1. نوع الشركة المتوقع (small_business/enterprise/freelancer/agency)
2. الخطوات المطلوبة بالترتيب (مصفوفة من 5-7 خطوات)
3. نصائح مخصصة (مصفوفة من 3-5 نصائح)`,
          response_json_schema: {
            type: "object",
            properties: {
              company_type: { type: "string" },
              steps: { type: "array", items: { type: "string" } },
              tips: { type: "array", items: { type: "string" } }
            }
          }
        });

        userProgress = await base44.entities.OnboardingProgress.create({
          user_email: user.email,
          company_type: aiAnalysis.company_type,
          user_role: user.role,
          current_step: aiAnalysis.steps[0],
          personalized_tips: aiAnalysis.tips,
          completion_percentage: 0
        });

        setProgress(userProgress);
        setTips(aiAnalysis.tips);
      } else {
        setProgress(userProgress[0]);
        setTips(userProgress[0].personalized_tips || []);
        await detectIssues(userProgress[0]);
      }
    } catch (error) {
      console.error('Onboarding load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const detectIssues = async (progressData) => {
    try {
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `حلل تقدم المستخدم واكتشف المشاكل:
الخطوات المكتملة: ${progressData.completed_steps?.join(', ') || 'لا شيء'}
الخطوة الحالية: ${progressData.current_step}
نسبة الإنجاز: ${progressData.completion_percentage}%

هل هناك مشاكل؟ اقترح حلول.`,
        response_json_schema: {
          type: "object",
          properties: {
            issues: { 
              type: "array", 
              items: {
                type: "object",
                properties: {
                  issue: { type: "string" },
                  solution: { type: "string" }
                }
              }
            }
          }
        }
      });

      if (analysis.issues.length > 0) {
        await base44.entities.OnboardingProgress.update(progressData.id, {
          issues_detected: analysis.issues
        });
        setProgress({ ...progressData, issues_detected: analysis.issues });
      }
    } catch (error) {
      console.error('Issue detection error:', error);
    }
  };

  const completeStep = async (step) => {
    const newCompleted = [...(progress.completed_steps || []), step];
    const percentage = (newCompleted.length / 7) * 100;

    await base44.entities.OnboardingProgress.update(progress.id, {
      completed_steps: newCompleted,
      completion_percentage: percentage
    });

    loadProgress();
  };

  if (loading) return <div className="text-center py-8">جاري التحميل...</div>;
  if (!progress || progress.completion_percentage >= 100) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
      >
        <Card className="border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-purple-600" />
                مرحباً! دعنا نبدأ 🎉
              </CardTitle>
              <Badge className="bg-purple-100 text-purple-700">
                {progress.completion_percentage.toFixed(0)}%
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={progress.completion_percentage} className="h-3" />

            {/* Current Step */}
            <div className="bg-white p-4 rounded-lg border-2 border-purple-300">
              <p className="text-sm text-gray-600 mb-2">الخطوة الحالية:</p>
              <p className="font-semibold text-gray-900 mb-3">{progress.current_step}</p>
              <Button onClick={() => completeStep(progress.current_step)} className="bg-purple-600">
                <Check className="w-4 h-4 ml-2" />
                أكملت هذه الخطوة
              </Button>
            </div>

            {/* AI Tips */}
            {tips.length > 0 && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <p className="text-sm font-semibold text-blue-800 mb-2 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4" />
                  نصائح ذكية لك:
                </p>
                <ul className="space-y-1">
                  {tips.slice(0, 3).map((tip, i) => (
                    <li key={i} className="text-sm text-blue-700">• {tip}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Issues Detected */}
            {progress.issues_detected?.length > 0 && (
              <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                <p className="text-sm font-semibold text-orange-800 mb-2 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  نصائح لتحسين تجربتك:
                </p>
                {progress.issues_detected.map((issue, i) => (
                  <div key={i} className="mb-2">
                    <p className="text-sm text-orange-700 font-semibold">⚠️ {issue.issue}</p>
                    <p className="text-xs text-orange-600 mt-1">✅ {issue.solution}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}