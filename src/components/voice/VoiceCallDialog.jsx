import React, { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Phone, PhoneOff } from "lucide-react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import RAREChat from "../rare/RAREChat";
import { createPageUrl } from "../../utils";

export default function VoiceCallDialog({ isOpen, onClose }) {
  const [isListening, setIsListening] = useState(false);
  const [status, setStatus] = useState("RARE");
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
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

      mediaRecorder.ondataavailable = async (e) => {
        if (e.data.size > 0) {
          const blob = new Blob([e.data], { type: 'audio/webm' });
          await processAudio(blob);
        }
      };

      mediaRecorder.start(1000);
      setIsListening(true);
      setStatus("Listening...");
    } catch (error) {
      console.error("Error starting call:", error);
      setStatus("Error accessing microphone");
    }
  };

  const processAudio = async (audioBlob) => {
    try {
      setStatus("Processing...");
      
      // Simulate speech recognition (in production, use Web Speech API or backend)
      const demoCommands = [
        "أريد إنشاء فاتورة جديدة",
        "عرض جميع المهام",
        "إضافة موظف جديد",
        "عقد جديد",
        "تقرير مالي"
      ];
      const simulatedText = demoCommands[Math.floor(Math.random() * demoCommands.length)];
      setTranscript(simulatedText);

      // Process with RARE Chat Engine - with context awareness
      const context = {
        feature: "voice_call",
        capabilities: ["task_management", "hr_insights", "report_generation"]
      };
      const result = await RAREChat.process(simulatedText, context);
      
      setResponse(result.message);
      setStatus("Complete");
      
      // Display suggestions if available
      if (result.suggestions) {
        setResponse(result.message + "\n\nاقتراحات: " + result.suggestions.join(", "));
      }

      // Navigate if action specified
      if (result.action === "navigate" && result.page) {
        setTimeout(() => {
          window.location.href = createPageUrl(result.page);
        }, 2000);
      }
    } catch (error) {
      console.error("Error processing audio:", error);
      setResponse("عذراً، حدث خطأ في معالجة الصوت");
      setStatus("Error");
    }
  };

  const stopCall = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setIsListening(false);
    setStatus("Disconnected");
  };

  useEffect(() => {
    return () => {
      stopCall();
    };
  }, []);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">RARE Voice Call</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center space-y-6 py-6">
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
            className="w-44 h-44 rounded-full bg-[#0f1628] flex items-center justify-center text-white font-black text-xl"
          >
            {isListening ? <Mic className="w-12 h-12" /> : status}
          </motion.div>

          {/* Response Text */}
          {response && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center p-4 bg-cyan-50 rounded-lg border border-[#00B4D8]/30 max-w-sm"
            >
              <p className="text-sm text-slate-700">{response}</p>
            </motion.div>
          )}

          {/* Controls */}
          <div className="flex gap-4">
            <Button
              onClick={startCall}
              disabled={isListening}
              className="bg-[#0094ff] hover:bg-[#0077B6] text-white px-6"
            >
              <Phone className="w-4 h-4 mr-2" />
              Start Call
            </Button>

            <Button
              onClick={stopCall}
              disabled={!isListening}
              variant="destructive"
              className="px-6"
            >
              <PhoneOff className="w-4 h-4 mr-2" />
              End Call
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}