import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";
import { Settings, Save, X, Cloud, Calendar, Music, Mail } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";

export default function IntegrationPreferences({ userEmail, language = 'ar', onClose, onSave }) {
  const [preferences, setPreferences] = useState({
    weather: {
      alerts_enabled: true,
      temperature_unit: 'celsius',
      update_frequency: 30,
      show_forecast_days: 7
    },
    calendar: {
      reminder_minutes: 15,
      auto_sync: true,
      show_conflicts: true,
      default_duration: 60
    },
    music: {
      auto_play: false,
      preferred_mood: 'relaxed',
      volume_level: 70,
      shuffle_enabled: true
    },
    email: {
      auto_check: true,
      check_interval: 10,
      importance_filter: 'all',
      show_unread_count: true
    },
    traffic: {
      monitoring_enabled: true,
      alert_threshold: 10,
      alternative_routes: true,
      avoid_highways: false
    }
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPreferences();
  }, [userEmail]);

  const loadPreferences = async () => {
    try {
      const settings = await base44.entities.RARESettings?.filter({ user_email: userEmail });
      
      if (settings && settings.length > 0 && settings[0].integration_preferences) {
        setPreferences(prev => ({
          ...prev,
          ...settings[0].integration_preferences
        }));
      }
    } catch (error) {
      console.error('Load preferences error:', error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const settings = await base44.entities.RARESettings?.filter({ user_email: userEmail });
      
      const data = { integration_preferences: preferences };

      if (settings && settings.length > 0) {
        await base44.entities.RARESettings.update(settings[0].id, data);
      } else {
        await base44.entities.RARESettings.create({
          user_email: userEmail,
          ...data
        });
      }

      toast.success(language === 'ar' ? '✅ تم حفظ التفضيلات' : '✅ Preferences saved');
      if (onSave) onSave(preferences);
      if (onClose) onClose();
    } catch (error) {
      console.error('Save preferences error:', error);
      toast.error(language === 'ar' ? '❌ فشل الحفظ' : '❌ Save failed');
    } finally {
      setLoading(false);
    }
  };

  const updatePreference = (category, key, value) => {
    setPreferences(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-4 md:inset-10 z-50 flex items-center justify-center"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>
      
      <Card className="relative w-full max-w-2xl max-h-[90vh] overflow-auto bg-gradient-to-br from-gray-900 to-gray-800 border-purple-500/30">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Settings className="w-7 h-7 text-purple-400" />
              <h2 className="text-xl font-bold text-white">
                {language === 'ar' ? 'تفضيلات التكاملات' : 'Integration Preferences'}
              </h2>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5 text-white" />
            </Button>
          </div>

          <div className="space-y-6">
            {/* Weather Preferences */}
            <Card className="bg-gray-800/50 border-blue-500/30">
              <CardContent className="p-4">
                <h3 className="text-sm font-bold text-blue-400 mb-4 flex items-center gap-2">
                  <Cloud className="w-4 h-4" />
                  {language === 'ar' ? 'الطقس' : 'Weather'}
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-white text-sm">
                      {language === 'ar' ? 'التنبيهات' : 'Alerts'}
                    </Label>
                    <Switch
                      checked={preferences.weather.alerts_enabled}
                      onCheckedChange={(val) => updatePreference('weather', 'alerts_enabled', val)}
                    />
                  </div>
                  <div>
                    <Label className="text-white text-sm mb-2 block">
                      {language === 'ar' ? 'وحدة الحرارة' : 'Temperature Unit'}
                    </Label>
                    <Select
                      value={preferences.weather.temperature_unit}
                      onValueChange={(val) => updatePreference('weather', 'temperature_unit', val)}
                    >
                      <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="celsius">Celsius (°C)</SelectItem>
                        <SelectItem value="fahrenheit">Fahrenheit (°F)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-white text-sm mb-2 block">
                      {language === 'ar' ? 'عدد أيام التوقعات' : 'Forecast Days'}
                    </Label>
                    <Input
                      type="number"
                      value={preferences.weather.show_forecast_days}
                      onChange={(e) => updatePreference('weather', 'show_forecast_days', parseInt(e.target.value))}
                      className="bg-gray-700 border-gray-600 text-white"
                      min="1"
                      max="14"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Calendar Preferences */}
            <Card className="bg-gray-800/50 border-purple-500/30">
              <CardContent className="p-4">
                <h3 className="text-sm font-bold text-purple-400 mb-4 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {language === 'ar' ? 'التقويم' : 'Calendar'}
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-white text-sm">
                      {language === 'ar' ? 'مزامنة تلقائية' : 'Auto Sync'}
                    </Label>
                    <Switch
                      checked={preferences.calendar.auto_sync}
                      onCheckedChange={(val) => updatePreference('calendar', 'auto_sync', val)}
                    />
                  </div>
                  <div>
                    <Label className="text-white text-sm mb-2 block">
                      {language === 'ar' ? 'التذكير قبل (دقيقة)' : 'Reminder Before (min)'}
                    </Label>
                    <Input
                      type="number"
                      value={preferences.calendar.reminder_minutes}
                      onChange={(e) => updatePreference('calendar', 'reminder_minutes', parseInt(e.target.value))}
                      className="bg-gray-700 border-gray-600 text-white"
                      min="5"
                      max="60"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-white text-sm">
                      {language === 'ar' ? 'إظهار التعارضات' : 'Show Conflicts'}
                    </Label>
                    <Switch
                      checked={preferences.calendar.show_conflicts}
                      onCheckedChange={(val) => updatePreference('calendar', 'show_conflicts', val)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Music Preferences */}
            <Card className="bg-gray-800/50 border-green-500/30">
              <CardContent className="p-4">
                <h3 className="text-sm font-bold text-green-400 mb-4 flex items-center gap-2">
                  <Music className="w-4 h-4" />
                  {language === 'ar' ? 'الموسيقى' : 'Music'}
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-white text-sm">
                      {language === 'ar' ? 'تشغيل تلقائي' : 'Auto Play'}
                    </Label>
                    <Switch
                      checked={preferences.music.auto_play}
                      onCheckedChange={(val) => updatePreference('music', 'auto_play', val)}
                    />
                  </div>
                  <div>
                    <Label className="text-white text-sm mb-2 block">
                      {language === 'ar' ? 'المزاج المفضل' : 'Preferred Mood'}
                    </Label>
                    <Select
                      value={preferences.music.preferred_mood}
                      onValueChange={(val) => updatePreference('music', 'preferred_mood', val)}
                    >
                      <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="energetic">{language === 'ar' ? 'نشيط' : 'Energetic'}</SelectItem>
                        <SelectItem value="relaxed">{language === 'ar' ? 'هادئ' : 'Relaxed'}</SelectItem>
                        <SelectItem value="focused">{language === 'ar' ? 'تركيز' : 'Focused'}</SelectItem>
                        <SelectItem value="happy">{language === 'ar' ? 'سعيد' : 'Happy'}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-white text-sm mb-2 block">
                      {language === 'ar' ? 'مستوى الصوت' : 'Volume Level'} ({preferences.music.volume_level}%)
                    </Label>
                    <input
                      type="range"
                      value={preferences.music.volume_level}
                      onChange={(e) => updatePreference('music', 'volume_level', parseInt(e.target.value))}
                      className="w-full"
                      min="0"
                      max="100"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Email Preferences */}
            <Card className="bg-gray-800/50 border-red-500/30">
              <CardContent className="p-4">
                <h3 className="text-sm font-bold text-red-400 mb-4 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-white text-sm">
                      {language === 'ar' ? 'فحص تلقائي' : 'Auto Check'}
                    </Label>
                    <Switch
                      checked={preferences.email.auto_check}
                      onCheckedChange={(val) => updatePreference('email', 'auto_check', val)}
                    />
                  </div>
                  <div>
                    <Label className="text-white text-sm mb-2 block">
                      {language === 'ar' ? 'فترة الفحص (دقيقة)' : 'Check Interval (min)'}
                    </Label>
                    <Input
                      type="number"
                      value={preferences.email.check_interval}
                      onChange={(e) => updatePreference('email', 'check_interval', parseInt(e.target.value))}
                      className="bg-gray-700 border-gray-600 text-white"
                      min="5"
                      max="60"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-white text-sm">
                      {language === 'ar' ? 'عرض عدد غير المقروءة' : 'Show Unread Count'}
                    </Label>
                    <Switch
                      checked={preferences.email.show_unread_count}
                      onCheckedChange={(val) => updatePreference('email', 'show_unread_count', val)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex gap-3 mt-6">
            <Button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              {loading ? (
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full ml-1"></div>
              ) : (
                <Save className="w-4 h-4 ml-1" />
              )}
              {language === 'ar' ? 'حفظ التفضيلات' : 'Save Preferences'}
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
              className="border-gray-600 text-white hover:bg-gray-700"
            >
              <X className="w-4 h-4 ml-1" />
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}