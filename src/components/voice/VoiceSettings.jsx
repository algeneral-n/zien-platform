import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";
import { Volume2, Gauge, Mic, Languages, Save, Play } from "lucide-react";
import { toast } from "sonner";

const AVAILABLE_VOICES = [
  { id: "21m00Tcm4TlvDq8ikWAM", name: "Rachel - صوت نسائي أمريكي", gender: "female", language: "en-US" },
  { id: "AZnzlk1XvdvUeBnXmlld", name: "Domi - صوت نسائي أمريكي", gender: "female", language: "en-US" },
  { id: "EXAVITQu4vr4xnSDxMaL", name: "Bella - صوت نسائي أمريكي", gender: "female", language: "en-US" },
  { id: "ErXwobaYiN019PkySvjV", name: "Antoni - صوت رجالي أمريكي", gender: "male", language: "en-US" },
  { id: "VR6AewLTigWG4xSOukaG", name: "Arnold - صوت رجالي أمريكي", gender: "male", language: "en-US" },
  { id: "pNInz6obpgDQGcFmaJgB", name: "Adam - صوت رجالي أمريكي عميق", gender: "male", language: "en-US" },
  { id: "yoZ06aMxZJJ28mfd3POQ", name: "Sam - صوت رجالي ديناميكي", gender: "male", language: "en-US" }
];

const SUPPORTED_LANGUAGES = [
  { code: 'ar-SA', name: 'العربية (السعودية)', flag: '🇸🇦' },
  { code: 'ar-AE', name: 'العربية (الإمارات)', flag: '🇦🇪' },
  { code: 'ar-EG', name: 'العربية (مصر)', flag: '🇪🇬' },
  { code: 'en-US', name: 'English (US)', flag: '🇺🇸' },
  { code: 'en-GB', name: 'English (UK)', flag: '🇬🇧' },
  { code: 'fr-FR', name: 'Français', flag: '🇫🇷' },
  { code: 'de-DE', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'es-ES', name: 'Español', flag: '🇪🇸' },
  { code: 'it-IT', name: 'Italiano', flag: '🇮🇹' },
  { code: 'zh-CN', name: '中文', flag: '🇨🇳' },
  { code: 'ja-JP', name: '日本語', flag: '🇯🇵' },
  { code: 'ko-KR', name: '한국어', flag: '🇰🇷' }
];

export default function VoiceSettings({ isOpen, onClose }) {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState({
    tts_voice_id: "21m00Tcm4TlvDq8ikWAM",
    tts_speed: 1.0,
    tts_pitch: 1.0,
    tts_volume: 1.0,
    stt_language: 'ar-SA',
    stt_auto_detect: false,
    stt_alternative_languages: ['en-US', 'fr-FR']
  });
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);

      const userSettings = await base44.entities.RARESettings.filter({ 
        user_email: userData.email 
      });

      if (userSettings.length > 0) {
        const existing = userSettings[0];
        setSettings({
          tts_voice_id: existing.tts_voice_id || "21m00Tcm4TlvDq8ikWAM",
          tts_speed: existing.tts_speed || 1.0,
          tts_pitch: existing.tts_pitch || 1.0,
          tts_volume: existing.tts_volume || 1.0,
          stt_language: existing.stt_language || 'ar-SA',
          stt_auto_detect: existing.stt_auto_detect || false,
          stt_alternative_languages: existing.stt_alternative_languages || ['en-US', 'fr-FR']
        });
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async () => {
    try {
      const userSettings = await base44.entities.RARESettings.filter({ 
        user_email: user.email 
      });

      if (userSettings.length > 0) {
        await base44.entities.RARESettings.update(userSettings[0].id, settings);
      } else {
        await base44.entities.RARESettings.create({
          user_email: user.email,
          ...settings
        });
      }

      toast.success('تم حفظ الإعدادات بنجاح');
      onClose();
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('فشل حفظ الإعدادات');
    }
  };

  const testVoice = async () => {
    setIsTesting(true);
    try {
      const testText = settings.stt_language.startsWith('ar') 
        ? 'مرحباً! هذا اختبار للصوت المحدد'
        : 'Hello! This is a voice test';

      const response = await base44.functions.invoke('elevenLabsTTS', {
        text: testText,
        voice_id: settings.tts_voice_id,
        speed: settings.tts_speed,
        language: settings.stt_language
      });

      if (response.data?.audio_url) {
        const audio = new Audio(response.data.audio_url);
        audio.volume = settings.tts_volume;
        await audio.play();
      }
    } catch (error) {
      console.error('Error testing voice:', error);
      toast.error('فشل اختبار الصوت');
    } finally {
      setIsTesting(false);
    }
  };

  const selectedVoice = AVAILABLE_VOICES.find(v => v.id === settings.tts_voice_id);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Volume2 className="w-6 h-6 text-purple-600" />
            إعدادات الصوت المتقدمة
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* TTS Settings */}
          <Card className="border-2 border-purple-200">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-purple-600" />
                إعدادات تحويل النص إلى كلام (TTS)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Voice Selection */}
              <div>
                <Label className="mb-2 block">اختيار الصوت</Label>
                <Select
                  value={settings.tts_voice_id}
                  onValueChange={(value) => setSettings({ ...settings, tts_voice_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABLE_VOICES.map(voice => (
                      <SelectItem key={voice.id} value={voice.id}>
                        <div className="flex items-center gap-2">
                          {voice.gender === 'female' ? '👩' : '👨'} {voice.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedVoice && (
                  <div className="flex gap-2 mt-2">
                    <Badge variant="outline">{selectedVoice.gender === 'female' ? 'أنثى' : 'ذكر'}</Badge>
                    <Badge variant="outline">{selectedVoice.language}</Badge>
                  </div>
                )}
              </div>

              {/* Speed Control */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="flex items-center gap-2">
                    <Gauge className="w-4 h-4" />
                    سرعة الكلام: {settings.tts_speed.toFixed(1)}x
                  </Label>
                </div>
                <Slider
                  value={[settings.tts_speed]}
                  onValueChange={([value]) => setSettings({ ...settings, tts_speed: value })}
                  min={0.5}
                  max={2.0}
                  step={0.1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>بطيء (0.5x)</span>
                  <span>عادي (1.0x)</span>
                  <span>سريع (2.0x)</span>
                </div>
              </div>

              {/* Volume Control */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="flex items-center gap-2">
                    <Volume2 className="w-4 h-4" />
                    مستوى الصوت: {Math.round(settings.tts_volume * 100)}%
                  </Label>
                </div>
                <Slider
                  value={[settings.tts_volume]}
                  onValueChange={([value]) => setSettings({ ...settings, tts_volume: value })}
                  min={0}
                  max={1}
                  step={0.1}
                  className="w-full"
                />
              </div>

              {/* Test Button */}
              <Button
                onClick={testVoice}
                disabled={isTesting}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600"
              >
                <Play className="w-4 h-4 ml-2" />
                {isTesting ? 'جاري الاختبار...' : 'اختبار الصوت'}
              </Button>
            </CardContent>
          </Card>

          {/* STT Settings */}
          <Card className="border-2 border-blue-200">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Mic className="w-5 h-5 text-blue-600" />
                إعدادات تحويل الصوت إلى نص (STT)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Primary Language */}
              <div>
                <Label className="mb-2 block">اللغة الأساسية</Label>
                <Select
                  value={settings.stt_language}
                  onValueChange={(value) => setSettings({ ...settings, stt_language: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_LANGUAGES.map(lang => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.flag} {lang.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Auto Language Detection */}
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div>
                  <Label className="flex items-center gap-2 mb-1">
                    <Languages className="w-4 h-4" />
                    اكتشاف اللغة تلقائياً
                  </Label>
                  <p className="text-xs text-gray-600">
                    يتعرف على اللغة المنطوقة تلقائياً من قائمة اللغات البديلة
                  </p>
                </div>
                <Switch
                  checked={settings.stt_auto_detect}
                  onCheckedChange={(checked) => 
                    setSettings({ ...settings, stt_auto_detect: checked })
                  }
                />
              </div>

              {/* Alternative Languages */}
              {settings.stt_auto_detect && (
                <div>
                  <Label className="mb-2 block">اللغات البديلة</Label>
                  <div className="flex flex-wrap gap-2">
                    {SUPPORTED_LANGUAGES.filter(l => l.code !== settings.stt_language).map(lang => (
                      <Badge
                        key={lang.code}
                        variant={settings.stt_alternative_languages.includes(lang.code) ? "default" : "outline"}
                        className="cursor-pointer"
                        onClick={() => {
                          const newLangs = settings.stt_alternative_languages.includes(lang.code)
                            ? settings.stt_alternative_languages.filter(l => l !== lang.code)
                            : [...settings.stt_alternative_languages, lang.code];
                          setSettings({ ...settings, stt_alternative_languages: newLangs });
                        }}
                      >
                        {lang.flag} {lang.name}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    انقر لإضافة أو إزالة لغة من قائمة الاكتشاف التلقائي
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex gap-3">
            <Button
              onClick={saveSettings}
              className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600"
            >
              <Save className="w-4 h-4 ml-2" />
              حفظ الإعدادات
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1"
            >
              إلغاء
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}