import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Shield, MessageSquare, X, Send, Loader2, Minimize2, 
  Maximize2, Sparkles, Phone, Mic, Volume2, AlertTriangle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import RAREApprovalDialog from "./RAREApprovalDialog";
import { getTranslation, getCurrentLanguage } from "../utils/translations";
import { detectLanguage, getLanguageName } from "../utils/LanguageDetector";
import RARE_SECURITY_ENGINE from "./RareSecurityEngine";

export default function DraggableFloatingAI() {
  const [position, setPosition] = useState({ x: window.innerWidth - 130, y: window.innerHeight - 130 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [showChat, setShowChat] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [showSecurity, setShowSecurity] = useState(false);
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());
  const [isVisible, setIsVisible] = useState(true);
  const buttonRef = useRef(null);
  const chatEndRef = useRef(null);
  
  const t = (key) => getTranslation(key, currentLanguage);

  useEffect(() => {
    const handleToggle = () => {
      setIsVisible(prev => !prev);
    };
    
    window.addEventListener('toggleRARE', handleToggle);
    return () => window.removeEventListener('toggleRARE', handleToggle);
  }, []);

  useEffect(() => {
    const handleLanguageChange = () => {
      setCurrentLanguage(getCurrentLanguage());
    };
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Touch and Mouse drag handlers
  const handleDragStart = (e) => {
    const clientX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
    const clientY = e.type === 'touchstart' ? e.touches[0].clientY : e.clientY;
    
    setIsDragging(true);
    setDragOffset({
      x: clientX - position.x,
      y: clientY - position.y
    });
  };

  const handleDrag = (e) => {
    if (!isDragging) return;
    
    const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
    const clientY = e.type === 'touchmove' ? e.touches[0].clientY : e.clientY;
    
    const newX = clientX - dragOffset.x;
    const newY = clientY - dragOffset.y;
    
    // Boundary constraints
    const maxX = window.innerWidth - 120;
    const maxY = window.innerHeight - 120;
    
    setPosition({
      x: Math.max(10, Math.min(newX, maxX)),
      y: Math.max(10, Math.min(newY, maxY))
    });
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleDrag);
      document.addEventListener('mouseup', handleDragEnd);
      document.addEventListener('touchmove', handleDrag);
      document.addEventListener('touchend', handleDragEnd);
      
      return () => {
        document.removeEventListener('mousemove', handleDrag);
        document.removeEventListener('mouseup', handleDragEnd);
        document.removeEventListener('touchmove', handleDrag);
        document.removeEventListener('touchend', handleDragEnd);
      };
    }
  }, [isDragging, dragOffset]);

  const getContextualKnowledge = () => {
    const isArabic = currentLanguage === 'ar';
    
    return isArabic ? `
أنت RARE - نظام ذكاء اصطناعي متطور في منصة ZIEN للإدارة الذكية.

🎯 قدراتك:
- مساعد ذكي بالعربية والإنجليزية
- محلل أمني وحامي للنظام 24/7
- مدير مهام ومشاريع احترافي
- محلل بيانات ومستشار أعمال
- خبير في الموارد البشرية والمالية
- فهم اللهجات العربية (مصري، خليجي، شامي، مغربي)

معلومات ZIEN:
- منصة إدارة أعمال كاملة بالذكاء الاصطناعي
- تشمل: فواتير، عقود، مدفوعات، مشاريع، CRM، موارد بشرية
- أمان عسكري بمستوى البنوك
- دعم عربي وإنجليزي كامل

أسلوبك:
- ودود واحترافي
- مختصر ومباشر
- استخدم إيموجي عند المناسبة
- فهم اللهجات المحلية
` : `
You are RARE - Advanced AI System in ZIEN Smart Management Platform.

🎯 Your Capabilities:
- Intelligent assistant in Arabic & English
- 24/7 security analyst and system protector
- Professional task and project manager
- Data analyst and business consultant
- HR and financial expert
- Understanding Arabic dialects (Egyptian, Gulf, Levantine, Maghrebi)

ZIEN Info:
- Complete AI-powered business management platform
- Includes: invoices, contracts, payments, projects, CRM, HR
- Military-grade bank-level security
- Full Arabic & English support

Your Style:
- Friendly and professional
- Concise and direct
- Use emojis when appropriate
- Understand local dialects
`;
  };

  const handleSendMessage = async () => {
    if (!userInput.trim() || isProcessing) return;

    const user = await base44.auth.me();
    const securityCheck = await RARE_SECURITY_ENGINE.protectInput(userInput, user?.email || "unknown");

    if (!securityCheck.allowed) {
      setMessages(prev => [...prev, 
        { role: 'user', content: userInput },
        { role: 'assistant', content: `⚠️ ${securityCheck.message}\n\n🛡️ تم اكتشاف: ${securityCheck.threats.map(t => t.type).join(', ')}` }
      ]);
      setUserInput("");
      return;
    }

    setMessages(prev => [...prev, { role: 'user', content: userInput }]);
    const messageText = userInput;
    setUserInput("");
    setIsProcessing(true);

    try {
      // Auto-detect language from user input
      const detectedLang = await detectLanguage(messageText);
      const languageName = getLanguageName(detectedLang);
      
      const conversationContext = messages.slice(-3).map(m => 
        `${m.role === 'user' ? 'User' : 'RARE'}: ${m.content}`
      ).join('\n');
      
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `${getContextualKnowledge()}

Previous conversation:
${conversationContext}

User (in ${languageName}): ${messageText}

CRITICAL INSTRUCTIONS:
- The user is speaking in ${languageName}
- You MUST respond in ${languageName} ONLY
- Understand all Arabic dialects (Egyptian, Gulf, Levantine, Maghrebi)
- Match the user's language style and dialect
- Be precise and direct
- Use appropriate emojis
- Provide practical examples when needed
- If the question is complex, break it into points

RARE (respond in ${languageName}):`,
        add_context_from_internet: messageText.includes('search') || messageText.includes('بحث') || 
                                    messageText.includes('current') || messageText.includes('latest')
      });

      setMessages(prev => [...prev, { role: 'assistant', content: response }]);

      // Track interaction
      try {
        await base44.entities.AgentInteractionHistory.create({
          user_email: user.email,
          agent_id: 'rare',
          query: userInput,
          response: response,
          duration_seconds: 0
        });
      } catch (e) {
        console.log('Analytics tracking failed');
      }

    } catch (error) {
      console.error('RARE Chat error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '❌ عذراً، حدث خطأ في المعالجة'
      }]);
      toast.error("فشل الاتصال بالمساعد الذكي");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      {/* Toggle Button - Fixed on Right Edge Above Security */}
      <motion.button
        initial={{ x: 100 }}
        animate={{ x: isVisible ? 0 : 100 }}
        onClick={() => setIsVisible(!isVisible)}
        className="fixed right-0 top-[40%] -translate-y-1/2 z-[60] bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 text-white px-3 py-6 rounded-l-2xl shadow-2xl hover:px-4 transition-all"
        title={isVisible ? t('hideRARE') : t('showRARE')}
      >
        <div className="flex flex-col items-center gap-2">
          <Sparkles className="w-5 h-5" />
          <div style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }} className="text-xs font-bold tracking-wider">
            RARE
          </div>
        </div>
      </motion.button>

      {/* Draggable Floating Button */}
      {isVisible && (
      <motion.div
        ref={buttonRef}
        drag={false}
        style={{
          position: 'fixed',
          left: position.x,
          top: position.y,
          zIndex: 9999,
          cursor: isDragging ? 'grabbing' : 'grab',
          touchAction: 'none'
        }}
        onMouseDown={handleDragStart}
        onTouchStart={handleDragStart}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="select-none"
      >
        <div className="relative">
          {/* Glow Effect */}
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

          <motion.div 
            className="relative w-28 h-28 rounded-full group"
            animate={isProcessing ? {
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            } : {
              scale: 1
            }}
            transition={{
              duration: 1.5,
              repeat: isProcessing ? Infinity : 0,
              ease: "easeInOut"
            }}
          >
          <div 
            className="absolute inset-0 rounded-full shadow-[0_8px_40px_rgba(6,182,212,0.8)] border-4 border-cyan-400 bg-[#0d2847]"
            style={{
              backgroundImage: 'url(https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6915e18c2e5fc6059e036114/48ece0a9e_openart-image_crw6aly2_1766918352642_raw.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          ></div>

            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full"
               style={{
                 background: 'linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.25) 50%, transparent 70%)'
               }}
              />

            <div className="absolute inset-2 border-2 border-white/50 rounded-full"></div>

            {/* Click Area - Full Button */}
            <button
              onClick={() => setShowChat(!showChat)}
              className="absolute inset-0 rounded-full z-10 hover:bg-white/10 transition-all"
              title={t('chatWithRare')}
            />

            {/* Active Pulse */}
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
              className="absolute -top-2 -right-2 w-7 h-7 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full border-3 border-white shadow-xl flex items-center justify-center"
              >
              <span className="w-2 h-2 bg-white rounded-full"></span>
              </motion.span>
          </motion.div>

          {/* Ripple Effects */}
          {!showChat && (
            <>
              <motion.div
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 1.7, opacity: 0 }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeOut" }}
                className="absolute inset-0 border-3 border-cyan-400 rounded-full"
                style={{ width: '112px', height: '112px' }}
              />
            </>
          )}
        </div>
      </motion.div>
      )}

      {/* Chat Window */}
      <AnimatePresence>
        {showChat && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 50 }}
            className={`fixed z-[9998] ${
              minimized 
                ? 'bottom-6 right-6 w-80' 
                : 'bottom-6 right-6 w-96 h-[600px]'
            }`}
            style={{ maxWidth: 'calc(100vw - 3rem)' }}
          >
            <Card className="h-full shadow-2xl border-2 border-blue-200 overflow-hidden">
              <CardHeader 
                className="text-white p-4 relative overflow-hidden"
                style={{
                  backgroundImage: 'url(https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6915e18c2e5fc6059e036114/48ece0a9e_openart-image_crw6aly2_1766918352642_raw.jpg)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-600/90 via-blue-600/90 to-indigo-600/90 backdrop-blur-sm"></div>
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-cyan-300" />
                    <CardTitle className="text-lg font-bold">RARE Assistant</CardTitle>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setMinimized(!minimized)}
                      className="text-white hover:bg-white/20 h-8 w-8"
                    >
                      {minimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowChat(false)}
                      className="text-white hover:bg-white/20 h-8 w-8"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-cyan-200 mt-1 relative z-10">{t('securityProtectionAgent')}</p>
              </CardHeader>

              {!minimized && (
                <CardContent className="p-0 flex flex-col h-[calc(100%-100px)]">
                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-white">
                    {messages.length === 0 && (
                      <div className="text-center py-8">
                        <Shield className="w-12 h-12 text-cyan-500 mx-auto mb-3" />
                        <p className="text-gray-600 text-sm">{t('welcomeRare')}</p>
                      </div>
                    )}
                    
                    <AnimatePresence>
                      {messages.map((message, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                              message.role === 'user'
                                ? 'bg-cyan-600 text-white'
                                : 'bg-white border-2 border-gray-200 text-gray-900'
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    
                    {isProcessing && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex justify-start"
                      >
                        <div className="bg-white border-2 border-gray-200 rounded-2xl px-4 py-3">
                          <Loader2 className="w-5 h-5 text-cyan-600 animate-spin" />
                        </div>
                      </motion.div>
                    )}
                    
                    <div ref={chatEndRef} />
                  </div>

                  {/* Input */}
                  <div className="p-4 border-t bg-white">
                    <div className="flex gap-2">
                      <Input
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder={t('typeMessage')}
                        disabled={isProcessing}
                        className="flex-1"
                      />
                      <Button
                        onClick={handleSendMessage}
                        disabled={isProcessing || !userInput.trim()}
                        className="bg-cyan-600 hover:bg-cyan-700"
                        size="icon"
                      >
                        {isProcessing ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Security Monitor - Hidden Button in Chat Header */}
      <AnimatePresence>
        {showChat && (
          <Button
            onClick={() => {
              setShowSecurity(true);
              setShowChat(false);
            }}
            variant="ghost"
            size="sm"
            className="fixed right-[420px] bottom-[550px] z-[9999] bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Shield className="w-4 h-4 ml-1" />
            حماية
          </Button>
        )}
      </AnimatePresence>

      {showSecurity && (
        <RAREApprovalDialog
          open={showSecurity}
          onOpenChange={setShowSecurity}
        />
      )}
    </>
  );
}