import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Sparkles, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function DocumentSummarizer({ document, type }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateSummary = async () => {
    setLoading(true);
    try {
      const content = type === 'contract' 
        ? `العقد: ${document.title}\nالعميل: ${document.client_name}\nالقيمة: ${document.contract_value} ${document.currency}\nالشروط: ${document.terms}`
        : `الفاتورة: ${document.invoice_number}\nالعميل: ${document.client_name}\nالمبلغ: ${document.total_amount} ${document.currency}\nالبنود: ${document.items?.map(i => i.description).join(', ')}`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `قم بتلخيص المستند التالي بشكل احترافي باللغة العربية:

${content}

قدم:
1. ملخص تنفيذي (2-3 جمل)
2. النقاط الرئيسية (3-5 نقاط)
3. التوصيات والملاحظات المهمة`,
        response_json_schema: {
          type: "object",
          properties: {
            executive_summary: { type: "string" },
            key_points: { type: "array", items: { type: "string" } },
            recommendations: { type: "array", items: { type: "string" } }
          }
        }
      });

      setSummary(result);
    } catch (error) {
      console.error('Summarization error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-2 border-purple-200 bg-purple-50/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Sparkles className="w-5 h-5 text-purple-600" />
          ملخص ذكي
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!summary ? (
          <Button 
            onClick={generateSummary} 
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-600"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                جاري التلخيص...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 ml-2" />
                احصل على ملخص AI
              </>
            )}
          </Button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div className="bg-white p-4 rounded-lg">
              <p className="text-sm font-semibold text-gray-700 mb-2">📋 الملخص التنفيذي:</p>
              <p className="text-sm text-gray-600">{summary.executive_summary}</p>
            </div>
            
            <div className="bg-white p-4 rounded-lg">
              <p className="text-sm font-semibold text-gray-700 mb-2">✨ النقاط الرئيسية:</p>
              <ul className="space-y-1">
                {summary.key_points?.map((point, i) => (
                  <li key={i} className="text-sm text-gray-600">• {point}</li>
                ))}
              </ul>
            </div>

            {summary.recommendations?.length > 0 && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <p className="text-sm font-semibold text-blue-700 mb-2">💡 التوصيات:</p>
                <ul className="space-y-1">
                  {summary.recommendations.map((rec, i) => (
                    <li key={i} className="text-sm text-blue-600">• {rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}