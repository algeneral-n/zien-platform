import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle2, Circle, Play, X, ChevronRight,
  FileText, Users, CreditCard, Settings, Sparkles,
  Video, BookOpen, Zap, Target, Award, ArrowRight,
  Clock, TrendingUp, Brain
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createPageUrl } from "../../utils";
import AIOnboardingAssessment from "./AIOnboardingAssessment";
import ActivityTracker from "../rare/ActivityTracker";

export default function ImprovedOnboarding({ user }) {
  const [onboardingData, setOnboardingData] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [showTour, setShowTour] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [showCelebration, setShowCelebration] = useState(false);
  const [aiAssessment, setAiAssessment] = useState(null);
  const [personalizedTour, setPersonalizedTour] = useState(null);
  const [showAssessment, setShowAssessment] = useState(false);

  const onboardingSteps = [
    {
      id: "welcome",
      title: "مرحباً في ZIEN! 🎉",
      description: "دعنا نبدأ رحلتك نحو إدارة أعمال أكثر كفاءة",
      icon: Sparkles,
      action: "ابدأ الآن",
      estimatedTime: "دقيقة واحدة",
      videoUrl: "https://www.youtube.com/watch?v=example1"
    },
    {
      id: "complete_profile",
      title: "أكمل ملفك الشخصي",
      description: "أضف معلومات شركتك وشعارك",
      icon: Users,
      page: "Settings",
      action: "إعداد الملف",
      estimatedTime: "3 دقائق",
      tips: [
        "أضف شعار شركتك لتظهر في الفواتير",
        "املأ معلومات الاتصال الكاملة",
        "حدد العملة الافتراضية"
      ]
    },
    {
      id: "create_first_invoice",
      title: "أنشئ أول فاتورة",
      description: "جرب إنشاء فاتورة احترافية",
      icon: FileText,
      page: "Invoices",
      action: "إنشاء فاتورة",
      estimatedTime: "5 دقائق",
      tips: [
        "اختر قالباً جميلاً",
        "أضف بنود الفاتورة",
        "احفظ أو أرسل مباشرة"
      ]
    },
    {
      id: "setup_payment",
      title: "إعداد المدفوعات",
      description: "اربط حسابك البنكي أو بوابة الدفع",
      icon: CreditCard,
      page: "Payments",
      action: "إعداد المدفوعات",
      estimatedTime: "5 دقائق",
      tips: [
        "ادعم عدة طرق دفع",
        "تتبع المدفوعات تلقائياً",
        "أرسل تذكيرات تلقائية"
      ]
    },
    {
      id: "explore_ai",
      title: "اكتشف قوة الذكاء الاصطناعي",
      description: "جرب المساعد الذكي RARE",
      icon: Sparkles,
      page: "AIAssistant",
      action: "جرب الآن",
      estimatedTime: "3 دقائق",
      tips: [
        "اسأل عن أي شيء",
        "احصل على تقارير فورية",
        "توقعات وتحليلات ذكية"
      ]
    },
    {
      id: "invite_team",
      title: "ادع فريقك",
      description: "أضف أعضاء فريقك للعمل معاً",
      icon: Users,
      page: "CompanyUsers",
      action: "دعوة الفريق",
      estimatedTime: "2 دقيقة",
      tips: [
        "حدد الصلاحيات لكل عضو",
        "تعاون في الوقت الفعلي",
        "تتبع نشاط الفريق"
      ]
    }
  ];

  useEffect(() => {
    if (user) {
      loadOnboardingProgress();
      performAIAssessment();
    }
  }, [user]);

  const loadOnboardingProgress = async () => {
    if (!user) return;
    
    try {
      const userData = await base44.auth.me();
      const progress = userData.onboarding_progress || [];
      const completed = userData.onboarding_completed || false;
      
      setCompletedSteps(progress);
      
      if (!completed && progress.length === 0) {
        setShowAssessment(true);
      }
    } catch (error) {
      console.error("Error loading onboarding:", error);
    }
  };

  const performAIAssessment = async () => {
    if (!user?.email) return;
    
    try {
      const activity = await ActivityTracker.getActivitySummary(user.email, 1);
      const result = await AIOnboardingAssessment.assessUser(user, activity);
      
      if (result.success) {
        setAiAssessment(result.assessment);
        const tour = await AIOnboardingAssessment.generatePersonalizedTour(result.assessment);
        setPersonalizedTour(tour);
      }
    } catch (error) {
      console.error('AI Assessment error:', error);
    }
  };

  const completeStep = async (stepId) => {
    if (completedSteps.includes(stepId)) return;

    const newCompletedSteps = [...completedSteps, stepId];
    setCompletedSteps(newCompletedSteps);
    
    await ActivityTracker.trackAction('onboarding_step_completed', { stepId });

    try {
      await base44.auth.updateMe({
        onboarding_progress: newCompletedSteps,
        onboarding_completed: newCompletedSteps.length >= onboardingSteps.length
      });

      if (newCompletedSteps.length >= onboardingSteps.length) {
        setShowCelebration(true);
        setTimeout(() => {
          setShowTour(false);
        }, 3000);
      }
    } catch (error) {
      console.error("Error updating progress:", error);
    }
  };

  const skipOnboarding = async () => {
    try {
      await base44.auth.updateMe({
        onboarding_completed: true,
        onboarding_skipped: true
      });
      setShowTour(false);
    } catch (error) {
      console.error("Error skipping onboarding:", error);
    }
  };

  if (!user || user?.onboarding_completed) return null;

  const progressPercentage = (completedSteps.length / onboardingSteps.length) * 100;

  return (
    <>
      {/* AI Assessment Dialog */}
      <AnimatePresence>
        {showAssessment && aiAssessment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-8"
            >
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Brain className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">🎯 مسار تعلم مخصص لك</h2>
                <p className="text-gray-600">قمنا بتحليل احتياجاتك وإنشاء برنامج تدريب شخصي</p>
              </div>

              <div className="space-y-4 mb-6">
                <div className="p-4 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-xl">
                  <p className="text-sm text-gray-600 mb-1">نوع المستخدم</p>
                  <p className="font-bold text-gray-900">{aiAssessment.user_type}</p>
                </div>

                <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
                  <p className="text-sm text-gray-600 mb-2">الميزات الموصى بها</p>
                  <div className="flex flex-wrap gap-2">
                    {aiAssessment.recommended_features?.map((feature, i) => (
                      <Badge key={i} className="bg-purple-100 text-purple-700">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
                  <p className="text-sm text-gray-600 mb-2">الإجراءات ذات الأولوية</p>
                  <ul className="space-y-1">
                    {aiAssessment.priority_actions?.map((action, i) => (
                      <li key={i} className="text-sm text-gray-700 flex items-center gap-2">
                        <Target className="w-4 h-4 text-green-600" />
                        {action}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => {
                    setShowAssessment(false);
                    setShowTour(true);
                  }}
                  className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600"
                >
                  ابدأ الجولة المخصصة
                </Button>
                <Button
                  onClick={() => setShowAssessment(false)}
                  variant="outline"
                  className="flex-1"
                >
                  تخطي
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Celebration Modal */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              transition={{ type: "spring", duration: 0.8 }}
              className="bg-white rounded-3xl p-12 text-center max-w-md shadow-2xl"
            >
              <div className="w-32 h-32 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                <Award className="w-20 h-20 text-white" />
              </div>
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                مبروك! 🎉
              </h2>
              <p className="text-xl text-gray-600 mb-6">
                لقد أكملت جميع خطوات التأهيل بنجاح!
              </p>
              <div className="flex gap-3">
                <Button
                  onClick={() => window.location.reload()}
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600"
                >
                  ابدأ استخدام المنصة
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <Card className="bg-gradient-to-r from-blue-50 via-cyan-50 to-teal-50 border-2 border-blue-200 shadow-xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Target className="w-7 h-7" />
                </div>
                <div>
                  <CardTitle className="text-2xl">رحلة البداية</CardTitle>
                  <p className="text-sm text-white/90 mt-1">
                    {completedSteps.length} من {onboardingSteps.length} مكتملة
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={skipOnboarding}
                className="text-white hover:bg-white/20"
              >
                تخطي
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700">
                  التقدم الإجمالي
                </span>
                <span className="text-sm font-bold text-blue-600">
                  {Math.round(progressPercentage)}%
                </span>
              </div>
              <Progress value={progressPercentage} className="h-3" />
              
              {progressPercentage > 0 && progressPercentage < 100 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 mt-3 text-xs text-gray-600"
                >
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span>أداء رائع! استمر 💪</span>
                </motion.div>
              )}
            </div>

            {/* Steps Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {onboardingSteps.map((step, index) => {
                const Icon = step.icon;
                const isCompleted = completedSteps.includes(step.id);
                const isCurrent = index === currentStep && !isCompleted;

                return (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`relative p-5 rounded-2xl border-2 transition-all ${
                      isCompleted
                        ? 'bg-green-50 border-green-300'
                        : isCurrent
                        ? 'bg-blue-50 border-blue-400 shadow-lg shadow-blue-200'
                        : 'bg-white border-gray-200 opacity-75'
                    }`}
                  >
                    {isCurrent && (
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="absolute -top-2 -right-2"
                      >
                        <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
                          <Zap className="w-3 h-3 ml-1" />
                          التالي
                        </Badge>
                      </motion.div>
                    )}

                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        isCompleted
                          ? 'bg-green-500'
                          : isCurrent
                          ? 'bg-gradient-to-r from-blue-600 to-cyan-600'
                          : 'bg-gray-300'
                      }`}>
                        {isCompleted ? (
                          <CheckCircle2 className="w-7 h-7 text-white" />
                        ) : (
                          <Icon className="w-7 h-7 text-white" />
                        )}
                      </div>

                      <div className="flex-1">
                        <h4 className={`font-bold mb-1 ${
                          isCompleted ? 'text-green-900' : 
                          isCurrent ? 'text-blue-900' : 
                          'text-gray-600'
                        }`}>
                          {step.title}
                        </h4>
                        <p className="text-sm text-gray-600 mb-3">
                          {step.description}
                        </p>

                        {step.estimatedTime && (
                          <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                            <Clock className="w-3 h-3" />
                            {step.estimatedTime}
                          </div>
                        )}

                        {!isCompleted && step.tips && (
                          <div className="bg-white/50 rounded-lg p-3 mb-3">
                            <p className="text-xs font-semibold text-gray-700 mb-2">💡 نصائح:</p>
                            <ul className="text-xs text-gray-600 space-y-1">
                              {step.tips.map((tip, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="text-blue-600">•</span>
                                  {tip}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {!isCompleted && (
                          <div className="flex gap-2">
                            {step.page ? (
                              <Button
                                size="sm"
                                onClick={() => {
                                  window.location.href = createPageUrl(step.page);
                                  completeStep(step.id);
                                }}
                                className={`${
                                  isCurrent
                                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700'
                                    : 'bg-gray-400 hover:bg-gray-500'
                                }`}
                              >
                                <Play className="w-4 h-4 ml-1" />
                                {step.action}
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                onClick={() => {
                                  completeStep(step.id);
                                  if (index < onboardingSteps.length - 1) {
                                    setCurrentStep(index + 1);
                                  }
                                }}
                                className="bg-gradient-to-r from-green-600 to-emerald-600"
                              >
                                <CheckCircle2 className="w-4 h-4 ml-1" />
                                تم
                              </Button>
                            )}
                            {step.videoUrl && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => window.open(step.videoUrl, '_blank')}
                              >
                                <Video className="w-4 h-4 ml-1" />
                                شرح
                              </Button>
                            )}
                          </div>
                        )}

                        {isCompleted && (
                          <Badge className="bg-green-100 text-green-700">
                            <CheckCircle2 className="w-3 h-3 ml-1" />
                            مكتمل
                          </Badge>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Help Section */}
            <div className="mt-6 p-4 bg-purple-50 border-2 border-purple-200 rounded-xl">
              <div className="flex items-center gap-3">
                <BookOpen className="w-6 h-6 text-purple-600" />
                <div className="flex-1">
                  <h4 className="font-bold text-purple-900 mb-1">
                    تحتاج مساعدة؟
                  </h4>
                  <p className="text-sm text-purple-700">
                    استخدم المساعد الذكي أو تصفح مركز المساعدة
                  </p>
                </div>
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-purple-600 to-pink-600"
                  onClick={() => window.location.href = createPageUrl("AIAssistant")}
                >
                  <Sparkles className="w-4 h-4 ml-1" />
                  مساعدة
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </>
  );
}