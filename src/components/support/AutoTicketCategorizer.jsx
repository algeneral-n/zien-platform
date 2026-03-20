import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2 } from "lucide-react";

export default function AutoTicketCategorizer({ ticket, onCategorize }) {
  const [categorizing, setCategorizing] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (ticket && !ticket.category) {
      autoCategorizeTicket();
    }
  }, [ticket]);

  const autoCategorizeTicket = async () => {
    setCategorizing(true);
    try {
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `حلل التذكرة التالية وحدد التصنيف والأولوية المناسبة:
        
الموضوع: ${ticket.subject}
الوصف: ${ticket.description}

قدم:
1. التصنيف الأنسب (technical/billing/feature_request/bug_report/general)
2. الأولوية (low/medium/high/urgent)
3. المسؤول المقترح (support@zien.com أو billing@zien.com أو tech@zien.com)
4. الرد الآلي المقترح`,
        response_json_schema: {
          type: "object",
          properties: {
            category: { type: "string" },
            priority: { type: "string" },
            assigned_to: { type: "string" },
            auto_response: { type: "string" }
          }
        }
      });

      setResult(analysis);
      
      // Update ticket
      await base44.entities.SupportTicket.update(ticket.id, {
        category: analysis.category,
        priority: analysis.priority,
        assigned_to: analysis.assigned_to,
        ai_suggestion: analysis.auto_response
      });

      onCategorize?.(analysis);
    } catch (error) {
      console.error('Auto categorization error:', error);
    } finally {
      setCategorizing(false);
    }
  };

  if (categorizing) {
    return (
      <Badge className="bg-purple-100 text-purple-700">
        <Loader2 className="w-3 h-3 ml-1 animate-spin" />
        جاري التصنيف...
      </Badge>
    );
  }

  if (result) {
    return (
      <div className="flex gap-2">
        <Badge className="bg-green-100 text-green-700">
          <Sparkles className="w-3 h-3 ml-1" />
          {result.category}
        </Badge>
        <Badge className={
          result.priority === 'urgent' ? 'bg-red-100 text-red-700' :
          result.priority === 'high' ? 'bg-orange-100 text-orange-700' :
          'bg-blue-100 text-blue-700'
        }>
          {result.priority}
        </Badge>
      </div>
    );
  }

  return null;
}