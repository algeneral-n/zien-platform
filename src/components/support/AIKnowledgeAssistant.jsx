import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, ThumbsUp, ThumbsDown, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function AIKnowledgeAssistant({ ticketSubject, ticketDescription, onSuggestionAccepted }) {
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(false);

  const getSuggestion = async () => {
    setLoading(true);
    try {
      // Search knowledge base
      const articles = await base44.entities.KnowledgeBaseArticle.filter({ is_published: true });
      
      // Get AI suggestion
      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت مساعد دعم فني ذكي. لديك قاعدة معرفية من ${articles.length} مقالة.

الموضوع: ${ticketSubject}
الوصف: ${ticketDescription}

المقالات المتاحة:
${articles.slice(0, 5).map(a => `- ${a.title}: ${a.content.substring(0, 200)}`).join('\n')}

قدم حلاً مفصلاً ومباشراً للمشكلة بالعربية. إذا كان الحل في المقالات، أشر إليها.`,
        response_json_schema: {
          type: "object",
          properties: {
            solution: { type: "string" },
            confidence: { type: "number" },
            related_articles: { type: "array", items: { type: "string" } },
            needs_escalation: { type: "boolean" }
          }
        }
      });

      setSuggestion(aiResponse);
    } catch (error) {
      console.error('AI suggestion error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-2 border-purple-200 bg-purple-50/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Brain className="w-5 h-5 text-purple-600" />
          مساعد الذكاء الاصطناعي
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!suggestion ? (
          <Button 
            onClick={getSuggestion} 
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-600"
          >
            <Sparkles className="w-4 h-4 ml-2" />
            {loading ? 'جاري التحليل...' : 'احصل على حل من AI'}
          </Button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="bg-white p-4 rounded-lg border border-purple-200">
              <p className="text-sm text-gray-800 whitespace-pre-wrap">{suggestion.solution}</p>
              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs text-gray-500">الثقة:</span>
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-purple-600 h-2 rounded-full"
                    style={{ width: `${(suggestion.confidence || 0.5) * 100}%` }}
                  />
                </div>
                <span className="text-xs font-semibold">{Math.round((suggestion.confidence || 0.5) * 100)}%</span>
              </div>
            </div>

            {suggestion.needs_escalation && (
              <div className="bg-orange-50 border border-orange-200 p-3 rounded-lg">
                <p className="text-sm text-orange-800">⚠️ يُنصح بتصعيد هذه التذكرة لفريق متخصص</p>
              </div>
            )}

            <div className="flex gap-2">
              <Button 
                size="sm" 
                onClick={() => onSuggestionAccepted(suggestion)}
                className="flex-1"
              >
                <ThumbsUp className="w-4 h-4 ml-1" />
                قبول الحل
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => setSuggestion(null)}
                className="flex-1"
              >
                <ThumbsDown className="w-4 h-4 ml-1" />
                حل آخر
              </Button>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}