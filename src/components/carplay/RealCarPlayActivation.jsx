import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Car, Smartphone, CheckCircle, AlertCircle, Loader2,
  Download, Copy, Share2, QrCode
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

/**
 * 🚗 تفعيل CarPlay الفعلي
 * دليل كامل لتفعيل ZIEN على CarPlay في السيارة
 */
export default function RealCarPlayActivation() {
  const [currentStep, setCurrentStep] = useState(0);
  const [deviceConnected, setDeviceConnected] = useState(false);
  const [manifestDownloaded, setManifestDownloaded] = useState(false);

  // التحقق من اتصال CarPlay
  useEffect(() => {
    checkCarPlayConnection();
  }, []);

  const checkCarPlayConnection = () => {
    // التحقق من واجهة CarPlay
    if (navigator.carplay) {
      setDeviceConnected(true);
      toast.success('✅ CarPlay متصل!');
    } else {
      console.log('CarPlay API not available');
    }
  };

  const activationSteps = [
    {
      number: 1,
      title: 'تثبيت ZIEN على iPhone',
      description: 'افتح ZIEN في Safari على iPhone',
      actions: [
        'انتقل إلى zien.app في Safari',
        'اضغط على زر المشاركة (Share)',
        'اختر "Add to Home Screen"',
        'اضغط "Add" للتأكيد'
      ],
      icon: Smartphone,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      number: 2,
      title: 'منح الصلاحيات',
      description: 'السماح بالوصول للموقع والميكروفون',
      actions: [
        'افتح Settings على iPhone',
        'ابحث عن ZIEN',
        'فعّل Location (Always)',
        'فعّل Microphone',
        'فعّل Notifications'
      ],
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-500'
    },
    {
      number: 3,
      title: 'إعداد CarPlay',
      description: 'ربط iPhone بنظام CarPlay',
      actions: [
        'صل iPhone بالسيارة (USB أو Bluetooth)',
        'على شاشة السيارة، افتح CarPlay',
        'على iPhone: Settings → General → CarPlay',
        'اختر سيارتك من القائمة',
        'اضغط على "Customize" لإضافة التطبيقات'
      ],
      icon: Car,
      color: 'from-purple-500 to-pink-500'
    },
    {
      number: 4,
      title: 'إضافة ZIEN لـ CarPlay',
      description: 'جعل ZIEN يظهر في CarPlay',
      actions: [
        'في شاشة Customize CarPlay',
        'ابحث عن ZIEN في قائمة التطبيقات',
        'اسحب ZIEN للأعلى (إلى القسم العلوي)',
        'رتّب التطبيقات كما تريد',
        'اضغط Done'
      ],
      icon: Grid3x3,
      color: 'from-orange-500 to-red-500'
    },
    {
      number: 5,
      title: 'إعداد Siri Shortcuts',
      description: 'تفعيل "Hey Siri, RARE"',
      actions: [
        'افتح تطبيق Shortcuts على iPhone',
        'اضغط + لإنشاء shortcut جديد',
        'ابحث عن "Open App"',
        'اختر ZIEN',
        'سمّه "RARE" أو "رير"',
        'الآن قل "Hey Siri, RARE" 🎉'
      ],
      icon: Mic,
      color: 'from-indigo-500 to-purple-500'
    }
  ];

  const downloadManifest = () => {
    const manifest = {
      name: "ZIEN CarPlay",
      short_name: "ZIEN",
      description: "نظام إدارة أعمال ذكي مع CarPlay",
      start_url: "/CarPlay",
      display: "standalone",
      background_color: "#00B4D8",
      theme_color: "#00B4D8",
      icons: [
        {
          src: "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6915e18c2e5fc6059e036114/3729d1dbc_ZIEN9.jpg",
          sizes: "512x512",
          type: "image/png",
          purpose: "any maskable"
        }
      ],
      categories: ["navigation", "productivity", "business"],
      iarc_rating_id: "e84b072d-71b3-4d3e-86ae-31a8ce4e53b7"
    };

    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'manifest.json';
    a.click();
    URL.revokeObjectURL(url);

    setManifestDownloaded(true);
    toast.success('تم تحميل Manifest');
  };

  const copyCarPlayURL = () => {
    const url = `${window.location.origin}/CarPlay`;
    navigator.clipboard.writeText(url);
    toast.success('تم نسخ رابط CarPlay');
  };

  const shareSetupGuide = async () => {
    const text = `🚗 دليل تفعيل ZIEN CarPlay

${activationSteps.map(step => `
${step.number}. ${step.title}
${step.actions.map(a => `   • ${a}`).join('\n')}
`).join('\n')}

رابط التطبيق: ${window.location.origin}`;

    if (navigator.share) {
      await navigator.share({
        title: 'دليل تفعيل ZIEN CarPlay',
        text: text
      });
    } else {
      navigator.clipboard.writeText(text);
      toast.success('تم نسخ الدليل');
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <Card className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <Car className="w-8 h-8" />
            تفعيل CarPlay الفعلي
          </CardTitle>
          <p className="text-cyan-100">
            دليل كامل لتشغيل ZIEN على شاشة سيارتك
          </p>
        </CardHeader>
      </Card>

      {/* Connection Status */}
      <Card className={`border-2 ${deviceConnected ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            {deviceConnected ? (
              <>
                <CheckCircle className="w-8 h-8 text-green-600" />
                <div>
                  <p className="font-bold text-green-900">CarPlay متصل</p>
                  <p className="text-sm text-green-700">جهازك جاهز للاستخدام!</p>
                </div>
              </>
            ) : (
              <>
                <AlertCircle className="w-8 h-8 text-orange-500" />
                <div>
                  <p className="font-bold text-gray-900">قم بتوصيل iPhone بالسيارة</p>
                  <p className="text-sm text-gray-600">استخدم كابل USB أو WiFi/Bluetooth</p>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">إجراءات سريعة</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            onClick={copyCarPlayURL}
            className="w-full bg-[#00B4D8] hover:bg-[#0077B6] h-12"
          >
            <Copy className="w-5 h-5 ml-2" />
            نسخ رابط CarPlay
          </Button>
          
          <Button
            onClick={downloadManifest}
            variant="outline"
            className="w-full border-[#00B4D8] text-[#00B4D8] h-12"
          >
            <Download className="w-5 h-5 ml-2" />
            تحميل Manifest
          </Button>

          <Button
            onClick={shareSetupGuide}
            variant="outline"
            className="w-full border-[#00B4D8] text-[#00B4D8] h-12"
          >
            <Share2 className="w-5 h-5 ml-2" />
            مشاركة الدليل
          </Button>
        </CardContent>
      </Card>

      {/* Steps */}
      <div className="space-y-4">
        {activationSteps.map((step, index) => {
          const Icon = step.icon;
          const isComplete = index < currentStep;
          const isCurrent = index === currentStep;

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`
                border-2 transition-all
                ${isCurrent ? 'border-[#00B4D8] shadow-xl' : 'border-gray-200'}
                ${isComplete ? 'bg-green-50 border-green-500' : ''}
              `}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    {/* Step Number */}
                    <div className={`
                      w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg
                      ${isComplete ? 'bg-green-500 text-white' : 
                        isCurrent ? 'bg-gradient-to-br from-[#00B4D8] to-[#0077B6] text-white' : 
                        'bg-gray-200 text-gray-600'}
                    `}>
                      {isComplete ? '✓' : step.number}
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Icon className={`w-6 h-6 ${
                          isComplete ? 'text-green-600' : 
                          isCurrent ? 'text-[#00B4D8]' : 
                          'text-gray-400'
                        }`} />
                        <h3 className="font-bold text-lg text-gray-900">
                          {step.title}
                        </h3>
                      </div>

                      <p className="text-gray-600 mb-3">{step.description}</p>

                      {/* Actions */}
                      <div className="space-y-2 bg-gray-50 rounded-lg p-3">
                        {step.actions.map((action, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <div className="w-6 h-6 rounded-full bg-[#00B4D8] text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                              {i + 1}
                            </div>
                            <p className="text-sm text-gray-700 flex-1">{action}</p>
                          </div>
                        ))}
                      </div>

                      {/* Mark Complete */}
                      {isCurrent && (
                        <Button
                          onClick={() => setCurrentStep(currentStep + 1)}
                          className="mt-4 w-full bg-gradient-to-r from-green-500 to-green-600 h-12"
                        >
                          <CheckCircle className="w-5 h-5 ml-2" />
                          تم - انتقل للخطوة التالية
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Completion */}
      {currentStep >= activationSteps.length && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Card className="border-4 border-green-500 bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-green-900 mb-2">
                🎉 مبروك! تم التفعيل بنجاح
              </h2>
              <p className="text-green-700 mb-6">
                ZIEN الآن جاهز على CarPlay في سيارتك!
              </p>
              <div className="space-y-3">
                <Button
                  onClick={() => window.location.href = '/CarPlay'}
                  className="w-full bg-gradient-to-r from-[#00B4D8] to-[#0077B6] h-12"
                >
                  <Car className="w-5 h-5 ml-2" />
                  فتح CarPlay الآن
                </Button>
                <Button
                  onClick={() => setCurrentStep(0)}
                  variant="outline"
                  className="w-full h-12"
                >
                  إعادة الدليل
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Troubleshooting */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">❓ حل المشاكل الشائعة</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <details className="bg-gray-50 rounded-lg p-4">
            <summary className="font-bold text-gray-900 cursor-pointer">
              ZIEN لا يظهر في CarPlay
            </summary>
            <div className="mt-3 space-y-2 text-sm text-gray-700">
              <p>✓ تأكد من إضافة ZIEN للـ Home Screen</p>
              <p>✓ أعد تشغيل iPhone</p>
              <p>✓ افصل وأعد توصيل CarPlay</p>
              <p>✓ تحقق من Settings → General → CarPlay</p>
            </div>
          </details>

          <details className="bg-gray-50 rounded-lg p-4">
            <summary className="font-bold text-gray-900 cursor-pointer">
              الميكروفون لا يعمل
            </summary>
            <div className="mt-3 space-y-2 text-sm text-gray-700">
              <p>✓ Settings → ZIEN → Microphone → Allow</p>
              <p>✓ تأكد من عدم كتم صوت السيارة</p>
              <p>✓ ارفع صوت السيارة</p>
              <p>✓ جرب إعادة تشغيل التطبيق</p>
            </div>
          </details>

          <details className="bg-gray-50 rounded-lg p-4">
            <summary className="font-bold text-gray-900 cursor-pointer">
              Siri لا يفهم "RARE"
            </summary>
            <div className="mt-3 space-y-2 text-sm text-gray-700">
              <p>✓ تأكد من إنشاء Shortcut باسم "RARE"</p>
              <p>✓ جرب قول "Hey Siri, activate RARE"</p>
              <p>✓ تحدث بوضوح وببطء</p>
              <p>✓ تأكد من اتصال الإنترنت</p>
            </div>
          </details>
        </CardContent>
      </Card>

      {/* Support */}
      <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
        <CardContent className="p-6 text-center">
          <p className="text-gray-700 mb-4">
            💬 هل تحتاج مساعدة إضافية؟
          </p>
          <Button
            onClick={() => window.location.href = '/RAREAI'}
            variant="outline"
            className="border-[#00B4D8] text-[#00B4D8]"
          >
            تحدث مع RARE AI
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// Missing imports
import { Grid3x3, Mic } from 'lucide-react';