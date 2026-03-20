import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  Building2, 
  FileText, 
  CreditCard,
  Bot,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function UserOnboarding({ user }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);

  useEffect(() => {
    checkOnboardingStatus();
  }, [user]);

  const checkOnboardingStatus = () => {
    const hasSeenOnboarding = localStorage.getItem('onboarding_completed');
    
    if (!hasSeenOnboarding && user) {
      setShowOnboarding(true);
    }
  };

  const completeOnboarding = () => {
    localStorage.setItem('onboarding_completed', 'true');
    setShowOnboarding(false);
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCompletedSteps([...completedSteps, steps[currentStep].id]);
      setCurrentStep(currentStep + 1);
    } else {
      completeOnboarding();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const skipOnboarding = () => {
    completeOnboarding();
  };

  const steps = [
    {
      id: 1,
      title: "مرحباً في ZIEN PLATFORM! 🎉",
      description: "منصتك الشاملة لإدارة الأعمال بذكاء AI",
      icon: Sparkles,
      color: "from-purple-500 to-pink-600",
      content: (
        <div className="space-y-4 text-center">
          <div className="w-20 h-20 mx-auto bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            أهلاً {user?.full_name || 'بك'}!
          </h3>
          <p className="text-gray-600">
            دعنا نساعدك في البداية بجولة سريعة (دقيقة واحدة فقط)
          </p>
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4">
            <p className="text-sm text-gray-700">
              ✨ <strong>4 خطوات بسيطة</strong> لتبدأ استخدام المنصة بكفاءة
            </p>
          </div>
        </div>
      )
    },
    {
      id: 2,
      title: "إضافة شركتك الأولى",
      description: "ابدأ بتسجيل معلومات شركتك",
      icon: Building2,
      color: "from-[#00B4D8] to-[#0077B6]",
      content: (
        <div className="space-y-4">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-2xl flex items-center justify-center">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h4 className="font-bold text-lg text-center">سجّل شركتك</h4>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-600" />
              اذهب إلى صفحة <strong>"الشركات"</strong> من القائمة
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-600" />
              اضغط على <strong>"إضافة شركة جديدة"</strong>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-600" />
              املأ البيانات الأساسية (الاسم، البريد، الهاتف)
            </li>
          </ul>
          <Button
            onClick={() => {
              window.location.href = '/Companies';
              completeOnboarding();
            }}
            className="w-full bg-gradient-to-r from-[#00B4D8] to-[#0077B6]"
          >
            انتقل إلى الشركات
            <ArrowLeft className="w-4 h-4 mr-2" />
          </Button>
        </div>
      )
    },
    {
      id: 3,
      title: "أنشئ فاتورتك الأولى",
      description: "جرّب نظام الفواتير الذكي",
      icon: FileText,
      color: "from-blue-500 to-cyan-600",
      content: (
        <div className="space-y-4">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h4 className="font-bold text-lg text-center">فواتير احترافية بثوانٍ</h4>
          <div className="bg-blue-50 rounded-xl p-4 text-sm space-y-2">
            <p className="font-semibold text-blue-900">🎯 طريقتان لإنشاء الفواتير:</p>
            <div className="space-y-1 text-gray-700">
              <p>1️⃣ <strong>يدوياً:</strong> املأ النموذج بسهولة</p>
              <p>2️⃣ <strong>AI ذكي:</strong> ارفع صورة/PDF وسيحلله تلقائياً!</p>
            </div>
          </div>
          <Button
            onClick={() => {
              window.location.href = '/Invoices';
              completeOnboarding();
            }}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-600"
          >
            جرّب الآن
            <ArrowLeft className="w-4 h-4 mr-2" />
          </Button>
        </div>
      )
    },
    {
      id: 4,
      title: "استكشف RARE المساعد الذكي",
      description: "مساعدك الشخصي بتقنية AI متقدمة",
      icon: Bot,
      color: "from-green-500 to-emerald-600",
      content: (
        <div className="space-y-4">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center">
            <Bot className="w-8 h-8 text-white" />
          </div>
          <h4 className="font-bold text-lg text-center">RARE - عقلك الرقمي</h4>
          <div className="space-y-2 text-sm">
            <div className="bg-green-50 rounded-xl p-3">
              <p className="font-semibold text-green-900 mb-1">🤖 ماذا يفعل RARE؟</p>
              <ul className="space-y-1 text-gray-700">
                <li>✓ يحلل بياناتك ويعطيك رؤى ذكية</li>
                <li>✓ يجيب على أسئلتك عن الفواتير والعقود</li>
                <li>✓ ينفذ مهام تلقائية (تذكير، تقارير...)</li>
                <li>✓ يدعم الأوامر الصوتية بـ 10+ لغات</li>
              </ul>
            </div>
          </div>
          <Button
            onClick={() => {
              window.location.href = '/AIAssistant';
              completeOnboarding();
            }}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600"
          >
            ابدأ الدردشة مع RARE
            <ArrowLeft className="w-4 h-4 mr-2" />
          </Button>
        </div>
      )
    },
    {
      id: 5,
      title: "أنت جاهز! 🎊",
      description: "ابدأ الآن في إدارة أعمالك باحترافية",
      icon: Check,
      color: "from-orange-500 to-red-600",
      content: (
        <div className="space-y-4 text-center">
          <div className="w-20 h-20 mx-auto bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center">
            <Check className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            كل شيء جاهز! 🚀
          </h3>
          <p className="text-gray-600">
            لديك الآن كل ما تحتاجه لإدارة أعمالك
          </p>
          <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 space-y-2">
            <p className="font-semibold text-gray-900">💡 نصيحة أخيرة:</p>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>🎙️ زر RARE العائم (أسفل اليسار) للمساعدة السريعة</li>
              <li>🌐 قائمة اللغات: غيّر اللغة في أي وقت</li>
              <li>💳 صفحة الاشتراكات: للحصول على ميزات متقدمة</li>
            </ul>
          </div>
          <Button
            onClick={completeOnboarding}
            className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-lg py-6"
          >
            <Check className="w-5 h-5 ml-2" />
            فهمت! ابدأ العمل
          </Button>
        </div>
      )
    }
  ];

  const progress = ((currentStep + 1) / steps.length) * 100;

  if (!showOnboarding) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="w-full max-w-lg"
        >
          <Card className="relative overflow-hidden border-2 border-[#00B4D8]/30 shadow-2xl">
            {/* Close Button */}
            <button
              onClick={skipOnboarding}
              className="absolute top-4 left-4 z-10 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <CardContent className="p-8">
              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-gray-600">
                    خطوة {currentStep + 1} من {steps.length}
                  </span>
                  <span className="text-xs text-gray-500">
                    {Math.round(progress)}% مكتمل
                  </span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              {/* Step Content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {steps[currentStep].content}
                </motion.div>
              </AnimatePresence>

              {/* Navigation Buttons */}
              {currentStep < steps.length - 1 && (
                <div className="flex gap-3 mt-6">
                  {currentStep > 0 && (
                    <Button
                      variant="outline"
                      onClick={prevStep}
                      className="flex-1 border-[#00B4D8]/30"
                    >
                      <ArrowRight className="w-4 h-4 ml-1" />
                      السابق
                    </Button>
                  )}
                  <Button
                    onClick={nextStep}
                    className="flex-1 bg-gradient-to-r from-[#00B4D8] to-[#0077B6]"
                  >
                    التالي
                    <ArrowLeft className="w-4 h-4 mr-1" />
                  </Button>
                </div>
              )}

              {/* Skip Button */}
              {currentStep < steps.length - 1 && (
                <button
                  onClick={skipOnboarding}
                  className="w-full text-center text-sm text-gray-500 hover:text-gray-700 mt-4"
                >
                  تخطي الجولة
                </button>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}