import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Shield, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "../utils";
import I18nLanguageSwitcher from "../components/i18n/LanguageSwitcher";
import { useLanguage } from "../components/hooks/useLanguage";

export default function Landing() {
  const { currentLang } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    checkAuth();
    
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const checkAuth = async () => {
    try {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        const user = await base44.auth.me();
        if (user?.email === 'algeneral.n.s@gmail.com') {
          window.location.href = createPageUrl('FounderDashboard');
        } else {
          window.location.href = createPageUrl('AccountingDashboard');
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Use Base44 hosted login page
      await base44.auth.redirectToLogin(createPageUrl('Landing'));
    } finally {
      setLoading(false);
    }
  };



  const handleForgotPassword = async () => {
    // Redirect to hosted auth where password reset is handled
    await base44.auth.redirectToLogin(createPageUrl('Landing'));
  };

  // visionOS-style Glass Button
  const GlassButton = ({ children, onClick, disabled, variant = "default" }) => (
    <motion.button
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full h-14 rounded-2xl flex items-center justify-center gap-3 
        transition-all duration-300 disabled:opacity-50 relative overflow-hidden
        ${variant === 'primary' 
          ? 'bg-gradient-to-br from-cyan-400/90 via-blue-500/90 to-indigo-600/90 text-white font-bold shadow-[0_8px_32px_rgba(59,130,246,0.4),inset_0_1px_0_rgba(255,255,255,0.3)]' 
          : 'bg-white/10 backdrop-blur-xl border border-white/20 text-white/90 shadow-[0_8px_32px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.1)]'
        }
      `}
      style={{
        backdropFilter: 'blur(20px) saturate(180%)',
      }}
    >
      {/* Shine effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-700" />
      {children}
    </motion.button>
  );

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      dir={currentLang === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Animated Gradient Background - visionOS style */}
      <div 
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background: `
            radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(99, 102, 241, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 20% 80%, rgba(236, 72, 153, 0.2) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(59, 130, 246, 0.2) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(16, 185, 129, 0.15) 0%, transparent 50%),
            linear-gradient(135deg, #0f172a 0%, #1e1b4b 25%, #312e81 50%, #1e3a5f 75%, #0f172a 100%)
          `
        }}
      />

      {/* Floating Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${100 + i * 50}px`,
              height: `${100 + i * 50}px`,
              background: `radial-gradient(circle, rgba(${i % 2 ? '99,102,241' : '59,130,246'},0.3) 0%, transparent 70%)`,
              filter: 'blur(40px)',
            }}
            animate={{
              x: [0, 100, 0],
              y: [0, -50, 0],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 10 + i * 2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.5,
            }}
            initial={{
              left: `${10 + i * 15}%`,
              top: `${20 + i * 10}%`,
            }}
          />
        ))}
      </div>

      {/* Grid Pattern Overlay */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }}
      />

      {/* Language Switcher */}
      <div className="absolute top-6 left-6 z-50">
        <I18nLanguageSwitcher variant="outline" size="sm" showLabel={true} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md z-10"
      >
        {/* visionOS Glass Card */}
        <div 
          className="rounded-[32px] overflow-hidden relative"
          style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.05) 100%)',
            backdropFilter: 'blur(40px) saturate(180%)',
            WebkitBackdropFilter: 'blur(40px) saturate(180%)',
            boxShadow: `
              0 0 0 1px rgba(255,255,255,0.1),
              0 0 0 2px rgba(255,255,255,0.05),
              0 25px 50px -12px rgba(0,0,0,0.5),
              0 0 100px rgba(99,102,241,0.1),
              inset 0 1px 0 rgba(255,255,255,0.2),
              inset 0 -1px 0 rgba(0,0,0,0.1)
            `,
            border: '1px solid rgba(255,255,255,0.15)',
          }}
        >
          {/* Top Shine Line */}
          <div 
            className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-[1px]"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.5) 50%, transparent 100%)',
            }}
          />

          {/* Header */}
          <div className="pt-10 pb-6 text-center relative">
            {/* Logo with 3D effect */}
            <motion.div 
              whileHover={{ scale: 1.05, rotateY: 10 }}
              className="w-24 h-24 mx-auto mb-6 relative"
              style={{ perspective: '1000px' }}
            >
              {/* Outer glow */}
              <div 
                className="absolute inset-0 rounded-3xl animate-pulse"
                style={{
                  background: 'radial-gradient(circle, rgba(99,102,241,0.4) 0%, transparent 70%)',
                  transform: 'scale(1.5)',
                  filter: 'blur(20px)',
                }}
              />
              
              {/* Main icon container */}
              <div 
                className="relative w-full h-full rounded-3xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(145deg, rgba(99,102,241,0.9) 0%, rgba(59,130,246,0.9) 50%, rgba(37,99,235,0.9) 100%)',
                  boxShadow: `
                    0 20px 40px rgba(99,102,241,0.4),
                    0 0 60px rgba(99,102,241,0.2),
                    inset 0 2px 4px rgba(255,255,255,0.3),
                    inset 0 -2px 4px rgba(0,0,0,0.2)
                  `,
                  transform: 'translateZ(20px)',
                }}
              >
                <Shield className="w-12 h-12 text-white drop-shadow-lg" />
                
                {/* Sparkle */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  className="absolute -top-1 -right-1"
                >
                  <Sparkles className="w-5 h-5 text-yellow-300" />
                </motion.div>
              </div>
            </motion.div>

            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
              {currentLang === 'ar' ? 'مرحباً بك في ZIEN' : 'Welcome to ZIEN'}
            </h1>
            <p className="text-white/60 text-sm">
              {currentLang === 'ar' ? 'سجل دخولك للمتابعة' : 'Sign in to your account'}
            </p>
          </div>

          <div className="px-8 pb-10 space-y-4">










            {/* Sign In Button - Primary Glass */}
            <GlassButton onClick={handleEmailLogin} disabled={loading} variant="primary">
              {loading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <span className="text-lg">
                  {currentLang === 'ar' ? 'تسجيل الدخول' : 'Sign in'}
                </span>
              )}
            </GlassButton>

            {/* Footer Links */}
            <div className="pt-4 space-y-3 text-center">
              <button 
                onClick={handleForgotPassword} 
                disabled={loading} 
                className="text-sm text-cyan-400/80 hover:text-cyan-300 font-medium transition-colors disabled:opacity-50"
              >
                {currentLang === 'ar' ? 'نسيت كلمة المرور؟' : 'Forgot password?'}
              </button>
              
              <p className="text-sm text-white/50">
                {currentLang === 'ar' ? 'ليس لديك حساب؟ ' : "Don't have an account? "}
                <button 
                  onClick={() => window.location.href = createPageUrl('RegisterCompany')}
                  disabled={loading}
                  className="text-cyan-400/80 hover:text-cyan-300 font-medium transition-colors disabled:opacity-50"
                >
                  {currentLang === 'ar' ? 'سجل الآن' : 'Sign up'}
                </button>
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-8"
        >
          <p className="text-xs text-white/30">
            © 2024 ZIEN Platform • Crafted with care
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}