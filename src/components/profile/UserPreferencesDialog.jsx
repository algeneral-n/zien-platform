import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import { X, Save, User, Briefcase, MessageSquare, Star } from "lucide-react";
import { toast } from "sonner";
import { getTranslation, getCurrentLanguage } from "../utils/translations";

export default function UserPreferencesDialog({ isOpen, onClose, onSave }) {
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());
  const [preferences, setPreferences] = useState({
    industry: 'technology',
    language_style: 'formal',
    interests: [],
    preferred_response_length: 'moderate',
    ai_tone: 'professional',
    favorite_features: []
  });
  const [newInterest, setNewInterest] = useState("");

  const t = (key) => getTranslation(key, currentLanguage);
  const tSimple = (ar, en) => currentLanguage === 'ar' ? ar : en;

  useEffect(() => {
    if (isOpen) {
      loadUserAndPreferences();
    }
  }, [isOpen]);

  const loadUserAndPreferences = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);

      const existingPrefs = await base44.entities.UserPreference.filter({ user_email: userData.email });
      if (existingPrefs.length > 0) {
        setPreferences(existingPrefs[0]);
      }
    } catch (error) {
      console.error("Error loading preferences:", error);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const existingPrefs = await base44.entities.UserPreference.filter({ user_email: user.email });
      
      const prefData = {
        ...preferences,
        user_email: user.email
      };

      if (existingPrefs.length > 0) {
        await base44.entities.UserPreference.update(existingPrefs[0].id, prefData);
      } else {
        await base44.entities.UserPreference.create(prefData);
      }

      toast.success(tSimple("تم حفظ التفضيلات", "Preferences saved"));
      if (onSave) onSave(prefData);
      onClose();
    } catch (error) {
      toast.error(tSimple("فشل حفظ التفضيلات", "Failed to save preferences"));
    } finally {
      setLoading(false);
    }
  };

  const addInterest = () => {
    if (newInterest.trim() && !preferences.interests.includes(newInterest.trim())) {
      setPreferences({
        ...preferences,
        interests: [...(preferences.interests || []), newInterest.trim()]
      });
      setNewInterest("");
    }
  };

  const removeInterest = (interest) => {
    setPreferences({
      ...preferences,
      interests: preferences.interests.filter(i => i !== interest)
    });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-md z-[70] flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 50 }}
          className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <User className="w-8 h-8" />
                <div>
                  <h2 className="text-2xl font-bold">{tSimple('تفضيلات المستخدم', 'User Preferences')}</h2>
                  <p className="text-sm opacity-90">{tSimple('خصص تجربتك مع RARE', 'Customize your RARE experience')}</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/20">
                <X className="w-6 h-6" />
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
            <div className="space-y-6">
              {/* Industry */}
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <Briefcase className="w-4 h-4" />
                  {tSimple('مجال العمل', 'Industry')}
                </Label>
                <Select
                  value={preferences.industry}
                  onValueChange={(value) => setPreferences({...preferences, industry: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="technology">{tSimple('التكنولوجيا', 'Technology')}</SelectItem>
                    <SelectItem value="finance">{tSimple('المالية', 'Finance')}</SelectItem>
                    <SelectItem value="healthcare">{tSimple('الرعاية الصحية', 'Healthcare')}</SelectItem>
                    <SelectItem value="retail">{tSimple('التجزئة', 'Retail')}</SelectItem>
                    <SelectItem value="manufacturing">{tSimple('التصنيع', 'Manufacturing')}</SelectItem>
                    <SelectItem value="education">{tSimple('التعليم', 'Education')}</SelectItem>
                    <SelectItem value="real_estate">{tSimple('العقارات', 'Real Estate')}</SelectItem>
                    <SelectItem value="other">{tSimple('أخرى', 'Other')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Language Style */}
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <MessageSquare className="w-4 h-4" />
                  {tSimple('نمط اللغة', 'Language Style')}
                </Label>
                <Select
                  value={preferences.language_style}
                  onValueChange={(value) => setPreferences({...preferences, language_style: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="formal">{tSimple('رسمي', 'Formal')}</SelectItem>
                    <SelectItem value="casual">{tSimple('عادي', 'Casual')}</SelectItem>
                    <SelectItem value="technical">{tSimple('تقني', 'Technical')}</SelectItem>
                    <SelectItem value="simple">{tSimple('بسيط', 'Simple')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Response Length */}
              <div>
                <Label className="mb-2">{tSimple('طول الرد المفضل', 'Preferred Response Length')}</Label>
                <Select
                  value={preferences.preferred_response_length}
                  onValueChange={(value) => setPreferences({...preferences, preferred_response_length: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="brief">{tSimple('مختصر', 'Brief')}</SelectItem>
                    <SelectItem value="moderate">{tSimple('متوسط', 'Moderate')}</SelectItem>
                    <SelectItem value="detailed">{tSimple('مفصل', 'Detailed')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* AI Tone */}
              <div>
                <Label className="mb-2">{tSimple('نبرة المساعد', 'AI Tone')}</Label>
                <Select
                  value={preferences.ai_tone}
                  onValueChange={(value) => setPreferences({...preferences, ai_tone: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">{tSimple('محترف', 'Professional')}</SelectItem>
                    <SelectItem value="friendly">{tSimple('ودود', 'Friendly')}</SelectItem>
                    <SelectItem value="enthusiastic">{tSimple('متحمس', 'Enthusiastic')}</SelectItem>
                    <SelectItem value="neutral">{tSimple('محايد', 'Neutral')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Interests */}
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <Star className="w-4 h-4" />
                  {tSimple('مجالات الاهتمام', 'Areas of Interest')}
                </Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    placeholder={tSimple("إضافة اهتمام...", "Add interest...")}
                    onKeyPress={(e) => e.key === 'Enter' && addInterest()}
                  />
                  <Button onClick={addInterest} size="sm">
                    {tSimple('إضافة', 'Add')}
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(preferences.interests || []).map((interest, i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                    >
                      {interest}
                      <button onClick={() => removeInterest(interest)} className="hover:text-red-500">
                        <X className="w-3 h-3" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
            <Button variant="outline" onClick={onClose}>
              {tSimple('إلغاء', 'Cancel')}
            </Button>
            <Button onClick={handleSave} disabled={loading} className="bg-gradient-to-r from-purple-500 to-pink-500">
              <Save className="w-4 h-4 mr-2" />
              {loading ? tSimple('جاري الحفظ...', 'Saving...') : tSimple('حفظ', 'Save')}
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}