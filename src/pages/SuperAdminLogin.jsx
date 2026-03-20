import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Shield, Lock, Mail, Eye, EyeOff, Zap, Moon, Sun, Fingerprint, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";

export default function SuperAdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorAttempts, setErrorAttempts] = useState(0);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("darkMode") === "true");
  const [step, setStep] = useState("login"); // login | otp
  const [otp, setOtp] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    document.body.className = darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900";
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (errorAttempts >= 5) {
      toast.error("تم قفل الحساب مؤقتًا لمدة 15 دقيقة");
      return;
    }
    if (email !== "algeneral.n.s@gmail.com") {
      toast.error("Access Denied: Super Admin Only");
      setErrorAttempts((prev) => prev + 1);
      return;
    }
    setLoading(true);
    try {
      await base44.auth.login(email, password);
      // إرسال OTP
      await base44.auth.sendOTP(email);
      setStep("otp");
      toast.success("تم إرسال رمز التحقق إلى بريدك الإلكتروني");
    } catch {
      toast.error("بيانات الدخول غير صحيحة");
      setErrorAttempts((prev) => prev + 1);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    try {
      await base44.auth.verifyOTP(email, otp);
      toast.success("تم التحقق بنجاح");
      if (rememberMe) localStorage.setItem("superAdminSession", btoa(email));
      window.location.href = "/AdminPanel";
    } catch {
      toast.error("رمز التحقق غير صحيح");
    }
  };

  const handleBiometricLogin = async () => {
    if (!window.PublicKeyCredential) {
      toast.error("البصمة غير مدعومة في هذا الجهاز");
      return;
    }
    try {
      // WebAuthn API
      const credential = await navigator.credentials.get({ publicKey: {/* إعدادات WebAuthn */} });
      if (credential) {
        toast.success("تم تسجيل الدخول بالبصمة");
        window.location.href = "/AdminPanel";
      }
    } catch {
      toast.error("فشل تسجيل الدخول بالبصمة");
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${darkMode ? "bg-gray-900" : "bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900"}`}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md bg-white/10 backdrop-blur-xl rounded-3xl p-8">
        {/* زر الوضع الليلي */}
        <div className="flex justify-end mb-4">
          <Button variant="outline" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? <Sun /> : <Moon />}
          </Button>
        </div>

        {/* العنوان */}
        <div className="text-center mb-6">
          <Shield className="w-16 h-16 mx-auto text-purple-400" />
          <h1 className="text-3xl font-bold text-white">Super Admin Portal</h1>
        </div>

        {step === "login" ? (
          <form onSubmit={handleLogin} className="space-y-6">
            <Input type="email" placeholder="Super Admin Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <div className="relative">
              <Input type={showPassword ? "text" : "password"} placeholder="Master Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2">
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" checked={rememberMe} onChange={() => setRememberMe(!rememberMe)} />
              <span className="text-white">تذكرني</span>
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white">
              {loading ? <Zap className="animate-spin" /> : "تسجيل الدخول"}
            </Button>
            <Button variant="outline" onClick={handleBiometricLogin} className="w-full flex items-center justify-center gap-2">
              <Fingerprint /> تسجيل الدخول بالبصمة
            </Button>
            <Button variant="outline" className="w-full flex items-center justify-center gap-2">
              <QrCode /> تسجيل الدخول عبر QR
            </Button>
            <p className="text-center text-purple-300 mt-4 cursor-pointer hover:underline">نسيت كلمة المرور؟</p>
          </form>
        ) : (
          <div className="space-y-4">
            <Input type="text" placeholder="أدخل رمز التحقق" value={otp} onChange={(e) => setOtp(e.target.value)} />
            <Button onClick={handleVerifyOTP} className="w-full bg-green-600 text-white">تحقق</Button>
          </div>
        )}
      </motion.div>
    </div>
  );
}