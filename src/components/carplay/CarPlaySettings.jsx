import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Palette, Settings, Zap, Save, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const SETTINGS_KEY = 'carplay_settings';

export default function CarPlaySettings({ isOpen, onClose, onSave }) {
  const [settings, setSettings] = useState({
    theme: 'cyan',
    showWeather: true,
    showMusic: true,
    shortcuts: ['home', 'gas', 'restaurant', 'hospital'],
    autoSpeak: true,
    voiceWakeWord: true
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) {
        setSettings(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = () => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      toast.success('تم حفظ الإعدادات');
      if (onSave) onSave(settings);
      if (onClose) onClose();
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('فشل حفظ الإعدادات');
    }
  };

  const resetSettings = () => {
    const defaultSettings = {
      theme: 'cyan',
      showWeather: true,
      showMusic: true,
      shortcuts: ['home', 'gas', 'restaurant', 'hospital'],
      autoSpeak: true,
      voiceWakeWord: true
    };
    setSettings(defaultSettings);
    toast.info('تم إعادة الإعدادات الافتراضية');
  };

  const themes = [
    { id: 'cyan', name: 'سماوي', from: 'from-cyan-500', to: 'to-blue-500' },
    { id: 'purple', name: 'بنفسجي', from: 'from-purple-500', to: 'to-pink-500' },
    { id: 'green', name: 'أخضر', from: 'from-green-500', to: 'to-emerald-500' },
    { id: 'orange', name: 'برتقالي', from: 'from-orange-500', to: 'to-red-500' },
    { id: 'dark', name: 'داكن', from: 'from-gray-700', to: 'to-gray-900' }
  ];

  const availableShortcuts = [
    { id: 'home', label: 'المنزل', icon: '🏠' },
    { id: 'work', label: 'العمل', icon: '💼' },
    { id: 'gas', label: 'وقود', icon: '⛽' },
    { id: 'restaurant', label: 'مطعم', icon: '🍴' },
    { id: 'hospital', label: 'مستشفى', icon: '🏥' },
    { id: 'pharmacy', label: 'صيدلية', icon: '💊' },
    { id: 'parking', label: 'موقف', icon: '🅿️' },
    { id: 'hotel', label: 'فندق', icon: '🏨' }
  ];

  const toggleShortcut = (shortcutId) => {
    setSettings(prev => ({
      ...prev,
      shortcuts: prev.shortcuts.includes(shortcutId)
        ? prev.shortcuts.filter(s => s !== shortcutId)
        : [...prev.shortcuts, shortcutId]
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-gradient-to-br from-gray-900 to-slate-900 rounded-3xl border-2 border-cyan-500/50 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <Card className="bg-transparent border-0">
          <CardHeader className="border-b border-gray-700">
            <CardTitle className="flex items-center gap-3 text-white">
              <Settings className="w-6 h-6 text-cyan-400" />
              إعدادات CarPlay
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 p-6">
            {/* Theme Selection */}
            <div>
              <Label className="text-white mb-3 flex items-center gap-2">
                <Palette className="w-5 h-5 text-cyan-400" />
                سمة الألوان
              </Label>
              <div className="grid grid-cols-5 gap-2">
                {themes.map(theme => (
                  <button
                    key={theme.id}
                    onClick={() => setSettings({ ...settings, theme: theme.id })}
                    className={`p-3 rounded-xl border-2 transition-all ${
                      settings.theme === theme.id 
                        ? 'border-white scale-110 shadow-xl' 
                        : 'border-gray-600 hover:border-gray-500'
                    }`}
                  >
                    <div className={`w-full h-12 bg-gradient-to-br ${theme.from} ${theme.to} rounded-lg mb-2`} />
                    <p className="text-[10px] text-white font-bold">{theme.name}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Display Options */}
            <div className="space-y-3">
              <Label className="text-white text-lg">خيارات العرض</Label>
              
              <div className="flex items-center justify-between bg-gray-800/50 p-3 rounded-xl">
                <Label htmlFor="weather" className="text-white">عرض الطقس</Label>
                <Switch
                  id="weather"
                  checked={settings.showWeather}
                  onCheckedChange={(checked) => setSettings({ ...settings, showWeather: checked })}
                />
              </div>

              <div className="flex items-center justify-between bg-gray-800/50 p-3 rounded-xl">
                <Label htmlFor="music" className="text-white">عرض الموسيقى</Label>
                <Switch
                  id="music"
                  checked={settings.showMusic}
                  onCheckedChange={(checked) => setSettings({ ...settings, showMusic: checked })}
                />
              </div>

              <div className="flex items-center justify-between bg-gray-800/50 p-3 rounded-xl">
                <Label htmlFor="autoSpeak" className="text-white">الرد الصوتي التلقائي</Label>
                <Switch
                  id="autoSpeak"
                  checked={settings.autoSpeak}
                  onCheckedChange={(checked) => setSettings({ ...settings, autoSpeak: checked })}
                />
              </div>

              <div className="flex items-center justify-between bg-gray-800/50 p-3 rounded-xl">
                <Label htmlFor="wakeWord" className="text-white">كلمة التفعيل الصوتي</Label>
                <Switch
                  id="wakeWord"
                  checked={settings.voiceWakeWord}
                  onCheckedChange={(checked) => setSettings({ ...settings, voiceWakeWord: checked })}
                />
              </div>
            </div>

            {/* Quick Shortcuts */}
            <div>
              <Label className="text-white mb-3 flex items-center gap-2">
                <Zap className="w-5 h-5 text-cyan-400" />
                الاختصارات السريعة (اختر حتى 4)
              </Label>
              <div className="grid grid-cols-4 gap-2">
                {availableShortcuts.map(shortcut => (
                  <button
                    key={shortcut.id}
                    onClick={() => {
                      if (settings.shortcuts.includes(shortcut.id) || settings.shortcuts.length < 4) {
                        toggleShortcut(shortcut.id);
                      }
                    }}
                    className={`p-3 rounded-xl border-2 transition-all ${
                      settings.shortcuts.includes(shortcut.id)
                        ? 'border-cyan-400 bg-cyan-500/20 scale-105'
                        : 'border-gray-600 bg-gray-800/30 hover:border-gray-500'
                    }`}
                  >
                    <div className="text-2xl mb-1">{shortcut.icon}</div>
                    <p className="text-[9px] text-white font-bold">{shortcut.label}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t border-gray-700">
              <Button
                onClick={resetSettings}
                variant="outline"
                className="flex-1 border-gray-600 text-white hover:bg-gray-800"
              >
                <RotateCcw className="w-4 h-4 ml-2" />
                إعادة تعيين
              </Button>
              <Button
                onClick={onClose}
                variant="outline"
                className="flex-1 border-gray-600 text-white hover:bg-gray-800"
              >
                إلغاء
              </Button>
              <Button
                onClick={saveSettings}
                className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
              >
                <Save className="w-4 h-4 ml-2" />
                حفظ
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

// Export helper to get saved settings
export const getCarPlaySettings = () => {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error('Error getting settings:', error);
  }
  return {
    theme: 'cyan',
    showWeather: true,
    showMusic: true,
    shortcuts: ['home', 'gas', 'restaurant', 'hospital'],
    autoSpeak: true,
    voiceWakeWord: true
  };
};