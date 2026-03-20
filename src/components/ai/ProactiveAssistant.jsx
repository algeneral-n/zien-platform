import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, X, CheckCircle, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createPageUrl } from "../../utils";

export default function ProactiveAssistant() {
  const [suggestions, setSuggestions] = useState([]);
  const [dismissed, setDismissed] = useState([]);

  useEffect(() => {
    generateSuggestions();
    const interval = setInterval(generateSuggestions, 300000); // Every 5 min
    return () => clearInterval(interval);
  }, []);

  const generateSuggestions = async () => {
    try {
      const user = await base44.auth.me();
      
      // Get user activity
      const activities = await base44.entities.UserActivityLog.filter(
        { user_email: user.email },
        '-created_date',
        10
      );

      // Get contracts and invoices
      const contracts = await base44.entities.Contract.filter({ created_by: user.email });
      const invoices = await base44.entities.Invoice.filter({ created_by: user.email });
      const tasks = await base44.entities.Task.filter({ assigned_to: user.email });

      const aiSuggestions = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت مساعد ذكي استباقي. حلل البيانات التالية واقترح إجراءات:

النشاط الأخير:
${activities.slice(0, 5).map(a => `- ${a.activity_type}: ${a.page_name || a.action_details?.action}`).join('\n')}

العقود: ${contracts.length} (نشطة: ${contracts.filter(c => c.status === 'نشط').length})
الفواتير: ${invoices.length} (معلقة: ${invoices.filter(i => i.status === 'معلقة').length})
المهام: ${tasks.length} (معلقة: ${tasks.filter(t => t.status === 'pending').length})

قدم 3-5 اقتراحات عملية وذكية لتحسين الإنتاجية والأداء`,
        response_json_schema: {
          type: "object",
          properties: {
            suggestions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  action: { type: "string" },
                  priority: { type: "string" },
                  page: { type: "string" }
                }
              }
            }
          }
        }
      });

      setSuggestions(aiSuggestions.suggestions || []);
    } catch (error) {
      console.error('Suggestions error:', error);
    }
  };

  const dismissSuggestion = (index) => {
    setDismissed([...dismissed, index]);
  };

  const activeSuggestions = suggestions.filter((_, i) => !dismissed.includes(i));

  if (activeSuggestions.length === 0) return null;

  return (
    <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-yellow-600" />
          اقتراحات ذكية لك
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <AnimatePresence>
          {activeSuggestions.map((suggestion, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="bg-white p-4 rounded-lg border-2 border-blue-100 relative"
            >
              <Button
                size="icon"
                variant="ghost"
                className="absolute top-2 left-2 w-6 h-6"
                onClick={() => dismissSuggestion(index)}
              >
                <X className="w-3 h-3" />
              </Button>
              
              <div className="pr-8">
                <div className="flex items-center gap-2 mb-2">
                  <p className="font-semibold text-gray-900">{suggestion.title}</p>
                  <Badge className={
                    suggestion.priority === 'high' ? 'bg-red-100 text-red-700' :
                    suggestion.priority === 'medium' ? 'bg-orange-100 text-orange-700' :
                    'bg-blue-100 text-blue-700'
                  }>
                    {suggestion.priority}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 mb-3">{suggestion.description}</p>
                {suggestion.page && (
                  <Button
                    size="sm"
                    onClick={() => window.location.href = createPageUrl(suggestion.page)}
                    className="bg-blue-600 text-xs md:text-sm py-1.5 md:py-2 px-3 md:px-4"
                  >
                    {suggestion.action || 'اتخذ إجراء'}
                  </Button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}