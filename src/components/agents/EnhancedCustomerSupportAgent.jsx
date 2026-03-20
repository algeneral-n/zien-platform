import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MessageSquare, Activity, Zap, Brain, TrendingUp, AlertCircle, Lightbulb, Users } from "lucide-react";
import { detectLanguage, getLanguageName } from "../utils/LanguageDetector";

export default function EnhancedCustomerSupportAgent() {
  const [queryAnalysis, setQueryAnalysis] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [sentimentTrends, setSentimentTrends] = useState(null);
  const [proactiveSolutions, setProactiveSolutions] = useState([]);
  const [knowledgeBase, setKnowledgeBase] = useState([]);
  const [autoTicketing, setAutoTicketing] = useState(null);

  useEffect(() => {
    analyzeSentimentTrends();
    buildKnowledgeBase();
    generateProactiveSolutions();
  }, []);

  // 1. Sentiment Trend Analysis
  const analyzeSentimentTrends = async () => {
    try {
      const tickets = await base44.entities.SupportTicket.list('-created_date', 100);
      
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `حلل اتجاهات المشاعر في ${tickets.length} تذكرة دعم:
        
        حلل:
        1. اتجاه رضا العملاء بمرور الوقت
        2. المشاكل الأكثر شيوعاً
        3. أوقات الذروة للمشاكل
        4. فعالية الحلول المقدمة
        5. نقاط الألم الرئيسية
        6. مستوى الإحباط العام
        
        قدم رؤى قابلة للتنفيذ`,
        response_json_schema: {
          type: "object",
          properties: {
            overall_sentiment: { type: "string" },
            satisfaction_trend: { type: "string" },
            common_issues: { type: "array", items: { type: "object" } },
            peak_hours: { type: "array", items: { type: "string" } },
            pain_points: { type: "array", items: { type: "string" } },
            improvement_actions: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setSentimentTrends(analysis);
    } catch (error) {
      console.error("Sentiment analysis error:", error);
    }
  };

  // 2. Self-Learning Knowledge Base
  const buildKnowledgeBase = async () => {
    try {
      const tickets = await base44.entities.SupportTicket.list('-created_date', 200);
      const articles = await base44.entities.KnowledgeBaseArticle.list();
      
      const kb = await base44.integrations.Core.InvokeLLM({
        prompt: `قم ببناء قاعدة معرفية ذاتية التعلم:
        
        البيانات:
        - تذاكر دعم: ${tickets.length}
        - مقالات حالية: ${articles.length}
        
        استخرج:
        1. الأسئلة الأكثر تكراراً (FAQ)
        2. الحلول المثبتة الفعالية
        3. أفضل الممارسات
        4. نقاط التعثر الشائعة
        5. خطوات الحل المختصرة
        
        صنّف حسب الأولوية والتكرار`,
        response_json_schema: {
          type: "object",
          properties: {
            faqs: { type: "array", items: { type: "object" } },
            proven_solutions: { type: "array", items: { type: "object" } },
            best_practices: { type: "array", items: { type: "string" } },
            common_pitfalls: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setKnowledgeBase(kb.faqs || []);
      
      // Auto-create missing knowledge base articles
      if (kb.faqs?.length > 0) {
        for (const faq of kb.faqs.slice(0, 3)) {
          const exists = articles.find(a => a.title?.includes(faq.question));
          if (!exists && faq.question && faq.answer) {
            await base44.entities.KnowledgeBaseArticle.create({
              title: faq.question,
              content: faq.answer,
              category: 'auto_generated',
              status: 'published',
              auto_generated: true
            });
          }
        }
      }
    } catch (error) {
      console.error("Knowledge base building error:", error);
    }
  };

  // 3. Proactive Problem Prevention
  const generateProactiveSolutions = async () => {
    try {
      const tickets = await base44.entities.SupportTicket.list('-created_date', 50);
      
      const solutions = await base44.integrations.Core.InvokeLLM({
        prompt: `كن استباقياً في منع المشاكل:
        
        بناءً على ${tickets.length} تذكرة حديثة:
        
        حدد:
        1. المشاكل التي يمكن منعها
        2. التحذيرات الاستباقية الموصى بها
        3. التحسينات في تجربة المستخدم
        4. التدريب المطلوب للمستخدمين
        5. التحديثات المقترحة للمنصة
        
        قدم حلول استباقية قابلة للتنفيذ`,
        response_json_schema: {
          type: "object",
          properties: {
            preventable_issues: { type: "array", items: { type: "object" } },
            proactive_alerts: { type: "array", items: { type: "string" } },
            ux_improvements: { type: "array", items: { type: "string" } },
            user_training_needed: { type: "array", items: { type: "string" } },
            platform_updates: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setProactiveSolutions(solutions.proactive_alerts || []);
    } catch (error) {
      console.error("Proactive solutions error:", error);
    }
  };

  // 4. Intelligent Auto-Ticketing
  const handleAutoTicketing = async (query) => {
    setProcessing(true);
    try {
      const detectedLang = await detectLanguage(query);
      const langName = getLanguageName(detectedLang);
      
      const ticketing = await base44.integrations.Core.InvokeLLM({
        prompt: `قم بمعالجة استفسار العميل تلقائياً (${langName}):
        
        الاستفسار: "${query}"
        
        قم بـ:
        1. تصنيف المشكلة تلقائياً
        2. تحديد الأولوية
        3. اقتراح الحل الفوري إن أمكن
        4. تحديد القسم المسؤول
        5. توقع وقت الحل
        6. إنشاء التذكرة تلقائياً إذا لزم
        
        رد بلغة العميل: ${langName}`,
        response_json_schema: {
          type: "object",
          properties: {
            category: { type: "string" },
            priority: { type: "string" },
            instant_solution: { type: "string" },
            requires_ticket: { type: "boolean" },
            department: { type: "string" },
            estimated_resolution_time: { type: "string" },
            auto_response: { type: "string" }
          }
        }
      });
      
      setAutoTicketing(ticketing);
      setQueryAnalysis(ticketing);
      
      // Auto-create ticket if needed
      if (ticketing.requires_ticket) {
        const user = await base44.auth.me();
        await base44.entities.SupportTicket.create({
          user_email: user.email,
          subject: query.substring(0, 100),
          description: query,
          category: ticketing.category,
          priority: ticketing.priority,
          status: 'open',
          assigned_to: ticketing.department,
          auto_generated: true
        });
      }
    } catch (error) {
      console.error("Auto-ticketing error:", error);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-cyan-50 to-blue-50 border-cyan-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          Enhanced Customer Support Agent
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 1. Sentiment Trends */}
        <div className="bg-white rounded-xl p-4 border-2 border-cyan-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-600" />
            تحليل اتجاهات المشاعر
          </h4>
          {sentimentTrends ? (
            <div className="space-y-2">
              <div className="p-2 bg-cyan-50 rounded">
                <p className="text-xs font-semibold">المشاعر العامة: {sentimentTrends.overall_sentiment}</p>
              </div>
              <div className="p-2 bg-blue-50 rounded">
                <p className="text-xs font-semibold text-blue-700">المشاكل الشائعة:</p>
                {sentimentTrends.common_issues?.slice(0, 2).map((issue, i) => (
                  <p key={i} className="text-xs text-gray-700 mt-1">
                    • {issue.type || issue} ({issue.count || 'N/A'} مرة)
                  </p>
                ))}
              </div>
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-cyan-600 mx-auto" />
          )}
        </div>

        {/* 2. Self-Learning Knowledge Base */}
        <div className="bg-white rounded-xl p-4 border-2 border-cyan-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Brain className="w-4 h-4 text-purple-600" />
            قاعدة معرفية ذاتية التعلم
          </h4>
          {knowledgeBase.length > 0 ? (
            <div className="space-y-2">
              {knowledgeBase.slice(0, 3).map((faq, i) => (
                <div key={i} className="p-2 bg-purple-50 border border-purple-200 rounded">
                  <p className="text-xs font-semibold text-purple-700">
                    س: {faq.question}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    ج: {faq.answer?.substring(0, 80)}...
                  </p>
                </div>
              ))}
              <Badge className="w-full justify-center bg-purple-600 text-white">
                {knowledgeBase.length} مقالة تم تعلمها
              </Badge>
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-purple-600 mx-auto" />
          )}
        </div>

        {/* 3. Proactive Solutions */}
        <div className="bg-white rounded-xl p-4 border-2 border-cyan-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-yellow-600" />
            الحلول الاستباقية
          </h4>
          {proactiveSolutions.length > 0 ? (
            <div className="space-y-2">
              {proactiveSolutions.slice(0, 3).map((solution, i) => (
                <div key={i} className="p-2 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="text-xs text-yellow-800">
                    💡 {solution}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-yellow-600 mx-auto" />
          )}
        </div>

        {/* 4. Smart Auto-Ticketing */}
        <div className="bg-white rounded-xl p-4 border-2 border-cyan-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-600" />
            نظام التذاكر الذكي
          </h4>
          <Input
            placeholder="اكتب استفسارك بأي لغة..."
            onKeyPress={(e) => {
              if (e.key === 'Enter' && e.target.value) {
                handleAutoTicketing(e.target.value);
                e.target.value = '';
              }
            }}
            disabled={processing}
            className="mb-3"
          />
          
          {autoTicketing && (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 bg-cyan-50 rounded">
                  <p className="text-xs text-gray-600">الفئة</p>
                  <p className="text-sm font-bold text-cyan-700">{autoTicketing.category}</p>
                </div>
                <div className="p-2 bg-orange-50 rounded">
                  <p className="text-xs text-gray-600">الأولوية</p>
                  <Badge className={
                    autoTicketing.priority === 'high' ? 'bg-red-600' :
                    autoTicketing.priority === 'medium' ? 'bg-yellow-600' : 'bg-green-600'
                  }>
                    {autoTicketing.priority}
                  </Badge>
                </div>
              </div>
              
              {autoTicketing.instant_solution && (
                <div className="p-3 bg-green-50 border border-green-200 rounded">
                  <p className="text-xs font-semibold text-green-700 mb-1">✅ حل فوري:</p>
                  <p className="text-xs text-gray-700">{autoTicketing.instant_solution}</p>
                </div>
              )}
              
              {autoTicketing.requires_ticket && (
                <Badge className="w-full justify-center bg-blue-600 text-white">
                  تم إنشاء تذكرة تلقائياً - وقت الحل المتوقع: {autoTicketing.estimated_resolution_time}
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Test Query Interface */}
        <div className="bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl p-4">
          <p className="text-white text-sm font-semibold mb-2">
            🤖 اختبر الوكيل بأي لغة
          </p>
          <p className="text-white/80 text-xs">
            الوكيل يفهم 14+ لغة ويرد بلغتك تلقائياً
          </p>
        </div>
      </CardContent>
    </Card>
  );
}