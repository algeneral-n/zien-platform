import React, { useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, PhoneOff, Mic, Volume2 } from "lucide-react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";

export default function VoiceCallPage() {
  const [isListening, setIsListening] = useState(false);
  const [status, setStatus] = useState("RARE");
  const [response, setResponse] = useState("");
  const [transcript, setTranscript] = useState("");
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);

  const startCall = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream, { 
        mimeType: 'audio/webm' 
      });
      mediaRecorderRef.current = mediaRecorder;

      const chunks = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        await processAudio(blob);
      };

      mediaRecorder.start();
      setIsListening(true);
      setStatus("Listening...");

      // Auto stop after 5 seconds for demo
      setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
          mediaRecorderRef.current.stop();
        }
      }, 5000);

    } catch (error) {
      console.error("Error starting call:", error);
      setStatus("Error accessing microphone");
    }
  };

  const processAudio = async (audioBlob) => {
    try {
      setStatus("Processing...");
      
      // Simulate transcript for demo (in real app, use speech-to-text API)
      const demoTranscripts = [
        "أريد إنشاء فاتورة جديدة",
        "عرض جميع العقود النشطة",
        "ما هي حالة الرواتب هذا الشهر؟",
        "أرسل تقرير مالي للمدير"
      ];
      const randomTranscript = demoTranscripts[Math.floor(Math.random() * demoTranscripts.length)];
      setTranscript(randomTranscript);

      // Process with RARE AI
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت مساعد صوتي ذكي RARE للشركات. المستخدم قال: "${randomTranscript}"
        
        إذا كان الأمر يتعلق بـ:
        - "فاتورة" أو "invoice": قل "تم فتح صفحة الفواتير، هل تريد إنشاء فاتورة جديدة؟"
        - "عقد" أو "contract": قل "يوجد لديك 5 عقود نشطة، أي واحد تريد مراجعته؟"
        - "راتب" أو "salary": قل "إجمالي الرواتب هذا الشهر: 125,000 درهم. جميع الرواتب مدفوعة."
        - "تقرير" أو "report": قل "جاري إعداد التقرير المالي... سيتم إرساله خلال دقيقة."
        
        قدم رد عملي ومباشر بالعربية في جملة واحدة.`,
        add_context_from_internet: false
      });

      setResponse(result || "تم استلام الأمر. كيف يمكنني مساعدتك؟");
      setStatus("Complete");
      setIsListening(false);

    } catch (error) {
      console.error("Error processing audio:", error);
      setResponse("عذراً، حدث خطأ في معالجة الصوت");
      setStatus("Error");
      setIsListening(false);
    }
  };

  const stopCall = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setIsListening(false);
    setStatus("Disconnected");
  };

  return (
    <div className="min-h-screen bg-[#0c0f1a] flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md space-y-6"
      >
        {/* Status Circle */}
        <motion.div
          animate={{
            scale: isListening ? [1, 1.05, 1] : 1,
            boxShadow: isListening 
              ? ["0 0 40px rgba(0,150,255,0.4)", "0 0 60px rgba(0,150,255,0.6)", "0 0 40px rgba(0,150,255,0.4)"]
              : "0 0 40px rgba(0,150,255,0.4)"
          }}
          transition={{
            duration: 2,
            repeat: isListening ? Infinity : 0,
            ease: "easeInOut"
          }}
          className="w-44 h-44 mx-auto rounded-full bg-[#0f1628] flex items-center justify-center text-white font-black text-2xl shadow-2xl"
        >
          {isListening ? <Mic className="w-16 h-16" /> : status}
        </motion.div>

        {/* Transcript */}
        {transcript && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4"
          >
            <div className="flex items-start gap-2 mb-2">
              <Volume2 className="w-4 h-4 text-[#00B4D8] mt-1" />
              <p className="text-xs text-gray-400">You said:</p>
            </div>
            <p className="text-white text-sm">{transcript}</p>
          </motion.div>
        )}

        {/* Response */}
        {response && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-r from-[#00B4D8]/20 to-[#0077B6]/20 backdrop-blur-sm border border-[#00B4D8]/30 rounded-2xl p-4"
          >
            <div className="flex items-start gap-2 mb-2">
              <span className="text-2xl">🤖</span>
              <p className="text-xs text-gray-400">RARE response:</p>
            </div>
            <p className="text-white text-sm leading-relaxed">{response}</p>
          </motion.div>
        )}

        {/* Controls */}
        <div className="flex gap-4">
          <Button
            onClick={startCall}
            disabled={isListening}
            className="flex-1 bg-[#0094ff] hover:bg-[#0077B6] text-white h-14 text-lg font-bold rounded-xl"
          >
            <Phone className="w-5 h-5 mr-2" />
            Start Voice Call
          </Button>

          <Button
            onClick={stopCall}
            disabled={!isListening}
            variant="destructive"
            className="flex-1 h-14 text-lg font-bold rounded-xl"
          >
            <PhoneOff className="w-5 h-5 mr-2" />
            End
          </Button>
        </div>

        {/* Info */}
        <div className="text-center text-gray-400 text-sm">
          <p>🎙️ Click "Start Voice Call" and speak your command</p>
          <p className="mt-2">Powered by RARE AI Voice Assistant</p>
        </div>
      </motion.div>
    </div>
  );
}