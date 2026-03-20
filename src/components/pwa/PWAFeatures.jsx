import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Smartphone, Wifi, Bell, Download, Zap, Shield, 
  CheckCircle, XCircle, AlertCircle 
} from "lucide-react";
import { motion } from "framer-motion";

export default function PWAFeatures() {
  const [pwaStatus, setPWAStatus] = useState({
    isInstallable: false,
    isInstalled: false,
    isOfflineReady: false,
    hasNotifications: false,
    isOnline: navigator.onLine
  });

  useEffect(() => {
    checkPWAFeatures();

    // Listen for install prompt
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setPWAStatus(prev => ({ ...prev, isInstallable: true }));
    };

    // Listen for app installed
    const handleAppInstalled = () => {
      setPWAStatus(prev => ({ ...prev, isInstalled: true, isInstallable: false }));
    };

    // Listen for online/offline
    const handleOnline = () => {
      setPWAStatus(prev => ({ ...prev, isOnline: true }));
    };

    const handleOffline = () => {
      setPWAStatus(prev => ({ ...prev, isOnline: false }));
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const checkPWAFeatures = async () => {
    // Check if installed
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
                        window.navigator.standalone ||
                        document.referrer.includes('android-app://');

    // Check if service worker is ready
    const hasServiceWorker = 'serviceWorker' in navigator;
    let isOfflineReady = false;

    if (hasServiceWorker) {
      try {
        const registration = await navigator.serviceWorker.ready;
        isOfflineReady = !!registration.active;
      } catch (error) {
        console.error('Error checking service worker:', error);
      }
    }

    // Check notification permission
    const hasNotifications = 'Notification' in window && 
                            Notification.permission === 'granted';

    setPWAStatus(prev => ({
      ...prev,
      isInstalled: isStandalone,
      isOfflineReady,
      hasNotifications
    }));
  };

  const features = [
    {
      name: 'التثبيت على الهاتف',
      icon: Download,
      status: pwaStatus.isInstalled || pwaStatus.isInstallable,
      color: 'from-purple-500 to-pink-600',
      description: pwaStatus.isInstalled 
        ? 'التطبيق مثبت على جهازك' 
        : pwaStatus.isInstallable
        ? 'جاهز للتثبيت على الشاشة الرئيسية'
        : 'استخدم المتصفح المدعوم للتثبيت'
    },
    {
      name: 'العمل بدون إنترنت',
      icon: Wifi,
      status: pwaStatus.isOfflineReady,
      color: 'from-blue-500 to-cyan-600',
      description: pwaStatus.isOfflineReady
        ? 'يعمل بدون إنترنت - البيانات محفوظة'
        : 'جاري تفعيل وضع عدم الاتصال...'
    },
    {
      name: 'الإشعارات الفورية',
      icon: Bell,
      status: pwaStatus.hasNotifications,
      color: 'from-orange-500 to-red-600',
      description: pwaStatus.hasNotifications
        ? 'الإشعارات مفعلة'
        : 'انتقل للإعدادات لتفعيل الإشعارات'
    },
    {
      name: 'سرعة فائقة',
      icon: Zap,
      status: pwaStatus.isOfflineReady,
      color: 'from-yellow-500 to-orange-600',
      description: 'التخزين المؤقت الذكي للأداء السريع'
    },
    {
      name: 'أمان متقدم',
      icon: Shield,
      status: true,
      color: 'from-green-500 to-emerald-600',
      description: 'HTTPS + تشفير + بيومتريك'
    },
    {
      name: 'حالة الاتصال',
      icon: Smartphone,
      status: pwaStatus.isOnline,
      color: 'from-indigo-500 to-purple-600',
      description: pwaStatus.isOnline ? 'متصل بالإنترنت' : 'بدون اتصال'
    }
  ];

  return (
    <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="w-6 h-6 text-purple-600" />
          حالة تطبيق الموبايل (PWA)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`hover:shadow-lg transition-shadow ${
                  feature.status ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200' : 'bg-gray-50 border-gray-200'
                }`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-gray-900 text-sm">
                            {feature.name}
                          </h4>
                          {feature.status ? (
                            <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-gray-600">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Installation instructions for iOS */}
        {!pwaStatus.isInstalled && navigator.userAgent.includes('iPhone') && (
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
              <Smartphone className="w-4 h-4" />
              تعليمات التثبيت لـ iPhone:
            </h4>
            <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
              <li>اضغط على زر المشاركة في Safari</li>
              <li>اختر "إضافة إلى الشاشة الرئيسية"</li>
              <li>اضغط "إضافة" في الزاوية العلوية</li>
            </ol>
          </div>
        )}

        {/* Installation instructions for Android */}
        {!pwaStatus.isInstalled && navigator.userAgent.includes('Android') && (
          <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-4">
            <h4 className="font-semibold text-green-900 mb-2 flex items-center gap-2">
              <Smartphone className="w-4 h-4" />
              تعليمات التثبيت لـ Android:
            </h4>
            <ol className="text-sm text-green-800 space-y-1 list-decimal list-inside">
              <li>اضغط على القائمة (⋮) في Chrome</li>
              <li>اختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية"</li>
              <li>اضغط "تثبيت"</li>
            </ol>
          </div>
        )}
      </CardContent>
    </Card>
  );
}