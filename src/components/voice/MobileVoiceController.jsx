import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, VolumeX, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import VoiceToVoiceEngine from './VoiceToVoiceEngine';
import { base44 } from '@/api/base44Client';

export default function MobileVoiceController({ onMessage, isActive, onActiveChange }) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [hasPermission, setHasPermission] = useState(null);
  const [energyLevel, setEnergyLevel] = useState(0);

  useEffect(() => {
    checkMicrophonePermission();
    
    // تحديث حالة الطاقة
    const interval = setInterval(() => {
      if (isListening) {
        setEnergyLevel(VoiceToVoiceEngine.getEnergyLevel());
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isListening]);

  const checkMicrophonePermission = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasPermission(false);
        return;
      }

      const result = await navigator.permissions.query({ name: 'microphone' });
      setHasPermission(result.state === 'granted');
      
      result.onchange = () => {
        setHasPermission(result.state === 'granted');
      };
    } catch (error) {
      console.error('Permission check error:', error);
      setHasPermission(null);
    }
  };

  const handleVoiceToggle = async () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const startListening = async () => {
    try {
      setIsListening(true);
      setTranscript('');
      
      await VoiceToVoiceEngine.startListening(
        (text, isFinal) => {
          setTranscript(text);
          
          if (isFinal) {
            processVoiceCommand(text);
          }
        },
        () => {
          // على انقطاع
          setIsSpeaking(false);
        }
      );
    } catch (error) {
      console.error('Voice error:', error);
      setIsListening(false);
      
      if (error.name === 'NotAllowedError') {
        alert('⚠️ يرجى السماح بالميكروفون من إعدادات المتصفح\n\nPlease allow microphone access from browser settings');
      }
    }
  };

  const stopListening = () => {
    VoiceToVoiceEngine.stopListening();
    setIsListening(false);
  };

  const processVoiceCommand = async (text) => {
    try {
      stopListening();
      
      if (onMessage) {
        onMessage(text);
      }

      // معالجة الأمر والحصول على رد
      setIsSpeaking(true);
      
      const user = await base44.auth.me();
      const sentiment = await VoiceToVoiceEngine.analyzeSentiment(text);
      
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت RARE - مساعد صوتي ذكي للموبايل.
        
المستخدم: ${user.full_name || user.email}
الرسالة: "${text}"
المشاعر: ${sentiment?.primary_emotion || 'محايد'}

رد بشكل مباشر وموجز ومناسب للموبايل (2-3 جمل فقط).
استخدم لهجة ودية وطبيعية.`,
        add_context_from_internet: false
      });

      setResponse(result);
      
      // نطق الرد
      await VoiceToVoiceEngine.speak(result, 'ar', sentiment);
      
      setIsSpeaking(false);
      setTranscript('');
      
    } catch (error) {
      console.error('Process error:', error);
      setIsSpeaking(false);
      setIsListening(false);
    }
  };

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 md:hidden">
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-3xl shadow-2xl p-6 min-w-[320px]"
          >
            {/* حالة الإذن */}
            {hasPermission === false && (
              <div className="mb-4 p-3 bg-red-500/20 border border-red-500 rounded-xl text-center">
                <p className="text-white text-sm font-bold">⚠️ يرجى السماح بالميكروفون</p>
                <p className="text-white/80 text-xs mt-1">Please allow microphone access</p>
              </div>
            )}

            {/* شريط الطاقة الصوتية */}
            {isListening && (
              <div className="mb-4">
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-green-400 to-cyan-400"
                    style={{ width: `${Math.min(100, energyLevel * 2)}%` }}
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                  />
                </div>
              </div>
            )}

            {/* النص المكتشف */}
            <AnimatePresence>
              {transcript && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-4 p-3 bg-white/10 rounded-xl"
                >
                  <p className="text-white text-sm leading-relaxed">{transcript}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* الرد */}
            <AnimatePresence>
              {response && isSpeaking && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-4 p-3 bg-white/20 rounded-xl"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Volume2 className="w-4 h-4 text-white animate-pulse" />
                    <span className="text-white/80 text-xs">RARE يتحدث...</span>
                  </div>
                  <p className="text-white text-sm leading-relaxed">{response}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* زر الميكروفون */}
            <div className="flex justify-center">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleVoiceToggle}
                disabled={hasPermission === false}
                className={`
                  w-20 h-20 rounded-full flex items-center justify-center
                  ${isListening 
                    ? 'bg-red-500 shadow-lg shadow-red-500/50' 
                    : 'bg-white shadow-lg shadow-white/30'
                  }
                  ${hasPermission === false ? 'opacity-50 cursor-not-allowed' : ''}
                  transition-all duration-300
                `}
              >
                {isListening ? (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    <Mic className="w-10 h-10 text-white" />
                  </motion.div>
                ) : (
                  <Mic className="w-10 h-10 text-purple-600" />
                )}
              </motion.button>
            </div>

            {/* الحالة */}
            <div className="text-center mt-4">
              <p className="text-white font-bold text-sm">
                {isListening ? '🎤 أستمع...' : isSpeaking ? '🔊 أتحدث...' : '👆 اضغط للتحدث'}
              </p>
              <p className="text-white/60 text-xs mt-1">
                {isListening ? 'Listening...' : isSpeaking ? 'Speaking...' : 'Tap to speak'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* زر التفعيل المصغر */}
      {!isActive && (
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => onActiveChange(true)}
          className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 shadow-xl flex items-center justify-center"
        >
          <Mic className="w-8 h-8 text-white" />
        </motion.button>
      )}
    </div>
  );
}