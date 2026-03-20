import React, { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Mic, MicOff, Play, Pause, Upload, Save, Volume2, Gauge, Settings } from "lucide-react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export default function VoiceTrainingDialog({ isOpen, onClose }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const [sampleText, setSampleText] = useState("");
  const [dialect, setDialect] = useState("خليجي");
  const [customTerms, setCustomTerms] = useState([{ term: "", meaning: "" }]);
  const [voiceSettings, setVoiceSettings] = useState({
    pitch: 1.0,
    rate: 1.0,
    volume: 1.0
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(1); // 1: record, 2: settings, 3: terms
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioRef = useRef(null);
  const queryClient = useQueryClient();

  const sampleTexts = [
    "السلام عليكم، أريد فتح صفحة الفواتير",
    "افتح لي التقارير المالية من فضلك",
    "أنشئ عقد جديد للمشروع",
    "أرسل تنبيه للموظفين بموعد الاجتماع",
    "احسب لي المرتبات لهذا الشهر"
  ];

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const user = await base44.auth.me();
      return base44.entities.VoiceTraining.create({
        user_email: user.email,
        sample_text: data.sampleText,
        audio_url: data.audioURL,
        dialect: data.dialect,
        custom_terms: data.customTerms.filter(t => t.term && t.meaning),
        voice_settings: data.voiceSettings,
        training_status: "completed"
      });
    },
    onSuccess: () => {
      toast.success("✅ تم حفظ التدريب الصوتي بنجاح");
      queryClient.invalidateQueries(['voice-training']);
      onClose();
    },
    onError: () => {
      toast.error("❌ فشل حفظ التدريب");
    }
  });

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);
        
        // Upload to server
        const file = new File([audioBlob], 'voice-sample.wav', { type: 'audio/wav' });
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        setAudioURL(file_url);
        
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      toast.success("🎙️ بدأ التسجيل...");
    } catch (error) {
      toast.error("❌ فشل الوصول للميكروفون");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.success("✅ تم إيقاف التسجيل");
    }
  };

  const playAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const testVoice = () => {
    const utterance = new SpeechSynthesisUtterance("مرحباً، أنا مساعد RARE الصوتي");
    utterance.lang = 'ar-SA';
    utterance.pitch = voiceSettings.pitch;
    utterance.rate = voiceSettings.rate;
    utterance.volume = voiceSettings.volume;
    window.speechSynthesis.speak(utterance);
  };

  const handleSave = () => {
    if (!sampleText || !audioURL) {
      toast.error("❌ يجب تسجيل عينة صوتية");
      return;
    }

    saveMutation.mutate({
      sampleText,
      audioURL,
      dialect,
      customTerms,
      voiceSettings
    });
  };

  const addCustomTerm = () => {
    setCustomTerms([...customTerms, { term: "", meaning: "" }]);
  };

  const updateCustomTerm = (index, field, value) => {
    const updated = [...customTerms];
    updated[index][field] = value;
    setCustomTerms(updated);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            🎙️ تدريب المساعد الصوتي RARE
          </DialogTitle>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex justify-center gap-2 mb-6">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= s ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white' : 'bg-gray-200 text-gray-500'
              }`}
            >
              {s}
            </div>
          ))}
        </div>

        {/* Step 1: Recording */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <Label>اختر نص للتسجيل</Label>
              <Select value={sampleText} onValueChange={setSampleText}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر نص جاهز أو اكتب نصك" />
                </SelectTrigger>
                <SelectContent>
                  {sampleTexts.map((text, idx) => (
                    <SelectItem key={idx} value={text}>{text}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                className="mt-2"
                placeholder="أو اكتب نصك الخاص..."
                value={sampleText}
                onChange={(e) => setSampleText(e.target.value)}
              />
            </div>

            <div>
              <Label>اللهجة</Label>
              <Select value={dialect} onValueChange={setDialect}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["خليجي", "مصري", "شامي", "مغاربي", "يمني", "عراقي", "سوداني"].map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Recording Area */}
            <div className="border-2 border-dashed border-purple-300 rounded-lg p-8 text-center">
              <motion.div
                animate={isRecording ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <Mic className={`w-16 h-16 mx-auto mb-4 ${isRecording ? 'text-red-500' : 'text-purple-600'}`} />
              </motion.div>
              
              <p className="text-lg font-bold mb-4">
                {isRecording ? "🔴 جاري التسجيل..." : "اضغط للبدء"}
              </p>

              <Button
                onClick={isRecording ? stopRecording : startRecording}
                className={`${
                  isRecording
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-gradient-to-r from-purple-600 to-pink-600'
                }`}
                size="lg"
              >
                {isRecording ? <MicOff className="w-5 h-5 ml-2" /> : <Mic className="w-5 h-5 ml-2" />}
                {isRecording ? "إيقاف التسجيل" : "بدء التسجيل"}
              </Button>

              {audioURL && (
                <div className="mt-4 p-4 bg-green-50 rounded-lg">
                  <p className="text-green-700 mb-2">✅ تم التسجيل بنجاح</p>
                  <audio ref={audioRef} src={audioURL} onEnded={() => setIsPlaying(false)} />
                  <Button onClick={playAudio} variant="outline" size="sm">
                    {isPlaying ? <Pause className="w-4 h-4 ml-2" /> : <Play className="w-4 h-4 ml-2" />}
                    {isPlaying ? "إيقاف" : "تشغيل"}
                  </Button>
                </div>
              )}
            </div>

            <Button onClick={() => setStep(2)} className="w-full" disabled={!audioURL}>
              التالي: إعدادات الصوت
            </Button>
          </div>
        )}

        {/* Step 2: Voice Settings */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5" />
                تخصيص صوت المساعد
              </h3>

              <div className="space-y-4">
                <div>
                  <Label className="flex items-center gap-2">
                    <Gauge className="w-4 h-4" />
                    النبرة (Pitch): {voiceSettings.pitch.toFixed(1)}
                  </Label>
                  <Slider
                    value={[voiceSettings.pitch]}
                    onValueChange={([v]) => setVoiceSettings({...voiceSettings, pitch: v})}
                    min={0.5}
                    max={2.0}
                    step={0.1}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label className="flex items-center gap-2">
                    <Gauge className="w-4 h-4" />
                    السرعة (Rate): {voiceSettings.rate.toFixed(1)}
                  </Label>
                  <Slider
                    value={[voiceSettings.rate]}
                    onValueChange={([v]) => setVoiceSettings({...voiceSettings, rate: v})}
                    min={0.5}
                    max={2.0}
                    step={0.1}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label className="flex items-center gap-2">
                    <Volume2 className="w-4 h-4" />
                    مستوى الصوت: {voiceSettings.volume.toFixed(1)}
                  </Label>
                  <Slider
                    value={[voiceSettings.volume]}
                    onValueChange={([v]) => setVoiceSettings({...voiceSettings, volume: v})}
                    min={0}
                    max={1.0}
                    step={0.1}
                    className="mt-2"
                  />
                </div>

                <Button onClick={testVoice} variant="outline" className="w-full">
                  <Play className="w-4 h-4 ml-2" />
                  تجربة الصوت
                </Button>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={() => setStep(1)} variant="outline" className="flex-1">
                رجوع
              </Button>
              <Button onClick={() => setStep(3)} className="flex-1">
                التالي: المصطلحات
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Custom Terms */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-bold mb-2">📚 مصطلحات مخصصة</h3>
              <p className="text-sm text-gray-600">
                أضف مصطلحات خاصة بشركتك أو عملك ليفهمها المساعد
              </p>
            </div>

            <div className="space-y-3 max-h-64 overflow-y-auto">
              {customTerms.map((term, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input
                    placeholder="المصطلح"
                    value={term.term}
                    onChange={(e) => updateCustomTerm(idx, 'term', e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    placeholder="المعنى"
                    value={term.meaning}
                    onChange={(e) => updateCustomTerm(idx, 'meaning', e.target.value)}
                    className="flex-1"
                  />
                </div>
              ))}
            </div>

            <Button onClick={addCustomTerm} variant="outline" className="w-full">
              + إضافة مصطلح جديد
            </Button>

            <div className="flex gap-2 pt-4">
              <Button onClick={() => setStep(2)} variant="outline" className="flex-1">
                رجوع
              </Button>
              <Button 
                onClick={handleSave} 
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600"
                disabled={saveMutation.isLoading}
              >
                <Save className="w-4 h-4 ml-2" />
                {saveMutation.isLoading ? "جاري الحفظ..." : "حفظ التدريب"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}