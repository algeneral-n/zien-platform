import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "../utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Bot, MessageSquare, FileText, BarChart3, Mic, Upload,
  Send, Sparkles, Loader2, Download, TrendingUp, Shield,
  Brain, FileSpreadsheet, Activity, Rocket, X, CheckCircle,
  AlertCircle, Clock, User, Users, Globe, Check, LayoutDashboard,
  Calendar, Lock
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import AnimatedRAREAvatar from "../components/rare/AnimatedRAREAvatar";
import { getTranslation, getCurrentLanguage, supportedLanguages } from "../components/utils/translations";
import { detectLanguage, getLanguageName } from "../components/utils/LanguageDetector";
import UserPreferencesDialog from "../components/profile/UserPreferencesDialog";
import RealtimeDocumentEditor from "../components/collaboration/RealtimeDocumentEditor";
import VoiceToVoiceEngine from "../components/voice/VoiceToVoiceEngine";
import PersonalitySelector from "../components/rare/PersonalitySelector";
import PersonalizedDashboard from "../components/rare/PersonalizedDashboard";
import MeetingAssistant from "../components/rare/MeetingAssistant";
import AdvancedRAREConversation from "../components/rare/AdvancedRAREConversation";
import DocumentQueryEngine from "../components/rare/DocumentQueryEngine";
import RAREDirectorDashboard from "../components/rare/RAREDirectorDashboard";

/**
 * RARE المدير - النسخة الكاملة المخصصة للمؤسس فقط
 * يشمل: الأمان، المراقبة، التقارير، التحليلات المتقدمة
 * ممنوع الوصول لأي مستخدم آخر
 */

export default function RAREAI() {
  // ALL States must be declared BEFORE any conditional returns
  const [currentUser, setCurrentUser] = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());
  const [selectedService, setSelectedService] = useState(null);
  const [userPreferences, setUserPreferences] = useState(null);
  const [showPreferences, setShowPreferences] = useState(false);
  const [showCollabEditor, setShowCollabEditor] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [currentDocumentId, setCurrentDocumentId] = useState(null);
  
  // Chat State
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  // Voice State
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [wakeWordActive, setWakeWordActive] = useState(false);
  const [voiceAutoMode, setVoiceAutoMode] = useState(true);
  const [showPersonalitySelector, setShowPersonalitySelector] = useState(false);
  const [rarePersonality, setRarePersonality] = useState('friendly');
  const [showDashboard, setShowDashboard] = useState(true);
  const [showMeetingAssistant, setShowMeetingAssistant] = useState(false);
  
  // Report State
  const [reportType, setReportType] = useState("financial");
  const [generatedReport, setGeneratedReport] = useState(null);
  
  // Document State
  const [documentData, setDocumentData] = useState({
    title: "",
    clientName: "",
    value: 0,
    terms: ""
  });
  const [generatedDocument, setGeneratedDocument] = useState(null);
  
  // File Analysis
  const [uploadedFile, setUploadedFile] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);

  const t = (key) => getTranslation(key, currentLanguage);
  const tSimple = (ar, en) => currentLanguage === 'ar' ? ar : en;

  useEffect(() => {
    checkFounderAccess();
  }, []);

  const checkFounderAccess = async () => {
    try {
      const userData = await base44.auth.me();

      const SUPER_ADMIN_EMAIL = "algeneral.n.s@gmail.com";
      if (userData.email !== SUPER_ADMIN_EMAIL) {
        setAccessDenied(true);
        setLoading(false);
        setTimeout(() => {
          window.location.href = createPageUrl("RAREAssistant");
        }, 2000);
        return;
      }
      
      setCurrentUser(userData);
      setUser(userData);
      await loadData(userData);
      initVoiceEngine();
      setLoading(false);
    } catch (error) {
      console.error("Access check error:", error);
      setAccessDenied(true);
      setLoading(false);
    }
  };

  const initVoiceEngine = () => {
    console.log('Initializing RARE AI voice engine...');
    VoiceToVoiceEngine.setLanguage(currentLanguage);
    
    VoiceToVoiceEngine.startWakeWordListening(() => {
      console.log('Wake word detected in RARE AI!');
      toast.success(currentLanguage === 'ar' ? '🎤 نعم، تفضل' : '🎤 Yes, go ahead', {
        duration: 1500
      });
      setWakeWordActive(true);
      
      setTimeout(() => {
        startListening();
        setWakeWordActive(false);
      }, 500);
    });
    
    toast.success(currentLanguage === 'ar' ? '🎤 قل "هاي رير" للبدء' : '🎤 Say "Hey RARE" to start', {
      duration: 3000
    });
  };

  const loadData = async (userData) => {
    try {
      const prefs = await base44.entities.UserPreference.filter({ user_email: userData.email });
      if (prefs.length > 0) {
        setUserPreferences(prefs[0]);
        if (prefs[0].rare_personality) {
          setRarePersonality(prefs[0].rare_personality);
        }
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-900 via-blue-900 to-indigo-900">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-cyan-400 animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  // Access denied state
  if (accessDenied) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-900 via-orange-900 to-yellow-900">
        <Card className="max-w-md bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-300">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              🔒 مخصص للمؤسس فقط
            </h3>
            <p className="text-gray-700 mb-4">
              RARE المدير مخصص فقط لمؤسس المنصة
            </p>
            <p className="text-sm text-gray-600">
              جاري التحويل لـ RARE Assistant...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const services = [
    {
      id: 'director',
      icon: Shield,
      title: tSimple('لوحة المدير', 'Director Dashboard'),
      description: tSimple('إدارة الشركات والاشتراكات', 'Manage companies & subscriptions'),
      color: 'from-yellow-500 to-orange-600'
    },
    {
      id: 'dashboard',
      icon: LayoutDashboard,
      title: tSimple('لوحتي الشخصية', 'My Dashboard'),
      description: tSimple('نظرة شاملة على نشاطك', 'Overview of your activity'),
      color: 'from-cyan-500 to-blue-500'
    },
    {
      id: 'chat',
      icon: MessageSquare,
      title: tSimple('محادثة ذكية', 'Smart Chat'),
      description: tSimple('تحدث مع RARE بذكاء سياقي', 'Chat with contextual intelligence'),
      color: 'from-blue-500 to-indigo-500'
    },
    {
      id: 'advanced_chat',
      icon: Brain,
      title: tSimple('محادثة متقدمة', 'Advanced Chat'),
      description: tSimple('استعلامات معقدة + تحليل مستندات', 'Complex queries + document analysis'),
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 'meetings',
      icon: Calendar,
      title: tSimple('مساعد الاجتماعات', 'Meeting Assistant'),
      description: tSimple('تسجيل وتحليل اجتماعاتك', 'Record and analyze meetings'),
      color: 'from-orange-500 to-red-500'
    },
    {
      id: 'reports',
      icon: FileText,
      title: tSimple('تقارير متقدمة', 'Advanced Reports'),
      description: tSimple('تقارير مالية وتحليلية', 'Financial and analytical reports'),
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 'documents',
      icon: FileSpreadsheet,
      title: tSimple('إنشاء مستندات', 'Generate Documents'),
      description: tSimple('عقود وفواتير احترافية', 'Professional contracts & invoices'),
      color: 'from-green-500 to-emerald-500'
    },
    {
      id: 'analysis',
      icon: BarChart3,
      title: tSimple('تحليل ملفات', 'File Analysis'),
      description: tSimple('تحليل عميق للبيانات', 'Deep data analysis'),
      color: 'from-orange-500 to-red-500'
    }
  ];

  const startListening = async () => {
    console.log('🎤 Starting RARE AI listening...');
    
    // Stop speaking immediately if RARE is talking
    if (isSpeaking) {
      console.log('⏹️ Interrupting RARE speech');
      VoiceToVoiceEngine.stopSpeaking();
      setIsSpeaking(false);
    }
    
    setIsListening(true);
    
    try {
      console.log('🎤 Requesting microphone access...');
      await VoiceToVoiceEngine.startListening(
        async (text, isFinal) => {
          console.log('📝 Got:', text, 'Final:', isFinal);
          setInput(text);
          
          if (isFinal && text.trim()) {
            console.log('✅ Processing message:', text);
            setIsListening(false);
            await sendMessage(text);
          }
        },
        () => {
          console.log('🛑 Stopped');
          setIsListening(false);
        }
      );
      console.log('✅ Listening active!');
    } catch (error) {
      console.error('❌ Listening error:', error);
      setIsListening(false);
      toast.error((currentLanguage === 'ar' ? '❌ خطأ: ' : '❌ Error: ') + error.message);
    }
  };

  const stopListening = () => {
    VoiceToVoiceEngine.stopListening();
    setIsListening(false);
  };

  const speak = async (text) => {
    console.log('RARE speaking:', text);
    setIsSpeaking(true);
    
    // Enable interruption - stop if user starts speaking
    VoiceToVoiceEngine.toggleInterruption(true);
    
    try {
      await VoiceToVoiceEngine.speak(text, currentLanguage);
      console.log('Speech completed');
      
      // Auto start listening after speaking if in auto mode
      if (voiceAutoMode && selectedService === 'chat') {
        setTimeout(() => {
          console.log('Auto-starting listening after speech...');
          startListening();
        }, 500);
      }
    } catch (error) {
      console.error('Speech error:', error);
    } finally {
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    VoiceToVoiceEngine.stopSpeaking();
    setIsSpeaking(false);
  };

  const sendMessage = async (voiceInput = null) => {
    const messageText = voiceInput || input;
    if (!messageText.trim()) return;

    const userMessage = { role: "user", content: messageText };
    setMessages([...messages, userMessage]);
    setInput("");
    setIsTyping(true);

    try {
      // Auto-detect language
      const detectedLang = await detectLanguage(messageText);
      const langName = getLanguageName(detectedLang);
      
      // Build personality-based instructions
      const personalityInstructions = {
        professional: detectedLang === 'ar' 
          ? 'كن محترفاً ورسمياً، استخدم لغة دقيقة، ركز على الحقائق والأرقام'
          : 'Be professional and formal, use precise language, focus on facts and numbers',
        friendly: detectedLang === 'ar'
          ? 'كن ودوداً ودافئاً، أظهر تعاطف، استخدم تعبيرات داعمة ومشجعة'
          : 'Be friendly and warm, show empathy, use supportive expressions',
        witty: detectedLang === 'ar'
          ? 'كن ذكياً ومرحاً، استخدم فكاهة لطيفة ومناسبة، اجعل المحادثة ممتعة'
          : 'Be witty and fun, use appropriate humor, make conversation enjoyable',
        mentor: detectedLang === 'ar'
          ? 'كن معلماً صبوراً، اشرح بالتفصيل، استخدم أمثلة، تأكد من فهم المستخدم'
          : 'Be a patient mentor, explain in detail, use examples, ensure understanding',
        concise: detectedLang === 'ar'
          ? 'كن مختصراً جداً، مباشر للنقطة، ردود قصيرة بدون تفاصيل زائدة'
          : 'Be very concise, straight to point, short responses without extra details',
        strategic: detectedLang === 'ar'
          ? 'كن تحليلياً واستراتيجياً، قدم رؤى عميقة، فكر في المدى البعيد'
          : 'Be analytical and strategic, provide deep insights, think long-term'
      };
      
      // Build personalized context
      let personalizedContext = "";
      if (userPreferences) {
        personalizedContext = `\n\nسياق المستخدم الشخصي:
- المجال: ${userPreferences.industry || 'غير محدد'}
- نمط اللغة المفضل: ${userPreferences.language_style || 'رسمي'}
- مستوى التفاصيل: ${userPreferences.preferred_response_length || 'متوسط'}
- الاهتمامات: ${userPreferences.interests?.join(', ') || 'غير محدد'}

تأكد من الرد بأسلوب يناسب هذه التفضيلات.`;
      }

      // Build conversation context
      const conversationContext = messages.slice(-4).map(m => 
        `${m.role === 'user' ? 'User' : 'RARE'}: ${m.content}`
      ).join('\n');

      // Check if we should ask follow-up
      const shouldAskFollowup = messages.length > 0 && 
                                messages.length % 3 === 0 &&
                                !messageText.includes('؟') && 
                                !messageText.includes('?');

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت RARE - مساعد صوتي ذكي.

شخصيتك: ${rarePersonality}
${personalityInstructions[rarePersonality]}

المحادثة:
${conversationContext}

المستخدم (${langName}): "${messageText}"
${personalizedContext}

⚠️ قواعد صارمة:
- رد بـ ${langName} فقط
- افهم كل اللهجات: مصري (عامل، عايز، ازيك)، خليجي (شلونك، وين، تبي)، شامي (كيفك، شو، بدك)، مغربي (كيداير، واش، بغيت)، عراقي (شلونك، شنو، تريد)
- رد بنفس اللهجة إذا كان عامي
- CRITICAL: ردك لازم يكون قصير (2-3 جمل max) - هذا للصوت!
- ممنوع الشرح الطويل - مباشر للنقطة
- استخدم 1-2 إيموجي فقط
${shouldAskFollowup ? `- سؤال متابعة واحد قصير (جملة واحدة)` : ''}

مستوى التفاصيل: ${userPreferences?.preferred_response_length === 'detailed' ? 'متوسط' : 'قصير جداً'}

RARE:`,
        add_context_from_internet: messageText.includes('search') || messageText.includes('بحث') || 
                                    messageText.includes('current') || messageText.includes('latest') ||
                                    messageText.includes('أخبار') || messageText.includes('news')
      });

      setMessages(prev => [...prev, { role: "assistant", content: response }]);
      
      // Save interaction to history with sentiment
      if (userPreferences) {
        const updatedHistory = [
          ...(userPreferences.interaction_history || []),
          { 
            date: new Date().toISOString(), 
            topic: messageText.substring(0, 50),
            personality: rarePersonality,
            language: detectedLang,
            satisfaction: 5 
          }
        ].slice(-50);
        
        await base44.entities.UserPreference.update(userPreferences.id, {
          interaction_history: updatedHistory,
          rare_personality: rarePersonality
        });
      }
      
      // Auto-speak all responses
      speak(response);
    } catch (error) {
      toast.error(tSimple("فشل إرسال الرسالة", "Failed to send message"));
    } finally {
      setIsTyping(false);
    }
  };

  const generateReport = async () => {
    setLoading(true);
    try {
      const [invoices, payments, contracts] = await Promise.all([
        base44.entities.Invoice.list('-created_date', 100),
        base44.entities.Payment.list('-created_date', 100),
        base44.entities.Contract.list()
      ]);

      const totalRevenue = payments
        .filter(p => p.status === 'مكتمل')
        .reduce((sum, p) => sum + (p.amount || 0), 0);

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `قم بإنشاء تقرير ${reportType} شامل ومفصل.

البيانات:
- إجمالي الفواتير: ${invoices.length}
- المدفوعات المكتملة: ${payments.filter(p => p.status === 'مكتمل').length}
- العقود النشطة: ${contracts.filter(c => c.status === 'نشط').length}
- إجمالي الإيرادات: ${totalRevenue.toLocaleString()} AED

قدم تقرير احترافي يتضمن:
1. ملخص تنفيذي
2. تحليل مفصل
3. مؤشرات أداء
4. توصيات`,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            executive_summary: { type: "string" },
            analysis: { type: "string" },
            kpis: { type: "array", items: { type: "object" } },
            recommendations: { type: "array", items: { type: "string" } }
          }
        }
      });

      setGeneratedReport(response);
      toast.success(tSimple("تم إنشاء التقرير", "Report generated"));
    } catch (error) {
      toast.error(tSimple("فشل إنشاء التقرير", "Failed to generate report"));
    } finally {
      setLoading(false);
    }
  };

  const generateDocument = async () => {
    setLoading(true);
    try {
      const document = await base44.integrations.Core.InvokeLLM({
        prompt: `قم بإنشاء مستند احترافي:

التفاصيل:
- العنوان: ${documentData.title}
- العميل: ${documentData.clientName}
- القيمة: ${documentData.value} AED
- الشروط: ${documentData.terms}

المطلوب: مستند كامل جاهز للاستخدام`,
        response_json_schema: {
          type: "object",
          properties: {
            document_title: { type: "string" },
            document_content: { type: "string" },
            legal_review: { type: "string" }
          }
        }
      });

      // Save document for collaboration
      const docId = `doc_${Date.now()}`;
      await base44.entities.DocumentCollaboration.create({
        document_id: docId,
        document_type: 'report',
        document_content: document.document_content,
        owner_email: user.email,
        collaborators: [],
        status: 'draft'
      });

      setGeneratedDocument(document);
      setCurrentDocumentId(docId);
      toast.success(tSimple("تم إنشاء المستند", "Document generated"));
    } catch (error) {
      toast.error(tSimple("فشل إنشاء المستند", "Failed to generate document"));
    } finally {
      setLoading(false);
    }
  };

  const analyzeFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setUploadedFile(file.name);

      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `قم بتحليل شامل للملف المرفق وقدم:
1. ملخص تنفيذي
2. الرؤى الرئيسية
3. تحليل البيانات
4. توصيات`,
        file_urls: [file_url],
        response_json_schema: {
          type: "object",
          properties: {
            executive_summary: { type: "string" },
            key_insights: { type: "array", items: { type: "string" } },
            recommendations: { type: "array", items: { type: "string" } }
          }
        }
      });

      setAnalysisResult(analysis);
      toast.success(tSimple("تم تحليل الملف", "File analyzed"));
    } catch (error) {
      toast.error(tSimple("فشل تحليل الملف", "Failed to analyze file"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6915e18c2e5fc6059e036114/3729d1dbc_ZIEN9.jpg)'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/20 via-blue-900/20 to-indigo-900/20"></div>
      </div>

      {/* RARE Full-body Character */}
      <img
        src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6915e18c2e5fc6059e036114/260895ee5_6414f8da-c185-480f-96ea-54810e90ca2a.png"
        alt="RARE Character"
        className="pointer-events-none select-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[280px] md:w-[420px] lg:w-[520px] drop-shadow-[0_20px_60px_rgba(0,180,216,0.25)]"
      />

      {/* RARE Full-body Character */}
      <img
        src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6915e18c2e5fc6059e036114/260895ee5_6414f8da-c185-480f-96ea-54810e90ca2a.png"
        alt="RARE Character"
        className="pointer-events-none select-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[280px] md:w-[420px] lg:w-[520px] drop-shadow-[0_20px_60px_rgba(0,180,216,0.25)]"
      />

      {/* Top Action Buttons */}
      <div className="absolute top-4 right-4 z-50 flex gap-2 flex-wrap">
        <Button
          onClick={() => setShowPersonalitySelector(true)}
          size="sm"
          className="bg-gradient-to-r from-purple-500/80 to-pink-500/80 hover:from-purple-600/90 hover:to-pink-600/90 backdrop-blur-xl"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          {tSimple('الشخصية', 'Personality')}
        </Button>
        <Button
          onClick={() => {
            setVoiceAutoMode(!voiceAutoMode);
            toast.success(voiceAutoMode 
              ? (currentLanguage === 'ar' ? '⏸️ الوضع اليدوي' : '⏸️ Manual mode')
              : (currentLanguage === 'ar' ? '▶️ الوضع التلقائي' : '▶️ Auto mode')
            );
          }}
          size="sm"
          className={voiceAutoMode 
            ? "bg-green-500/80 hover:bg-green-600/90 backdrop-blur-xl animate-pulse" 
            : "bg-gray-500/80 hover:bg-gray-600/90 backdrop-blur-xl"}
        >
          <Mic className="w-4 h-4 mr-2" />
          {voiceAutoMode ? tSimple('تلقائي', 'Auto') : tSimple('يدوي', 'Manual')}
        </Button>
        <Button
          onClick={() => setShowLanguageMenu(true)}
          size="sm"
          className="bg-cyan-500/80 hover:bg-cyan-600/90 backdrop-blur-xl"
        >
          <Globe className="w-4 h-4 mr-2" />
          {tSimple('اللغات', 'Languages')}
        </Button>
        <Button
          onClick={() => setShowPreferences(true)}
          size="sm"
          className="bg-purple-500/80 hover:bg-purple-600/90 backdrop-blur-xl"
        >
          <User className="w-4 h-4 mr-2" />
          {tSimple('التفضيلات', 'Preferences')}
        </Button>
        {currentDocumentId && (
          <Button
            onClick={() => setShowCollabEditor(true)}
            size="sm"
            className="bg-blue-500/80 hover:bg-blue-600/90 backdrop-blur-xl"
          >
            <Users className="w-4 h-4 mr-2" />
            {tSimple('تعاون', 'Collaborate')}
          </Button>
        )}
      </div>

      {/* Services Menu - Below RARE Text */}
      <div className="absolute top-[240px] md:top-[280px] left-1/2 transform -translate-x-1/2 z-50 w-full px-2">
        <div className="flex items-center justify-center gap-1.5 md:gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <motion.button
                key={service.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedService(service.id)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-shrink-0"
              >
                <div className={`w-12 h-12 md:w-20 md:h-20 bg-gradient-to-br ${service.color} rounded-lg md:rounded-2xl flex items-center justify-center shadow-2xl border ${
                  selectedService === service.id ? 'border-white' : 'border-cyan-400/50'
                } backdrop-blur-xl transition-all`}>
                  <Icon className="w-5 h-5 md:w-10 md:h-10 text-white" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Glowing Cyan Shield - Bottom Half */}
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/3">
        <svg
          width="500"
          height="600"
          viewBox="0 0 500 600"
          className="drop-shadow-2xl animate-pulse"
        >
          <defs>
            <linearGradient id="shieldGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(0, 180, 216, 0.9)" />
              <stop offset="50%" stopColor="rgba(0, 180, 216, 0.7)" />
              <stop offset="100%" stopColor="rgba(0, 180, 216, 0.4)" />
            </linearGradient>
          </defs>
          
          {/* Shield Path */}
          <path
            d="M 250 50 L 450 100 L 450 300 Q 450 500, 250 550 Q 50 500, 50 300 L 50 100 Z"
            fill="none"
            stroke="url(#shieldGradient)"
            strokeWidth="4"
            opacity="0.9"
          />
          
          {/* Inner Shield Glow */}
          <path
            d="M 250 80 L 420 120 L 420 300 Q 420 480, 250 520 Q 80 480, 80 300 L 80 120 Z"
            fill="none"
            stroke="rgba(0, 180, 216, 0.4)"
            strokeWidth="2"
            opacity="0.5"
          />
          
          {/* Glowing Badge Background */}
          <rect
            x="150"
            y="150"
            width="200"
            height="80"
            rx="40"
            fill="rgba(0, 180, 216, 0.2)"
            stroke="rgba(102, 230, 255, 0.6)"
            strokeWidth="2"
            opacity="0.6"
          />
          
          {/* RARE Text as Badge */}
          <text
            x="250"
            y="200"
            textAnchor="middle"
            fill="rgba(150, 240, 255, 1)"
            fontSize="60"
            fontWeight="bold"
            fontFamily="Arial, sans-serif"
          >
            RARE
          </text>
        </svg>
      </div>

      {/* Service Content Panel */}
      <AnimatePresence>
        {selectedService && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-[60] flex items-center justify-center p-4"
            onClick={() => selectedService !== 'meetings' && selectedService !== 'dashboard' && setSelectedService(null)}
          >
            <motion.div
              initial={{ y: 50 }}
              animate={{ y: 0 }}
              className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl border-2 border-cyan-400 shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-y-auto p-6"
              onClick={(e) => e.stopPropagation()}
            >
              {selectedService !== 'meetings' && selectedService !== 'dashboard' && (
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-bold text-white">
                    {services.find(s => s.id === selectedService)?.title}
                  </h2>
                  <Button variant="ghost" size="icon" onClick={() => setSelectedService(null)}>
                    <X className="w-6 h-6 text-white" />
                  </Button>
                </div>
              )}

              {/* RARE Director Dashboard */}
              {selectedService === 'director' && (
                <RAREDirectorDashboard />
              )}

              {/* Personalized Dashboard */}
              {selectedService === 'dashboard' && (
                <PersonalizedDashboard
                  userPreferences={userPreferences}
                  onServiceSelect={(service) => setSelectedService(service)}
                  onPersonalityChange={() => setShowPersonalitySelector(true)}
                  language={currentLanguage}
                />
              )}

              {/* Advanced Chat with Document Support */}
              {selectedService === 'advanced_chat' && (
                <AdvancedRAREConversation
                  userEmail={user?.email}
                  language={currentLanguage}
                />
              )}

              {/* Smart Chat */}
              {selectedService === 'chat' && (
                <div className="space-y-4">
                  <div className="bg-gray-800 rounded-2xl p-4 max-h-96 overflow-y-auto space-y-3">
                    {messages.map((msg, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-[70%] p-3 rounded-2xl ${
                          msg.role === 'user' 
                            ? 'bg-gradient-to-br from-cyan-500 to-blue-500 text-white' 
                            : 'bg-gray-700 text-white'
                        }`}>
                          {msg.content}
                        </div>
                      </motion.div>
                    ))}
                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="bg-gray-700 p-3 rounded-2xl">
                          <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && !isListening && sendMessage()}
                      placeholder={tSimple("قل 'هاي رير' أو اكتب...", "Say 'Hey RARE' or type...")}
                      className="flex-1 bg-gray-700 text-white border-cyan-400"
                      disabled={isSpeaking}
                    />
                    <Button 
                      onClick={isListening ? stopListening : startListening} 
                      disabled={isTyping || isSpeaking}
                      className={isListening ? "bg-red-500 hover:bg-red-600 animate-pulse" : "bg-cyan-500 hover:bg-cyan-600"}
                    >
                      <Mic className="w-5 h-5" />
                    </Button>
                    <Button onClick={() => sendMessage()} disabled={!input.trim() || isTyping || isListening} className="bg-blue-500 hover:bg-blue-600">
                      <Send className="w-5 h-5" />
                    </Button>
                  </div>

                  {/* Wake Word Status */}
                  {VoiceToVoiceEngine.isWakeWordListening() && !isListening && !isSpeaking && (
                    <div className="text-center py-2">
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30 animate-pulse">
                        🎤 {tSimple("قل 'هاي رير' للبدء", "Say 'Hey RARE' to start")}
                      </Badge>
                    </div>
                  )}

                  {wakeWordActive && (
                    <div className="text-center py-2 text-green-400 font-bold animate-pulse">
                      ✨ {tSimple("تم اكتشاف كلمة الاستيقاظ!", "Wake word detected!")}
                    </div>
                  )}

                  {isListening && (
                    <div className="text-center py-2">
                      <Badge className="bg-red-500/20 text-red-400 border-red-500/30 animate-pulse">
                        🎤 {tSimple("أستمع...", "Listening...")}
                      </Badge>
                    </div>
                  )}
                  
                  {isSpeaking && (
                    <div className="text-center py-2">
                      <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30 animate-pulse">
                        🔊 {tSimple("أتحدث...", "Speaking...")}
                      </Badge>
                    </div>
                  )}

                  {voiceAutoMode && !isListening && !isSpeaking && (
                    <div className="text-center py-2">
                      <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                        ♻️ {tSimple("الوضع التلقائي نشط", "Auto mode active")}
                      </Badge>
                    </div>
                  )}
                </div>
              )}

              {/* Reports Generation */}
              {selectedService === 'reports' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    {['financial', 'sales', 'contracts'].map(type => (
                      <Button
                        key={type}
                        onClick={() => setReportType(type)}
                        variant={reportType === type ? "default" : "outline"}
                        className={reportType === type ? "bg-cyan-500" : ""}
                      >
                        {type === 'financial' ? tSimple('مالي', 'Financial') : 
                         type === 'sales' ? tSimple('مبيعات', 'Sales') : 
                         tSimple('عقود', 'Contracts')}
                      </Button>
                    ))}
                  </div>
                  <Button onClick={generateReport} disabled={loading} className="w-full bg-gradient-to-r from-cyan-500 to-blue-500">
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : tSimple('إنشاء التقرير', 'Generate Report')}
                  </Button>
                  {generatedReport && (
                    <div className="bg-gray-800 rounded-2xl p-4 text-white space-y-3">
                      <h3 className="text-xl font-bold text-cyan-400">{generatedReport.title}</h3>
                      <p className="text-sm">{generatedReport.executive_summary}</p>
                      <div className="space-y-2">
                        {generatedReport.recommendations?.map((rec, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-1" />
                            <span className="text-sm">{rec}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Document Generation */}
              {selectedService === 'documents' && (
                <div className="space-y-4">
                  <Input
                    placeholder={tSimple("عنوان المستند", "Document Title")}
                    value={documentData.title}
                    onChange={(e) => setDocumentData({...documentData, title: e.target.value})}
                    className="bg-gray-700 text-white border-cyan-400"
                  />
                  <Input
                    placeholder={tSimple("اسم العميل", "Client Name")}
                    value={documentData.clientName}
                    onChange={(e) => setDocumentData({...documentData, clientName: e.target.value})}
                    className="bg-gray-700 text-white border-cyan-400"
                  />
                  <Input
                    type="number"
                    placeholder={tSimple("القيمة", "Value")}
                    value={documentData.value}
                    onChange={(e) => setDocumentData({...documentData, value: parseFloat(e.target.value)})}
                    className="bg-gray-700 text-white border-cyan-400"
                  />
                  <Textarea
                    placeholder={tSimple("الشروط والملاحظات", "Terms & Notes")}
                    value={documentData.terms}
                    onChange={(e) => setDocumentData({...documentData, terms: e.target.value})}
                    className="bg-gray-700 text-white border-cyan-400 min-h-[100px]"
                  />
                  <Button onClick={generateDocument} disabled={loading} className="w-full bg-gradient-to-r from-green-500 to-emerald-500">
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : tSimple('إنشاء المستند', 'Generate Document')}
                  </Button>
                  {generatedDocument && (
                    <div className="bg-gray-800 rounded-2xl p-4 text-white space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold text-green-400">{generatedDocument.document_title}</h3>
                        <Button 
                          onClick={() => setShowCollabEditor(true)} 
                          size="sm" 
                          className="bg-blue-500 hover:bg-blue-600"
                        >
                          <Users className="w-4 h-4 mr-2" />
                          {tSimple('تعاون', 'Collaborate')}
                        </Button>
                      </div>
                      <div className="text-sm whitespace-pre-wrap">{generatedDocument.document_content}</div>
                    </div>
                  )}
                </div>
              )}

              {/* File Analysis */}
              {selectedService === 'analysis' && (
                <div className="space-y-4">
                  <label className="flex flex-col items-center gap-3 p-8 border-2 border-dashed border-cyan-400 rounded-2xl cursor-pointer hover:bg-cyan-500/10 transition-all">
                    <Upload className="w-12 h-12 text-cyan-400" />
                    <span className="text-white font-bold">{tSimple('رفع ملف للتحليل', 'Upload File to Analyze')}</span>
                    <input type="file" className="hidden" onChange={analyzeFile} accept=".pdf,.xlsx,.csv,.jpg,.png" />
                  </label>
                  {uploadedFile && (
                    <div className="flex items-center gap-2 text-white">
                      <FileText className="w-5 h-5 text-cyan-400" />
                      <span>{uploadedFile}</span>
                    </div>
                  )}
                  {analysisResult && (
                    <div className="bg-gray-800 rounded-2xl p-4 text-white space-y-3">
                      <h3 className="text-xl font-bold text-orange-400">{tSimple('نتائج التحليل', 'Analysis Results')}</h3>
                      <p className="text-sm">{analysisResult.executive_summary}</p>
                      <div className="space-y-2">
                        <h4 className="font-bold text-cyan-400">{tSimple('الرؤى الرئيسية:', 'Key Insights:')}</h4>
                        {analysisResult.key_insights?.map((insight, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <Activity className="w-4 h-4 text-cyan-400 mt-1" />
                            <span className="text-sm">{insight}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Language Selection Dialog */}
      <AnimatePresence>
        {showLanguageMenu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-[70] flex items-center justify-center p-4"
            onClick={() => setShowLanguageMenu(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl border-2 border-cyan-400 shadow-2xl max-w-2xl w-full max-h-[70vh] overflow-y-auto p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  {tSimple('اختر اللغة', 'Select Language')}
                </h2>
                <Button variant="ghost" size="icon" onClick={() => setShowLanguageMenu(false)}>
                  <X className="w-6 h-6 text-white" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {supportedLanguages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      localStorage.setItem('language', lang.code);
                      document.documentElement.dir = lang.dir;
                      document.documentElement.lang = lang.code;
                      document.body.dir = lang.dir;
                      window.dispatchEvent(new Event('languageChanged'));
                      setShowLanguageMenu(false);
                      window.location.reload();
                    }}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                      currentLanguage === lang.code
                        ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-cyan-400'
                        : 'bg-gray-800 border-gray-700 hover:border-cyan-400/50'
                    }`}
                  >
                    <span className="text-3xl">{lang.flag}</span>
                    <div className="flex-1 text-left">
                      <div className="font-bold text-white text-sm">
                        {lang.name}
                      </div>
                    </div>
                    {currentLanguage === lang.code && (
                      <Check className="w-5 h-5 text-cyan-400" />
                    )}
                  </button>
                ))}
              </div>
              <div className="pt-4 mt-4 border-t border-gray-700">
                <p className="text-xs text-gray-400 text-center">
                  {tSimple('🤖 مدعوم بالترجمة الآلية عبر RARE AI', '🤖 Powered by RARE AI Auto-Translation')}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User Preferences Dialog */}
      <UserPreferencesDialog 
        isOpen={showPreferences} 
        onClose={() => setShowPreferences(false)}
        onSave={(prefs) => {
          setUserPreferences(prefs);
          if (user) loadData(user);
        }}
      />

      {/* Realtime Document Editor */}
      {showCollabEditor && currentDocumentId && (
        <RealtimeDocumentEditor 
          documentId={currentDocumentId}
          documentType="report"
          onClose={() => setShowCollabEditor(false)}
        />
      )}

      {/* Personality Selector */}
      <AnimatePresence>
        {showPersonalitySelector && (
          <PersonalitySelector
            currentPersonality={rarePersonality}
            onSelect={(personality) => {
              setRarePersonality(personality);
              // Save to preferences
              if (userPreferences) {
                base44.entities.UserPreference.update(userPreferences.id, {
                  rare_personality: personality
                });
              }
              toast.success(currentLanguage === 'ar' ? '✅ تم تغيير الشخصية' : '✅ Personality changed');
            }}
            language={currentLanguage}
            onClose={() => setShowPersonalitySelector(false)}
          />
        )}
      </AnimatePresence>

      {/* Meeting Assistant */}
      <AnimatePresence>
        {selectedService === 'meetings' && (
          <MeetingAssistant
            language={currentLanguage}
            onClose={() => setSelectedService(null)}
          />
        )}
      </AnimatePresence>

      {/* Founder Security Badge */}
      <div className="fixed bottom-4 left-4 z-50">
        <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-4 py-2 shadow-2xl">
          <Shield className="w-4 h-4 ml-2" />
          RARE المدير - المؤسس فقط
        </Badge>
      </div>
    </div>
  );
}