import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Lock, Mic, X, Loader2, Sun, Moon, Mail, Key } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { base44 } from "@/api/base44Client";

export default function RARELoginAssistant({ onSuperAdminAccess }) {
  const [showRAREInput, setShowRAREInput] = useState(false);
  const [secretKey, setSecretKey] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1); // 1: مفتاح الأمان، 2: إدخال OTP
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    initSpeechRecognition();
    return () => {
      if (recognition) recognition.stop();
    };
  }, []);

  const initSpeechRecognition = () => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();

      recognitionInstance.lang = "ar-SA";
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;

      recognitionInstance.onresult = (event) => {
        let finalTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + " ";
          }
        }

        if (finalTranscript) {
          const lowerTranscript = finalTranscript.toLowerCase().trim();
          if (lowerTranscript.includes("افتح لي بوابتي يا رير") || lowerTranscript.includes("افتح بوابتي")) {
            setShowRAREInput(true);
            speak("من فضلك، أدخل مفتاح الأمان");
          }
        }
      };

      recognitionInstance.onend = () => {
        if (isListening) {
          try {
            recognitionInstance.start();
          } catch (e) {
            console.log("Auto-restart failed:", e);
          }
        }
      };

      setRecognition(recognitionInstance);
      try {
        recognitionInstance.start();
        setIsListening(true);
        speak("أنا أستمع الآن");
      } catch (e) {
        console.log("Auto-start failed:", e);
      }
    }
  };

  const speak = (text) => {
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ar-SA";
    synth.speak(utterance);
  };

  const handleSecretSubmit = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      if (secretKey === process.env.NEXT_PUBLIC_RARE_KEY) {
        // ✅ إرسال OTP إلى البريد الإلكتروني
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        await base44.email.send({
          to: process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAIL,
          subject: "رمز التحقق (RARE 2FA)",
          body: `رمز التحقق الخاص بك هو: ${otpCode}`
        });
        localStorage.setItem("rare_otp", otpCode);
        setStep(2);
        speak("تم إرسال رمز التحقق إلى بريدك الإلكتروني");
        setSuccess("📧 تم إرسال رمز التحقق إلى بريدك الإلكتروني");
      } else {
        setError("❌ مفتاح الأمان غير صحيح");
        speak("مفتاح الأمان غير صحيح");
      }
    } catch (err) {
      setError("حدث خطأ أثناء إرسال رمز التحقق");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = () => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const savedOtp = localStorage.getItem("rare_otp");
      if (otp === savedOtp) {
        speak("تم التحقق بنجاح، مرحباً بك");
        setSuccess("✅ تم التحقق بنجاح");
        setTimeout(() => {
          onSuperAdminAccess();
        }, 1000);
      } else {
        setError("❌ رمز التحقق غير صحيح");
        speak("رمز التحقق غير صحيح");
      }
    } finally {
      setLoading(false);
    }
  };

  const sendActivationLink = async () => {
    try {
      const activationUrl = `${window.location.origin}/rare-activate?email=${encodeURIComponent(process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAIL)}`;
      await base44.email.send({
        to: process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAIL,
        subject: "تفعيل الدخول الصوتي (RARE)",
        body: `اضغط على الرابط لتفعيل الدخول الصوتي: ${activationUrl}`
      });
      setSuccess("📧 تم إرسال رابط التفعيل إلى بريدك الإلكتروني");
    } catch (err) {
      setError("فشل إرسال رابط التفعيل");
    }
  };

  return (
    <div className={`fixed bottom-6 right-6 z-50 ${darkMode ? "bg-gray-900 text-white" : "bg-white"}`}>
      <Button onClick={() => setDarkMode(!darkMode)} variant="outline" className="mb-2">
        {darkMode ? <Sun /> : <Moon />} {darkMode ? "الوضع الفاتح" : "الوضع الليلي"}
      </Button>

      <AnimatePresence>
        {showRAREInput && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="absolute bottom-20 right-0 w-80 rounded-2xl shadow-2xl border p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold">RARE Security</h3>
                <p className="text-xs">Super Admin Access</p>
              </div>
            </div>

            {error && <div className="mb-3 p-2 bg-red-50 text-red-600 rounded">{error}</div>}
            {success && <div className="mb-3 p-2 bg-green-50 text-green-600 rounded">{success}</div>}

            {step === 1 && (
              <>
                <Input
                  type="password"
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  placeholder="أدخل مفتاح الأمان"
                  className="mb-3"
                  onKeyPress={(e) => e.key === "Enter" && handleSecretSubmit()}
                />
                <div className="flex gap-2">
                  <Button onClick={handleSecretSubmit} className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600">
                    {loading ? <Loader2 className="animate-spin" /> : <Lock className="w-4 h-4 mr-2" />}
                    تحقق
                  </Button>
                  <Button variant="outline" onClick={() => setShowRAREInput(false)}>
                    إلغاء
                  </Button>
                </div>
                <Button variant="ghost" onClick={sendActivationLink} className="mt-3 w-full flex items-center justify-center">
                  <Mail className="w-4 h-4 mr-2" /> إرسال رابط التفعيل بالبريد
                </Button>
              </>
            )}

            {step === 2 && (
              <>
                <Input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="أدخل رمز التحقق"
                  className="mb-3"
                  onKeyPress={(e) => e.key === "Enter" && handleOtpSubmit()}
                />
                <Button onClick={handleOtpSubmit} className="w-full bg-gradient-to-r from-green-500 to-green-700">
                  {loading ? <Loader2 className="animate-spin" /> : <Key className="w-4 h-4 mr-2" />}
                  تحقق من الرمز
                </Button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* زر التفعيل الصوتي */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowRAREInput(!showRAREInput)}
        className="relative w-20 h-20 rounded-full bg-gradient-to-br from-cyan-500 to-blue-700 shadow-lg"
        title="RARE - قل 'افتح لي بوابتي يا رير'"
      >
        <Mic className="w-8 h-8 text-white mx-auto" />
      </motion.button>
    </div>
  );
}