import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { 
  Mic, Volume2, Settings, Brain, Sparkles, Zap, 
  MessageSquare, Smile, Frown, Meh, Heart, ThumbsUp 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import VoiceToVoiceEngine from "./VoiceToVoiceEngine";

export default function AdvancedVoiceController({ 
  onCommand, 
  onSentiment, 
  userEmail,
  language = 'ar' 
}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [sentiment, setSentiment] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [wakeWordCustom, setWakeWordCustom] = useState("");
  const [voiceSettings, setVoiceSettings] = useState({
    wakeWordEnabled: true,
    customWakeWord: "يا رير",
    sentimentEnabled: true,
    multiIntentEnabled: true,
    voiceSpeed: 1.0,
    voicePitch: 1.0,
    autoStopSilence: 2000,
    language: 'ar'
  });

  useEffect(() => {
    loadVoiceSettings();
  }, [userEmail]);

  const loadVoiceSettings = async () => {
    try {
      if (!userEmail) return;
      
      const settings = await base44.entities.UserPreference.filter({ 
        user_email: userEmail,
        preference_type: 'voice_settings'
      });
      
      if (settings.length > 0) {
        setVoiceSettings({ ...voiceSettings, ...settings[0].settings });
      }
    } catch (error) {
      console.error('Error loading voice settings:', error);
    }
  };

  const saveVoiceSettings = async () => {
    try {
      const existing = await base44.entities.UserPreference.filter({
        user_email: userEmail,
        preference_type: 'voice_settings'
      });

      if (existing.length > 0) {
        await base44.entities.UserPreference.update(existing[0].id, {
          settings: voiceSettings
        });
      } else {
        await base44.entities.UserPreference.create({
          user_email: userEmail,
          preference_type: 'voice_settings',
          settings: voiceSettings
        });
      }

      // تطبيق الإعدادات على المحرك
      VoiceToVoiceEngine.setLanguage(voiceSettings.language);
      VoiceToVoiceEngine.updateSettings({
        wakeWords: [voiceSettings.customWakeWord, ...VoiceToVoiceEngine.settings.wakeWords],
        rate: voiceSettings.voiceSpeed,
        pitch: voiceSettings.voicePitch
      });

      toast.success('تم حفظ الإعدادات');
      setSettingsOpen(false);
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('فشل حفظ الإعدادات');
    }
  };

  const startVoiceCommand = async () => {
    setIsListening(true);
    setTranscript("");
    setSentiment(null);

    VoiceToVoiceEngine.startListening(
      (text, isFinal) => {
        setTranscript(text);
        
        if (isFinal) {
          processCommand(text);
        }
      },
      () => {
        setIsListening(false);
      }
    );
  };

  const processCommand = async (text) => {
    try {
      // تحليل المشاعر إذا كان مفعلاً
      let sentimentData = null;
      if (voiceSettings.sentimentEnabled) {
        sentimentData = await VoiceToVoiceEngine.analyzeSentiment(text);
        setSentiment(sentimentData);
        
        if (onSentiment) {
          onSentiment(sentimentData);
        }
      }

      // معالجة متعددة النوايا إذا كانت مفعلة
      if (voiceSettings.multiIntentEnabled) {
        const multiIntent = await base44.integrations.Core.InvokeLLM({
          prompt: `حلل هذا الأمر الصوتي وحدد جميع النوايا فيه:
"${text}"

رد بـ JSON:
{
  "intents": [
    {
      "type": "navigation|control|music|search|social|info",
      "action": "الإجراء",
      "parameters": {},
      "priority": 1-10
    }
  ],
  "hasMultiple": true/false,
  "combinedResponse": "رد موحد"
}`,
          response_json_schema: {
            type: 'object',
            properties: {
              intents: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    type: { type: 'string' },
                    action: { type: 'string' },
                    parameters: { type: 'object' },
                    priority: { type: 'number' }
                  }
                }
              },
              hasMultiple: { type: 'boolean' },
              combinedResponse: { type: 'string' }
            }
          }
        });

        if (onCommand) {
          onCommand({
            text,
            sentiment: sentimentData,
            multiIntent,
            timestamp: new Date()
          });
        }
      } else {
        if (onCommand) {
          onCommand({
            text,
            sentiment: sentimentData,
            timestamp: new Date()
          });
        }
      }

    } catch (error) {
      console.error('Command processing error:', error);
      toast.error('فشل معالجة الأمر');
    } finally {
      setIsListening(false);
      setTranscript("");
    }
  };

  const getSentimentIcon = () => {
    if (!sentiment) return Meh;
    
    switch (sentiment.primary_emotion) {
      case 'happy': return Smile;
      case 'sad': return Frown;
      case 'angry': return Frown;
      case 'excited': return Heart;
      default: return Meh;
    }
  };

  const SentimentIcon = getSentimentIcon();

  return (
    <>
      <Card className="bg-gradient-to-br from-purple-900/80 to-indigo-900/80 border-purple-500/30">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <Brain className="w-6 h-6 text-purple-400" />
              {language === 'ar' ? 'التحكم الصوتي المتقدم' : 'Advanced Voice Control'}
            </div>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setSettingsOpen(true)}
              className="text-white hover:bg-white/10"
            >
              <Settings className="w-5 h-5" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Voice Button */}
          <motion.div
            whileTap={{ scale: 0.95 }}
            className="flex justify-center"
          >
            <Button
              onClick={isListening ? () => VoiceToVoiceEngine.stopListening() : startVoiceCommand}
              className={`w-32 h-32 rounded-full ${
                isListening
                  ? 'bg-gradient-to-br from-red-500 to-orange-500 animate-pulse'
                  : 'bg-gradient-to-br from-purple-500 to-pink-500'
              }`}
            >
              <Mic className="w-12 h-12 text-white" />
            </Button>
          </motion.div>

          {/* Transcript Display */}
          <AnimatePresence>
            {transcript && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20"
              >
                <div className="flex items-start gap-3">
                  <MessageSquare className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-1" />
                  <p className="text-white text-sm flex-1">{transcript}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Sentiment Display */}
          <AnimatePresence>
            {sentiment && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-gradient-to-r from-pink-900/50 to-purple-900/50 rounded-xl p-4 border border-pink-500/30"
              >
                <div className="flex items-center gap-3">
                  <SentimentIcon className="w-6 h-6 text-pink-400" />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-white mb-1">
                      {language === 'ar' ? 'المشاعر المكتشفة' : 'Detected Sentiment'}
                    </p>
                    <div className="flex gap-2 flex-wrap">
                      <Badge className="bg-pink-500/20 text-pink-300 border-pink-500/30">
                        {sentiment.primary_emotion}
                      </Badge>
                      <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                        {(sentiment.confidence * 100).toFixed(0)}% {language === 'ar' ? 'دقة' : 'confidence'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Status Indicators */}
          <div className="grid grid-cols-3 gap-2">
            <div className={`p-2 rounded-lg text-center ${
              voiceSettings.wakeWordEnabled ? 'bg-green-900/30 border border-green-500/30' : 'bg-gray-800/50'
            }`}>
              <Zap className={`w-4 h-4 mx-auto mb-1 ${voiceSettings.wakeWordEnabled ? 'text-green-400' : 'text-gray-500'}`} />
              <p className="text-xs text-white">Wake Word</p>
            </div>
            <div className={`p-2 rounded-lg text-center ${
              voiceSettings.sentimentEnabled ? 'bg-pink-900/30 border border-pink-500/30' : 'bg-gray-800/50'
            }`}>
              <Heart className={`w-4 h-4 mx-auto mb-1 ${voiceSettings.sentimentEnabled ? 'text-pink-400' : 'text-gray-500'}`} />
              <p className="text-xs text-white">Sentiment</p>
            </div>
            <div className={`p-2 rounded-lg text-center ${
              voiceSettings.multiIntentEnabled ? 'bg-purple-900/30 border border-purple-500/30' : 'bg-gray-800/50'
            }`}>
              <Brain className={`w-4 h-4 mx-auto mb-1 ${voiceSettings.multiIntentEnabled ? 'text-purple-400' : 'text-gray-500'}`} />
              <p className="text-xs text-white">Multi-Intent</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Settings Dialog */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="max-w-md" dir={language === 'ar' ? 'rtl' : 'ltr'}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="w-6 h-6 text-purple-600" />
              {language === 'ar' ? 'إعدادات التحكم الصوتي' : 'Voice Control Settings'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Wake Word Settings */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">
                  {language === 'ar' ? 'كلمة الاستيقاظ' : 'Wake Word'}
                </Label>
                <Switch
                  checked={voiceSettings.wakeWordEnabled}
                  onCheckedChange={(checked) => setVoiceSettings({ ...voiceSettings, wakeWordEnabled: checked })}
                />
              </div>
              
              {voiceSettings.wakeWordEnabled && (
                <div className="space-y-2">
                  <Label className="text-sm">{language === 'ar' ? 'كلمة مخصصة' : 'Custom Word'}</Label>
                  <Input
                    value={voiceSettings.customWakeWord}
                    onChange={(e) => setVoiceSettings({ ...voiceSettings, customWakeWord: e.target.value })}
                    placeholder={language === 'ar' ? 'مثال: يا رير' : 'Example: hey rare'}
                  />
                  <p className="text-xs text-gray-500">
                    {language === 'ar' 
                      ? '💡 الكلمات الافتراضية: "يا رير"، "هاي رير"، "rare"'
                      : '💡 Default: "hey rare", "hi rare", "rare"'}
                  </p>
                </div>
              )}
            </div>

            {/* Sentiment Analysis */}
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base font-semibold">
                  {language === 'ar' ? 'تحليل المشاعر' : 'Sentiment Analysis'}
                </Label>
                <p className="text-xs text-gray-500 mt-1">
                  {language === 'ar' ? 'فهم المشاعر من نبرة الصوت' : 'Understand emotions from voice'}
                </p>
              </div>
              <Switch
                checked={voiceSettings.sentimentEnabled}
                onCheckedChange={(checked) => setVoiceSettings({ ...voiceSettings, sentimentEnabled: checked })}
              />
            </div>

            {/* Multi-Intent */}
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base font-semibold">
                  {language === 'ar' ? 'الأوامر المتعددة' : 'Multi-Intent Commands'}
                </Label>
                <p className="text-xs text-gray-500 mt-1">
                  {language === 'ar' ? 'فهم عدة أوامر في جملة واحدة' : 'Execute multiple commands at once'}
                </p>
              </div>
              <Switch
                checked={voiceSettings.multiIntentEnabled}
                onCheckedChange={(checked) => setVoiceSettings({ ...voiceSettings, multiIntentEnabled: checked })}
              />
            </div>

            {/* Voice Speed */}
            <div className="space-y-2">
              <Label className="text-sm">
                {language === 'ar' ? 'سرعة النطق' : 'Speech Speed'}: {voiceSettings.voiceSpeed.toFixed(1)}x
              </Label>
              <Slider
                value={[voiceSettings.voiceSpeed]}
                onValueChange={([value]) => setVoiceSettings({ ...voiceSettings, voiceSpeed: value })}
                min={0.5}
                max={2.0}
                step={0.1}
              />
            </div>

            {/* Voice Pitch */}
            <div className="space-y-2">
              <Label className="text-sm">
                {language === 'ar' ? 'نبرة الصوت' : 'Voice Pitch'}: {voiceSettings.voicePitch.toFixed(1)}
              </Label>
              <Slider
                value={[voiceSettings.voicePitch]}
                onValueChange={([value]) => setVoiceSettings({ ...voiceSettings, voicePitch: value })}
                min={0.5}
                max={2.0}
                step={0.1}
              />
            </div>

            {/* Language Selection */}
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'اللغة' : 'Language'}</Label>
              <select
                value={voiceSettings.language}
                onChange={(e) => setVoiceSettings({ ...voiceSettings, language: e.target.value })}
                className="w-full p-2 rounded-lg border border-gray-300 bg-white"
              >
                <option value="ar">العربية</option>
                <option value="en">English</option>
                <option value="fr">Français</option>
                <option value="de">Deutsch</option>
                <option value="es">Español</option>
              </select>
            </div>

            {/* Save Button */}
            <Button
              onClick={saveVoiceSettings}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              <Sparkles className="w-4 h-4 ml-2" />
              {language === 'ar' ? 'حفظ الإعدادات' : 'Save Settings'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}