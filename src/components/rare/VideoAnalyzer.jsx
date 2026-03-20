import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video, Upload, Loader2, CheckCircle, FileVideo } from "lucide-react";
import { toast } from "sonner";

export default function VideoAnalyzer() {
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [videoFile, setVideoFile] = useState(null);

  const handleVideoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      toast.error('يرجى اختيار ملف فيديو');
      return;
    }

    setVideoFile(file);
    toast.success('تم تحميل الفيديو');
  };

  const analyzeVideo = async () => {
    if (!videoFile) {
      toast.error('يرجى اختيار ملف فيديو أولاً');
      return;
    }

    setAnalyzing(true);
    try {
      // Upload video
      const { file_url } = await base44.integrations.Core.UploadFile({ file: videoFile });

      // Analyze with RARE AI
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `قم بتحليل هذا الفيديو وقدم:
1. ملخص للمحتوى
2. النقاط الرئيسية
3. الأشخاص أو الكائنات المرئية
4. المشاعر والأجواء
5. توصيات مبنية على المحتوى

كن مفصلاً ومفيداً.`,
        file_urls: [file_url],
        response_json_schema: {
          type: "object",
          properties: {
            summary: { type: "string" },
            key_points: { type: "array", items: { type: "string" } },
            detected_objects: { type: "array", items: { type: "string" } },
            sentiment: { type: "string" },
            recommendations: { type: "array", items: { type: "string" } }
          }
        }
      });

      setAnalysis(result);
      toast.success('تم تحليل الفيديو بنجاح');
    } catch (error) {
      console.error('Video analysis error:', error);
      toast.error('فشل تحليل الفيديو');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <Card className="border-2 border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Video className="w-6 h-6 text-purple-600" />
          محلل الفيديو الذكي
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Upload Section */}
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <input
            type="file"
            accept="video/*"
            onChange={handleVideoUpload}
            className="hidden"
            id="video-upload"
          />
          <label htmlFor="video-upload" className="cursor-pointer">
            <FileVideo className="w-16 h-16 text-purple-600 mx-auto mb-4" />
            <p className="text-gray-700 font-bold mb-2">
              {videoFile ? videoFile.name : 'اضغط لتحميل فيديو'}
            </p>
            <p className="text-sm text-gray-500">MP4, MOV, AVI (حتى 100MB)</p>
          </label>
        </div>

        <Button
          onClick={analyzeVideo}
          disabled={!videoFile || analyzing}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500"
        >
          {analyzing ? (
            <>
              <Loader2 className="w-5 h-5 ml-2 animate-spin" />
              جاري التحليل...
            </>
          ) : (
            <>
              <Video className="w-5 h-5 ml-2" />
              تحليل الفيديو
            </>
          )}
        </Button>

        {/* Analysis Results */}
        {analysis && (
          <div className="space-y-4 bg-purple-50 rounded-lg p-4">
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-5 h-5" />
              <span className="font-bold">تم التحليل بنجاح</span>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-2">📝 الملخص</h4>
              <p className="text-gray-700">{analysis.summary}</p>
            </div>

            {analysis.key_points?.length > 0 && (
              <div>
                <h4 className="font-bold text-gray-900 mb-2">🎯 النقاط الرئيسية</h4>
                <ul className="list-disc list-inside space-y-1">
                  {analysis.key_points.map((point, i) => (
                    <li key={i} className="text-gray-700">{point}</li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.detected_objects?.length > 0 && (
              <div>
                <h4 className="font-bold text-gray-900 mb-2">👁️ الكائنات المكتشفة</h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.detected_objects.map((obj, i) => (
                    <span key={i} className="bg-white px-3 py-1 rounded-full text-sm text-gray-700 border">
                      {obj}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h4 className="font-bold text-gray-900 mb-2">💭 المشاعر</h4>
              <p className="text-gray-700">{analysis.sentiment}</p>
            </div>

            {analysis.recommendations?.length > 0 && (
              <div>
                <h4 className="font-bold text-gray-900 mb-2">💡 التوصيات</h4>
                <ul className="list-disc list-inside space-y-1">
                  {analysis.recommendations.map((rec, i) => (
                    <li key={i} className="text-gray-700">{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}