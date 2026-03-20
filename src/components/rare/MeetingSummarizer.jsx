import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Mic, Upload, Loader2, CheckCircle, FileAudio, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useLanguage } from "../hooks/useLanguage";

/**
 * ملخص الاجتماعات - RARE AI
 * تحويل صوت لنص + ملخص ذكي + نقاط العمل
 */
export default function MeetingSummarizer() {
  const { t, currentLang } = useLanguage();
  const [meetingTitle, setMeetingTitle] = useState("");
  const [audioFile, setAudioFile] = useState(null);

  const summarizeMutation = useMutation({
    mutationFn: async ({ file, title }) => {
      // رفع الملف الصوتي
      const { file_url } = await base44.integrations.Core.UploadFile({ file });

      // تحويل الصوت لنص باستخدام Google Speech-to-Text (إذا كانت الوظيفة موجودة)
      // ثم تحليله بـ RARE AI
      const summary = await base44.integrations.Core.InvokeLLM({
        prompt: `
          لديك تسجيل صوتي لاجتماع عمل. 
          
          قم بتحليله واستخراج:
          1. ملخص شامل للاجتماع
          2. المشاركون (إن أمكن التعرف عليهم)
          3. المواضيع الرئيسية المطروحة
          4. القرارات المتخذة
          5. نقاط العمل (Action Items) مع المسؤول والموعد النهائي
          6. المهام المتابعة
          
          الرد يجب أن يكون منظماً وواضحاً.
        `,
        file_urls: [file_url],
        response_json_schema: {
          type: "object",
          properties: {
            meeting_summary: { type: "string" },
            participants: { type: "array", items: { type: "string" } },
            topics: { type: "array", items: { type: "string" } },
            decisions: { type: "array", items: { type: "string" } },
            action_items: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  task: { type: "string" },
                  assignee: { type: "string" },
                  deadline: { type: "string" }
                }
              }
            },
            follow_ups: { type: "array", items: { type: "string" } }
          }
        }
      });

      // حفظ الملخص في قاعدة البيانات
      await base44.entities.MeetingSummary.create({
        title: title || "اجتماع " + new Date().toLocaleDateString('ar-SA'),
        audio_url: file_url,
        summary: summary.meeting_summary,
        participants: summary.participants,
        topics: summary.topics,
        decisions: summary.decisions,
        action_items: summary.action_items,
        follow_ups: summary.follow_ups,
        meeting_date: new Date().toISOString()
      });

      return summary;
    },
    onSuccess: (data) => {
      toast.success(currentLang === 'ar' ? '✅ تم إنشاء الملخص' : '✅ Summary created');
      setMeetingTitle("");
      setAudioFile(null);
      return data;
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!audioFile) {
      toast.error(currentLang === 'ar' ? 'الرجاء رفع ملف صوتي' : 'Please upload audio file');
      return;
    }
    summarizeMutation.mutate({ file: audioFile, title: meetingTitle });
  };

  const summary = summarizeMutation.data;

  return (
    <div className="space-y-6">
      {/* Upload Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Mic className="w-6 h-6 text-purple-600" />
            {currentLang === 'ar' ? 'ملخص الاجتماعات الذكي' : 'Smart Meeting Summarizer'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{currentLang === 'ar' ? 'عنوان الاجتماع' : 'Meeting Title'}</Label>
              <Input
                value={meetingTitle}
                onChange={(e) => setMeetingTitle(e.target.value)}
                placeholder={currentLang === 'ar' ? 'مثال: اجتماع مجلس الإدارة الشهري' : 'Ex: Monthly Board Meeting'}
              />
            </div>

            <div>
              <Label>{currentLang === 'ar' ? 'التسجيل الصوتي *' : 'Audio Recording *'}</Label>
              <input
                type="file"
                accept="audio/*,.mp3,.wav,.m4a"
                onChange={(e) => setAudioFile(e.target.files[0])}
                className="w-full mt-1"
                required
              />
              {audioFile && (
                <p className="text-sm text-gray-600 mt-2 flex items-center gap-2">
                  <FileAudio className="w-4 h-4 text-purple-600" />
                  {audioFile.name}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={summarizeMutation.isPending}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-600"
            >
              {summarizeMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                  {currentLang === 'ar' ? 'جاري التحليل...' : 'Analyzing...'}
                </>
              ) : (
                <>
                  <Mic className="w-5 h-5 ml-2" />
                  {currentLang === 'ar' ? 'إنشاء الملخص' : 'Generate Summary'}
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Summary Display */}
      {summary && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <Card className="border-2 border-green-300">
            <CardHeader>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <CardTitle>
                  {currentLang === 'ar' ? 'ملخص الاجتماع' : 'Meeting Summary'}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-gray-800 leading-relaxed">
                  {summary.meeting_summary}
                </p>
              </div>

              {summary.participants?.length > 0 && (
                <div>
                  <h4 className="font-bold mb-2">
                    {currentLang === 'ar' ? '👥 المشاركون' : '👥 Participants'}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {summary.participants.map((p, i) => (
                      <Badge key={i} variant="outline">{p}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {summary.topics?.length > 0 && (
                <div>
                  <h4 className="font-bold mb-2">
                    {currentLang === 'ar' ? '📌 المواضيع' : '📌 Topics'}
                  </h4>
                  <ul className="space-y-1">
                    {summary.topics.map((topic, i) => (
                      <li key={i} className="text-sm text-gray-700">• {topic}</li>
                    ))}
                  </ul>
                </div>
              )}

              {summary.decisions?.length > 0 && (
                <div className="bg-green-50 rounded-lg p-4">
                  <h4 className="font-bold text-green-900 mb-2">
                    {currentLang === 'ar' ? '✅ القرارات المتخذة' : '✅ Decisions Made'}
                  </h4>
                  <ul className="space-y-1">
                    {summary.decisions.map((decision, i) => (
                      <li key={i} className="text-sm text-green-900">• {decision}</li>
                    ))}
                  </ul>
                </div>
              )}

              {summary.action_items?.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4">
                  <h4 className="font-bold text-yellow-900 mb-3">
                    {currentLang === 'ar' ? '⚡ نقاط العمل' : '⚡ Action Items'}
                  </h4>
                  {summary.action_items.map((item, i) => (
                    <div key={i} className="mb-3 pb-3 border-b border-yellow-200 last:border-0">
                      <p className="font-semibold text-yellow-900">{item.task}</p>
                      <div className="flex gap-3 mt-1 text-xs text-yellow-800">
                        <span>👤 {item.assignee}</span>
                        <span>📅 {item.deadline}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}