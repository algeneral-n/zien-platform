import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings as SettingsIcon, User, Bell, Shield, Fingerprint, Smartphone, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import BiometricSettings from "../components/settings/BiometricSettings";
import PushNotifications from "../components/pwa/PushNotifications";
import PWAFeatures from "../components/pwa/PWAFeatures";
import SecurityAlerts from "../components/security/SecurityAlerts";
import AuditLogViewer from "../components/security/AuditLogViewer";
import PermissionsManager from "../components/security/PermissionsManager";
import { useLanguage } from "../components/hooks/useLanguage";

export default function Settings() {
  const [user, setUser] = useState(null);
  const [activeSection, setActiveSection] = useState("profile");
  const { t, isRTL } = useLanguage();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-gray-500 via-slate-500 to-zinc-500 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
            <SettingsIcon className="w-10 h-10 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
              {t('settings')}
              <Sparkles className="w-8 h-8" />
            </h1>
            <p className="text-lg text-white/90">
              {t('customizeAccountSettings')}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Settings Navigation */}
      <div className="grid grid-cols-2 md:grid-cols-9 gap-3 mb-6">
        {[
          { id: "profile", icon: User, label: t("profile") },
          { id: "security", icon: Shield, label: t("security") },
          { id: "biometric", icon: Fingerprint, label: t("biometric") },
          { id: "notifications", icon: Bell, label: t("notifications") },
          { id: "pwa", icon: Smartphone, label: t("app") },
          { id: "theme", icon: Sparkles, label: t("theme") },
          { id: "alerts", icon: Shield, label: t("securityAlerts") },
          { id: "audit", icon: Shield, label: t("auditLogs") },
          { id: "permissions", icon: Shield, label: t("permissions") }
        ].map((section) => {
          const Icon = section.icon;
          return (
            <Button
                            key={section.id}
                            onClick={() => setActiveSection(section.id)}
                            variant={activeSection === section.id ? "default" : "outline"}
                            className={`h-auto py-4 flex-col gap-2 ${
                              activeSection === section.id
                                ? "bg-gradient-to-r from-gray-700 to-gray-900 text-white"
                                : "border-gray-200 hover:bg-gray-100"
                            }`}
                          >
                            <Icon className="w-5 h-5" />
                            <span className="text-sm font-semibold">{t(section.id)}</span>
                          </Button>
          );
        })}
      </div>

      {/* Settings Content */}
      {activeSection === "profile" && (
        <Card className="bg-white/80 backdrop-blur-xl border-gray-100 shadow-2xl">
          <CardHeader>
            <CardTitle>{t('profileInformation')}</CardTitle>
          </CardHeader>
          <CardContent>
            {user && (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">{t('fullName')}</p>
                  <p className="text-lg font-semibold">{user.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">{t('email')}</p>
                  <p className="text-lg font-semibold">{user.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">{t('role')}</p>
                  <p className="text-lg font-semibold">
                    {user.role === 'admin' ? t('admin') : t('user')}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeSection === "security" && (
        <Card className="bg-white/80 backdrop-blur-xl border-gray-100 shadow-2xl">
          <CardHeader>
            <CardTitle>{t('securitySettings')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <Shield className="w-5 h-5 text-green-600" />
                  <div className={isRTL ? 'text-right' : 'text-left'}>
                    <h4 className="font-semibold text-green-900">{t('otpLogin')}</h4>
                    <p className="text-sm text-green-800">
                      {t('otpLoginDescription')}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <Shield className="w-5 h-5 text-blue-600" />
                  <div className={isRTL ? 'text-right' : 'text-left'}>
                    <h4 className="font-semibold text-blue-900">{t('dataEncryption')}</h4>
                    <p className="text-sm text-blue-800">
                      {t('dataEncryptionDescription')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {activeSection === "biometric" && user && (
        <BiometricSettings user={user} />
      )}

      {activeSection === "notifications" && user && (
        <PushNotifications user={user} />
      )}

      {activeSection === "pwa" && (
        <PWAFeatures />
      )}

      {activeSection === "alerts" && user && (
        <SecurityAlerts companyId={user.company_id} />
      )}

      {activeSection === "audit" && user && (
        <AuditLogViewer companyId={user.company_id} />
      )}

      {activeSection === "permissions" && user && (
        <PermissionsManager companyId={user.company_id} />
      )}

      {activeSection === "theme" && (
        <Card className="bg-white/80 backdrop-blur-xl border-gray-100 shadow-2xl">
          <CardHeader>
            <CardTitle className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <Sparkles className="w-6 h-6 text-purple-600" />
              {t('themeSettings')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button
                onClick={() => {
                  document.documentElement.classList.remove('dark', 'theme-3d');
                  document.body.style.backgroundColor = '';
                  document.body.style.color = '';
                  localStorage.setItem('theme', 'light');
                  window.location.reload();
                }}
                variant="outline"
                className="w-full justify-start h-auto py-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center">
                    ☀️
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{t('lightTheme')}</p>
                    <p className="text-xs text-gray-500">{t('lightThemeDescription', 'The classic light theme')}</p>
                  </div>
                </div>
              </Button>

              <Button
                onClick={() => {
                  document.documentElement.classList.add('dark');
                  document.documentElement.classList.remove('theme-3d');
                  document.body.style.backgroundColor = '#1a1a1a';
                  document.body.style.color = '#ffffff';
                  localStorage.setItem('theme', 'dark');
                  window.location.reload();
                }}
                variant="outline"
                className="w-full justify-start h-auto py-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-gray-800 to-black rounded-xl flex items-center justify-center">
                    🌙
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{t('darkTheme')}</p>
                    <p className="text-xs text-gray-500">{t('darkThemeDescription', 'Dark theme for eye comfort')}</p>
                  </div>
                </div>
              </Button>

              <Button
                onClick={() => {
                  document.documentElement.classList.remove('dark');
                  document.documentElement.classList.add('theme-3d');
                  document.body.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
                  document.body.style.color = '#ffffff';
                  localStorage.setItem('theme', '3d');
                  window.location.reload();
                }}
                variant="outline"
                className="w-full justify-start h-auto py-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
                    🎨
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{t('theme3D')}</p>
                    <p className="text-xs text-gray-500">{t('theme3DDescription', 'Modern 3D theme')}</p>
                  </div>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}