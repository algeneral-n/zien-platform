import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";
import { 
  FileText, Sparkles, Loader2, Copy, Volume2, Calendar, 
  CheckCircle, Clock, Users, Target
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function DocumentSummarizer({ onSummaryComplete, onAgendaCreated }) {
  const [documentText, setDocumentText] = useState("");
  const [summary, setSummary] = useState(null);
  const [agenda, setAgenda] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("summarize"); // summarize, agenda, both

  const summarizeDocument = async () => {
    if (!documentText.trim()) {
      toast.error("يرجى إدخال نص المستند");
      return;
    }

    setLoading(true);
    setSummary(null);
    setAgenda(null);

    try {
      if (mode === "summarize" || mode === "both") {
        const summaryResponse = await base44.integrations.Core.InvokeLLM({
          prompt: `قم بتلخيص المستند التالي بشكل شامل ومنظم:

المستند:
${documentText}

المطلوب:
1. ملخص تنفيذي (3-5 جمل)
2. النقاط الرئيسية (5-7 نقاط)
3. الاستنتاجات والتوصيات
4. الكلمات المفتاحية

أجب بتنسيق JSON.`,
          response_json_schema: {
            type: "object",
            properties: {
              executive_summary: { type: "string" },
              key_points: { type: "array", items: { type: "string" } },
              conclusions: { type: "array", items: { type: "string" } },
              keywords: { type: "array", items: { type: "string" } },
              reading_time_minutes: { type: "number" }
            }
          }
        });

        setSummary(summaryResponse);
      }

      if (mode === "agenda" || mode === "both") {
        const agendaResponse = await base44.integrations.Core.InvokeLLM({
          prompt: `استخرج جدول أعمال ومهام من المحادثة/المستند التالي:

المحتوى:
${documentText}

المطلوب:
1. استخراج المهام المذكورة
2. تحديد المواعيد والتواريخ
3. تحديد المسؤولين
4. ترتيب الأولويات

أجب بتنسيق JSON.`,
          response_json_schema: {
            type: "object",
            properties: {
              tasks: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    description: { type: "string" },
                    deadline: { type: "string" },
                    assignee: { type: "string" },
                    priority: { type: "string" }
                  }
                }
              },
              meetings: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    date: { type: "string" },
                    participants: { type: "array", items: { type: "string" } }
                  }
                }
              },
              action_items: { type: "array", items: { type: "string" } }
            }
          }
        });

        setAgenda(agendaResponse);
        if (onAgendaCreated) onAgendaCreated(agendaResponse);
      }

      if (onSummaryComplete) onSummaryComplete(summary);
      toast.success("تم التحليل بنجاح!");

    } catch (error) {
      console.error("Error:", error);
      toast.error("حدث خطأ في التحليل");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("تم النسخ");
  };

  const speakSummary = async () => {
    if (!summary?.executive_summary) return;
    
    const utterance = new SpeechSynthesisUtterance(summary.executive_summary);
    utterance.lang = 'ar-SA';
    window.speechSynthesis.speak(utterance);
  };

  const createTasksFromAgenda = async () => {
    if (!agenda?.tasks?.length) return;

    try {
      const user = await base44.auth.me();
      
      for (const task of agenda.tasks) {
        await base44.entities.Task.create({
          title: task.title,
          description: task.description,
          due_date: task.deadline,
          priority: task.priority === 'high' ? 'عالية' : task.priority === 'medium' ? 'متوسطة' : 'منخفضة',
          status: 'معلق',
          created_by: user.email
        });
      }

      toast.success(`تم إنشاء ${agenda.tasks.length} مهمة بنجاح!`);
    } catch (error) {
      console.error("Error creating tasks:", error);
      toast.error("فشل إنشاء المهام");
    }
  };

  return (
    <Card className="border-2 border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-6 h-6 text-purple-600" />
          تلخيص المستندات وإنشاء جداول الأعمال
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Mode Selection */}
        <div className="flex gap-2">
          <Button
            variant={mode === "summarize" ? "default" : "outline"}
            onClick={() => setMode("summarize")}
            size="sm"
          >
            <FileText className="w-4 h-4 ml-1" />
            تلخيص فقط
          </Button>
          <Button
            variant={mode === "agenda" ? "default" : "outline"}
            onClick={() => setMode("agenda")}
            size="sm"
          >
            <Calendar className="w-4 h-4 ml-1" />
            جدول أعمال
          </Button>
          <Button
            variant={mode === "both" ? "default" : "outline"}
            onClick={() => setMode("both")}
            size="sm"
          >
            <Sparkles className="w-4 h-4 ml-1" />
            كلاهما
          </Button>
        </div>

        {/* Input */}
        <Textarea
          value={documentText}
          onChange={(e) => setDocumentText(e.target.value)}
          placeholder="الصق نص المستند أو المحادثة هنا..."
          rows={6}
          className="resize-none"
        />

        <Button
          onClick={summarizeDocument}
          disabled={loading || !documentText.trim()}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 ml-2 animate-spin" />
              جاري التحليل...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 ml-2" />
              تحليل المستند
            </>
          )}
        </Button>

        {/* Summary Results */}
        <AnimatePresence>
          {summary && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">📋 الملخص التنفيذي</CardTitle>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" onClick={() => copyToClipboard(summary.executive_summary)}>
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={speakSummary}>
                        <Volume2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 leading-relaxed">{summary.executive_summary}</p>
                  
                  {summary.reading_time_minutes && (
                    <Badge variant="outline" className="mt-2">
                      <Clock className="w-3 h-3 ml-1" />
                      {summary.reading_time_minutes} دقيقة قراءة
                    </Badge>
                  )}
                </CardContent>
              </Card>

              {/* Key Points */}
              {summary.key_points?.length > 0 && (
                <Card className="bg-blue-50 border-blue-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">🎯 النقاط الرئيسية</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {summary.key_points.map((point, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-blue-600 mt-1 flex-shrink-0" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Keywords */}
              {summary.keywords?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {summary.keywords.map((keyword, i) => (
                    <Badge key={i} variant="secondary">{keyword}</Badge>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Agenda Results */}
        <AnimatePresence>
          {agenda && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {/* Tasks */}
              {agenda.tasks?.length > 0 && (
                <Card className="bg-green-50 border-green-200">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Target className="w-5 h-5 text-green-600" />
                        المهام المستخرجة ({agenda.tasks.length})
                      </CardTitle>
                      <Button size="sm" onClick={createTasksFromAgenda} className="bg-green-600">
                        إنشاء المهام
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {agenda.tasks.map((task, i) => (
                        <div key={i} className="p-3 bg-white rounded-lg border">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-bold">{task.title}</h4>
                            <Badge variant={
                              task.priority === 'high' ? 'destructive' : 
                              task.priority === 'medium' ? 'default' : 'secondary'
                            }>
                              {task.priority === 'high' ? 'عالية' : task.priority === 'medium' ? 'متوسطة' : 'منخفضة'}
                            </Badge>
                          </div>
                          {task.description && <p className="text-sm text-gray-600 mb-2">{task.description}</p>}
                          <div className="flex gap-3 text-xs text-gray-500">
                            {task.deadline && <span>📅 {task.deadline}</span>}
                            {task.assignee && <span>👤 {task.assignee}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Meetings */}
              {agenda.meetings?.length > 0 && (
                <Card className="bg-blue-50 border-blue-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Users className="w-5 h-5 text-blue-600" />
                      الاجتماعات ({agenda.meetings.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {agenda.meetings.map((meeting, i) => (
                        <div key={i} className="p-3 bg-white rounded-lg border">
                          <h4 className="font-bold mb-1">{meeting.title}</h4>
                          <div className="flex gap-3 text-sm text-gray-600">
                            {meeting.date && <span>📅 {meeting.date}</span>}
                            {meeting.participants?.length > 0 && (
                              <span>👥 {meeting.participants.join(', ')}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}