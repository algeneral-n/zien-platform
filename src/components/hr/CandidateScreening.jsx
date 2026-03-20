import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Brain, Upload, FileText, CheckCircle, XCircle, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function CandidateScreening({ companyId, jobDescription }) {
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [jobReq, setJobReq] = useState(jobDescription || "");

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setResumeFile(file);
    }
  };

  const screenCandidate = async () => {
    if (!resumeFile || !jobReq) {
      alert("يرجى رفع السيرة الذاتية وإدخال وصف الوظيفة");
      return;
    }

    setAnalyzing(true);
    try {
      // Upload resume
      const formData = new FormData();
      formData.append('file', resumeFile);
      const uploadResult = await base44.integrations.Core.UploadFile({ file: resumeFile });
      
      // Extract data from resume
      const extractResult = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url: uploadResult.file_url,
        json_schema: {
          type: "object",
          properties: {
            name: { type: "string" },
            email: { type: "string" },
            phone: { type: "string" },
            experience_years: { type: "number" },
            skills: { type: "array", items: { type: "string" } },
            education: { type: "string" },
            previous_roles: { type: "array", items: { type: "string" } },
            certifications: { type: "array", items: { type: "string" } }
          }
        }
      });

      if (extractResult.status === "error") {
        alert("فشل في استخراج البيانات من السيرة الذاتية");
        setAnalyzing(false);
        return;
      }

      const candidateData = extractResult.output;

      // Analyze with RARE AI
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت RARE AI - نظام فحص مرشحين ذكي. حلل هذه البيانات:

متطلبات الوظيفة:
${jobReq}

بيانات المرشح:
الاسم: ${candidateData.name}
سنوات الخبرة: ${candidateData.experience_years}
المهارات: ${candidateData.skills?.join(", ")}
التعليم: ${candidateData.education}
المناصب السابقة: ${candidateData.previous_roles?.join(", ")}
الشهادات: ${candidateData.certifications?.join(", ")}

قدم تحليل شامل:
1. نسبة التطابق (0-100)
2. نقاط القوة (5 نقاط على الأقل)
3. نقاط الضعف أو الفجوات
4. التوصية النهائية (مقبول/مرفوض/مقابلة)
5. أسئلة مقابلة مقترحة (5 أسئلة)
6. تقييم تفصيلي لكل مهارة مطلوبة`,
        response_json_schema: {
          type: "object",
          properties: {
            match_score: { type: "number" },
            strengths: { type: "array", items: { type: "string" } },
            weaknesses: { type: "array", items: { type: "string" } },
            recommendation: { 
              type: "string",
              enum: ["accepted", "rejected", "interview"]
            },
            interview_questions: { type: "array", items: { type: "string" } },
            skill_ratings: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  skill: { type: "string" },
                  rating: { type: "number" },
                  comment: { type: "string" }
                }
              }
            },
            summary: { type: "string" }
          }
        }
      });

      setResults({
        candidate: candidateData,
        analysis: analysis
      });

    } catch (error) {
      console.error("Error screening candidate:", error);
      alert("حدث خطأ في فحص المرشح");
    } finally {
      setAnalyzing(false);
    }
  };

  const getRecommendationBadge = (rec) => {
    if (rec === "accepted") {
      return <Badge className="bg-green-600 text-white"><CheckCircle className="w-4 h-4 ml-1" />مقبول</Badge>;
    } else if (rec === "interview") {
      return <Badge className="bg-blue-600 text-white"><Star className="w-4 h-4 ml-1" />مقابلة</Badge>;
    } else {
      return <Badge className="bg-red-600 text-white"><XCircle className="w-4 h-4 ml-1" />مرفوض</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-2 border-indigo-300 bg-gradient-to-br from-indigo-50 to-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold">RARE Candidate Screening</h3>
              <p className="text-sm text-gray-600">فحص تلقائي ذكي للمرشحين</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>وصف الوظيفة والمتطلبات</Label>
            <Textarea
              value={jobReq}
              onChange={(e) => setJobReq(e.target.value)}
              placeholder="مثال: نبحث عن مطور Full Stack بخبرة 3+ سنوات في React و Node.js..."
              className="mt-2 h-32"
            />
          </div>

          <div>
            <Label>رفع السيرة الذاتية (PDF/Image)</Label>
            <div className="mt-2 border-2 border-dashed border-indigo-300 rounded-lg p-8 text-center hover:bg-indigo-50 transition-colors cursor-pointer">
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFileUpload}
                className="hidden"
                id="resume-upload"
              />
              <label htmlFor="resume-upload" className="cursor-pointer">
                <Upload className="w-12 h-12 text-indigo-600 mx-auto mb-2" />
                <p className="text-sm text-gray-700">
                  {resumeFile ? resumeFile.name : "اضغط لرفع السيرة الذاتية"}
                </p>
              </label>
            </div>
          </div>

          <Button
            onClick={screenCandidate}
            disabled={analyzing || !resumeFile || !jobReq}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
          >
            {analyzing ? (
              <>
                <Brain className="w-5 h-5 ml-2 animate-spin" />
                جاري الفحص الذكي...
              </>
            ) : (
              <>
                <Brain className="w-5 h-5 ml-2" />
                فحص المرشح بالذكاء الاصطناعي
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <AnimatePresence>
        {results && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Match Score */}
            <Card className="border-2 border-indigo-200">
              <CardContent className="p-6">
                <div className="text-center mb-4">
                  <h4 className="text-lg font-bold mb-2">نسبة التطابق</h4>
                  <div className="text-5xl font-bold text-indigo-600 mb-2">
                    {results.analysis.match_score}%
                  </div>
                  {getRecommendationBadge(results.analysis.recommendation)}
                </div>
                <Progress value={results.analysis.match_score} className="h-3" />
              </CardContent>
            </Card>

            {/* Candidate Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-600" />
                  معلومات المرشح
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">الاسم</p>
                    <p className="font-bold">{results.candidate.name}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">البريد الإلكتروني</p>
                    <p className="font-bold">{results.candidate.email}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">سنوات الخبرة</p>
                    <p className="font-bold">{results.candidate.experience_years} سنوات</p>
                  </div>
                  <div>
                    <p className="text-gray-600">التعليم</p>
                    <p className="font-bold">{results.candidate.education}</p>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-gray-600 mb-2">المهارات</p>
                  <div className="flex flex-wrap gap-2">
                    {results.candidate.skills?.map((skill, idx) => (
                      <Badge key={idx} variant="outline">{skill}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Strengths */}
            <Card className="border-2 border-green-200 bg-green-50">
              <CardHeader>
                <CardTitle className="text-green-900 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  نقاط القوة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {results.analysis.strengths.map((strength, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <span className="text-green-600 mt-1">✓</span>
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Weaknesses */}
            {results.analysis.weaknesses?.length > 0 && (
              <Card className="border-2 border-orange-200 bg-orange-50">
                <CardHeader>
                  <CardTitle className="text-orange-900 flex items-center gap-2">
                    <XCircle className="w-5 h-5" />
                    نقاط الضعف / الفجوات
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {results.analysis.weaknesses.map((weakness, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <span className="text-orange-600 mt-1">⚠</span>
                        <span>{weakness}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Skill Ratings */}
            <Card>
              <CardHeader>
                <CardTitle>تقييم المهارات</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {results.analysis.skill_ratings?.map((rating, idx) => (
                    <div key={idx}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{rating.skill}</span>
                        <span className="text-sm font-bold text-indigo-600">{rating.rating}/10</span>
                      </div>
                      <Progress value={rating.rating * 10} className="h-2 mb-1" />
                      <p className="text-xs text-gray-600">{rating.comment}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Interview Questions */}
            {results.analysis.interview_questions?.length > 0 && (
              <Card className="border-2 border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="text-blue-900">أسئلة المقابلة المقترحة</CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-2 list-decimal list-inside">
                    {results.analysis.interview_questions.map((question, idx) => (
                      <li key={idx} className="text-sm text-gray-700">{question}</li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            )}

            {/* Summary */}
            <Card>
              <CardHeader>
                <CardTitle>ملخص التقييم</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {results.analysis.summary}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}