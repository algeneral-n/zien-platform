import React, { useRef, useState } from 'react';
import { Camera, Upload, X, Check, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function CameraCapture({ onCapture, onClose, extractData = false, jsonSchema = null }) {
  const [capturedImage, setCapturedImage] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [mode, setMode] = useState('camera'); // 'camera' or 'upload'
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: 1920, height: 1080 }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
    } catch (error) {
      console.error('Camera error:', error);
      toast.error('لا يمكن الوصول للكاميرا');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
  };

  React.useEffect(() => {
    if (mode === 'camera') {
      startCamera();
    }
    return () => stopCamera();
  }, [mode]);

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (video && canvas) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);
      
      canvas.toBlob((blob) => {
        setCapturedImage(blob);
        stopCamera();
      }, 'image/jpeg', 0.95);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCapturedImage(file);
    }
  };

  const processImage = async () => {
    if (!capturedImage) return;

    setProcessing(true);
    try {
      // رفع الصورة
      const { file_url } = await base44.integrations.Core.UploadFile({ file: capturedImage });

      // استخراج البيانات إذا كان مطلوباً
      if (extractData && jsonSchema) {
        const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
          file_url,
          json_schema: jsonSchema
        });

        if (result.status === 'success') {
          onCapture({ file_url, data: result.output });
        } else {
          onCapture({ file_url, data: null });
        }
      } else {
        onCapture({ file_url });
      }

      toast.success('تم معالجة الصورة بنجاح');
      onClose();
    } catch (error) {
      console.error('Processing error:', error);
      toast.error('خطأ في معالجة الصورة');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="w-full max-w-2xl"
        >
          <Card className="overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 p-4 flex items-center justify-between">
              <h3 className="text-white font-bold flex items-center gap-2">
                <Camera className="w-5 h-5" />
                {mode === 'camera' ? 'التقاط صورة' : 'رفع صورة'}
              </h3>
              <Button
                size="icon"
                variant="ghost"
                onClick={onClose}
                className="text-white hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="p-4">
              {/* Mode Selector */}
              <div className="flex gap-2 mb-4">
                <Button
                  onClick={() => setMode('camera')}
                  variant={mode === 'camera' ? 'default' : 'outline'}
                  className="flex-1"
                >
                  <Camera className="w-4 h-4 ml-2" />
                  كاميرا
                </Button>
                <Button
                  onClick={() => setMode('upload')}
                  variant={mode === 'upload' ? 'default' : 'outline'}
                  className="flex-1"
                >
                  <Upload className="w-4 h-4 ml-2" />
                  رفع ملف
                </Button>
              </div>

              {/* Camera View */}
              {mode === 'camera' && !capturedImage && (
                <div className="relative aspect-video bg-black rounded-lg overflow-hidden mb-4">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  <Button
                    size="lg"
                    onClick={capturePhoto}
                    className="absolute bottom-4 left-1/2 transform -translate-x-1/2 rounded-full w-16 h-16 bg-white hover:bg-gray-100"
                  >
                    <Camera className="w-8 h-8 text-blue-600" />
                  </Button>
                </div>
              )}

              {/* Upload View */}
              {mode === 'upload' && !capturedImage && (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center cursor-pointer hover:border-blue-500 transition-colors mb-4"
                >
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">اضغط لاختيار صورة</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              )}

              {/* Preview */}
              {capturedImage && (
                <div className="mb-4">
                  <img
                    src={URL.createObjectURL(capturedImage)}
                    alt="Captured"
                    className="w-full rounded-lg"
                  />
                  <div className="flex gap-2 mt-4">
                    <Button
                      onClick={() => {
                        setCapturedImage(null);
                        if (mode === 'camera') startCamera();
                      }}
                      variant="outline"
                      className="flex-1"
                    >
                      <RotateCw className="w-4 h-4 ml-2" />
                      إعادة
                    </Button>
                    <Button
                      onClick={processImage}
                      disabled={processing}
                      className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600"
                    >
                      {processing ? (
                        <>جاري المعالجة...</>
                      ) : (
                        <>
                          <Check className="w-4 h-4 ml-2" />
                          تأكيد
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}

              <canvas ref={canvasRef} className="hidden" />
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}