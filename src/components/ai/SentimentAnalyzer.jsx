import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SmilePlus, Meh, Frown, TrendingUp, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function SentimentAnalyzer({ feedbackList }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (feedbackList?.length > 0) {
      analyzeSentiment();
    }
  }, [feedbackList]);

  const analyzeSentiment = async () => {
    setLoading(true);
    try {
      const feedbackText = feedbackList.map((f, i) => 
        `${i + 1}. التقييم: ${f.rating}/5 - ${f.feedback_text || f.satisfaction_feedback || 'لا يوجد تعليق'}`
      ).join('\n');

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `حلل مشاعر العملاء من الملاحظات التالية:

${feedbackText}

قدم:
1. المشاعر العامة (إيجابية/محايدة/سلبية)
2. نسبة كل مشاعر
3. المواضيع الرئيسية
4. نقاط القوة
5. نقاط التحسين`,
        response_json_schema: {
          type: "object",
          properties: {
            overall_sentiment: { type: "string" },
            positive_percentage: { type: "number" },
            neutral_percentage: { type: "number" },
            negative_percentage: { type: "number" },
            key_themes: { type: "array", items: { type: "string" } },
            strengths: { type: "array", items: { type: "string" } },
            improvements: { type: "array", items: { type: "string" } }
          }
        }
      });

      setAnalysis(result);
    } catch (error) {
      console.error('Sentiment analysis error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <SmilePlus className="w-12 h-12 text-purple-600 animate-pulse mx-auto mb-3" />
          <p className="text-sm text-gray-600">جاري تحليل المشاعر...</p>
        </CardContent>
      </Card>
    );
  }

  if (!analysis) return null;

  const getSentimentIcon = () => {
    if (analysis.overall_sentiment === 'positive') return SmilePlus;
    if (analysis.overall_sentiment === 'negative') return Frown;
    return Meh;
  };

  const SentimentIcon = getSentimentIcon();

  return (
    <Card className="border-2 border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SentimentIcon className="w-5 h-5 text-purple-600" />
          تحليل مشاعر العملاء
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <Badge className={
            analysis.overall_sentiment === 'positive' ? 'bg-green-100 text-green-700' :
            analysis.overall_sentiment === 'negative' ? 'bg-red-100 text-red-700' :
            'bg-gray-100 text-gray-700'
          }>
            {analysis.overall_sentiment === 'positive' ? '😊 إيجابي' :
             analysis.overall_sentiment === 'negative' ? '😞 سلبي' : '😐 محايد'}
          </Badge>
          <span className="text-sm text-gray-600">من {feedbackList.length} تقييم</span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-gray-200 rounded-full h-3">
              <div 
                className="bg-green-500 h-3 rounded-full"
                style={{ width: `${analysis.positive_percentage}%` }}
              />
            </div>
            <span className="text-xs text-green-600 font-semibold w-12">
              {analysis.positive_percentage}%
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gray-400 h-3 rounded-full"
                style={{ width: `${analysis.neutral_percentage}%` }}
              />
            </div>
            <span className="text-xs text-gray-600 font-semibold w-12">
              {analysis.neutral_percentage}%
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-gray-200 rounded-full h-3">
              <div 
                className="bg-red-500 h-3 rounded-full"
                style={{ width: `${analysis.negative_percentage}%` }}
              />
            </div>
            <span className="text-xs text-red-600 font-semibold w-12">
              {analysis.negative_percentage}%
            </span>
          </div>
        </div>

        {analysis.key_themes?.length > 0 && (
          <div className="bg-blue-50 p-3 rounded-lg">
            <p className="text-sm font-semibold text-blue-800 mb-1">📊 المواضيع الرئيسية:</p>
            <div className="flex flex-wrap gap-1">
              {analysis.key_themes.map((theme, i) => (
                <Badge key={i} variant="outline" className="text-xs">{theme}</Badge>
              ))}
            </div>
          </div>
        )}

        {analysis.strengths?.length > 0 && (
          <div className="bg-green-50 p-3 rounded-lg">
            <p className="text-sm font-semibold text-green-800 mb-1">✅ نقاط القوة:</p>
            <ul className="space-y-1">
              {analysis.strengths.map((s, i) => (
                <li key={i} className="text-xs text-green-700">• {s}</li>
              ))}
            </ul>
          </div>
        )}

        {analysis.improvements?.length > 0 && (
          <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
            <p className="text-sm font-semibold text-orange-800 mb-1">⚠️ نقاط التحسين:</p>
            <ul className="space-y-1">
              {analysis.improvements.map((imp, i) => (
                <li key={i} className="text-xs text-orange-700">• {imp}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}