import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Mic, MicOff, Volume2, VolumeX, Sparkles, Zap, 
  Brain, MessageSquare, Activity, Radio, Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import VoiceToVoiceEngine from "../components/voice/VoiceToVoiceEngine";

export default function FutureRAREAI() {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [energyLevel, setEnergyLevel] = useState(0);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [interruptionEnabled, setInterruptionEnabled] = useState(true);
  const [language, setLanguage] = useState(() => localStorage.getItem('language') || 'ar');
  const [currentLanguage, setCurrentLanguage] = useState(() => localStorage.getItem('language') || 'ar');

  useEffect(() => {
    const interval = setInterval(() => {
      setEnergyLevel(VoiceToVoiceEngine.getEnergyLevel());
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const startConversation = async () => {
    setIsListening(true);
    
    VoiceToVoiceEngine.startListening(
      async (text, isFinal) => {
        setTranscript(text);
        
        if (isFinal) {
          // Process the complete transcript
          await handleUserInput(text);
        }
      },
      () => {
        // On interruption
        toast.info("تم إيقاف RARE للاستماع لك");
      }
    );
  };

  const stopConversation = () => {
    VoiceToVoiceEngine.stopListening();
    setIsListening(false);
    setTranscript("");
  };

  const handleUserInput = async (text) => {
    if (!text.trim()) return;

    const newMessage = { role: "user", content: text };
    setConversationHistory(prev => [...prev, newMessage]);

    try {
      // Get AI response
      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت RARE، مساعد ذكاء اصطناعي متقدم. أجب على السؤال التالي بشكل محادثة طبيعية وصوتية:
        
${text}

السياق السابق:
${conversationHistory.slice(-3).map(m => `${m.role}: ${m.content}`).join('\n')}`,
        add_context_from_internet: true
      });

      const assistantMessage = { role: "assistant", content: aiResponse };
      setConversationHistory(prev => [...prev, assistantMessage]);
      setResponse(aiResponse);

      // Speak the response
      setIsSpeaking(true);
      await VoiceToVoiceEngine.speak(aiResponse, language);
      setIsSpeaking(false);

      // Continue listening after speaking
      if (isListening) {
        setTimeout(() => {
          startConversation();
        }, 500);
      }

    } catch (error) {
      console.error("Error processing:", error);
      toast.error("حدث خطأ في المعالجة");
      setIsSpeaking(false);
    }
  };

  const toggleInterruption = () => {
    const newValue = !interruptionEnabled;
    setInterruptionEnabled(newValue);
    VoiceToVoiceEngine.toggleInterruption(newValue);
    toast.success(newValue ? "تم تفعيل المقاطعة" : "تم تعطيل المقاطعة");
  };

  const switchLanguage = (lang) => {
    setLanguage(lang);
    setCurrentLanguage(lang);
    VoiceToVoiceEngine.setLanguage(lang);
    localStorage.setItem('language', lang);
    toast.success(`تم التبديل إلى ${lang === 'ar' ? 'العربية' : 'English'}`);
  };

  const t = (ar, en) => currentLanguage === 'ar' ? ar : en;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-pink-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 bg-purple-500/20 rounded-full blur-3xl -top-48 -left-48 animate-pulse"></div>
        <div className="absolute w-96 h-96 bg-pink-500/20 rounded-full blur-3xl -bottom-48 -right-48 animate-pulse delay-700"></div>
        <div className="absolute w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse delay-1000"></div>
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-white/30 rounded-full"
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: Math.random() * window.innerHeight 
            }}
            animate={{
              y: [null, Math.random() * window.innerHeight],
              opacity: [0.3, 0.7, 0.3]
            }}
            transition={{
              duration: Math.random() * 10 + 5,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-2xl rounded-full px-6 py-3 mb-6">
            <Brain className="w-8 h-8 text-cyan-400 animate-pulse" />
            <span className="text-2xl font-bold text-white">RARE AI</span>
            <Sparkles className="w-6 h-6 text-yellow-400 animate-spin" />
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 mb-4">
            {t('نظام الصوت المتقدم', 'Advanced Voice System')}
          </h1>
          <p className="text-xl text-white/80">{t('تحدث مع RARE بشكل طبيعي - صوت إلى صوت', 'Talk to RARE naturally - Voice to Voice')}</p>
        </motion.div>

        {/* Central Voice Interface */}
        <div className="max-w-4xl mx-auto">
          <Card className="bg-white/5 backdrop-blur-3xl border-2 border-white/20 shadow-2xl">
            <CardContent className="p-8">
              {/* Main Voice Control */}
              <div className="text-center mb-8">
                <motion.div
                  animate={{
                    scale: isListening || isSpeaking ? [1, 1.1, 1] : 1,
                    rotate: isListening ? [0, 360] : 0
                  }}
                  transition={{
                    duration: 2,
                    repeat: isListening || isSpeaking ? Infinity : 0,
                    ease: "linear"
                  }}
                  className="relative inline-block"
                >
                  {/* Energy Wave Animation */}
                  <AnimatePresence>
                    {(isListening || isSpeaking) && (
                      <>
                        {[...Array(3)].map((_, i) => (
                          <motion.div
                            key={i}
                            className="absolute inset-0 rounded-full border-4 border-cyan-400/50"
                            initial={{ scale: 1, opacity: 0.8 }}
                            animate={{ scale: 2 + i, opacity: 0 }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              delay: i * 0.4
                            }}
                          />
                        ))}
                      </>
                    )}
                  </AnimatePresence>

                  {/* Main Button */}
                  <button
                    onClick={isListening ? stopConversation : startConversation}
                    className={`relative w-48 h-48 rounded-full flex items-center justify-center transition-all ${
                      isListening 
                        ? 'bg-gradient-to-br from-red-500 to-pink-600 shadow-2xl shadow-red-500/50' 
                        : isSpeaking
                        ? 'bg-gradient-to-br from-purple-500 to-indigo-600 shadow-2xl shadow-purple-500/50'
                        : 'bg-gradient-to-br from-cyan-500 to-blue-600 shadow-2xl shadow-cyan-500/50 hover:scale-105'
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="w-24 h-24 text-white" />
                    ) : isSpeaking ? (
                      <Volume2 className="w-24 h-24 text-white animate-pulse" />
                    ) : (
                      <Mic className="w-24 h-24 text-white" />
                    )}

                    {/* Energy Level Indicator */}
                    {isListening && (
                      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                        <div className="flex gap-1">
                          {[...Array(10)].map((_, i) => (
                            <div
                              key={i}
                              className={`w-2 h-8 rounded-full transition-all ${
                                energyLevel > i * 10 ? 'bg-cyan-400' : 'bg-white/30'
                              }`}
                              style={{
                                height: energyLevel > i * 10 ? `${20 + (energyLevel / 10) * 2}px` : '8px'
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </button>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-6"
                >
                  <h2 className="text-3xl font-bold text-white mb-2">
                    {isListening 
                      ? t("🎤 أنا أستمع...", "🎤 I'm listening...") 
                      : isSpeaking 
                      ? t("🔊 أنا أتحدث...", "🔊 I'm speaking...") 
                      : t("اضغط للتحدث", "Press to speak")}
                  </h2>
                  <p className="text-white/60 text-sm">
                    {isListening 
                      ? t("قل أي شيء، سأتوقف عند الصمت", "Say anything, I'll stop when silent") 
                      : isSpeaking 
                      ? t("يمكنك مقاطعتي في أي وقت", "You can interrupt me anytime") 
                      : t("ابدأ محادثة صوتية طبيعية", "Start a natural voice conversation")}
                  </p>
                </motion.div>
              </div>

              {/* Transcript & Response Display */}
              <div className="space-y-4 mb-6">
                <AnimatePresence>
                  {transcript && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="bg-cyan-500/20 backdrop-blur-xl rounded-2xl p-4 border border-cyan-400/30"
                    >
                      <div className="flex items-start gap-3">
                        <MessageSquare className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-1" />
                        <div className="flex-1">
                          <p className="text-sm text-cyan-400 font-semibold mb-1">{t('أنت:', 'You:')}</p>
                          <p className="text-white">{transcript}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {response && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="bg-purple-500/20 backdrop-blur-xl rounded-2xl p-4 border border-purple-400/30"
                    >
                      <div className="flex items-start gap-3">
                        <Brain className="w-5 h-5 text-purple-400 flex-shrink-0 mt-1" />
                        <div className="flex-1">
                          <p className="text-sm text-purple-400 font-semibold mb-1">RARE:</p>
                          <p className="text-white">{response}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Control Panel */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  onClick={toggleInterruption}
                  variant="outline"
                  className={`${
                    interruptionEnabled 
                      ? 'bg-green-500/20 border-green-400/50 text-green-400' 
                      : 'bg-red-500/20 border-red-400/50 text-red-400'
                  } backdrop-blur-xl hover:scale-105 transition-all`}
                >
                  <Zap className="w-5 h-5 ml-2" />
                  {t('المقاطعة', 'Interruption')} {interruptionEnabled ? t('مفعلة', 'ON') : t('معطلة', 'OFF')}
                </Button>

                <Button
                  onClick={() => switchLanguage(language === 'ar' ? 'en' : 'ar')}
                  variant="outline"
                  className="bg-white/10 border-white/30 text-white backdrop-blur-xl hover:scale-105 transition-all"
                >
                  <Radio className="w-5 h-5 ml-2" />
                  {language === 'ar' ? '🇦🇪 عربي' : '🇬🇧 English'}
                </Button>

                <Button
                  onClick={() => setConversationHistory([])}
                  variant="outline"
                  className="bg-white/10 border-white/30 text-white backdrop-blur-xl hover:scale-105 transition-all"
                >
                  <Activity className="w-5 h-5 ml-2" />
                  {t('مسح المحادثة', 'Clear Chat')}
                </Button>
              </div>

              {/* Conversation History */}
              {conversationHistory.length > 0 && (
                <div className="mt-6 max-h-64 overflow-y-auto space-y-3">
                  <h3 className="text-white font-bold text-sm mb-3">{t('سجل المحادثة:', 'Conversation History:')}</h3>
                  {conversationHistory.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                        msg.role === 'user'
                          ? 'bg-cyan-500/30 text-white'
                          : 'bg-purple-500/30 text-white'
                      }`}>
                        <p className="text-sm">{msg.content}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 max-w-6xl mx-auto">
          {[
            {
              icon: Mic,
              title: t("تعرف صوتي متقدم", "Advanced Voice Recognition"),
              description: t("يفهم اللهجات العربية والإنجليزية بدقة عالية", "Understands Arabic and English dialects with high accuracy")
            },
            {
              icon: Brain,
              title: t("ذكاء سياقي", "Contextual Intelligence"),
              description: t("يتذكر المحادثة ويفهم السياق للردود الطبيعية", "Remembers conversation and understands context for natural responses")
            },
            {
              icon: Zap,
              title: t("مقاطعة ذكية", "Smart Interruption"),
              description: t("يتوقف تلقائياً عند بدء حديثك - كمحادثة حقيقية", "Stops automatically when you speak - like a real conversation")
            },
            {
              icon: Volume2,
              title: t("صوت طبيعي", "Natural Voice"),
              description: t("ردود صوتية بجودة عالية باستخدام ElevenLabs", "High-quality voice responses using ElevenLabs")
            },
            {
              icon: Activity,
              title: t("كشف الصمت", "Silence Detection"),
              description: t("يتوقف عن الاستماع تلقائياً عند انتهاء حديثك", "Stops listening automatically when you finish speaking")
            },
            {
              icon: Sparkles,
              title: t("متعدد اللغات", "Multilingual"),
              description: t("دعم العربية والإنجليزية مع إمكانية التبديل السريع", "Supports Arabic and English with quick switching")
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="bg-white/5 backdrop-blur-2xl border border-white/20 hover:border-white/40 transition-all hover:scale-105">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-cyan-500/50">
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">{feature.title}</h3>
                  <p className="text-white/60 text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}