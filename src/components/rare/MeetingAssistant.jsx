import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import VoiceToVoiceEngine from "../voice/VoiceToVoiceEngine";
import { 
  Mic, MicOff, Play, Pause, Square, Send, Calendar,
  Users, CheckCircle, FileText, Clock, Loader2,
  Download, Mail, X, Plus, Trash2
} from "lucide-react";
import { toast } from "sonner";

export default function MeetingAssistant({ language = 'ar', onClose }) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [meetingTitle, setMeetingTitle] = useState("");
  const [participants, setParticipants] = useState([]);
  const [newParticipant, setNewParticipant] = useState({ name: '', email: '' });
  const [processing, setProcessing] = useState(false);
  const [meetingSummary, setMeetingSummary] = useState(null);
  const [duration, setDuration] = useState(0);
  const timerRef = useRef(null);

  const t = (ar, en) => language === 'ar' ? ar : en;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (isRecording) stopRecording();
    };
  }, []);

  const startRecording = async () => {
    if (!meetingTitle.trim()) {
      toast.error(t('الرجاء إدخال عنوان الاجتماع', 'Please enter meeting title'));
      return;
    }

    setIsRecording(true);
    setDuration(0);
    setTranscript("");

    // Start timer
    timerRef.current = setInterval(() => {
      setDuration(prev => prev + 1);
    }, 1000);

    try {
      await VoiceToVoiceEngine.startListening(
        (text, isFinal) => {
          setTranscript(prev => {
            const timestamp = new Date().toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US');
            return prev + (isFinal ? `\n[${timestamp}] ${text}\n` : '');
          });
        },
        () => {
          console.log('Recording interrupted');
        }
      );
    } catch (error) {
      console.error('Recording error:', error);
      toast.error(t('خطأ في بدء التسجيل', 'Recording start error'));
      stopRecording();
    }
  };

  const stopRecording = () => {
    VoiceToVoiceEngine.stopListening();
    setIsRecording(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const processMeeting = async () => {
    if (!transcript.trim()) {
      toast.error(t('لا يوجد محتوى للمعالجة', 'No content to process'));
      return;
    }

    setProcessing(true);

    try {
      const user = await base44.auth.me();

      // Analyze meeting with AI
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت مساعد اجتماعات ذكي. حلل هذا النص من اجتماع:

العنوان: ${meetingTitle}
المشاركون: ${participants.map(p => p.name).join(', ')}
المدة: ${Math.floor(duration / 60)} دقيقة

النص الكامل:
${transcript}

استخرج:
1. ملخص شامل للاجتماع (3-5 نقاط رئيسية)
2. القرارات المتخذة
3. المهام والإجراءات المطلوبة (من قالها، ماذا، متى)
4. النقاط المهمة للمتابعة

رد بـ JSON:`,
        response_json_schema: {
          type: "object",
          properties: {
            summary: { type: "string" },
            key_points: {
              type: "array",
              items: { type: "string" }
            },
            decisions: {
              type: "array",
              items: { type: "string" }
            },
            action_items: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  task: { type: "string" },
                  assigned_to: { type: "string" },
                  priority: { type: "string" },
                  suggested_due_date: { type: "string" }
                }
              }
            },
            follow_up_points: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      });

      // Generate follow-up email
      const emailContent = await base44.integrations.Core.InvokeLLM({
        prompt: `اكتب بريد متابعة احترافي للاجتماع:

العنوان: ${meetingTitle}
الملخص: ${analysis.summary}
القرارات: ${analysis.decisions?.join('\n')}
المهام: ${analysis.action_items?.map(a => `- ${a.task} (${a.assigned_to})`).join('\n')}

البريد يجب أن يكون:
- احترافي ومختصر
- يشكر المشاركين
- يلخص القرارات
- يحدد المهام بوضوح
- بـ ${language === 'ar' ? 'العربية' : 'English'}

رد بنص البريد فقط:`
      });

      // Generate meeting minutes
      const minutes = await base44.integrations.Core.InvokeLLM({
        prompt: `اكتب محضر اجتماع رسمي:

التاريخ: ${new Date().toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}
العنوان: ${meetingTitle}
المشاركون: ${participants.map(p => `${p.name} (${p.role || 'عضو'})`).join(', ')}
المدة: ${Math.floor(duration / 60)} دقيقة

الملخص: ${analysis.summary}
النقاط الرئيسية: ${analysis.key_points?.join('\n')}
القرارات: ${analysis.decisions?.join('\n')}
المهام: ${analysis.action_items?.map(a => `${a.task} - ${a.assigned_to}`).join('\n')}

اكتب محضر رسمي منظم بـ ${language === 'ar' ? 'العربية' : 'English'}:`
      });

      // Save to database
      const meeting = await base44.entities.Meeting.create({
        user_email: user.email,
        title: meetingTitle,
        date: new Date().toISOString(),
        duration_minutes: Math.floor(duration / 60),
        participants: participants,
        full_transcript: transcript,
        summary: analysis.summary,
        key_points: analysis.key_points || [],
        decisions: analysis.decisions || [],
        action_items: (analysis.action_items || []).map(item => ({
          task: item.task,
          assigned_to: item.assigned_to,
          due_date: item.suggested_due_date || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          priority: item.priority || 'medium',
          status: 'pending'
        })),
        follow_up_email: emailContent,
        minutes: minutes,
        language: language,
        status: 'completed'
      });

      setMeetingSummary({
        ...analysis,
        email: emailContent,
        minutes: minutes,
        meetingId: meeting.id
      });

      toast.success(t('✅ تم تحليل الاجتماع بنجاح', '✅ Meeting analyzed successfully'));

    } catch (error) {
      console.error('Meeting processing error:', error);
      toast.error(t('خطأ في معالجة الاجتماع', 'Meeting processing error'));
    } finally {
      setProcessing(false);
    }
  };

  const addParticipant = () => {
    if (!newParticipant.name.trim()) return;
    
    setParticipants([...participants, { ...newParticipant, role: newParticipant.role || t('عضو', 'Member') }]);
    setNewParticipant({ name: '', email: '', role: '' });
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const sendFollowUpEmail = async () => {
    if (!meetingSummary?.email) return;

    try {
      for (const participant of participants) {
        if (participant.email) {
          await base44.integrations.Core.SendEmail({
            to: participant.email,
            subject: t(`متابعة: ${meetingTitle}`, `Follow-up: ${meetingTitle}`),
            body: meetingSummary.email
          });
        }
      }
      toast.success(t('✅ تم إرسال البريد للمشاركين', '✅ Email sent to participants'));
    } catch (error) {
      console.error('Email error:', error);
      toast.error(t('خطأ في إرسال البريد', 'Email send error'));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[90] overflow-y-auto p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-5xl mx-auto bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl border-2 border-cyan-400 shadow-2xl"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-cyan-600 to-blue-600 p-6 rounded-t-3xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {t('مساعد الاجتماعات الذكي', 'AI Meeting Assistant')}
                </h2>
                <p className="text-cyan-100 text-sm">
                  {t('تسجيل وتحليل اجتماعاتك تلقائياً', 'Record and analyze your meetings automatically')}
                </p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-6 h-6 text-white" />
            </Button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Meeting Setup */}
          {!meetingSummary && (
            <>
              <Card className="bg-gray-800 border-gray-700">
                <CardContent className="p-4 space-y-4">
                  <Input
                    value={meetingTitle}
                    onChange={(e) => setMeetingTitle(e.target.value)}
                    placeholder={t('عنوان الاجتماع...', 'Meeting title...')}
                    className="bg-gray-900 border-gray-700 text-white"
                  />

                  {/* Add Participants */}
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">{t('المشاركون', 'Participants')}</label>
                    <div className="flex gap-2">
                      <Input
                        value={newParticipant.name}
                        onChange={(e) => setNewParticipant({...newParticipant, name: e.target.value})}
                        placeholder={t('الاسم', 'Name')}
                        className="bg-gray-900 border-gray-700 text-white flex-1"
                      />
                      <Input
                        value={newParticipant.email}
                        onChange={(e) => setNewParticipant({...newParticipant, email: e.target.value})}
                        placeholder={t('البريد', 'Email')}
                        className="bg-gray-900 border-gray-700 text-white flex-1"
                      />
                      <Button onClick={addParticipant} size="sm" className="bg-cyan-600">
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>

                    {participants.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {participants.map((p, i) => (
                          <Badge key={i} className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30">
                            {p.name}
                            <button
                              onClick={() => setParticipants(participants.filter((_, idx) => idx !== i))}
                              className="ml-2 hover:text-red-400"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Recording Controls */}
              <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-cyan-500/30">
                <CardContent className="p-6">
                  <div className="text-center space-y-4">
                    {isRecording ? (
                      <>
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          className="w-24 h-24 bg-gradient-to-br from-red-500 to-pink-500 rounded-full flex items-center justify-center mx-auto"
                        >
                          <Mic className="w-12 h-12 text-white" />
                        </motion.div>
                        <div>
                          <p className="text-2xl font-bold text-red-400">{t('جاري التسجيل...', 'Recording...')}</p>
                          <p className="text-4xl font-mono text-white mt-2">{formatDuration(duration)}</p>
                        </div>
                        <Button
                          onClick={stopRecording}
                          size="lg"
                          className="bg-red-600 hover:bg-red-700"
                        >
                          <Square className="w-5 h-5 mr-2" />
                          {t('إيقاف التسجيل', 'Stop Recording')}
                        </Button>
                      </>
                    ) : (
                      <>
                        <div className="w-24 h-24 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-full flex items-center justify-center mx-auto">
                          <Mic className="w-12 h-12 text-white" />
                        </div>
                        <Button
                          onClick={startRecording}
                          size="lg"
                          className="bg-cyan-600 hover:bg-cyan-700"
                          disabled={!meetingTitle.trim()}
                        >
                          <Play className="w-5 h-5 mr-2" />
                          {t('بدء التسجيل', 'Start Recording')}
                        </Button>
                      </>
                    )}
                  </div>

                  {/* Live Transcript */}
                  {transcript && (
                    <div className="mt-6 bg-gray-900 rounded-lg p-4 max-h-60 overflow-y-auto">
                      <p className="text-xs text-gray-400 mb-2">{t('النص المباشر:', 'Live Transcript:')}</p>
                      <p className="text-sm text-white whitespace-pre-wrap">{transcript}</p>
                    </div>
                  )}

                  {/* Process Button */}
                  {transcript && !isRecording && (
                    <Button
                      onClick={processMeeting}
                      disabled={processing}
                      className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    >
                      {processing ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          {t('جاري التحليل...', 'Analyzing...')}
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-5 h-5 mr-2" />
                          {t('تحليل الاجتماع', 'Analyze Meeting')}
                        </>
                      )}
                    </Button>
                  )}
                </CardContent>
              </Card>
            </>
          )}

          {/* Meeting Summary */}
          {meetingSummary && (
            <div className="space-y-4">
              {/* Summary Card */}
              <Card className="bg-gradient-to-br from-green-900/50 to-emerald-900/50 border-green-500/30">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-green-400" />
                    {t('ملخص الاجتماع', 'Meeting Summary')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-300 leading-relaxed">{meetingSummary.summary}</p>
                  </div>

                  {meetingSummary.key_points?.length > 0 && (
                    <div>
                      <h4 className="font-bold text-white mb-2">{t('النقاط الرئيسية:', 'Key Points:')}</h4>
                      <ul className="space-y-1">
                        {meetingSummary.key_points.map((point, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                            <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {meetingSummary.decisions?.length > 0 && (
                    <div>
                      <h4 className="font-bold text-white mb-2">{t('القرارات:', 'Decisions:')}</h4>
                      <ul className="space-y-1">
                        {meetingSummary.decisions.map((decision, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                            <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 flex-shrink-0">
                              {i + 1}
                            </Badge>
                            {decision}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Action Items */}
              {meetingSummary.action_items?.length > 0 && (
                <Card className="bg-gradient-to-br from-orange-900/50 to-red-900/50 border-orange-500/30">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-orange-400" />
                      {t('المهام المطلوبة', 'Action Items')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {meetingSummary.action_items.map((item, i) => (
                        <div key={i} className="bg-white/10 rounded-lg p-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <p className="font-bold text-white text-sm">{item.task}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 text-xs">
                                  {item.assigned_to}
                                </Badge>
                                <Badge className={`text-xs ${
                                  item.priority === 'high' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                                  item.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                                  'bg-green-500/20 text-green-400 border-green-500/30'
                                }`}>
                                  {item.priority}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Actions */}
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={sendFollowUpEmail}
                  className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                >
                  <Mail className="w-5 h-5 mr-2" />
                  {t('إرسال بريد المتابعة', 'Send Follow-up Email')}
                </Button>
                <Button
                  onClick={() => {
                    const blob = new Blob([meetingSummary.minutes], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${meetingTitle}_minutes.txt`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  <Download className="w-5 h-5 mr-2" />
                  {t('تحميل المحضر', 'Download Minutes')}
                </Button>
              </div>

              <Button
                onClick={() => {
                  setMeetingSummary(null);
                  setTranscript("");
                  setMeetingTitle("");
                  setParticipants([]);
                  setDuration(0);
                }}
                variant="outline"
                className="w-full border-gray-700 text-gray-400 hover:bg-gray-800"
              >
                {t('اجتماع جديد', 'New Meeting')}
              </Button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}