import React, { useState } from 'react';
import { Smartphone, Copy, CheckCircle, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function SiriShortcutsSetup() {
  const [copied, setCopied] = useState(null);

  const shortcuts = [
    {
      id: 'activate_rare',
      name: 'تفعيل RARE',
      phrase: 'Hey Siri, RARE',
      description: 'تفعيل RARE AI للأوامر الصوتية',
      icon: '🧠',
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 'navigate_home',
      name: 'العودة للمنزل',
      phrase: 'Hey Siri, خذني للمنزل',
      description: 'التوجيه الفوري للمنزل',
      icon: '🏠',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'navigate_work',
      name: 'الذهاب للعمل',
      phrase: 'Hey Siri, خذني للعمل',
      description: 'التوجيه الفوري للعمل',
      icon: '💼',
      color: 'from-green-500 to-emerald-500'
    },
    {
      id: 'check_schedule',
      name: 'مراجعة المواعيد',
      phrase: 'Hey Siri, ما مواعيدي',
      description: 'عرض جدول اليوم',
      icon: '📅',
      color: 'from-orange-500 to-red-500'
    },
    {
      id: 'play_music',
      name: 'تشغيل موسيقى',
      phrase: 'Hey Siri, شغل موسيقى',
      description: 'تشغيل موسيقى مناسبة',
      icon: '🎵',
      color: 'from-pink-500 to-rose-500'
    },
    {
      id: 'open_carplay',
      name: 'فتح CarPlay',
      phrase: 'Hey Siri, افتح ZIEN CarPlay',
      description: 'فتح تطبيق CarPlay',
      icon: '🚗',
      color: 'from-indigo-500 to-purple-500'
    }
  ];

  const copyShortcutURL = (shortcutId) => {
    const baseUrl = window.location.origin;
    const shortcutUrl = `${baseUrl}/api/functions/siriShortcut`;
    
    navigator.clipboard.writeText(shortcutUrl);
    setCopied(shortcutId);
    toast.success('تم نسخ رابط Shortcut');
    
    setTimeout(() => setCopied(null), 2000);
  };

  const downloadShortcut = (shortcut) => {
    // إنشاء ملف Shortcut لـ iOS
    const shortcutData = {
      WFWorkflowActions: [
        {
          WFWorkflowActionIdentifier: 'is.workflow.actions.url',
          WFWorkflowActionParameters: {
            WFURLActionURL: `${window.location.origin}/api/functions/siriShortcut`
          }
        },
        {
          WFWorkflowActionIdentifier: 'is.workflow.actions.downloadurl',
          WFWorkflowActionParameters: {
            WFHTTPMethod: 'POST',
            WFHTTPBodyType: 'JSON',
            WFJSONValues: {
              shortcut_type: shortcut.id,
              command: shortcut.name
            }
          }
        },
        {
          WFWorkflowActionIdentifier: 'is.workflow.actions.speaktext',
          WFWorkflowActionParameters: {
            WFTextActionText: '${WFWorkflowResult.speech}'
          }
        }
      ],
      WFWorkflowName: shortcut.name,
      WFWorkflowIcon: {
        WFWorkflowIconStartColor: 4282601983,
        WFWorkflowIconGlyphNumber: 59511
      }
    };

    const blob = new Blob([JSON.stringify(shortcutData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${shortcut.id}.shortcut`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast.success('تم تحميل Shortcut');
  };

  return (
    <Card className="bg-gradient-to-br from-gray-900 to-black text-white border-purple-500/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Smartphone className="w-6 h-6 text-purple-400" />
          إعداد Siri Shortcuts
        </CardTitle>
        <p className="text-sm text-gray-400 mt-2">
          فعّل RARE AI من أي مكان باستخدام Siri على iPhone/iPad/Apple Watch
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Instructions */}
        <div className="bg-purple-900/30 border border-purple-500/50 rounded-lg p-4">
          <h4 className="font-bold mb-2 flex items-center gap-2">
            📱 كيفية الإعداد:
          </h4>
          <ol className="text-sm space-y-2 text-gray-300">
            <li>1️⃣ اضغط على "نسخ الرابط" لأي shortcut</li>
            <li>2️⃣ افتح تطبيق Shortcuts على iPhone</li>
            <li>3️⃣ اضغط + لإنشاء shortcut جديد</li>
            <li>4️⃣ أضف "Get contents of URL" والصق الرابط</li>
            <li>5️⃣ أضف "Speak Text" لسماع الرد</li>
            <li>6️⃣ سمّه بالعبارة المقترحة</li>
            <li>7️⃣ الآن قل للـ Siri العبارة! 🎉</li>
          </ol>
        </div>

        {/* Shortcuts List */}
        <div className="space-y-3">
          {shortcuts.map((shortcut) => (
            <div
              key={shortcut.id}
              className={`bg-gradient-to-r ${shortcut.color} rounded-lg p-4`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{shortcut.icon}</div>
                  <div>
                    <h4 className="font-bold text-white">{shortcut.name}</h4>
                    <p className="text-xs text-white/80">{shortcut.description}</p>
                  </div>
                </div>
                <Badge className="bg-white/20 text-white border-0">
                  Siri
                </Badge>
              </div>

              <div className="bg-white/10 rounded p-2 mb-3">
                <p className="text-sm font-mono text-white">
                  "{shortcut.phrase}"
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => copyShortcutURL(shortcut.id)}
                  className="flex-1 bg-white/20 hover:bg-white/30 border-0"
                >
                  {copied === shortcut.id ? (
                    <>
                      <CheckCircle className="w-4 h-4 ml-1" />
                      تم النسخ
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 ml-1" />
                      نسخ الرابط
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  onClick={() => downloadShortcut(shortcut)}
                  className="flex-1 bg-white/20 hover:bg-white/30 border-0"
                >
                  <Download className="w-4 h-4 ml-1" />
                  تحميل
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* CarPlay Integration Info */}
        <div className="bg-gradient-to-r from-blue-900/50 to-cyan-900/50 border border-blue-500/30 rounded-lg p-4">
          <h4 className="font-bold mb-2 flex items-center gap-2">
            🚗 تفعيل CarPlay الفعلي:
          </h4>
          <ul className="text-sm space-y-2 text-gray-300">
            <li>✅ قل "Hey Siri, RARE" أثناء القيادة</li>
            <li>✅ Siri سيفتح ZIEN CarPlay تلقائياً</li>
            <li>✅ يمكنك إعطاء أوامر مباشرة</li>
            <li>✅ التحكم بالسيارة عبر الصوت</li>
            <li>✅ التنقل الذكي مع الزحام</li>
          </ul>
        </div>

        {/* Advanced Features */}
        <div className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 border border-purple-500/30 rounded-lg p-4">
          <h4 className="font-bold mb-2">🎯 أوامر متقدمة:</h4>
          <div className="grid grid-cols-1 gap-2 text-sm">
            <div className="bg-white/10 rounded p-2">
              "Hey Siri, RARE خذني لأقرب محطة وقود"
            </div>
            <div className="bg-white/10 rounded p-2">
              "Hey Siri, RARE ما حالة الطقس والزحام؟"
            </div>
            <div className="bg-white/10 rounded p-2">
              "Hey Siri, RARE شغل موسيقى هادئة"
            </div>
            <div className="bg-white/10 rounded p-2">
              "Hey Siri, RARE احفظ موقعي الحالي"
            </div>
          </div>
        </div>

        {/* Apple Watch Support */}
        <div className="bg-gradient-to-r from-green-900/50 to-emerald-900/50 border border-green-500/30 rounded-lg p-4">
          <h4 className="font-bold mb-2 flex items-center gap-2">
            ⌚ دعم Apple Watch:
          </h4>
          <p className="text-sm text-gray-300">
            جميع Shortcuts تعمل على Apple Watch! ارفع معصمك وقل "Hey Siri, RARE" 
            للوصول السريع من ساعتك
          </p>
        </div>
      </CardContent>
    </Card>
  );
}