import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileText, Sparkles, Loader2, Download, Calendar, Users } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function MeetingSummarizer({ currentLanguage = 'ar' }) {
  const [transcript, setTranscript] = useState("");
  const [meetingTitle, setMeetingTitle] = useState("");
  const [attendees, setAttendees] = useState("");
  const [summary, setSummary] = useState(null);
  const [generating, setGenerating] = useState(false);

  const t = (ar, en) => currentLanguage === 'ar' ? ar : en;

  const generateSummary = async () => {
    if (!transcript) {
      toast.error(t('يرجى إدخال نص الاجتماع', 'Please enter meeting transcript'));
      return;
    }

    setGenerating(true);
    try {
      const prompt = currentLanguage === 'ar' 
        ? `قم بتحليل محضر الاجتماع التالي وإنشاء ملخص شامل يتضمن:
1. النقاط الرئيسية المناقشة
2. القرارات المتخذة
3. المهام والإجراءات المطلوبة مع المسؤولين
4. التواريخ والمواعيد المهمة
5. التوصيات والخطوات التالية

عنوان الاجتماع: ${meetingTitle || 'غير محدد'}
الحضور: ${attendees || 'غير محدد'}

نص الاجتماع:
${transcript}`
        : `Analyze the following meeting transcript and create a comprehensive summary including:
1. Key points discussed
2. Decisions made
3. Tasks and action items with responsible persons
4. Important dates and deadlines
5. Recommendations and next steps

Meeting Title: ${meetingTitle || 'Not specified'}
Attendees: ${attendees || 'Not specified'}

Transcript:
${transcript}`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            summary: { type: "string", description: "Brief overview" },
            key_points: { 
              type: "array", 
              items: { type: "string" },
              description: "Main discussion points"
            },
            decisions: { 
              type: "array", 
              items: { type: "string" },
              description: "Decisions made"
            },
            action_items: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  task: { type: "string" },
                  assignee: { type: "string" },
                  deadline: { type: "string" }
                }
              },
              description: "Tasks with assignees and deadlines"
            },
            next_steps: { 
              type: "array", 
              items: { type: "string" },
              description: "Recommended next steps"
            }
          }
        }
      });

      setSummary(result);
      
      // Save to database
      const user = await base44.auth.me();
      await base44.entities.MeetingSummary.create({
        title: meetingTitle || 'اجتماع بدون عنوان',
        attendees: attendees,
        original_transcript: transcript,
        summary: result.summary,
        key_points: result.key_points,
        decisions: result.decisions,
        action_items: result.action_items,
        next_steps: result.next_steps,
        created_by: user.email
      });

      toast.success(t('تم إنشاء الملخص بنجاح', 'Summary generated successfully'));
    } catch (error) {
      console.error('Summary error:', error);
      toast.error(t('فشل إنشاء الملخص', 'Failed to generate summary'));
    } finally {
      setGenerating(false);
    }
  };

  const downloadSummary = () => {
    if (!summary) return;

    const content = currentLanguage === 'ar' 
      ? `ملخص الاجتماع: ${meetingTitle}
التاريخ: ${new Date().toLocaleDateString('ar-SA')}
الحضور: ${attendees}

نظرة عامة:
${summary.summary}

النقاط الرئيسية:
${summary.key_points.map((p, i) => `${i + 1}. ${p}`).join('\n')}

القرارات:
${summary.decisions.map((d, i) => `${i + 1}. ${d}`).join('\n')}

المهام والإجراءات:
${summary.action_items.map((item, i) => `${i + 1}. ${item.task} - المسؤول: ${item.assignee} - الموعد: ${item.deadline}`).join('\n')}

الخطوات التالية:
${summary.next_steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`
      : `Meeting Summary: ${meetingTitle}
Date: ${new Date().toLocaleDateString('en-US')}
Attendees: ${attendees}

Overview:
${summary.summary}

Key Points:
${summary.key_points.map((p, i) => `${i + 1}. ${p}`).join('\n')}

Decisions:
${summary.decisions.map((d, i) => `${i + 1}. ${d}`).join('\n')}

Action Items:
${summary.action_items.map((item, i) => `${i + 1}. ${item.task} - Assignee: ${item.assignee} - Deadline: ${item.deadline}`).join('\n')}

Next Steps:
${summary.next_steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meeting-summary-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-blue-900">
          <FileText className="w-6 h-6 text-blue-600" />
          {t('ملخص الاجتماعات الذكي', 'Smart Meeting Summarizer')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>{t('عنوان الاجتماع', 'Meeting Title')}</Label>
          <Input
            value={meetingTitle}
            onChange={(e) => setMeetingTitle(e.target.value)}
            placeholder={t('مثال: اجتماع فريق التطوير الأسبوعي', 'e.g., Weekly Development Team Meeting')}
            className="mt-1"
          />
        </div>

        <div>
          <Label>{t('الحضور', 'Attendees')}</Label>
          <Input
            value={attendees}
            onChange={(e) => setAttendees(e.target.value)}
            placeholder={t('أحمد، فاطمة، محمد...', 'Ahmed, Fatima, Mohammed...')}
            className="mt-1"
          />
        </div>

        <div>
          <Label>{t('نص الاجتماع أو الملاحظات', 'Meeting Transcript or Notes')}</Label>
          <Textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder={t('الصق نص الاجتماع أو ملاحظاتك هنا...', 'Paste meeting transcript or your notes here...')}
            className="mt-1 min-h-[200px]"
          />
        </div>

        <Button
          onClick={generateSummary}
          disabled={generating || !transcript}
          className="w-full bg-gradient-to-r from-blue-500 to-cyan-600"
        >
          {generating ? (
            <>
              <Loader2 className="w-5 h-5 ml-2 animate-spin" />
              {t('جاري التحليل...', 'Analyzing...')}
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 ml-2" />
              {t('إنشاء الملخص', 'Generate Summary')}
            </>
          )}
        </Button>

        {summary && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 mt-6 pt-6 border-t"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">{t('الملخص', 'Summary')}</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={downloadSummary}
              >
                <Download className="w-4 h-4 ml-2" />
                {t('تحميل', 'Download')}
              </Button>
            </div>

            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="font-bold text-blue-900 mb-2">{t('نظرة عامة', 'Overview')}</h4>
              <p className="text-sm text-gray-700">{summary.summary}</p>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-2">{t('النقاط الرئيسية', 'Key Points')}</h4>
              <ul className="space-y-1">
                {summary.key_points.map((point, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-blue-600">•</span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-2">{t('القرارات', 'Decisions')}</h4>
              <ul className="space-y-1">
                {summary.decisions.map((decision, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-green-600">✓</span>
                    {decision}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-2">{t('المهام والإجراءات', 'Action Items')}</h4>
              <div className="space-y-2">
                {summary.action_items.map((item, i) => (
                  <div key={i} className="bg-white rounded-lg p-3 border border-gray-200">
                    <p className="text-sm font-semibold text-gray-900">{item.task}</p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-gray-600">
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {item.assignee}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {item.deadline}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-2">{t('الخطوات التالية', 'Next Steps')}</h4>
              <ul className="space-y-1">
                {summary.next_steps.map((step, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-purple-600">→</span>
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}