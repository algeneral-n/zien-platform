import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Share, Plus, Home, X } from "lucide-react";
import { motion } from "framer-motion";

export default function IOSInstallGuide() {
  const [showGuide, setShowGuide] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Detect iOS
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    setIsIOS(iOS);

    // Check if already installed
    const standalone = window.navigator.standalone || 
                      window.matchMedia('(display-mode: standalone)').matches;
    setIsInstalled(standalone);

    // Show guide for iOS users who haven't installed
    if (iOS && !standalone) {
      const dismissed = localStorage.getItem('ios-install-dismissed');
      if (!dismissed) {
        setTimeout(() => setShowGuide(true), 3000);
      }
    }
  }, []);

  const handleDismiss = () => {
    setShowGuide(false);
    localStorage.setItem('ios-install-dismissed', Date.now().toString());
  };

  if (!isIOS || isInstalled || !showGuide) return null;

  return (
    <Dialog open={showGuide} onOpenChange={setShowGuide}>
      <DialogContent className="max-w-md" dir="rtl" onPointerDownOutside={(e) => e.preventDefault()} onOpenAutoFocus={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-2xl text-center flex items-center justify-center gap-2">
            <Home className="w-6 h-6 text-blue-600" />
            ثبّت تطبيق ZIEN
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <p className="text-center text-gray-600">
            للحصول على أفضل تجربة، ثبّت التطبيق على شاشتك الرئيسية
          </p>

          {/* Step 1 */}
          <Card className="p-4 bg-blue-50 border-blue-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                1
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-2">انقر على زر المشاركة</h3>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Share className="w-5 h-5 text-blue-600" />
                  <span>في شريط Safari السفلي</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Step 2 */}
          <Card className="p-4 bg-green-50 border-green-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                2
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-2">اختر "إضافة إلى الشاشة الرئيسية"</h3>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Plus className="w-5 h-5 text-green-600" />
                  <span>من القائمة المنبثقة</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Step 3 */}
          <Card className="p-4 bg-purple-50 border-purple-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                3
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-2">اضغط "إضافة"</h3>
                <p className="text-sm text-gray-700">
                  سيظهر التطبيق على شاشتك الرئيسية مثل التطبيقات الأخرى
                </p>
              </div>
            </div>
          </Card>

          {/* Benefits */}
          <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-4 rounded-lg border border-orange-200">
            <h4 className="font-bold text-gray-900 mb-2">المزايا:</h4>
            <ul className="space-y-1 text-sm text-gray-700">
              <li>✓ وصول أسرع من الشاشة الرئيسية</li>
              <li>✓ تجربة كاملة بدون شريط المتصفح</li>
              <li>✓ إشعارات فورية للتحديثات المهمة</li>
              <li>✓ عمل أوفلاين (بدون إنترنت)</li>
            </ul>
          </div>

          {/* Visual Guide */}
          <div className="text-center space-y-2">
            <div className="flex justify-center gap-4 text-4xl">
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 2, repeat: Infinity }}>
                <Share className="w-12 h-12 text-blue-600" />
              </motion.div>
              <span className="text-gray-400">→</span>
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}>
                <Plus className="w-12 h-12 text-green-600" />
              </motion.div>
              <span className="text-gray-400">→</span>
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 2, repeat: Infinity, delay: 1 }}>
                <Home className="w-12 h-12 text-purple-600" />
              </motion.div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleDismiss}
              variant="outline"
              className="flex-1"
            >
              ربما لاحقاً
            </Button>
            <Button
              onClick={() => {
                setShowGuide(false);
                alert("افتح Safari واتبع الخطوات أعلاه لتثبيت التطبيق");
              }}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              فهمت!
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}