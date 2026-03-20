import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, Eye, Mail, Lock, EyeOff, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "../utils";
import I18nLanguageSwitcher from "../components/i18n/LanguageSwitcher";
import { useLanguage } from "../components/hooks/useLanguage";

export default function Home() {
  const { currentLang } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        // توجيه جميع المستخدمين للوحة التحكم الرئيسية
        window.location.href = createPageUrl('AccountingDashboard');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await base44.auth.signInWithPassword({ email, password });
      // توجيه جميع المستخدمين للوحة التحكم الرئيسية
      window.location.href = createPageUrl('AccountingDashboard');
    } catch (error) {
      alert(currentLang === 'ar' ? 'خطأ في تسجيل الدخول' : 'Login error');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthLogin = async (provider) => {
    try {
      // التوجيه لصفحة Home التي ستفحص المستخدم وتوجهه للمكان الصحيح
      await base44.auth.signInWithOAuth({ 
        provider,
        redirectTo: window.location.origin + createPageUrl('Home')
      });
    } catch (error) {
      console.error('OAuth Error:', error);
      alert(currentLang === 'ar' ? 'خطأ في تسجيل الدخول' : 'Login error');
    }
  };

  return (
    <div 
      className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center p-4 relative"
      dir={currentLang === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Language Switcher */}
      <div className="absolute top-6 left-6 z-50">
        <I18nLanguageSwitcher variant="outline" size="sm" showLabel={true} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-2xl border-0 overflow-hidden">
          <div className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] p-8 text-center">
            {/* Logo */}
            <div className="w-24 h-24 bg-white rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
              <img 
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6915e18c2e5fc6059e036114/f736c68d9_image.png"
                alt="ZIEN Logo"
                className="w-20 h-20 object-contain"
              />
            </div>

            <h1 className="text-3xl font-black text-white mb-2">
              {currentLang === 'ar' ? 'مرحباً بك في منصة ZIEN' : 'Welcome to ZIEN PLATFORM'}
            </h1>
            <p className="text-white/90 text-sm">
              {currentLang === 'ar' ? 'سجل دخولك للمتابعة' : 'Sign in to continue'}
            </p>
          </div>

          <CardContent className="p-8 space-y-6">
            {/* OAuth Buttons */}
            <div className="space-y-3">
              <Button
                onClick={() => handleOAuthLogin('google')}
                variant="outline"
                className="w-full h-12 border-2 hover:bg-gray-50 hover:border-blue-400"
              >
                <svg className="w-5 h-5 ml-3" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                {currentLang === 'ar' ? 'متابعة مع Google' : 'Continue with Google'}
              </Button>

              <Button
                onClick={() => handleOAuthLogin('azure')}
                variant="outline"
                className="w-full h-12 border-2 hover:bg-gray-50 hover:border-blue-400"
              >
                <svg className="w-5 h-5 ml-3" viewBox="0 0 23 23">
                  <path fill="#f25022" d="M0 0h11v11H0z"/>
                  <path fill="#00a4ef" d="M12 0h11v11H12z"/>
                  <path fill="#7fba00" d="M0 12h11v11H0z"/>
                  <path fill="#ffb900" d="M12 12h11v11H12z"/>
                </svg>
                {currentLang === 'ar' ? 'متابعة مع Microsoft' : 'Continue with Microsoft'}
              </Button>

              <Button
                onClick={() => handleOAuthLogin('facebook')}
                variant="outline"
                className="w-full h-12 border-2 hover:bg-gray-50 hover:border-blue-400"
              >
                <svg className="w-5 h-5 ml-3" fill="#1877F2" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                {currentLang === 'ar' ? 'متابعة مع Facebook' : 'Continue with Facebook'}
              </Button>
            </div>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">
                  {currentLang === 'ar' ? 'أو' : 'OR'}
                </span>
              </div>
            </div>

            {/* Email/Password Form */}
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  {currentLang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                </label>
                <div className="relative">
                  <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    className="pr-12 h-12 bg-blue-50/50 border-gray-300"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  {currentLang === 'ar' ? 'كلمة المرور' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pr-12 pl-12 h-12 bg-blue-50/50 border-gray-300"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-gradient-to-r from-[#00B4D8] to-[#0077B6] hover:from-[#0077B6] hover:to-[#03045E] text-white font-bold shadow-lg"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  currentLang === 'ar' ? 'تسجيل الدخول' : 'Sign in'
                )}
              </Button>
            </form>

            {/* Footer Links */}
            <div className="pt-4 border-t space-y-3">
              <div className="flex items-center justify-between text-sm">
                <button className="text-blue-600 hover:text-blue-800 font-medium">
                  {currentLang === 'ar' ? 'نسيت كلمة المرور؟' : 'Forgot password?'}
                </button>
              </div>
              
              <Button
                onClick={() => window.location.href = createPageUrl('RegisterCompany')}
                variant="outline"
                className="w-full h-12 border-2 border-blue-400 hover:bg-blue-50 text-blue-600 font-bold"
              >
                <Building2 className="w-5 h-5 ml-2" />
                {currentLang === 'ar' ? 'ليس لديك حساب؟ سجل شركتك الآن' : 'No account? Register your company'}
              </Button>

              <Button
                onClick={() => window.location.href = createPageUrl('Landing')}
                variant="ghost"
                className="w-full h-10 text-gray-600 hover:text-gray-900"
              >
                <ArrowRight className={`w-4 h-4 ${currentLang === 'ar' ? 'ml-2' : 'mr-2 rotate-180'}`} />
                {currentLang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-6 space-y-2">
          <p className="text-sm text-gray-600">
            © 2024 ZIEN Platform - {currentLang === 'ar' ? 'جميع الحقوق محفوظة' : 'All rights reserved'}
          </p>
          <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
            <button 
              onClick={() => window.location.href = createPageUrl('About')}
              className="hover:text-blue-600"
            >
              {currentLang === 'ar' ? 'من نحن' : 'About'}
            </button>
            <span>•</span>
            <button 
              onClick={() => window.location.href = createPageUrl('WhyUs')}
              className="hover:text-blue-600"
            >
              {currentLang === 'ar' ? 'لماذا نحن' : 'Why Us'}
            </button>
            <span>•</span>
            <button className="hover:text-blue-600">
              {currentLang === 'ar' ? 'سياسة الخصوصية' : 'Privacy'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}