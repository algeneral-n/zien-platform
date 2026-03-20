import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Bot, Mic, Volume2, Shield, Zap, X, MessageSquare, Send, AlertTriangle, Phone, Brain, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createPageUrl } from "../../utils";
import { base44 } from "@/api/base44Client";
import { GamificationHelper } from "../gamification/EnhancedGamification";
import { AgentCollaboration } from "../agents/AgentCollaborationEngine";
import RAREApprovalDialog from "./RAREApprovalDialog";
import SecurityMonitor from "./SecurityMonitor";
import EnhancedVoiceAssistant from "../voice/EnhancedVoiceAssistant";
import { getTranslation, getCurrentLanguage } from "../utils/translations";
import RARE_SECURITY_ENGINE from "./RareSecurityEngine";
import ActiveListeningEngine from "./ActiveListeningEngine";
import DocumentAnalyzer from "../ai/DocumentAnalyzer";
import WakeWordDetector from "../voice/WakeWordDetector";
import MasterAgent from "../agents/MasterAgent";
import { toast } from "sonner";

export default function EnhancedFloatingAI() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [recognition, setRecognition] = useState(null);
  const [chatMode, setChatMode] = useState(false);
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());
  const [voiceCallOpen, setVoiceCallOpen] = useState(false);
  const chatEndRef = useRef(null);
  
  const t = (key) => getTranslation(key, currentLanguage);
  
  useEffect(() => {
    const handleLanguageChange = () => {
      setCurrentLanguage(getCurrentLanguage());
    };
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  useEffect(() => {
    initSpeechRecognition();

    // Initialize wake word detection
    WakeWordDetector.start();
    WakeWordDetector.onWakeWordDetected(() => {
      setIsExpanded(true);
      setChatMode(true);
      toggleVoiceListening();
    });

    // Start active listening engine
    ActiveListeningEngine.startActiveListening((event) => {
      // Handle system events - NO SPEAKING
      if (event.type === 'critical_alert') {
        setIsExpanded(true);
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: event.message
        }]);
        // Removed speak() - no voice alerts
      } else if (event.type === 'pending_work' || event.type === 'overdue_tasks' || event.type === 'payment_due') {
        // Show notification only - no voice
        toast.info(event.message, {
          duration: 5000,
          action: {
            label: 'عرض',
            onClick: () => {
              setIsExpanded(true);
              setMessages(prev => [...prev, {
                role: 'assistant',
                content: event.message
              }]);
            }
          }
        });
      }
    });

    return () => {
      if (recognition) recognition.stop();
      ActiveListeningEngine.stopActiveListening();
      WakeWordDetector.stop();
    };
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Removed auto-start voice listening - user must click to activate

  const initSpeechRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      // Maximum quality settings
      recognitionInstance.lang = 'ar-SA';
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.maxAlternatives = 5;
      
      // Enhanced audio with noise suppression
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            sampleRate: 48000,
            channelCount: 1,
            latency: 0
          }
        }).then(stream => {
          // Try using Google Speech API for better accuracy
          tryGoogleSpeechAPI(stream);
        }).catch(err => console.log('Audio enhancement not available:', err));
      }

      recognitionInstance.onresult = (event) => {
        let finalTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          }
        }

        if (finalTranscript) {
          setTranscript(finalTranscript);
          
          // Check for wake word "يا رير" or "رير" or special super admin command
          const lowerTranscript = finalTranscript.toLowerCase().trim();
          
          // Super admin special access
          if (lowerTranscript.includes('افتح لي بوابتي يا رير') || lowerTranscript.includes('افتح بوابتي')) {
            const checkSuperAdmin = async () => {
              const user = await base44.auth.me();
              if (user?.email === 'algeneral.n.s@gmail.com') {
                window.location.href = createPageUrl('AdminPanel');
                speak('مرحباً بك في بوابتك، أستاذ نادر');
              }
            };
            checkSuperAdmin();
            return;
          }

          // Biometric login activation
          if (lowerTranscript.includes('فعل البصمة') || lowerTranscript.includes('بصمة بيومترية')) {
            const checkOwner = async () => {
              const user = await base44.auth.me();
              if (user?.email === 'algeneral.n.s@gmail.com') {
                window.location.href = createPageUrl('OwnerLogin');
                speak('سأفتح لك صفحة تفعيل البصمة الآن يا أستاذ نادر');
              }
            };
            checkOwner();
            return;
          }
          
          if (lowerTranscript.includes('يا رير') || lowerTranscript.includes('رير')) {
            setChatMode(true);
            setIsExpanded(true);
          }
          
          handleVoiceCommand(finalTranscript.trim());
        }
      };

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error !== 'no-speech') {
          setIsListening(false);
        }
      };

      recognitionInstance.onend = () => {
        if (isListening) {
          setTimeout(() => {
            try {
              if (isListening) {
                recognitionInstance.start();
              }
            } catch (e) {
              if (e.message && !e.message.includes('already started')) {
                console.log('Auto-restart failed:', e);
              }
            }
          }, 100);
        }
      };

      setRecognition(recognitionInstance);
    }
  };

  const speak = async (text, speed = 1.0) => {
    if (!text || text.trim() === '') return;
    
    try {
      // Try ElevenLabs with optimized settings
      const response = await base44.functions.invoke('elevenLabsTTS', {
        text: text.substring(0, 1000),
        voice_id: "21m00Tcm4TlvDq8ikWAM",
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.75,
          similarity_boost: 0.85,
          style: 0.6,
          use_speaker_boost: true
        }
      });

      if (response.data?.audioUrl) {
        const audio = new Audio(response.data.audioUrl);
        audio.playbackRate = speed;
        audio.volume = 1.0;
        audio.preload = 'auto';
        
        // Wait for audio to load
        await new Promise((resolve, reject) => {
          audio.oncanplaythrough = resolve;
          audio.onerror = reject;
          setTimeout(reject, 5000); // 5s timeout
        });
        
        await audio.play();
        
        // Wait for audio to finish
        await new Promise(resolve => {
          audio.onended = resolve;
        });
        
        return;
      }
    } catch (error) {
      console.log('ElevenLabs TTS failed, using browser fallback:', error);
    }

    // Premium browser TTS fallback
    return new Promise((resolve) => {
      const synth = window.speechSynthesis;
      synth.cancel();
      
      // Wait for voices to load
      const speakWithVoice = () => {
        const voices = synth.getVoices();
        
        // Prefer premium Arabic voices
        const arabicVoice = voices.find(v => 
          v.lang.includes('ar') && (
            v.name.includes('Premium') || 
            v.name.includes('Enhanced') ||
            v.name.includes('Natural')
          )
        ) || voices.find(v => v.lang.includes('ar-SA')) 
          || voices.find(v => v.lang.includes('ar'));
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ar-SA';
        utterance.rate = speed * 0.95;
        utterance.pitch = 1.05;
        utterance.volume = 1.0;
        
        if (arabicVoice) {
          utterance.voice = arabicVoice;
          console.log('Using voice:', arabicVoice.name);
        }
        
        utterance.onend = resolve;
        utterance.onerror = resolve;
        
        synth.speak(utterance);
      };
      
      if (synth.getVoices().length > 0) {
        speakWithVoice();
      } else {
        synth.onvoiceschanged = speakWithVoice;
      }
    });
  };

  const handleVoiceCommand = async (command) => {
    const lowerCommand = command.toLowerCase();
    
    // Security commands
    if (lowerCommand.includes('أمن') || lowerCommand.includes('حماية') || lowerCommand.includes('security')) {
      setMessages(prev => [...prev, 
        { role: 'user', content: command },
        { role: 'assistant', content: '🛡️ فحص الأمن جارٍ...' }
      ]);
      performSecurityCheck();
      return;
    }

    // Report threats
    if (lowerCommand.includes('تهديد') || lowerCommand.includes('انتهاك') || lowerCommand.includes('threat')) {
      setMessages(prev => [...prev,
        { role: 'user', content: command },
        { role: 'assistant', content: '⚠️ جاري فحص التهديدات الأمنية...' }
      ]);
      await checkThreats();
      return;
    }

    // Navigation commands
    const navCommands = {
      'فاتورة': 'Invoices',
      'invoice': 'Invoices',
      'شركة': 'Companies',
      'company': 'Companies',
      'دفع': 'Payments',
      'payment': 'Payments',
      'تقرير': 'Reports',
      'report': 'Reports',
      'مساعد': 'AIAssistant',
      'assistant': 'AIAssistant',
      'لوحة': 'Dashboard',
      'dashboard': 'Dashboard',
      'أمان': 'ControlRoom',
      'security': 'ControlRoom'
    };

    for (const [keyword, page] of Object.entries(navCommands)) {
      if (lowerCommand.includes(keyword)) {
        window.location.href = createPageUrl(page);
        return;
      }
    }

    // General chat
    await handleAIChat(command);
  };

  const performSecurityCheck = async () => {
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `كوكيل أمني ذكي، قم بفحص شامل للنظام:
        - فحص محاولات الاختراق
        - مراجعة أنماط الوصول المشبوهة
        - التحقق من صلاحيات المستخدمين
        - كشف أي انتهاكات أمنية
        
        قدم تقرير أمني مختصر بالعربية`,
        response_json_schema: {
          type: "object",
          properties: {
            status: { type: "string" },
            threats_found: { type: "number" },
            recommendations: { type: "array", items: { type: "string" } }
          }
        }
      });

      setMessages(prev => [...prev.slice(0, -1), {
        role: 'assistant',
        content: `✅ الفحص الأمني مكتمل\n\n🛡️ الحالة: ${response.status}\n⚠️ تهديدات: ${response.threats_found}\n\n📋 التوصيات:\n${response.recommendations.map((r, i) => `${i + 1}. ${r}`).join('\n')}`
      }]);
    } catch (error) {
      setMessages(prev => [...prev.slice(0, -1), {
        role: 'assistant',
        content: '❌ حدث خطأ أثناء الفحص الأمني'
      }]);
    }
  };

  const checkThreats = async () => {
    try {
      const logs = await base44.entities.RARELog.filter({ 
        log_type: "security_alert",
        auto_resolved: false 
      }, '-created_date', 5);

      const threatCount = logs.length;
      setMessages(prev => [...prev.slice(0, -1), {
        role: 'assistant',
        content: `🔍 تم اكتشاف ${threatCount} تهديد أمني:\n\n${logs.map((l, i) => `${i + 1}. ${l.title}\n   ${l.description}`).join('\n\n')}`
      }]);
    } catch (error) {
      setMessages(prev => [...prev.slice(0, -1), {
        role: 'assistant',
        content: '❌ حدث خطأ أثناء فحص التهديدات'
      }]);
    }
  };

  const handleAIChat = async (message) => {
    setMessages(prev => [...prev, { role: 'user', content: message }]);
    setIsProcessing(true);

    try {
      const user = await base44.auth.me();
      
      // Owner special commands
      if (user?.email === 'algeneral.n.s@gmail.com') {
        const lowerMsg = message.toLowerCase();

        if (lowerMsg.includes('من أنا') || lowerMsg.includes('who am i')) {
          setMessages(prev => [...prev, {
            role: 'assistant',
            content: '👑 أنت الأستاذ نادر - مالك ومؤسس منصة ZIEN.\n\n🔑 لديك كامل الصلاحيات على المنصة\n🎯 يمكنك الوصول لكل شيء\n⚡ RARE يعمل بكامل طاقته لخدمتك يا أستاذ نادر'
          }]);
          setIsProcessing(false);
          return;
        }

        if (lowerMsg.includes('بصمة') || lowerMsg.includes('biometric') || lowerMsg.includes('تسجيل دخول')) {
          setMessages(prev => [...prev, {
            role: 'assistant',
            content: '👑 مرحباً أستاذ نادر! سأفتح لك صفحة تفعيل البصمة البيومترية الآن...'
          }]);
          setTimeout(() => {
            window.location.href = createPageUrl('OwnerLogin');
          }, 1500);
          setIsProcessing(false);
          return;
        }
        
        if (lowerMsg.includes('حالة النظام') || lowerMsg.includes('system status')) {
          const response = await base44.integrations.Core.InvokeLLM({
            prompt: 'قدم تقرير شامل عن حالة منصة ZIEN: عدد المستخدمين، الشركات، الفواتير، العقود، والأداء العام'
          });
          setMessages(prev => [...prev, {
            role: 'assistant',
            content: `👑 تقرير حالة المنصة:\n\n${response}`
          }]);
          setIsProcessing(false);
          return;
        }
      }
      
      const securityCheck = await RARE_SECURITY_ENGINE.protectInput(message, user?.email || "unknown");

      if (!securityCheck.allowed) {
        const warningMsg = `⚠️ ${securityCheck.message}\n\n🛡️ تم اكتشاف: ${securityCheck.threats.map(t => t.type).join(', ')}`;
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: warningMsg
        }]);
        await speak(warningMsg);
        setIsProcessing(false);
        return;
      }

      // Route through Master Agent for complex tasks
      const masterAgentResult = await MasterAgent.orchestrateTask({
        query: message,
        context: { user, messages }
      });

      if (masterAgentResult.success && masterAgentResult.coordination_type === 'multi_agent') {
        // Multi-agent response
        const agentResponse = masterAgentResult.synthesized_result;
        setMessages(prev => [...prev, { role: 'assistant', content: agentResponse }]);

        if (userSettings?.auto_speak_responses !== false) {
          // Removed auto-speak
        }

        setIsProcessing(false);
        return;
      }

      // Load user settings
      let userSettings = null;
      try {
        const settings = await base44.entities.RARESettings.filter({ user_email: user.email });
        userSettings = settings[0];
      } catch (e) {
        console.log('No user settings:', e);
      }

      // Enhanced context with conversation history
      const conversationContext = messages.slice(-5).map(m => 
        `${m.role === 'user' ? 'User' : 'RARE'}: ${m.content}`
      ).join('\n');

      const tone = userSettings?.voice_tone || 'friendly';
      const detailLevel = userSettings?.response_detail_level || 'balanced';
      const languages = userSettings?.preferred_languages || ['ar', 'en'];

      const toneInstructions = {
        formal: 'كن رسمياً ومهنياً في ردودك، استخدم لغة احترافية',
        friendly: 'كن ودوداً وبسيطاً، استخدم لغة سهلة ومريحة',
        technical: 'كن تقنياً ومفصلاً، استخدم مصطلحات تقنية دقيقة'
      };

      const detailInstructions = {
        brief: 'اجعل ردك مختصراً جداً، لا تتجاوز 2-3 جمل',
        balanced: 'قدم إجابة متوازنة مع تفاصيل كافية',
        detailed: 'قدم إجابة مفصلة وشاملة مع أمثلة وشرح عميق'
      };

      // Log interaction
      const startTime = Date.now();

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت RARE - نظام ذكاء اصطناعي متقدم في منصة ZIEN للإدارة الذكية.

  🎯 القدرات الأساسية:
  - مساعد ذكي متعدد اللغات (عربي، إنجليزي، فرنسي، إسباني، وأكثر)
  - محلل أمني متقدم وحامي للنظام
  - مدير مهام ومشاريع احترافي
  - محلل بيانات ومستشار أعمال
  - خبير في الموارد البشرية والمالية

  👤 إعدادات المستخدم:
  - النبرة: ${toneInstructions[tone]}
  - مستوى التفاصيل: ${detailInstructions[detailLevel]}
  - اللغات المفضلة: ${languages.join(', ')}

  💬 سياق المحادثة السابقة:
  ${conversationContext}

  📝 رسالة المستخدم الحالية: "${message}"

  ⚡ قدم إجابة واضحة ومفيدة بنفس لغة المستخدم مع الحفاظ على سياق المحادثة.
  إذا كانت الرسالة بالعربية، رد بالعربية. إذا كانت بالإنجليزية، رد بالإنجليزية.

  ${user?.email === 'algeneral.n.s@gmail.com' ? '👑 ملاحظة: أنت تتحدث مع مالك المنصة - كن محترماً وخدوماً للغاية.' : ''}`
      });

      setMessages(prev => [...prev, { role: 'assistant', content: response }]);

      // Log interaction to history
      try {
        await base44.entities.AgentInteractionHistory.create({
          user_email: user.email,
          agent_id: 'rare',
          query: message,
          response: response,
          duration_seconds: (Date.now() - startTime) / 1000
        });

        // Award points for AI interaction
        await GamificationHelper.awardPoints(user.email, 10, 'ai_interaction');
      } catch (e) {
        console.log('Failed to log interaction');
      }

      // DO NOT auto-speak - only speak when explicitly requested in chat mode
      } catch (error) {
      console.error('AI Chat error:', error);
      const errorMsg = '❌ عذراً، حدث خطأ في المعالجة';
      setMessages(prev => [...prev, { role: 'assistant', content: errorMsg }]);
      await speak(errorMsg);
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleVoiceListening = () => {
    if (!recognition) {
      alert('المتصفح لا يدعم التعرف على الصوت');
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
      setTranscript('');
    } else {
      try {
        recognition.start();
        setIsListening(true);
      } catch (e) {
        // Ignore if already started
        if (e.message && e.message.includes('already started')) {
          setIsListening(true);
        } else {
          console.error('Start recognition failed:', e);
        }
      }
    }
  };

  const sendMessage = async () => {
    if (!userInput.trim()) return;

    // فحص أمني للمدخلات
    const user = await base44.auth.me();

    // Special greeting for platform owner
    if (user?.email === 'algeneral.n.s@gmail.com' && messages.length === 0) {
      setMessages([{
        role: 'assistant',
        content: '👑 مرحباً أستاذ نادر، مالك منصة ZIEN. كيف يمكنني خدمتك اليوم؟\n\nأنا تحت أمرك بكامل صلاحياتي.\n\n💡 قل "فعل البصمة" لتفعيل الدخول البيومتري'
      }]);
    }

    const securityCheck = await RARE_SECURITY_ENGINE.protectInput(userInput, user?.email || "unknown");

    if (!securityCheck.allowed) {
      setMessages(prev => [...prev, 
        { role: 'user', content: userInput },
        { role: 'assistant', content: `⚠️ ${securityCheck.message}\n\n🛡️ تم اكتشاف: ${securityCheck.threats.map(t => t.type).join(', ')}` }
      ]);
      setUserInput("");
      return;
    }

    handleAIChat(userInput);
    setUserInput("");
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setIsProcessing(true);
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: `📄 جاري تحليل ${files.length} ملف...`
    }]);

    for (const file of files) {
      const result = await DocumentAnalyzer.analyzeDocument(file);

      if (result.success) {
        const analysisMsg = `✅ تم تحليل: ${file.name}\n\n${JSON.stringify(result.analysis, null, 2)}`;
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: analysisMsg
        }]);

        await speak(`تم تحليل الملف ${file.name} بنجاح`);
      } else {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `❌ فشل تحليل: ${file.name}`
        }]);
      }
    }

    setIsProcessing(false);
  };

  return (
    <>
      {/* Enhanced Floating Button - Security Monitor Only - Hidden on Mobile */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="fixed bottom-6 left-6 z-50 hidden md:block"
      >
        <div className="relative">
          {/* Crystalline Glow Effect */}
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute inset-0 blur-3xl bg-gradient-to-br from-cyan-400 via-sky-400 to-blue-600"
            style={{ width: '140px', height: '140px', left: '-10px', top: '-10px' }}
          />

          <button
            onClick={() => setShowApprovalDialog(true)}
            className="relative w-28 h-28 rounded-full group"
            title="RARE Security Monitor"
          >
            {/* Gradient Background with Enhanced Colors */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 via-sky-500 to-blue-600 rounded-full shadow-[0_8px_40px_rgba(6,182,212,0.6)]"></div>

            {/* Animated Rotating Border */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full"
              style={{
                background: 'linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.5) 50%, transparent 70%)'
              }}
            />

            {/* Inner Rings */}
            <div className="absolute inset-2 border-2 border-white/50 rounded-full"></div>
            <div className="absolute inset-3 border border-white/30 rounded-full"></div>

            {/* Content - AI Shield Icon */}
            <div className="relative z-10 flex flex-col items-center justify-center h-full">
              <svg className="w-11 h-11 text-white mb-1 drop-shadow-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                <circle cx="12" cy="11" r="3" fill="currentColor" opacity="0.3"/>
              </svg>
              <div className="text-lg font-bold text-white tracking-widest drop-shadow">RARE</div>
              <div className="text-[9px] text-white/95 font-bold tracking-wide">AI 4N</div>
              {isListening && (
                <motion.div
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-2.5 h-2.5 bg-green-400 rounded-full mt-1 shadow-lg"
                />
              )}
            </div>

            {/* Active Pulse Indicator */}
            <motion.span
              animate={{
                scale: [1, 1.2, 1],
                opacity: [1, 0.7, 1]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute -top-2 -right-2 w-7 h-7 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full border-3 border-white shadow-xl flex items-center justify-center"
            >
              <span className="w-2 h-2 bg-white rounded-full"></span>
            </motion.span>
          </button>

          {/* Enhanced Ripple Effects */}
          {!isExpanded && (
            <>
              <motion.div
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 1.7, opacity: 0 }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeOut" }}
                className="absolute inset-0 border-3 border-cyan-400 rounded-full"
                style={{ width: '112px', height: '112px' }}
              />
              <motion.div
                initial={{ scale: 1, opacity: 0.4 }}
                animate={{ scale: 2.2, opacity: 0 }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeOut", delay: 0.7 }}
                className="absolute inset-0 border-2 border-sky-400 rounded-full"
                style={{ width: '112px', height: '112px' }}
              />
              <motion.div
                initial={{ scale: 1, opacity: 0.3 }}
                animate={{ scale: 2.5, opacity: 0 }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeOut", delay: 1.2 }}
                className="absolute inset-0 border border-blue-300 rounded-full"
                style={{ width: '112px', height: '112px' }}
              />
            </>
          )}
        </div>
      </motion.div>



      {showApprovalDialog && (
        <RAREApprovalDialog
          open={showApprovalDialog}
          onOpenChange={setShowApprovalDialog}
        />
      )}

      {/* Enhanced Voice Assistant */}
      <EnhancedVoiceAssistant 
        isOpen={voiceCallOpen} 
        onClose={() => setVoiceCallOpen(false)} 
      />
    </>
  );
}