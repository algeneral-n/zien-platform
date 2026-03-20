import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Upload, Loader2, CheckCircle, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useLanguage } from "../hooks/useLanguage";

/**
 * محلل المستندات الذكي - RARE AI
 * يحلل PDF, DOCX ويستخرج البيانات الرئيسية
 */
export default function DocumentAnalyzer() {
  const { t, currentLang } = useLanguage();
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // التحقق من نوع الملف
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/png', 'image/jpeg'];
    if (!allowedTypes.includes(file.type)) {
      toast.error(currentLang === 'ar' ? 'نوع ملف غير مدعوم' : 'Unsupported file type');
      return;
    }

    setUploadedFile(file);
    setAnalyzing(true);

    try {
      // رفع الملف
      const { file_url } = await base44.integrations.Core.UploadFile({ file });

      // تحليل باستخدام RARE AI
      const analysisResult = await base44.integrations.Core.InvokeLLM({
        prompt: `
          قم بتحليل هذا المستند بشكل شامل واستخرج:
          1. نوع المستند (فاتورة، عقد، تقرير، خطاب، إلخ)
          2. المعلومات الرئيسية (أسماء، تواريخ، أرقام، مبالغ)
          3. النقاط الأساسية والأهم
          4. الإجراءات المطلوبة إن وجدت
          5. ملخص تنفيذي قصير
          
          كن دقيقاً ومفصلاً. إذا كان المستند بالعربية - الرد بالعربية، إذا بالإنجليزية - الرد بالإنجليزية.
        `,
        file_urls: [file_url],
        response_json_schema: {
          type: "object",
          properties: {
            document_type: { type: "string" },
            key_information: {
              type: "object",
              properties: {
                names: { type: "array", items: { type: "string" } },
                dates: { type: "array", items: { type: "string" } },
                amounts: { type: "array", items: { type: "string" } },
                numbers: { type: "array", items: { type: "string" } }
              }
            },
            main_points: { type: "array", items: { type: "string" } },
            required_actions: { type: "array", items: { type: "string" } },
            executive_summary: { type: "string" }
          }
        }
      });

      setAnalysis(analysisResult);
      toast.success(currentLang === 'ar' ? '✅ تم التحليل بنجاح' : '✅ Analysis completed');
    } catch (error) {
      toast.error(currentLang === 'ar' ? 'فشل التحليل' : 'Analysis failed');
      console.error(error);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <Card className="border-2 border-dashed border-blue-300 hover:border-blue-500 transition-all">
        <CardContent className="p-6">
          <input
            type="file"
            id="doc-upload"
            className="hidden"
            accept=".pdf,.docx,.png,.jpg,.jpeg"
            onChange={handleFileUpload}
            disabled={analyzing}
          />
          <label
            htmlFor="doc-upload"
            className="flex flex-col items-center gap-3 cursor-pointer"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
              <Upload className="w-8 h-8 text-white" />
            </div>
            <div className="text-center">
              <p className="font-bold text-gray-900">
                {currentLang === 'ar' ? 'رفع مستند للتحليل' : 'Upload Document for Analysis'}
              </p>
              <p className="text-sm text-gray-600">
                {currentLang === 'ar' ? 'PDF, DOCX, PNG, JPG' : 'PDF, DOCX, PNG, JPG'}
              </p>
            </div>
          </label>
        </CardContent>
      </Card>

      {/* Analyzing */}
      {analyzing && (
        <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-300">
          <CardContent className="p-6 text-center">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-3" />
            <p className="font-bold text-gray-900">
              {currentLang === 'ar' ? '🤖 RARE AI يحلل المستند...' : '🤖 RARE AI analyzing document...'}
            </p>
            <p className="text-sm text-gray-600">
              {uploadedFile?.name}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Analysis Results */}
      {analysis && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <Card className="border-2 border-green-300">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <CardTitle>
                    {currentLang === 'ar' ? 'نتائج التحليل' : 'Analysis Results'}
                  </CardTitle>
                  <Badge className="mt-1">{analysis.document_type}</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Executive Summary */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-bold text-gray-900 mb-2">
                  {currentLang === 'ar' ? '📋 الملخص التنفيذي' : '📋 Executive Summary'}
                </h4>
                <p className="text-gray-700">{analysis.executive_summary}</p>
              </div>

              {/* Key Information */}
              {analysis.key_information && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analysis.key_information.names?.length > 0 && (
                    <div className="bg-purple-50 rounded-lg p-3">
                      <p className="font-bold text-sm text-purple-900 mb-2">
                        {currentLang === 'ar' ? '👤 الأسماء' : '👤 Names'}
                      </p>
                      {analysis.key_information.names.map((name, i) => (
                        <Badge key={i} variant="outline" className="mr-1 mb-1">
                          {name}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {analysis.key_information.amounts?.length > 0 && (
                    <div className="bg-green-50 rounded-lg p-3">
                      <p className="font-bold text-sm text-green-900 mb-2">
                        {currentLang === 'ar' ? '💰 المبالغ' : '💰 Amounts'}
                      </p>
                      {analysis.key_information.amounts.map((amount, i) => (
                        <Badge key={i} variant="outline" className="mr-1 mb-1">
                          {amount}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {analysis.key_information.dates?.length > 0 && (
                    <div className="bg-orange-50 rounded-lg p-3">
                      <p className="font-bold text-sm text-orange-900 mb-2">
                        {currentLang === 'ar' ? '📅 التواريخ' : '📅 Dates'}
                      </p>
                      {analysis.key_information.dates.map((date, i) => (
                        <Badge key={i} variant="outline" className="mr-1 mb-1">
                          {date}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Main Points */}
              {analysis.main_points?.length > 0 && (
                <div>
                  <h4 className="font-bold text-gray-900 mb-3">
                    {currentLang === 'ar' ? '📌 النقاط الأساسية' : '📌 Main Points'}
                  </h4>
                  <ul className="space-y-2">
                    {analysis.main_points.map((point, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Required Actions */}
              {analysis.required_actions?.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4">
                  <h4 className="font-bold text-yellow-900 mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    {currentLang === 'ar' ? 'إجراءات مطلوبة' : 'Required Actions'}
                  </h4>
                  <ul className="space-y-2">
                    {analysis.required_actions.map((action, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-yellow-900">
                        <span className="font-bold">{i + 1}.</span>
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}