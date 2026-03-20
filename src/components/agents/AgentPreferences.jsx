import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Settings, Zap, MessageSquare, Clock } from "lucide-react";
import { toast } from "sonner";

export default function AgentPreferences({ user }) {
  const [preferences, setPreferences] = useState({
    response_speed: 'balanced',
    detail_level: 'balanced',
    conversation_style: 'friendly',
    auto_suggestions: true
  });

  useEffect(() => {
    loadPreferences();
  }, [user]);

  const loadPreferences = async () => {
    if (!user) return;
    
    try {
      const settings = await base44.entities.RARESettings.filter({ user_email: user.email });
      if (settings.length > 0) {
        const s = settings[0];
        setPreferences({
          response_speed: s.response_speed || 'balanced',
          detail_level: s.response_detail_level || 'balanced',
          conversation_style: s.voice_tone || 'friendly',
          auto_suggestions: s.auto_suggestions !== false
        });
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const savePreferences = async () => {
    if (!user) return;

    try {
      const settings = await base44.entities.RARESettings.filter({ user_email: user.email });
      
      const data = {
        user_email: user.email,
        response_speed: preferences.response_speed,
        response_detail_level: preferences.detail_level,
        voice_tone: preferences.conversation_style,
        auto_suggestions: preferences.auto_suggestions
      };

      if (settings.length > 0) {
        await base44.entities.RARESettings.update(settings[0].id, data);
      } else {
        await base44.entities.RARESettings.create(data);
      }

      toast.success('تم حفظ التفضيلات بنجاح');
    } catch (error) {
      toast.error('فشل حفظ التفضيلات');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-6 h-6 text-purple-600" />
          تفضيلات الوكيل
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Response Speed */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold mb-3">
            <Zap className="w-4 h-4 text-yellow-600" />
            سرعة الاستجابة
          </label>
          <Select 
            value={preferences.response_speed} 
            onValueChange={(v) => setPreferences({...preferences, response_speed: v})}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="fast">سريع - إجابات فورية</SelectItem>
              <SelectItem value="balanced">متوازن - دقة وسرعة</SelectItem>
              <SelectItem value="thorough">شامل - إجابات مفصلة</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Detail Level */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold mb-3">
            <MessageSquare className="w-4 h-4 text-blue-600" />
            مستوى التفاصيل
          </label>
          <Select 
            value={preferences.detail_level} 
            onValueChange={(v) => setPreferences({...preferences, detail_level: v})}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="brief">مختصر - نقاط رئيسية فقط</SelectItem>
              <SelectItem value="balanced">متوازن - تفاصيل كافية</SelectItem>
              <SelectItem value="detailed">مفصل - شرح شامل</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Conversation Style */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold mb-3">
            <Clock className="w-4 h-4 text-green-600" />
            أسلوب الحوار
          </label>
          <Select 
            value={preferences.conversation_style} 
            onValueChange={(v) => setPreferences({...preferences, conversation_style: v})}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="formal">رسمي - احترافي ومهني</SelectItem>
              <SelectItem value="friendly">ودود - بسيط ومريح</SelectItem>
              <SelectItem value="technical">تقني - مصطلحات دقيقة</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button onClick={savePreferences} className="w-full">
          حفظ التفضيلات
        </Button>
      </CardContent>
    </Card>
  );
}