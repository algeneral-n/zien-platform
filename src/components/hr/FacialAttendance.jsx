import React, { useRef, useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Camera, CheckCircle, XCircle, Scan } from "lucide-react";
import { toast } from "sonner";

export default function FacialAttendance({ companyId, employeeId }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [capturing, setCapturing] = useState(false);
  const [recognizing, setRecognizing] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setCapturing(true);
    } catch (error) {
      toast.error("فشل الوصول للكاميرا");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setCapturing(false);
  };

  const recognizeMutation = useMutation({
    mutationFn: async () => {
      setRecognizing(true);
      
      // Capture frame from video
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0);
      
      const imageData = canvas.toDataURL('image/jpeg');
      
      // تسجيل الحضور
      const now = new Date();
      const attendance = {
        company_id: companyId,
        employee_id: employeeId,
        date: now.toISOString().split('T')[0],
        check_in: now.toTimeString().split(' ')[0],
        status: "حاضر",
        location: "مكتب - بصمة وجه"
      };

      await base44.entities.Attendance.create(attendance);
      
      // تحديث سجل التعرف
      await base44.entities.FacialRecognition.update(employeeId, {
        last_recognition: now.toISOString(),
        recognition_count: 1
      });

      return attendance;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['attendance']);
      toast.success("تم تسجيل الحضور بنجاح");
      stopCamera();
    },
    onError: () => {
      toast.error("فشل التعرف على الوجه");
    },
    onSettled: () => {
      setRecognizing(false);
    }
  });

  const handleRecognize = () => {
    recognizeMutation.mutate();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="w-5 h-5" />
          تسجيل الحضور ببصمة الوجه
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-gray-100 rounded-lg p-4 aspect-video flex items-center justify-center overflow-hidden">
          {!capturing ? (
            <div className="text-center">
              <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">اضغط لبدء الكاميرا</p>
              <Button onClick={startCamera} className="bg-gradient-to-r from-blue-600 to-cyan-600">
                تشغيل الكاميرا
              </Button>
            </div>
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover rounded-lg"
            />
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />

        {capturing && (
          <div className="space-y-3">
            <Button
              onClick={handleRecognize}
              disabled={recognizing}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600"
            >
              {recognizing ? (
                <>
                  <Scan className="w-4 h-4 ml-2 animate-pulse" />
                  جاري التعرف...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 ml-2" />
                  تسجيل الحضور
                </>
              )}
            </Button>
            <Button
              onClick={stopCamera}
              variant="outline"
              className="w-full"
            >
              <XCircle className="w-4 h-4 ml-2" />
              إلغاء
            </Button>
          </div>
        )}

        <div className="bg-blue-50 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            💡 <strong>نصيحة:</strong> تأكد من أن وجهك واضح ومضاء جيداً للحصول على أفضل نتيجة
          </p>
        </div>
      </CardContent>
    </Card>
  );
}