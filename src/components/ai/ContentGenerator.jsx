import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { 
  FileText, 
  Mail, 
  MessageSquare, 
  Sparkles,
  Copy,
  Download,
  RefreshCw
} from "lucide-react";
import ReactMarkdown from 'react-markdown';

export default function ContentGenerator() {
  const [contentType, setContentType] = useState("email");
  const [prompt, setPrompt] = useState("");
  const [generated, setGenerated] = useState("");
  const [loading, setLoading] = useState(false);

  const contentTypes = [
    { value: "email", label: "بريد إلكتروني", icon: Mail, prompt: "اكتب بريد إلكتروني احترافي..." },
    { value: "report", label: "تقرير", icon: FileText, prompt: "اكتب تقرير عن..." },
    { value: "social", label: "منشور اجتماعي", icon: MessageSquare, prompt: "اكتب منشور لمواقع التواصل..." },
    { value: "proposal", label: "عرض تجاري", icon: FileText, prompt: "اكتب عرض تجاري لـ..." },
  ];

  const selectedType = contentTypes.find(t => t.value === contentType);

  const generateContent = async () => {
    if (!prompt.trim()) return;
    
    setLoading(true);
    try {
      const systemPrompts = {
        email: "أنت كاتب محترف للبريد الإلكتروني. اكتب بريد إلكتروني احترافي ومهذب.",
        report: "أنت محلل أعمال خبير. اكتب تقرير مفصل واحترافي.",
        social: "أنت خبير في التسويق عبر وسائل التواصل. اكتب محتوى جذاب ومشوق.",
        proposal: "أنت مستشار أعمال محترف. اكتب عرض تجاري مقنع ومهني."
      };

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `${systemPrompts[contentType]}\n\nالطلب: ${prompt}\n\nاكتب المحتوى باللغة العربية بشكل احترافي ومنظم.`
      });

      setGenerated(response);
    } catch (error) {
      console.error("Error generating content:", error);
      alert("حدث خطأ في توليد المحتوى");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generated);
    alert("تم النسخ!");
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-purple-600 to-indigo-600 text-white border-2 border-blue-400">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Sparkles className="w-6 h-6" />
            مولد المحتوى بالذكاء الاصطناعي
          </CardTitle>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card className="border-2 border-blue-400">
          <CardContent className="p-6 space-y-4">
            <div>
              <label className="text-sm font-semibold mb-2 block">نوع المحتوى</label>
              <Select value={contentType} onValueChange={setContentType}>
                <SelectTrigger className="border-2 border-blue-400">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {contentTypes.map(type => {
                    const Icon = type.icon;
                    return (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          {type.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold mb-2 block">الموضوع / الفكرة</label>
              <Textarea
                placeholder={selectedType?.prompt}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={6}
                className="resize-none border-2 border-blue-400"
              />
            </div>

            <Button
              onClick={generateContent}
              disabled={loading || !prompt.trim()}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 border-2 border-blue-400"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 ml-2 animate-spin" />
                  جاري التوليد...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 ml-2" />
                  توليد المحتوى
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Output Section */}
        <Card className="border-2 border-blue-400">
          <CardContent className="p-6">
            {generated ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Badge className="bg-green-500 text-white">تم التوليد ✓</Badge>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={copyToClipboard}
                      className="border-2 border-blue-400"
                    >
                      <Copy className="w-4 h-4 ml-1" />
                      نسخ
                    </Button>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4 border-2 border-gray-200 max-h-96 overflow-y-auto">
                  <ReactMarkdown className="prose prose-sm max-w-none text-gray-800">
                    {generated}
                  </ReactMarkdown>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                <FileText className="w-16 h-16 mb-3" />
                <p className="text-center">المحتوى المولد سيظهر هنا</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}