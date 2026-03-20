import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { 
  Mic, MicOff, Volume2, VolumeX, Settings, 
  Zap, Brain, ListOrdered, Filter, Waves, CheckCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import AINotificationEngine from "../notifications/AINotificationEngine";

// محرك تلخيص الإشعارات الصوتية المحسن بالذكاء الاصطناعي
class NotificationSummarizer {
  static async summarize(notifications, language = 'ar') {
    if (!notifications || notifications.length === 0) {
      return language === 'ar' ? 'لا توجد إشعارات جديدة' : 'No new notifications';
    }

    try {
      // استخدام AI للتلخيص الذكي
      const aiSummary = await AINotificationEngine.summarizeNotifications(notifications, language);
      return aiSummary.summary || this.fallbackSummarize(notifications, language);
    } catch {
      return this.fallbackSummarize(notifications, language);
    }
  }

  static fallbackSummarize(notifications, language = 'ar') {
    // تجميع الإشعارات حسب النوع
    const grouped = notifications.reduce((acc, notif) => {
      const { category } = AINotificationEngine.categorize(notif);
      if (!acc[category]) acc[category] = [];
      acc[category].push(notif);
      return acc;
    }, {});

    const summaries = [];

    Object.entries(grouped).forEach(([type, items]) => {
      if (items.length === 1) {
        summaries.push(items[0].message || items[0].title);
      } else {
        const typeLabels = {
          meeting: language === 'ar' ? 'اجتماعات' : 'meetings',
          financial: language === 'ar' ? 'إشعارات مالية' : 'financial',
          task: language === 'ar' ? 'مهام' : 'tasks',
          message: language === 'ar' ? 'رسائل' : 'messages',
          alert: language === 'ar' ? 'تنبيهات' : 'alerts',
          general: language === 'ar' ? 'إشعارات' : 'notifications'
        };
        
        const label = typeLabels[type] || typeLabels.general;
        summaries.push(
          language === 'ar' 
            ? `لديك ${items.length} ${label} جديدة`
            : `You have ${items.length} new ${label}`
        );
      }
    });

    if (summaries.length === 1) return summaries[0];
    if (summaries.length === 2) return summaries.join(language === 'ar' ? ' و ' : ' and ');
    const last = summaries.pop();
    return summaries.join('، ') + (language === 'ar' ? ' و ' : ', and ') + last;
  }

  static prioritize(notifications) {
    return AINotificationEngine.sortByPriority(notifications);
  }

  static async createSmartVoiceSummary(notifications, language = 'ar') {
    return AINotificationEngine.createVoiceSummary(notifications, language);
  }
}

// معالج الأوامر المتسلسلة
class SequenceCommandProcessor {
  static patterns = {
    ar: [
      { pattern: /ثم|وبعدها|وبعد ذلك|و/g, separator: true },
      { pattern: /أولاً|ثانياً|ثالثاً|أخيراً/g, marker: true }
    ],
    en: [
      { pattern: /then|and then|after that|and/gi, separator: true },
      { pattern: /first|second|third|finally/gi, marker: true }
    ]
  };

  static parse(command, language = 'ar') {
    const patterns = this.patterns[language] || this.patterns.ar;
    let commands = [command];

    // فصل الأوامر بناءً على الفواصل
    patterns.forEach(({ pattern, separator }) => {
      if (separator) {
        const newCommands = [];
        commands.forEach(cmd => {
          const parts = cmd.split(pattern).map(s => s.trim()).filter(s => s.length > 0);
          newCommands.push(...parts);
        });
        commands = newCommands;
      }
    });

    return commands.map((cmd, index) => ({
      command: cmd,
      order: index + 1,
      original: command
    }));
  }

  static async executeSequence(commands, executor, onProgress) {
    const results = [];
    
    for (let i = 0; i < commands.length; i++) {
      const cmd = commands[i];
      
      if (onProgress) {
        onProgress({
          current: i + 1,
          total: commands.length,
          command: cmd.command,
          status: 'executing'
        });
      }

      try {
        const result = await executor(cmd.command);
        results.push({
          ...cmd,
          success: true,
          result
        });
      } catch (error) {
        results.push({
          ...cmd,
          success: false,
          error: error.message
        });
      }

      // تأخير بسيط بين الأوامر
      if (i < commands.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    return results;
  }
}

// فلتر تحسين الصوت في البيئات الصاخبة
class NoiseFilterEngine {
  constructor() {
    this.audioContext = null;
    this.analyser = null;
    this.noiseThreshold = 0.3;
    this.isCalibrated = false;
    this.ambientNoiseLevel = 0;
  }

  async initialize() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 2048;
      return true;
    } catch (error) {
      console.error('Failed to initialize noise filter:', error);
      return false;
    }
  }

  async calibrate(stream, duration = 2000) {
    return new Promise((resolve) => {
      const source = this.audioContext.createMediaStreamSource(stream);
      source.connect(this.analyser);

      const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      const samples = [];

      const interval = setInterval(() => {
        this.analyser.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        samples.push(average);
      }, 100);

      setTimeout(() => {
        clearInterval(interval);
        this.ambientNoiseLevel = samples.reduce((a, b) => a + b) / samples.length;
        this.isCalibrated = true;
        resolve(this.ambientNoiseLevel);
      }, duration);
    });
  }

  isVoiceDetected(audioData) {
    if (!this.isCalibrated) return true;
    
    const average = audioData.reduce((a, b) => a + b) / audioData.length;
    return average > this.ambientNoiseLevel * (1 + this.noiseThreshold);
  }

  setNoiseThreshold(threshold) {
    this.noiseThreshold = Math.max(0.1, Math.min(1, threshold));
  }

  getSettings() {
    return {
      noiseThreshold: this.noiseThreshold,
      ambientNoiseLevel: this.ambientNoiseLevel,
      isCalibrated: this.isCalibrated
    };
  }
}

export default function AdvancedVoiceSystem({ 
  userEmail, 
  language = 'ar', 
  onCommand, 
  onNotificationSummary,
  notifications = []
}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [sequenceProgress, setSequenceProgress] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [isCalibrating, setIsCalibrating] = useState(false);
  
  const [settings, setSettings] = useState({
    enableSequenceCommands: true,
    enableNoiseCancellation: true,
    noiseThreshold: 0.3,
    autoSummarizeNotifications: true,
    voiceSpeed: 1,
    voicePitch: 1
  });

  const recognitionRef = useRef(null);
  const noiseFilterRef = useRef(new NoiseFilterEngine());

  useEffect(() => {
    initializeVoiceSystem();
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const initializeVoiceSystem = async () => {
    // تهيئة فلتر الضوضاء
    if (settings.enableNoiseCancellation) {
      await noiseFilterRef.current.initialize();
    }
  };

  const calibrateNoiseFilter = async () => {
    setIsCalibrating(true);
    toast.info(language === 'ar' ? 'جاري معايرة فلتر الضوضاء... يرجى الانتظار' : 'Calibrating noise filter... please wait');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const noiseLevel = await noiseFilterRef.current.calibrate(stream, 3000);
      stream.getTracks().forEach(track => track.stop());
      
      toast.success(
        language === 'ar' 
          ? `تمت المعايرة! مستوى الضوضاء: ${noiseLevel.toFixed(1)}`
          : `Calibrated! Noise level: ${noiseLevel.toFixed(1)}`
      );
    } catch (error) {
      toast.error(language === 'ar' ? 'فشلت المعايرة' : 'Calibration failed');
    } finally {
      setIsCalibrating(false);
    }
  };

  const startListening = async () => {
    const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
    
    if (!SpeechRecognition) {
      toast.error(language === 'ar' ? 'المتصفح لا يدعم التعرف على الصوت' : 'Browser does not support speech recognition');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: settings.enableNoiseCancellation,
          autoGainControl: true,
          sampleRate: 48000
        }
      });

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = language === 'ar' ? 'ar-SA' : 'en-US';
      recognition.maxAlternatives = 3;

      recognitionRef.current = recognition;
      setIsListening(true);
      setTranscript('');

      let finalText = '';

      recognition.onresult = (event) => {
        const result = event.results[event.results.length - 1];
        const text = result[0].transcript;
        setTranscript(text);

        if (result.isFinal) {
          finalText = text;
        }
      };

      recognition.onend = async () => {
        setIsListening(false);
        stream.getTracks().forEach(track => track.stop());

        if (finalText.trim()) {
          await processCommand(finalText);
        }
      };

      recognition.onerror = (event) => {
        console.error('Recognition error:', event.error);
        setIsListening(false);
        stream.getTracks().forEach(track => track.stop());
      };

      recognition.start();
    } catch (error) {
      console.error('Failed to start listening:', error);
      toast.error(language === 'ar' ? 'فشل في بدء الاستماع' : 'Failed to start listening');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const processCommand = async (command) => {
    // فحص الأوامر المتسلسلة
    if (settings.enableSequenceCommands) {
      const parsedCommands = SequenceCommandProcessor.parse(command, language);
      
      if (parsedCommands.length > 1) {
        toast.info(
          language === 'ar' 
            ? `تم اكتشاف ${parsedCommands.length} أوامر متسلسلة`
            : `Detected ${parsedCommands.length} sequential commands`
        );

        const results = await SequenceCommandProcessor.executeSequence(
          parsedCommands,
          async (cmd) => {
            if (onCommand) return await onCommand(cmd);
            return { success: true };
          },
          setSequenceProgress
        );

        setSequenceProgress(null);
        
        const successCount = results.filter(r => r.success).length;
        toast.success(
          language === 'ar'
            ? `تم تنفيذ ${successCount} من ${results.length} أوامر بنجاح`
            : `Executed ${successCount} of ${results.length} commands successfully`
        );

        return results;
      }
    }

    // أمر واحد
    if (onCommand) {
      return await onCommand(command);
    }
  };

  const summarizeNotifications = async () => {
    const prioritized = NotificationSummarizer.prioritize(notifications);
    
    // استخدام الملخص الذكي للسيارة
    const smartSummary = await NotificationSummarizer.createSmartVoiceSummary(prioritized, language);
    
    if (onNotificationSummary) {
      onNotificationSummary(smartSummary.text);
    }

    // نطق التلخيص
    speakText(smartSummary.text);
    
    // إظهار رسالة إذا كان هناك إشعارات حرجة
    if (smartSummary.criticalCount > 0) {
      toast.warning(
        language === 'ar' 
          ? `⚠️ لديك ${smartSummary.criticalCount} إشعار عاجل!`
          : `⚠️ You have ${smartSummary.criticalCount} urgent notification!`
      );
    }
  };

  const speakText = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'ar' ? 'ar-SA' : 'en-US';
    utterance.rate = settings.voiceSpeed;
    utterance.pitch = settings.voicePitch;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <>
      <Card className="bg-gradient-to-br from-purple-900/90 to-indigo-900/90 border-purple-500/30">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-400" />
              {language === 'ar' ? 'نظام الصوت المتقدم' : 'Advanced Voice System'}
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSettings(true)}
              className="text-purple-400 hover:bg-purple-500/20"
            >
              <Settings className="w-5 h-5" />
            </Button>
          </div>

          {/* زر الاستماع الرئيسي */}
          <div className="flex justify-center mb-4">
            <motion.div whileTap={{ scale: 0.9 }}>
              <Button
                onClick={isListening ? stopListening : startListening}
                className={`w-24 h-24 rounded-full ${
                  isListening 
                    ? 'bg-gradient-to-br from-red-500 to-pink-600 animate-pulse' 
                    : 'bg-gradient-to-br from-purple-500 to-indigo-600'
                }`}
              >
                {isListening ? (
                  <MicOff className="w-10 h-10" />
                ) : (
                  <Mic className="w-10 h-10" />
                )}
              </Button>
            </motion.div>
          </div>

          {/* عرض النص */}
          {transcript && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/10 rounded-lg p-3 mb-4"
            >
              <p className="text-white text-center">{transcript}</p>
            </motion.div>
          )}

          {/* تقدم الأوامر المتسلسلة */}
          <AnimatePresence>
            {sequenceProgress && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-blue-900/50 rounded-lg p-3 mb-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <ListOrdered className="w-4 h-4 text-blue-400" />
                  <span className="text-sm text-blue-300">
                    {language === 'ar' ? 'تنفيذ الأوامر المتسلسلة' : 'Executing sequence'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-700 rounded-full h-2">
                    <motion.div
                      className="bg-blue-500 h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${(sequenceProgress.current / sequenceProgress.total) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400">
                    {sequenceProgress.current}/{sequenceProgress.total}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-2 truncate">
                  {sequenceProgress.command}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* أزرار سريعة */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              onClick={summarizeNotifications}
              variant="outline"
              className="bg-white/10 border-purple-500/30 text-white hover:bg-white/20"
              disabled={notifications.length === 0}
            >
              <Volume2 className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'تلخيص الإشعارات' : 'Summarize'}
              {notifications.length > 0 && (
                <Badge className="ml-2 bg-purple-500">{notifications.length}</Badge>
              )}
            </Button>

            <Button
              onClick={calibrateNoiseFilter}
              variant="outline"
              className="bg-white/10 border-purple-500/30 text-white hover:bg-white/20"
              disabled={isCalibrating}
            >
              <Filter className="w-4 h-4 mr-2" />
              {isCalibrating 
                ? (language === 'ar' ? 'معايرة...' : 'Calibrating...') 
                : (language === 'ar' ? 'معايرة الصوت' : 'Calibrate')}
            </Button>
          </div>

          {/* مؤشرات الميزات */}
          <div className="flex flex-wrap gap-2 mt-4">
            {settings.enableSequenceCommands && (
              <Badge className="bg-green-500/20 text-green-400 text-xs">
                <Zap className="w-3 h-3 mr-1" />
                {language === 'ar' ? 'أوامر متسلسلة' : 'Sequence'}
              </Badge>
            )}
            {settings.enableNoiseCancellation && (
              <Badge className="bg-blue-500/20 text-blue-400 text-xs">
                <Waves className="w-3 h-3 mr-1" />
                {language === 'ar' ? 'فلتر ضوضاء' : 'Noise Filter'}
              </Badge>
            )}
            {noiseFilterRef.current.isCalibrated && (
              <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                <CheckCircle className="w-3 h-3 mr-1" />
                {language === 'ar' ? 'معاير' : 'Calibrated'}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* نافذة الإعدادات */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="bg-gray-900 border-purple-500/30 text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-purple-400" />
              {language === 'ar' ? 'إعدادات الصوت المتقدمة' : 'Advanced Voice Settings'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* الأوامر المتسلسلة */}
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-white">{language === 'ar' ? 'الأوامر المتسلسلة' : 'Sequence Commands'}</Label>
                <p className="text-xs text-gray-400">
                  {language === 'ar' ? 'تنفيذ أوامر متعددة متتالية' : 'Execute multiple commands in sequence'}
                </p>
              </div>
              <Switch
                checked={settings.enableSequenceCommands}
                onCheckedChange={(checked) => setSettings({ ...settings, enableSequenceCommands: checked })}
              />
            </div>

            {/* إلغاء الضوضاء */}
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-white">{language === 'ar' ? 'إلغاء الضوضاء' : 'Noise Cancellation'}</Label>
                <p className="text-xs text-gray-400">
                  {language === 'ar' ? 'تحسين التعرف في البيئات الصاخبة' : 'Improve recognition in noisy environments'}
                </p>
              </div>
              <Switch
                checked={settings.enableNoiseCancellation}
                onCheckedChange={(checked) => setSettings({ ...settings, enableNoiseCancellation: checked })}
              />
            </div>

            {/* حد الضوضاء */}
            {settings.enableNoiseCancellation && (
              <div className="space-y-2">
                <Label className="text-white">{language === 'ar' ? 'حد الضوضاء' : 'Noise Threshold'}</Label>
                <Slider
                  value={[settings.noiseThreshold * 100]}
                  onValueChange={([value]) => {
                    setSettings({ ...settings, noiseThreshold: value / 100 });
                    noiseFilterRef.current.setNoiseThreshold(value / 100);
                  }}
                  min={10}
                  max={100}
                  step={5}
                />
                <p className="text-xs text-gray-400 text-center">{Math.round(settings.noiseThreshold * 100)}%</p>
              </div>
            )}

            {/* سرعة الصوت */}
            <div className="space-y-2">
              <Label className="text-white">{language === 'ar' ? 'سرعة الصوت' : 'Voice Speed'}</Label>
              <Slider
                value={[settings.voiceSpeed * 100]}
                onValueChange={([value]) => setSettings({ ...settings, voiceSpeed: value / 100 })}
                min={50}
                max={200}
                step={10}
              />
              <p className="text-xs text-gray-400 text-center">{settings.voiceSpeed}x</p>
            </div>

            {/* درجة الصوت */}
            <div className="space-y-2">
              <Label className="text-white">{language === 'ar' ? 'درجة الصوت' : 'Voice Pitch'}</Label>
              <Slider
                value={[settings.voicePitch * 100]}
                onValueChange={([value]) => setSettings({ ...settings, voicePitch: value / 100 })}
                min={50}
                max={150}
                step={5}
              />
              <p className="text-xs text-gray-400 text-center">{settings.voicePitch}x</p>
            </div>

            {/* تلخيص الإشعارات التلقائي */}
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-white">{language === 'ar' ? 'تلخيص تلقائي للإشعارات' : 'Auto Summarize Notifications'}</Label>
                <p className="text-xs text-gray-400">
                  {language === 'ar' ? 'قراءة ملخص الإشعارات تلقائياً' : 'Automatically read notification summary'}
                </p>
              </div>
              <Switch
                checked={settings.autoSummarizeNotifications}
                onCheckedChange={(checked) => setSettings({ ...settings, autoSummarizeNotifications: checked })}
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}