import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { base44 } from "@/api/base44Client";
import { 
  Volume2, Gauge, Mic, Languages, Save, Play, Settings, 
  Music, Activity, User, Globe, Sparkles, FileText, Calendar
} from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

// أصوات ElevenLabs الموسعة
const AVAILABLE_VOICES = [
  // أصوات عربية
  { id: "arabic_male_1", name: "أحمد - صوت عربي رجالي", gender: "male", language: "ar", category: "arabic" },
  { id: "arabic_female_1", name: "فاطمة - صوت عربي نسائي", gender: "female", language: "ar", category: "arabic" },
  { id: "arabic_male_2", name: "خالد - صوت خليجي رجالي", gender: "male", language: "ar-gulf", category: "arabic" },
  { id: "arabic_female_2", name: "نورة - صوت خليجي نسائي", gender: "female", language: "ar-gulf", category: "arabic" },
  { id: "arabic_male_3", name: "محمد - صوت مصري رجالي", gender: "male", language: "ar-eg", category: "arabic" },
  
  // أصوات إنجليزية
  { id: "21m00Tcm4TlvDq8ikWAM", name: "Rachel - American Female", gender: "female", language: "en-US", category: "english" },
  { id: "AZnzlk1XvdvUeBnXmlld", name: "Domi - American Female", gender: "female", language: "en-US", category: "english" },
  { id: "EXAVITQu4vr4xnSDxMaL", name: "Bella - American Female", gender: "female", language: "en-US", category: "english" },
  { id: "ErXwobaYiN019PkySvjV", name: "Antoni - American Male", gender: "male", language: "en-US", category: "english" },
  { id: "VR6AewLTigWG4xSOukaG", name: "Arnold - American Male", gender: "male", language: "en-US", category: "english" },
  { id: "pNInz6obpgDQGcFmaJgB", name: "Adam - Deep American Male", gender: "male", language: "en-US", category: "english" },
  { id: "yoZ06aMxZJJ28mfd3POQ", name: "Sam - Dynamic Male", gender: "male", language: "en-US", category: "english" },
  { id: "british_male_1", name: "James - British Male", gender: "male", language: "en-GB", category: "english" },
  { id: "british_female_1", name: "Emma - British Female", gender: "female", language: "en-GB", category: "english" },
  
  // أصوات أخرى
  { id: "french_female_1", name: "Marie - French Female", gender: "female", language: "fr-FR", category: "other" },
  { id: "german_male_1", name: "Hans - German Male", gender: "male", language: "de-DE", category: "other" },
  { id: "spanish_female_1", name: "Sofia - Spanish Female", gender: "female", language: "es-ES", category: "other" },
];

const VOICE_STYLES = [
  { id: "professional", name: "احترافي", icon: "💼" },
  { id: "friendly", name: "ودود", icon: "😊" },
  { id: "calm", name: "هادئ", icon: "🧘" },
  { id: "energetic", name: "نشيط", icon: "⚡" },
  { id: "serious", name: "جدي", icon: "🎯" },
];

const SUPPORTED_LANGUAGES = [
  { code: 'ar-SA', name: 'العربية (السعودية)', flag: '🇸🇦' },
  { code: 'ar-AE', name: 'العربية (الإمارات)', flag: '🇦🇪' },
  { code: 'ar-EG', name: 'العربية (مصر)', flag: '🇪🇬' },
  { code: 'ar-MA', name: 'العربية (المغرب)', flag: '🇲🇦' },
  { code: 'ar-LB', name: 'العربية (لبنان)', flag: '🇱🇧' },
  { code: 'en-US', name: 'English (US)', flag: '🇺🇸' },
  { code: 'en-GB', name: 'English (UK)', flag: '🇬🇧' },
  { code: 'fr-FR', name: 'Français', flag: '🇫🇷' },
  { code: 'de-DE', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'es-ES', name: 'Español', flag: '🇪🇸' },
  { code: 'it-IT', name: 'Italiano', flag: '🇮🇹' },
  { code: 'zh-CN', name: '中文', flag: '🇨🇳' },
  { code: 'ja-JP', name: '日本語', flag: '🇯🇵' },
  { code: 'ko-KR', name: '한국어', flag: '🇰🇷' },
  { code: 'hi-IN', name: 'हिंदी', flag: '🇮🇳' },
  { code: 'ur-PK', name: 'اردو', flag: '🇵🇰' },
  { code: 'tr-TR', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'ru-RU', name: 'Русский', flag: '🇷🇺' },
];

export default function AdvancedVoiceSettings({ isOpen, onClose }) {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState({
    tts_voice_id: "21m00Tcm4TlvDq8ikWAM",
    tts_speed: 1.0,
    tts_pitch: 1.0,
    tts_volume: 1.0,
    tts_stability: 0.5,
    tts_similarity: 0.75,
    tts_style: "professional",
    tts_use_speaker_boost: true,
    stt_language: 'ar-SA',
    stt_auto_detect: true,
    stt_alternative_languages: ['en-US', 'fr-FR'],
    stt_noise_cancellation: true,
    stt_profanity_filter: false,
    ai_summarize_enabled: true,
    ai_agenda_creation: true,
    ai_smart_responses: true,
    ai_context_memory: true,
    wake_words: ['يا رير', 'رير', 'rare', 'hey rare'],
  });
  
  const [isTesting, setIsTesting] = useState(false);
  const [testText, setTestText] = useState('');
  const [voiceCategory, setVoiceCategory] = useState('all');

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
        setSettings(prev => ({ ...prev, ...userSettings[0] }));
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
        await base44.entities.RARESettings.create({ user_email: user.email, ...settings });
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
      const textToSpeak = testText || (settings.stt_language.startsWith('ar') 
        ? 'مرحباً! أنا رير، مساعدك الذكي. كيف يمكنني مساعدتك اليوم؟'
        : 'Hello! I am RARE, your intelligent assistant. How can I help you today?');

      const response = await base44.functions.invoke('elevenLabsTTS', {
        text: textToSpeak,
        voice_id: settings.tts_voice_id,
        speed: settings.tts_speed,
        stability: settings.tts_stability,
        similarity_boost: settings.tts_similarity
      });

      if (response.data?.audio_url) {
        const audio = new Audio(response.data.audio_url);
        audio.volume = settings.tts_volume;
        await audio.play();
      } else {
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.lang = settings.stt_language;
        utterance.rate = settings.tts_speed;
        utterance.pitch = settings.tts_pitch;
        utterance.volume = settings.tts_volume;
        window.speechSynthesis.speak(utterance);
      }
    } catch (error) {
      const utterance = new SpeechSynthesisUtterance(testText || 'هذا اختبار للصوت');
      utterance.lang = settings.stt_language;
      utterance.rate = settings.tts_speed;
      window.speechSynthesis.speak(utterance);
    } finally {
      setIsTesting(false);
    }
  };

  const filteredVoices = voiceCategory === 'all' 
    ? AVAILABLE_VOICES 
    : AVAILABLE_VOICES.filter(v => v.category === voiceCategory);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Settings className="w-7 h-7 text-purple-600" />
            إعدادات الصوت المتقدمة
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="voice" className="w-full">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="voice" className="gap-1">
              <Volume2 className="w-4 h-4" />
              الصوت
            </TabsTrigger>
            <TabsTrigger value="speech" className="gap-1">
              <Mic className="w-4 h-4" />
              التحدث
            </TabsTrigger>
            <TabsTrigger value="ai" className="gap-1">
              <Sparkles className="w-4 h-4" />
              الذكاء
            </TabsTrigger>
            <TabsTrigger value="advanced" className="gap-1">
              <Activity className="w-4 h-4" />
              متقدم
            </TabsTrigger>
          </TabsList>

          {/* Voice Tab */}
          <TabsContent value="voice" className="space-y-4 mt-4">
            <Card className="border-2 border-purple-200">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Music className="w-5 h-5 text-purple-600" />
                  اختيار الصوت
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2 flex-wrap">
                  {[
                    { id: 'all', name: 'الكل', icon: '🌐' },
                    { id: 'arabic', name: 'عربي', icon: '🇸🇦' },
                    { id: 'english', name: 'إنجليزي', icon: '🇺🇸' },
                    { id: 'other', name: 'أخرى', icon: '🌍' },
                  ].map(cat => (
                    <Button
                      key={cat.id}
                      variant={voiceCategory === cat.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => setVoiceCategory(cat.id)}
                    >
                      {cat.icon} {cat.name}
                    </Button>
                  ))}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-60 overflow-y-auto">
                  {filteredVoices.map(voice => (
                    <motion.button
                      key={voice.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSettings({ ...settings, tts_voice_id: voice.id })}
                      className={`p-3 rounded-lg border-2 text-right transition-all ${
                        settings.tts_voice_id === voice.id
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-purple-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{voice.gender === 'female' ? '👩' : '👨'}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{voice.name}</p>
                          <p className="text-xs text-gray-500">{voice.language}</p>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>

                <div>
                  <Label className="mb-2 block">أسلوب الصوت</Label>
                  <div className="flex gap-2 flex-wrap">
                    {VOICE_STYLES.map(style => (
                      <Button
                        key={style.id}
                        variant={settings.tts_style === style.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSettings({ ...settings, tts_style: style.id })}
                      >
                        {style.icon} {style.name}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <Gauge className="w-4 h-4" />
                    سرعة الكلام: {settings.tts_speed.toFixed(1)}x
                  </Label>
                  <Slider
                    value={[settings.tts_speed]}
                    onValueChange={([value]) => setSettings({ ...settings, tts_speed: value })}
                    min={0.25}
                    max={2.5}
                    step={0.05}
                  />
                </div>

                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    درجة الصوت: {settings.tts_pitch.toFixed(1)}
                  </Label>
                  <Slider
                    value={[settings.tts_pitch]}
                    onValueChange={([value]) => setSettings({ ...settings, tts_pitch: value })}
                    min={0.5}
                    max={1.5}
                    step={0.05}
                  />
                </div>

                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <Volume2 className="w-4 h-4" />
                    مستوى الصوت: {Math.round(settings.tts_volume * 100)}%
                  </Label>
                  <Slider
                    value={[settings.tts_volume]}
                    onValueChange={([value]) => setSettings({ ...settings, tts_volume: value })}
                    min={0}
                    max={1}
                    step={0.05}
                  />
                </div>

                <div className="space-y-2">
                  <Input
                    value={testText}
                    onChange={(e) => setTestText(e.target.value)}
                    placeholder="اكتب نصاً لاختباره (اختياري)"
                  />
                  <Button
                    onClick={testVoice}
                    disabled={isTesting}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600"
                  >
                    <Play className="w-4 h-4 ml-2" />
                    {isTesting ? 'جاري الاختبار...' : 'اختبار الصوت'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Speech Recognition Tab */}
          <TabsContent value="speech" className="space-y-4 mt-4">
            <Card className="border-2 border-blue-200">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Mic className="w-5 h-5 text-blue-600" />
                  التعرف على الصوت
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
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

                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div>
                    <Label className="flex items-center gap-2 mb-1">
                      <Languages className="w-4 h-4" />
                      اكتشاف اللغة تلقائياً
                    </Label>
                    <p className="text-xs text-gray-600">يتعرف على اللغة المنطوقة تلقائياً</p>
                  </div>
                  <Switch
                    checked={settings.stt_auto_detect}
                    onCheckedChange={(checked) => setSettings({ ...settings, stt_auto_detect: checked })}
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                  <div>
                    <Label className="flex items-center gap-2 mb-1">🔇 إلغاء الضوضاء</Label>
                    <p className="text-xs text-gray-600">تحسين الدقة في البيئات الصاخبة</p>
                  </div>
                  <Switch
                    checked={settings.stt_noise_cancellation}
                    onCheckedChange={(checked) => setSettings({ ...settings, stt_noise_cancellation: checked })}
                  />
                </div>

                {settings.stt_auto_detect && (
                  <div>
                    <Label className="mb-2 block">اللغات البديلة</Label>
                    <div className="flex flex-wrap gap-2">
                      {SUPPORTED_LANGUAGES.filter(l => l.code !== settings.stt_language).map(lang => (
                        <Badge
                          key={lang.code}
                          variant={settings.stt_alternative_languages?.includes(lang.code) ? "default" : "outline"}
                          className="cursor-pointer"
                          onClick={() => {
                            const newLangs = settings.stt_alternative_languages?.includes(lang.code)
                              ? settings.stt_alternative_languages.filter(l => l !== lang.code)
                              : [...(settings.stt_alternative_languages || []), lang.code];
                            setSettings({ ...settings, stt_alternative_languages: newLangs });
                          }}
                        >
                          {lang.flag} {lang.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Features Tab */}
          <TabsContent value="ai" className="space-y-4 mt-4">
            <Card className="border-2 border-green-200">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-green-600" />
                  ميزات الذكاء الاصطناعي
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                  <div>
                    <Label className="flex items-center gap-2 mb-1">
                      <FileText className="w-4 h-4 text-green-600" />
                      تلخيص المستندات الطويلة
                    </Label>
                    <p className="text-xs text-gray-600">يقوم RARE بتلخيص المستندات تلقائياً</p>
                  </div>
                  <Switch
                    checked={settings.ai_summarize_enabled}
                    onCheckedChange={(checked) => setSettings({ ...settings, ai_summarize_enabled: checked })}
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                  <div>
                    <Label className="flex items-center gap-2 mb-1">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      إنشاء جداول أعمال تلقائية
                    </Label>
                    <p className="text-xs text-gray-600">يستخرج المهام والمواعيد من المحادثات</p>
                  </div>
                  <Switch
                    checked={settings.ai_agenda_creation}
                    onCheckedChange={(checked) => setSettings({ ...settings, ai_agenda_creation: checked })}
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
                  <div>
                    <Label className="flex items-center gap-2 mb-1">💡 ردود ذكية</Label>
                    <p className="text-xs text-gray-600">اقتراحات ذكية بناءً على سياق المحادثة</p>
                  </div>
                  <Switch
                    checked={settings.ai_smart_responses}
                    onCheckedChange={(checked) => setSettings({ ...settings, ai_smart_responses: checked })}
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg">
                  <div>
                    <Label className="flex items-center gap-2 mb-1">🧠 ذاكرة السياق</Label>
                    <p className="text-xs text-gray-600">يتذكر المحادثات السابقة لتقديم ردود أفضل</p>
                  </div>
                  <Switch
                    checked={settings.ai_context_memory}
                    onCheckedChange={(checked) => setSettings({ ...settings, ai_context_memory: checked })}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Advanced Tab */}
          <TabsContent value="advanced" className="space-y-4 mt-4">
            <Card className="border-2 border-orange-200">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Activity className="w-5 h-5 text-orange-600" />
                  إعدادات متقدمة
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    استقرار الصوت: {(settings.tts_stability * 100).toFixed(0)}%
                  </Label>
                  <Slider
                    value={[settings.tts_stability]}
                    onValueChange={([value]) => setSettings({ ...settings, tts_stability: value })}
                    min={0}
                    max={1}
                    step={0.05}
                  />
                  <p className="text-xs text-gray-500 mt-1">قيم أعلى = أكثر استقراراً، قيم أقل = أكثر تعبيراً</p>
                </div>

                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    تطابق الصوت: {(settings.tts_similarity * 100).toFixed(0)}%
                  </Label>
                  <Slider
                    value={[settings.tts_similarity]}
                    onValueChange={([value]) => setSettings({ ...settings, tts_similarity: value })}
                    min={0}
                    max={1}
                    step={0.05}
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                  <div>
                    <Label className="flex items-center gap-2 mb-1">🔊 تعزيز الصوت</Label>
                    <p className="text-xs text-gray-600">تحسين وضوح الصوت</p>
                  </div>
                  <Switch
                    checked={settings.tts_use_speaker_boost}
                    onCheckedChange={(checked) => setSettings({ ...settings, tts_use_speaker_boost: checked })}
                  />
                </div>

                <div>
                  <Label className="mb-2 block">كلمات التنبيه</Label>
                  <Textarea
                    value={settings.wake_words?.join('\n') || ''}
                    onChange={(e) => setSettings({ 
                      ...settings, 
                      wake_words: e.target.value.split('\n').filter(w => w.trim()) 
                    })}
                    placeholder="يا رير&#10;رير&#10;rare"
                    rows={4}
                  />
                  <p className="text-xs text-gray-500 mt-1">كلمة واحدة في كل سطر</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex gap-3 mt-6">
          <Button onClick={saveSettings} className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600">
            <Save className="w-4 h-4 ml-2" />
            حفظ الإعدادات
          </Button>
          <Button onClick={onClose} variant="outline" className="flex-1">إلغاء</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}