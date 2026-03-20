import React, { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Phone, Volume2, Zap, Settings, Languages, CheckCircle, ListTodo } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import RAREChat from "../rare/RAREChat";
import RAREAvatar from "../rare/RAREAvatar";
import { createPageUrl } from "../../utils";
import VoiceTrainingDialog from "./VoiceTrainingDialog";
import AdvancedVoiceSettings from "./AdvancedVoiceSettings";
import { useQuery } from "@tanstack/react-query";
import VoiceTaskManager from "./VoiceTaskManager";

export default function EnhancedVoiceAssistant({ isOpen, onClose }) {
  const [isListening, setIsListening] = useState(false);
  const [status, setStatus] = useState("🎙️ قل 'يا رير' للبدء");
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showTraining, setShowTraining] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [detectedLanguage, setDetectedLanguage] = useState('ar-SA');

  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  // Load user's voice training
  const { data: voiceTraining } = useQuery({
    queryKey: ['voice-training'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const trainings = await base44.entities.VoiceTraining.filter(
        { user_email: user.email, training_status: "completed" },
        '-created_date',
        1
      );
      return trainings[0] || null;
    }
  });

  // Load voice settings
  const { data: voiceSettings } = useQuery({
    queryKey: ['voice-settings'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const settings = await base44.entities.RARESettings.filter(
        { user_email: user.email }
      );
      return settings[0] || null;
    }
  });

  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setStatus("⚠️ المتصفح لا يدعم التعرف على الصوت - جرب Chrome أو Edge");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    // إعدادات محسنة للتعرف على الصوت
    recognition.lang = voiceSettings?.stt_language || 'ar-SA';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;

    recognition.onstart = () => {
      setStatus("🎧 جاري الاستماع... تحدث الآن");
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      const fullText = finalTranscript || interimTranscript;
      setTranscript(fullText);

      // معالجة مباشرة بدون الحاجة لـ wake word إذا كان الاستماع نشط
      if (finalTranscript && finalTranscript.trim().length > 2) {
        processVoiceCommand(finalTranscript);
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      
      // معالجة أخطاء محددة
      if (event.error === 'not-allowed') {
        setStatus("🔒 يرجى السماح بالوصول للمايك من إعدادات المتصفح");
      } else if (event.error === 'no-speech') {
        setStatus("🎤 لم يتم اكتشاف صوت - تحدث بوضوح");
        // إعادة المحاولة تلقائياً
        if (isListening && recognitionRef.current) {
          setTimeout(() => {
            try {
              recognitionRef.current.start();
            } catch (e) {}
          }, 500);
        }
      } else if (event.error === 'network') {
        setStatus("🌐 مشكلة في الاتصال - تحقق من الإنترنت");
      } else {
        setStatus("❌ خطأ: " + event.error);
      }
    };

    recognition.onend = () => {
      // إعادة تشغيل تلقائية فقط إذا كان الاستماع نشط
      if (isListening) {
        setTimeout(() => {
          try {
            recognition.start();
          } catch (e) {
            console.log('Restart failed, will retry');
          }
        }, 300);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, [voiceSettings?.stt_language]);

  const processVoiceCommand = async (text) => {
    setStatus("🧠 معالجة الأمر...");

    try {
      // التحقق من أوامر المهام والمشاريع أولاً
      const isTaskCommand = /مهمة|مهام|task|tasks|أنشئ|انشئ|اضف|أضف|عين|كلف|أكمل|انهي|حدث|غير|احذف|عرض المهام|اعرض المهام/i.test(text);
      
      if (isTaskCommand) {
        setStatus("📋 معالجة أمر المهام...");
        const parsedData = await VoiceTaskManager.parseTaskCommand(text);
        const result = await VoiceTaskManager.executeCommand(parsedData, text);
        
        setResponse(result.message);
        await speak(result.message);
        
        if (result.success) {
          setStatus("✅ " + (result.action === "task_created" ? "تم إنشاء المهمة" :
                           result.action === "task_completed" ? "تم إكمال المهمة" :
                           result.action === "status_updated" ? "تم تحديث الحالة" :
                           result.action === "task_assigned" ? "تم التعيين" :
                           result.action === "deadline_set" ? "تم تحديد الموعد" :
                           result.action === "query_result" ? "تم عرض المهام" :
                           result.action === "task_deleted" ? "تم الحذف" : "تم التنفيذ"));
        } else {
          setStatus("⚠️ تعذر تنفيذ الأمر");
        }
        return;
      }

      // Check for sequential commands (ثم، بعدها، و)
      const hasSequence = text.includes('ثم') || text.includes('بعدها') || text.includes(' و ');
      
      if (hasSequence) {
        // Split into sequential commands
        const commands = text.split(/ثم|بعدها| و /).map(c => c.trim());
        
        for (let i = 0; i < commands.length; i++) {
          const cmd = commands[i];
          setStatus(`🎯 تنفيذ الأمر ${i + 1}/${commands.length}...`);
          
          // التحقق من كل أمر إذا كان متعلق بالمهام
          const isCmdTaskRelated = /مهمة|مهام|task/i.test(cmd);
          
          if (isCmdTaskRelated) {
            const parsedData = await VoiceTaskManager.parseTaskCommand(cmd);
            const taskResult = await VoiceTaskManager.executeCommand(parsedData, cmd);
            setResponse(prev => prev + `\n\n✅ الأمر ${i + 1}: ${taskResult.message}`);
            await speak(taskResult.message);
          } else {
            const result = await RAREChat.process(cmd, {
              feature: "voice_assistant",
              capabilities: ["navigation", "task_management", "hr_analytics", "reports", "documents", "predictions"],
              context: {
                isSequential: true,
                commandNumber: i + 1,
                totalCommands: commands.length
              }
            });

            setResponse(prev => prev + `\n\n✅ الأمر ${i + 1}: ${result.message}`);
            await speak(result.message);
            
            if (result.action === "navigate" && result.page) {
              if (i === commands.length - 1) {
                setTimeout(() => {
                  window.location.href = createPageUrl(result.page);
                }, 2000);
              }
            }
          }
          
          // Wait between commands
          if (i < commands.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 1500));
          }
        }
        
        setStatus("✅ تم تنفيذ جميع الأوامر");
      } else {
        // Single command processing with enhanced context
        const result = await RAREChat.process(text, {
          feature: "voice_assistant",
          capabilities: ["navigation", "task_management", "hr_analytics", "reports", "documents", "predictions"]
        });

        setResponse(result.message);
        await speak(result.message);

        // Navigate if needed
        if (result.action === "navigate" && result.page) {
          setTimeout(() => {
            window.location.href = createPageUrl(result.page);
          }, 2000);
        }

        setStatus("✅ تم التنفيذ");
      }
    } catch (error) {
      console.error("Error processing voice command:", error);
      const errorMsg = "عذراً، حدث خطأ في معالجة الأمر";
      setResponse(errorMsg);
      await speak(errorMsg);
      setStatus("❌ خطأ");
    }
  };

  const speak = async (text, customSettings = {}) => {
    try {
      const speed = customSettings.speed || voiceSettings?.tts_speed || 1.0;
      const voice_id = voiceSettings?.tts_voice_id || "21m00Tcm4TlvDq8ikWAM";
      const language = voiceSettings?.stt_language || 'ar-SA';
      
      // Try ElevenLabs first with voice settings
      const response = await base44.functions.invoke('elevenLabsTTS', {
        text: text.substring(0, 500),
        voice_id: voice_id,
        speed: speed,
        language: language,
        stability: voiceSettings?.tts_stability || 0.5,
        similarity_boost: voiceSettings?.tts_similarity || 0.75
      });

      if (response.data?.audio_url) {
        const audio = new Audio(response.data.audio_url);
        audio.volume = voiceSettings?.tts_volume || 1.0;
        setIsSpeaking(true);
        audio.onended = () => setIsSpeaking(false);
        await audio.play();
        return;
      }
    } catch (error) {
      console.log('ElevenLabs TTS failed, using browser fallback:', error);
    }

    // Enhanced fallback to browser TTS with full customization
    if (!synthRef.current) return;

    synthRef.current.cancel();
    setIsSpeaking(true);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voiceSettings?.stt_language || 'ar-SA';
    
    // Apply user settings or defaults
    utterance.rate = voiceSettings?.tts_speed || 1.0;
    utterance.pitch = voiceSettings?.tts_pitch || 1.0;
    utterance.volume = voiceSettings?.tts_volume || 1.0;

    utterance.onend = () => {
      setIsSpeaking(false);
    };

    synthRef.current.speak(utterance);
  };

  const startListening = async () => {
    // طلب صلاحية المايك أولاً
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop()); // إيقاف بعد التحقق
      
      if (recognitionRef.current) {
        setIsListening(true);
        recognitionRef.current.start();
        setStatus("🎧 جاري الاستماع... تحدث الآن");
      }
    } catch (error) {
      console.error('Microphone permission error:', error);
      if (error.name === 'NotAllowedError') {
        setStatus("🔒 يرجى السماح بالوصول للمايك من إعدادات المتصفح");
      } else if (error.name === 'NotFoundError') {
        setStatus("🎤 لم يتم العثور على مايكروفون");
      } else {
        setStatus("❌ خطأ في الوصول للمايك: " + error.message);
      }
    }
  };

  const stopListening = () => {
    setIsListening(false);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    synthRef.current.cancel();
    setStatus("⏸️ متوقف");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-3xl font-semibold text-center tracking-tight flex items-center justify-center gap-3">TALK  TO  RARE


          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center space-y-6 py-6">
          {/* RARE Avatar with Animation */}
          <motion.div
            animate={{
              scale: isListening ? [1, 1.05, 1] : 1
            }}
            transition={{
              duration: 1.5,
              repeat: isListening ? Infinity : 0,
              ease: "easeInOut"
            }}
            className="relative">

            <RAREAvatar size="xl" animated={isListening || isSpeaking} />
            
            {/* Voice Waves */}
            {isListening &&
            <>
                <motion.div
                animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 border-4 border-purple-500 rounded-full" />

                <motion.div
                animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0, 0.3] }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
                className="absolute inset-0 border-4 border-pink-500 rounded-full" />

              </>
            }
            
            {isSpeaking &&
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border-4 border-cyan-400 rounded-full" />

            }
          </motion.div>

          {/* Status */}
          <div className="text-center px-4">
            <p className="text-lg font-bold text-gray-900 mb-2">{status}</p>
            {transcript &&
            <p className="text-sm text-gray-600 italic">"{transcript}"</p>
            }
          </div>

          {/* Response */}
          <AnimatePresence>
            {response &&
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border-2 border-indigo-200">

                <p className="text-sm text-gray-800 text-center leading-relaxed">
                  {response}
                </p>
              </motion.div>
            }
          </AnimatePresence>

          {/* Controls */}
          <div className="flex gap-4">
            <Button
              onClick={startListening}
              disabled={isListening}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-8">

              <Phone className="w-5 h-5 ml-2" />
              ابدأ الاستماع
            </Button>

            <Button
              onClick={stopListening}
              disabled={!isListening}
              variant="destructive"
              className="px-8">

              <MicOff className="w-5 h-5 ml-2" />
              إيقاف
            </Button>
          </div>

          {/* Voice Tips */}
          <div className="text-center text-xs text-gray-500 max-w-sm bg-blue-50 p-3 rounded-lg">
            <p className="mb-2 font-bold text-blue-700">💡 أوامر المهام الصوتية:</p>
            <p className="mb-1">• "أنشئ مهمة تصميم الشعار عاجلة"</p>
            <p className="mb-1">• "أكمل مهمة التقرير الشهري"</p>
            <p className="mb-1">• "عين مهمة المراجعة لأحمد"</p>
            <p className="mb-1">• "حدد موعد المهمة غداً"</p>
            <p className="mb-1">• "عرض المهام المعلقة"</p>
            <p>• "غير حالة المهمة إلى قيد التنفيذ"</p>
          </div>

          {/* Voice Settings & Language Detection */}
          <div className="w-full space-y-2">
            {detectedLanguage && detectedLanguage !== (voiceSettings?.stt_language || 'ar-SA') && (
              <div className="flex items-center justify-center gap-2 p-2 bg-blue-50 rounded-lg">
                <Languages className="w-4 h-4 text-blue-600" />
                <span className="text-xs text-blue-700">
                  تم اكتشاف اللغة: <strong>{detectedLanguage}</strong>
                </span>
              </div>
            )}

            {voiceSettings && (
              <div className="flex items-center justify-center gap-3 text-xs text-gray-600">
                <Badge variant="outline" className="gap-1">
                  <Volume2 className="w-3 h-3" />
                  سرعة: {voiceSettings.tts_speed}x
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <Mic className="w-3 h-3" />
                  {voiceSettings.stt_auto_detect ? 'اكتشاف تلقائي' : voiceSettings.stt_language}
                </Badge>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-2">
              <Button
                onClick={() => setShowSettings(true)}
                variant="outline"
                size="sm"
                className="border-purple-300 hover:bg-purple-50"
              >
                <Settings className="w-4 h-4 ml-2" />
                إعدادات الصوت
              </Button>

              <Button
                onClick={() => setShowTraining(true)}
                variant="outline"
                size="sm"
                className="border-blue-300 hover:bg-blue-50"
              >
                <Zap className="w-4 h-4 ml-2" />
                تدريب الصوت
              </Button>
            </div>
          </div>

          {voiceTraining && (
            <div className="text-center text-xs bg-green-50 p-2 rounded-lg">
              <p className="text-green-700">
                ✅ تم التدريب على اللهجة: <strong>{voiceTraining.dialect}</strong>
              </p>
            </div>
          )}
        </div>
      </DialogContent>

      {/* Voice Training Dialog */}
      <VoiceTrainingDialog 
        isOpen={showTraining} 
        onClose={() => setShowTraining(false)} 
      />

      {/* Voice Settings Dialog */}
      <AdvancedVoiceSettings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </Dialog>
  );
}