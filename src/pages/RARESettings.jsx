import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Brain, Save, Plus, Trash2, Volume2, Zap, Globe, MessageSquare } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { getTranslation, getCurrentLanguage } from "../components/utils/translations";
import RAREAvatar from "../components/rare/RAREAvatar";

export default function RARESettings() {
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState({
    voice_tone: "friendly",
    response_detail_level: "balanced",
    preferred_languages: ["ar"],
    voice_shortcuts: [],
    auto_speak_responses: true,
    voice_speed: 1.0,
    wake_word: "يا رير"
  });
  const [newShortcut, setNewShortcut] = useState({ trigger: "", action: "", description: "" });

  const queryClient = useQueryClient();
  const t = (key) => getTranslation(key, currentLanguage);

  useEffect(() => {
    loadUser();
    const handleLanguageChange = () => {
      setCurrentLanguage(getCurrentLanguage());
    };
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const { data: userSettings } = useQuery({
    queryKey: ['rare-settings', user?.email],
    queryFn: async () => {
      const result = await base44.entities.RARESettings.filter({ user_email: user.email });
      return result[0] || null;
    },
    enabled: !!user,
    onSuccess: (data) => {
      if (data) {
        setSettings(data);
      }
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (userSettings?.id) {
        return base44.entities.RARESettings.update(userSettings.id, data);
      } else {
        return base44.entities.RARESettings.create({ ...data, user_email: user.email });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['rare-settings']);
      alert(t("settingsSaved") || "تم حفظ الإعدادات");
    }
  });

  const handleSave = () => {
    saveMutation.mutate(settings);
  };

  const addShortcut = () => {
    if (newShortcut.trigger && newShortcut.action) {
      setSettings({
        ...settings,
        voice_shortcuts: [...(settings.voice_shortcuts || []), newShortcut]
      });
      setNewShortcut({ trigger: "", action: "", description: "" });
    }
  };

  const removeShortcut = (index) => {
    setSettings({
      ...settings,
      voice_shortcuts: settings.voice_shortcuts.filter((_, i) => i !== index)
    });
  };

  const toneDescriptions = {
    formal: currentLanguage === 'ar' ? "رسمي ومهني" : "Formal & Professional",
    friendly: currentLanguage === 'ar' ? "ودود وبسيط" : "Friendly & Simple",
    technical: currentLanguage === 'ar' ? "تقني ومفصل" : "Technical & Detailed"
  };

  const detailLevelDescriptions = {
    brief: currentLanguage === 'ar' ? "مختصر" : "Brief",
    balanced: currentLanguage === 'ar' ? "متوازن" : "Balanced",
    detailed: currentLanguage === 'ar' ? "مفصل" : "Detailed"
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 rounded-3xl p-8 text-white shadow-2xl"
      >
        <div className="flex items-center gap-4">
          <RAREAvatar size="lg" animated={true} />
          <div>
            <h1 className="text-4xl font-bold mb-2">
              {currentLanguage === 'ar' ? 'إعدادات RARE AI' : 'RARE AI Settings'}
            </h1>
            <p className="text-lg text-white/90">
              {currentLanguage === 'ar' ? 'خصص تجربة المساعد الذكي' : 'Customize your AI assistant experience'}
            </p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Voice Settings */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white">
            <CardTitle className="flex items-center gap-2">
              <Volume2 className="w-5 h-5" />
              {currentLanguage === 'ar' ? 'إعدادات الصوت' : 'Voice Settings'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div>
              <Label className="text-base font-semibold mb-3 block">
                {currentLanguage === 'ar' ? 'نبرة الصوت' : 'Voice Tone'}
              </Label>
              <Select value={settings.voice_tone} onValueChange={(v) => setSettings({...settings, voice_tone: v})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="formal">{toneDescriptions.formal}</SelectItem>
                  <SelectItem value="friendly">{toneDescriptions.friendly}</SelectItem>
                  <SelectItem value="technical">{toneDescriptions.technical}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-base font-semibold mb-3 block">
                {currentLanguage === 'ar' ? 'سرعة الصوت' : 'Voice Speed'}: {settings.voice_speed}x
              </Label>
              <Slider
                value={[settings.voice_speed]}
                onValueChange={(v) => setSettings({...settings, voice_speed: v[0]})}
                min={0.5}
                max={2.0}
                step={0.1}
                className="w-full"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">
                {currentLanguage === 'ar' ? 'تشغيل الردود تلقائياً' : 'Auto-speak responses'}
              </Label>
              <Switch
                checked={settings.auto_speak_responses}
                onCheckedChange={(v) => setSettings({...settings, auto_speak_responses: v})}
              />
            </div>

            <div>
              <Label className="text-base font-semibold mb-3 block">
                {currentLanguage === 'ar' ? 'كلمة التفعيل' : 'Wake Word'}
              </Label>
              <Input
                value={settings.wake_word}
                onChange={(e) => setSettings({...settings, wake_word: e.target.value})}
                placeholder="يا رير"
              />
            </div>
          </CardContent>
        </Card>

        {/* Response Settings */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white">
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              {currentLanguage === 'ar' ? 'إعدادات الردود' : 'Response Settings'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div>
              <Label className="text-base font-semibold mb-3 block">
                {currentLanguage === 'ar' ? 'مستوى التفاصيل' : 'Detail Level'}
              </Label>
              <Select value={settings.response_detail_level} onValueChange={(v) => setSettings({...settings, response_detail_level: v})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="brief">{detailLevelDescriptions.brief}</SelectItem>
                  <SelectItem value="balanced">{detailLevelDescriptions.balanced}</SelectItem>
                  <SelectItem value="detailed">{detailLevelDescriptions.detailed}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-base font-semibold mb-3 block">
                {currentLanguage === 'ar' ? 'اللغات المفضلة' : 'Preferred Languages'}
              </Label>
              <div className="flex flex-wrap gap-2">
                {[
                  { code: 'ar', name: 'العربية', flag: '🇦🇪' },
                  { code: 'en', name: 'English', flag: '🇬🇧' },
                  { code: 'fr', name: 'Français', flag: '🇫🇷' },
                  { code: 'es', name: 'Español', flag: '🇪🇸' },
                  { code: 'ur', name: 'اردو', flag: '🇵🇰' },
                  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' }
                ].map((lang) => {
                  const isSelected = settings.preferred_languages?.includes(lang.code);
                  return (
                    <Button
                      key={lang.code}
                      size="sm"
                      variant={isSelected ? "default" : "outline"}
                      onClick={() => {
                        const langs = settings.preferred_languages || [];
                        if (isSelected) {
                          setSettings({
                            ...settings,
                            preferred_languages: langs.filter(l => l !== lang.code)
                          });
                        } else {
                          setSettings({
                            ...settings,
                            preferred_languages: [...langs, lang.code]
                          });
                        }
                      }}
                      className={isSelected ? "bg-gradient-to-r from-cyan-500 to-blue-600" : ""}
                    >
                      {lang.flag} {lang.name}
                    </Button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Voice Shortcuts */}
        <Card className="lg:col-span-2 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white">
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              {currentLanguage === 'ar' ? 'الاختصارات الصوتية' : 'Voice Shortcuts'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4 mb-6">
              {settings.voice_shortcuts?.map((shortcut, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-cyan-50 rounded-lg border border-cyan-200">
                  <div className="flex-1">
                    <p className="font-bold text-cyan-900">"{shortcut.trigger}"</p>
                    <p className="text-sm text-gray-600">→ {shortcut.action}</p>
                    {shortcut.description && (
                      <p className="text-xs text-gray-500 mt-1">{shortcut.description}</p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeShortcut(index)}
                    className="text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Input
                placeholder={currentLanguage === 'ar' ? "الأمر الصوتي" : "Voice command"}
                value={newShortcut.trigger}
                onChange={(e) => setNewShortcut({...newShortcut, trigger: e.target.value})}
              />
              <Input
                placeholder={currentLanguage === 'ar' ? "الإجراء" : "Action"}
                value={newShortcut.action}
                onChange={(e) => setNewShortcut({...newShortcut, action: e.target.value})}
              />
              <Input
                placeholder={currentLanguage === 'ar' ? "الوصف (اختياري)" : "Description (optional)"}
                value={newShortcut.description}
                onChange={(e) => setNewShortcut({...newShortcut, description: e.target.value})}
              />
            </div>
            <Button onClick={addShortcut} className="mt-3 bg-gradient-to-r from-cyan-500 to-blue-600">
              <Plus className="w-4 h-4 mr-2" />
              {currentLanguage === 'ar' ? 'إضافة اختصار' : 'Add Shortcut'}
            </Button>

            {/* Examples */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="font-semibold text-blue-900 mb-2">
                {currentLanguage === 'ar' ? '💡 أمثلة للاختصارات:' : '💡 Shortcut Examples:'}
              </p>
              <div className="space-y-1 text-sm text-blue-800">
                <p>• "{currentLanguage === 'ar' ? 'فواتير اليوم' : 'today invoices'}" → Navigate to Invoices</p>
                <p>• "{currentLanguage === 'ar' ? 'تقرير سريع' : 'quick report'}" → Generate Financial Report</p>
                <p>• "{currentLanguage === 'ar' ? 'حالة النظام' : 'system status'}" → Show System Health</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={saveMutation.isLoading}
          className="bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-6 text-lg"
        >
          <Save className="w-5 h-5 mr-2" />
          {currentLanguage === 'ar' ? 'حفظ الإعدادات' : 'Save Settings'}
        </Button>
      </div>

      {/* Preview */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>
            {currentLanguage === 'ar' ? 'معاينة RARE' : 'RARE Preview'}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg p-6 border border-cyan-200">
            <div className="flex items-start gap-4">
              <RAREAvatar size="md" animated={true} />
              <div className="flex-1">
                <p className="font-bold text-cyan-900 mb-2">RARE ({toneDescriptions[settings.voice_tone]})</p>
                <p className="text-gray-700">
                  {settings.voice_tone === 'formal' && currentLanguage === 'ar' && "مرحباً بك في منصة زين. كيف يمكنني مساعدتك اليوم؟"}
                  {settings.voice_tone === 'friendly' && currentLanguage === 'ar' && "أهلاً! 👋 أنا هنا لمساعدتك. شو تحتاج؟"}
                  {settings.voice_tone === 'technical' && currentLanguage === 'ar' && "تم تهيئة النظام. جاهز لتنفيذ العمليات المطلوبة."}
                  {settings.voice_tone === 'formal' && currentLanguage === 'en' && "Welcome to ZIEN Platform. How may I assist you today?"}
                  {settings.voice_tone === 'friendly' && currentLanguage === 'en' && "Hey there! 👋 I'm here to help. What do you need?"}
                  {settings.voice_tone === 'technical' && currentLanguage === 'en' && "System initialized. Ready to execute requested operations."}
                </p>
                <div className="mt-3 flex gap-2">
                  <Badge variant="outline">
                    {currentLanguage === 'ar' ? 'سرعة' : 'Speed'}: {settings.voice_speed}x
                  </Badge>
                  <Badge variant="outline">
                    {settings.auto_speak_responses ? '🔊' : '🔇'} 
                    {settings.auto_speak_responses 
                      ? (currentLanguage === 'ar' ? 'تشغيل تلقائي' : 'Auto-play') 
                      : (currentLanguage === 'ar' ? 'صامت' : 'Muted')}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}