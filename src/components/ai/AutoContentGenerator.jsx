import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sparkles, Loader2, Wand2, FileText, FolderKanban } from "lucide-react";
import { toast } from "sonner";

export default function AutoContentGenerator({ type = "invoice", onGenerated }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [context, setContext] = useState({
    clientName: "",
    value: "",
    description: ""
  });

  const generateContent = async () => {
    if (!context.clientName) {
      toast.error("أدخل اسم العميل على الأقل");
      return;
    }

    setLoading(true);
    try {
      let aiPrompt = "";
      
      if (type === "invoice") {
        aiPrompt = `أنت خبير في إنشاء الفواتير المهنية. أنشئ محتوى فاتورة احترافية باللغة العربية:

العميل: ${context.clientName}
القيمة: ${context.value} درهم
الوصف: ${context.description || "خدمات"}
طلب إضافي: ${prompt}

أنشئ JSON كامل للفاتورة يحتوي على:
- invoice_number (مثال: INV-2024-001)
- client_name
- client_email (افترض بناءً على الاسم)
- items (مصفوفة من البنود بـ description, quantity, unit_price)
- payment_terms
- notes (ملاحظات احترافية)
- due_date (بعد 30 يوم من اليوم)

قدم JSON صالح فقط بدون أي نص إضافي.`;

      } else if (type === "project") {
        aiPrompt = `أنت خبير في إدارة المشاريع. أنشئ مشروع احترافي:

اسم المشروع: ${context.clientName}
الميزانية: ${context.value} درهم
الوصف: ${context.description}
تفاصيل إضافية: ${prompt}

أنشئ JSON كامل للمشروع يحتوي على:
- project_name
- project_description (وصف شامل ومهني)
- start_date (اليوم)
- end_date (افترض مدة معقولة)
- budget
- tasks (مصفوفة من 5-8 مهام، كل مهمة لها: title, description, estimated_hours, priority)
- milestones (معالم رئيسية 3-5)
- deliverables (المخرجات المتوقعة)

قدم JSON صالح فقط.`;
      }

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: aiPrompt,
        response_json_schema: type === "invoice" ? {
          type: "object",
          properties: {
            invoice_number: { type: "string" },
            client_name: { type: "string" },
            client_email: { type: "string" },
            items: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  description: { type: "string" },
                  quantity: { type: "number" },
                  unit_price: { type: "number" }
                }
              }
            },
            payment_terms: { type: "string" },
            notes: { type: "string" },
            due_date: { type: "string" }
          }
        } : {
          type: "object",
          properties: {
            project_name: { type: "string" },
            project_description: { type: "string" },
            start_date: { type: "string" },
            end_date: { type: "string" },
            budget: { type: "number" },
            tasks: { type: "array" },
            milestones: { type: "array" },
            deliverables: { type: "array" }
          }
        }
      });

      if (onGenerated) {
        onGenerated(response);
      }

      toast.success("✨ تم إنشاء المحتوى بنجاح!");
      setOpen(false);
      
    } catch (error) {
      console.error("Content generation error:", error);
      toast.error("فشل إنشاء المحتوى");
    } finally {
      setLoading(false);
    }
  };

  const icon = type === "invoice" ? FileText : FolderKanban;
  const Icon = icon;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
          <Sparkles className="w-4 h-4 ml-2" />
          إنشاء تلقائي بالذكاء الاصطناعي
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Wand2 className="w-6 h-6 text-purple-600" />
            {type === "invoice" ? "إنشاء فاتورة تلقائياً" : "إنشاء مشروع تلقائياً"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg">
            <p className="text-sm text-purple-900">
              🤖 الذكاء الاصطناعي سينشئ محتوى احترافي كامل بناءً على المعلومات البسيطة التي تدخلها
            </p>
          </div>

          <div>
            <Label>اسم العميل / المشروع *</Label>
            <Input
              value={context.clientName}
              onChange={(e) => setContext({...context, clientName: e.target.value})}
              placeholder="مثال: شركة الأمل للتقنية"
              className="mt-1"
            />
          </div>

          <div>
            <Label>القيمة / الميزانية (درهم)</Label>
            <Input
              type="number"
              value={context.value}
              onChange={(e) => setContext({...context, value: e.target.value})}
              placeholder="مثال: 50000"
              className="mt-1"
            />
          </div>

          <div>
            <Label>وصف مختصر</Label>
            <Textarea
              value={context.description}
              onChange={(e) => setContext({...context, description: e.target.value})}
              placeholder="مثال: تطوير موقع إلكتروني متكامل"
              rows={3}
              className="mt-1"
            />
          </div>

          <div>
            <Label>تفاصيل إضافية (اختياري)</Label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="أي تفاصيل أخرى تريد إضافتها..."
              rows={2}
              className="mt-1"
            />
          </div>

          <Button
            onClick={generateContent}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                جاري الإنشاء بالذكاء الاصطناعي...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 ml-2" />
                إنشاء المحتوى الآن
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}