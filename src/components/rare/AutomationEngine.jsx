import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Zap, CheckCircle, Clock, Play, Pause, Settings } from "lucide-react";
import { motion } from "framer-motion";
import { Switch } from "@/components/ui/switch";

export default function AutomationEngine() {
  const [automations, setAutomations] = useState([
    {
      id: 1,
      name: "فحص الأمان اليومي",
      description: "فحص تلقائي للتهديدات والثغرات الأمنية كل 24 ساعة",
      frequency: "يومي",
      enabled: true,
      lastRun: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      nextRun: new Date(Date.now() + 22 * 60 * 60 * 1000).toISOString(),
      type: "security"
    },
    {
      id: 2,
      name: "تحسين الأداء",
      description: "تحليل وتحسين سرعة التطبيق والاستعلامات تلقائياً",
      frequency: "أسبوعي",
      enabled: true,
      lastRun: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      nextRun: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
      type: "performance"
    },
    {
      id: 3,
      name: "تذكير الفواتير المتأخرة",
      description: "إرسال تذكيرات تلقائية للعملاء عند تأخر دفع الفواتير",
      frequency: "يومي",
      enabled: true,
      lastRun: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      nextRun: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
      type: "financial"
    },
    {
      id: 4,
      name: "تحليل الشركات",
      description: "تحليل أداء الشركات واكتشاف المخاطر المالية",
      frequency: "أسبوعي",
      enabled: true,
      lastRun: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      nextRun: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      type: "analysis"
    },
    {
      id: 5,
      name: "نسخ احتياطي",
      description: "إنشاء نسخة احتياطية من البيانات الحساسة",
      frequency: "يومي",
      enabled: true,
      lastRun: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      nextRun: new Date(Date.now() + 23 * 60 * 60 * 1000).toISOString(),
      type: "backup"
    },
    {
      id: 6,
      name: "تقرير الأداء للمدير",
      description: "إرسال تقرير شامل للمدير عن حالة النظام",
      frequency: "شهري",
      enabled: true,
      lastRun: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      nextRun: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      type: "reporting"
    }
  ]);

  const toggleAutomation = (id) => {
    setAutomations(automations.map(auto => 
      auto.id === id ? { ...auto, enabled: !auto.enabled } : auto
    ));
  };

  const runNow = async (automation) => {
    alert(`⚡ تم تشغيل: ${automation.name}\n\nفي التطبيق الحقيقي، سيتم تنفيذ العملية الآن.`);
    
    // Update last run
    setAutomations(automations.map(auto => 
      auto.id === automation.id ? { 
        ...auto, 
        lastRun: new Date().toISOString(),
        nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      } : auto
    ));
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'security': return 'from-red-500 to-rose-600';
      case 'performance': return 'from-blue-500 to-cyan-600';
      case 'financial': return 'from-green-500 to-emerald-600';
      case 'analysis': return 'from-purple-500 to-pink-600';
      case 'backup': return 'from-orange-500 to-amber-600';
      case 'reporting': return 'from-indigo-500 to-purple-600';
      default: return 'from-gray-500 to-slate-600';
    }
  };

  const getTypeIcon = (type) => {
    return Zap; // يمكن تخصيص أيقونة لكل نوع
  };

  return (
    <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="w-6 h-6 text-purple-600" />
          محرك الأتمتة الذكي
          <Badge className="bg-purple-100 text-purple-700">
            {automations.filter(a => a.enabled).length} نشط
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {automations.map((automation, index) => {
            const Icon = getTypeIcon(automation.type);
            return (
              <motion.div
                key={automation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`rounded-xl overflow-hidden ${
                  automation.enabled 
                    ? 'bg-gradient-to-r from-white to-purple-50 border-2 border-purple-100' 
                    : 'bg-gray-50 border border-gray-200 opacity-60'
                }`}
              >
                <div className="p-4">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 bg-gradient-to-br ${getTypeColor(automation.type)} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-gray-900">{automation.name}</h4>
                        <Badge variant="outline" className="text-xs">
                          {automation.frequency}
                        </Badge>
                        {automation.enabled && (
                          <Badge className="bg-green-100 text-green-700 text-xs">
                            <CheckCircle className="w-3 h-3 ml-1" />
                            نشط
                          </Badge>
                        )}
                      </div>

                      <p className="text-sm text-gray-600 mb-3">{automation.description}</p>

                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          آخر تشغيل: {new Date(automation.lastRun).toLocaleString('ar-SA', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                        {automation.enabled && (
                          <span className="flex items-center gap-1 text-purple-600">
                            <Clock className="w-3 h-3" />
                            التالي: {new Date(automation.nextRun).toLocaleString('ar-SA', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <Switch
                        checked={automation.enabled}
                        onCheckedChange={() => toggleAutomation(automation.id)}
                      />
                      {automation.enabled && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => runNow(automation)}
                          className="hover:bg-purple-50 hover:border-purple-300"
                        >
                          <Play className="w-3 h-3 ml-1" />
                          تشغيل الآن
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}

          <div className="pt-4 border-t border-purple-200 text-center">
            <p className="text-sm text-purple-700">
              <Zap className="w-4 h-4 inline ml-1" />
              RARE يقوم بهذه العمليات تلقائياً لضمان كفاءة وأمان النظام
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}