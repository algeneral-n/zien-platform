import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Bot, X, Mic, Volume2, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createPageUrl } from "@/utils";
import RAREApprovalDialog from "./RAREApprovalDialog";

export default function FloatingAIButton() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    // Initialize continuous speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.lang = 'ar-SA';
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;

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
          executeVoiceCommand(finalTranscript.trim());
        }
      };

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error !== 'no-speech') {
          setIsListening(false);
        }
      };

      recognitionInstance.onend = () => {
        // Auto-restart if listening is enabled
        if (isListening) {
          try {
            recognitionInstance.start();
          } catch (e) {
            console.log('Auto-restart failed:', e);
          }
        }
      };

      setRecognition(recognitionInstance);
    }

    return () => {
      if (recognition) {
        recognition.stop();
      }
    };
  }, [isListening]);

  const executeVoiceCommand = (command) => {
    const lowerCommand = command.toLowerCase();
    
    // Check for wake word
    if (lowerCommand.includes('hey rare') || lowerCommand.includes('هاي رير') || lowerCommand.includes('راري')) {
      setIsExpanded(true);
      setTranscript('');
      return;
    }
    
    // Navigate based on command
    if (lowerCommand.includes('فاتورة') || lowerCommand.includes('invoice')) {
      window.location.href = createPageUrl('Invoices');
    } else if (lowerCommand.includes('شركة') || lowerCommand.includes('company')) {
      window.location.href = createPageUrl('Companies');
    } else if (lowerCommand.includes('دفع') || lowerCommand.includes('payment')) {
      window.location.href = createPageUrl('Payments');
    } else if (lowerCommand.includes('تقرير') || lowerCommand.includes('report')) {
      window.location.href = createPageUrl('Reports');
    } else if (lowerCommand.includes('مساعد') || lowerCommand.includes('assistant')) {
      window.location.href = createPageUrl('AIAssistant');
    } else if (lowerCommand.includes('مستخدم') || lowerCommand.includes('user')) {
      window.location.href = createPageUrl('CompanyUsers');
    } else if (lowerCommand.includes('لوحة') || lowerCommand.includes('dashboard')) {
      window.location.href = createPageUrl('Dashboard');
    }
    
    setTranscript('');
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
        console.error('Start recognition failed:', e);
      }
    }
  };

  return (
    <>
      {/* Main Floating Button */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="fixed bottom-6 left-6 z-50"
      >
        <div className="relative">
          {/* Outer Glow */}
          <div className="absolute inset-0 blur-2xl opacity-40 bg-gradient-to-br from-[#1e3a8a] to-[#0f172a]" 
               style={{ width: '100px', height: '100px', left: '-5px', top: '-5px' }}></div>
          
          {/* Main Circular Button */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="relative w-24 h-24 rounded-full group"
          >
            {/* Circular Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a8a] to-[#0f172a] rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.25)]"></div>
            
            {/* Border */}
            <div className="absolute inset-1 border-2 border-white/30 rounded-full"></div>
            
            {/* Content */}
            <div className="relative z-10 flex flex-col items-center justify-center h-full">
              <div className="text-lg font-bold text-white tracking-wide">RARE</div>
            </div>
            
            {/* Shine Effect on Hover */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/20 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full"
            />
          </button>

          {/* Pulsing Ring */}
          {!isExpanded && (
            <motion.div
              initial={{ scale: 1, opacity: 0.3 }}
              animate={{ scale: 1.4, opacity: 0 }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 border-2 border-[#1e3a8a]/40 rounded-full"
              style={{ width: '96px', height: '96px' }}
            />
          )}
        </div>
      </motion.div>

      {/* Expanded Menu */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 left-6 z-50 bg-white rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.15)] p-4 w-72 border border-slate-300"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-lg flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">RARE Assistant</h3>
                  <p className="text-xs text-slate-600">كيف يمكنني مساعدتك؟</p>
                </div>
              </div>

              <Button
                onClick={() => window.location.href = createPageUrl("AIAssistant")}
                className="w-full justify-start bg-gradient-to-r from-[#00B4D8] to-[#0077B6] hover:from-[#0077B6] hover:to-[#1e3a8a] text-white shadow-md"
              >
                <Bot className="w-5 h-5 ml-2" />
                فتح المساعد الكامل
              </Button>

              <Button
                onClick={toggleVoiceListening}
                variant="outline"
                className={`w-full justify-start ${isListening ? 'bg-green-50 border-green-400' : 'border-[#00B4D8]/30 hover:bg-cyan-50'}`}
              >
                {isListening ? (
                  <>
                    <Volume2 className="w-5 h-5 ml-2 text-green-600 animate-pulse" />
                    🎤 جاري الاستماع...
                  </>
                ) : (
                  <>
                    <Mic className="w-5 h-5 ml-2 text-[#00B4D8]" />
                    تفعيل الأوامر الصوتية
                  </>
                )}
              </Button>
              
              {isListening && transcript && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-2">
                  <p className="text-xs text-green-900 text-center">
                    "{transcript}"
                  </p>
                </div>
              )}
              
              {isListening && !transcript && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-2">
                  <p className="text-xs text-blue-900 text-center">
                    💡 قل "Hey RARE" أو أي أمر
                  </p>
                </div>
              )}

              <Button
                onClick={() => setShowApprovalDialog(true)}
                variant="outline"
                className="w-full justify-start border-[#00B4D8]/30 hover:bg-cyan-50 text-slate-900"
              >
                <Shield className="w-5 h-5 ml-2 text-[#00B4D8]" />
                طلب موافقة المدير
              </Button>

              <div className="pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-600 mb-2">اختصارات سريعة:</p>
                <div className="space-y-1">
                  <button
                    onClick={() => window.location.href = createPageUrl("Invoices")}
                    className="text-xs text-slate-700 hover:text-[#00B4D8] block w-full text-right hover:bg-cyan-50 px-2 py-1 rounded"
                  >
                    → إنشاء فاتورة
                  </button>
                  <button
                    onClick={() => window.location.href = createPageUrl("Reports")}
                    className="text-xs text-slate-700 hover:text-[#00B4D8] block w-full text-right hover:bg-cyan-50 px-2 py-1 rounded"
                  >
                    → عرض التقارير
                  </button>
                  <button
                    onClick={() => window.location.href = createPageUrl("Dashboard")}
                    className="text-xs text-slate-700 hover:text-[#00B4D8] block w-full text-right hover:bg-cyan-50 px-2 py-1 rounded"
                  >
                    → لوحة التحكم
                  </button>
                  <button
                    onClick={() => window.location.href = createPageUrl("About")}
                    className="text-xs text-slate-700 hover:text-[#00B4D8] block w-full text-right hover:bg-cyan-50 px-2 py-1 rounded"
                  >
                    → لماذا نحن
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-200">
                <p className="text-xs text-gray-500 text-center">
                  {isListening ? (
                    <span className="text-green-600 font-semibold">
                      🎙️ الاستماع نشط - قل أمرك الآن
                    </span>
                  ) : (
                    "💡 فعّل الأوامر الصوتية أعلاه"
                  )}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Approval Dialog */}
      {showApprovalDialog && (
        <RAREApprovalDialog
          open={showApprovalDialog}
          onOpenChange={setShowApprovalDialog}
        />
      )}
    </>
  );
}