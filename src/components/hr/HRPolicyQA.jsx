import React, { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";
import { FileText, Upload, Send, Loader2, Search, BookOpen, MessageSquare, X } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function HRPolicyQA({ companyId, isManager = false }) {
  const [policies, setPolicies] = useState([]);
  const [uploadedDocs, setUploadedDocs] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const messagesEndRef = useRef(null);

  React.useEffect(() => {
    loadPolicies();
    
    // Welcome message
    setMessages([{
      role: 'assistant',
      content: 'مرحباً! أنا مساعدك لفهم سياسات الموارد البشرية. اسألني أي سؤال عن السياسات، القوانين، أو الإجراءات.',
      timestamp: new Date()
    }]);
  }, [companyId]);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadPolicies = async () => {
    try {
      const policiesData = await base44.entities.HRPolicy.filter({ 
        company_id: companyId,
        status: 'active'
      });
      setPolicies(policiesData);
    } catch (error) {
      console.error('Load policies error:', error);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      // Upload file
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      // Extract policy content using AI
      const extracted = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url: file_url,
        json_schema: {
          type: "object",
          properties: {
            policy_title: { type: "string" },
            category: { type: "string" },
            content: { type: "string" },
            effective_date: { type: "string" },
            version: { type: "string" }
          }
        }
      });

      if (extracted.status === "success" && extracted.output) {
        // Save policy to database
        await base44.entities.HRPolicy.create({
          company_id: companyId,
          policy_title: extracted.output.policy_title || file.name,
          category: extracted.output.category || 'other',
          content: extracted.output.content,
          effective_date: extracted.output.effective_date || new Date().toISOString().split('T')[0],
          document_url: file_url,
          status: 'active',
          version: extracted.output.version || '1.0'
        });

        await loadPolicies();
        toast.success('✅ تم رفع وتحليل السياسة بنجاح');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('فشل رفع الملف');
    } finally {
      setUploading(false);
    }
  };

  const handleAskQuestion = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    const question = input;
    setInput("");
    setLoading(true);

    try {
      // Build comprehensive policy knowledge base
      const policyKnowledge = policies.map(p => `
====================================
عنوان السياسة: ${p.policy_title}
الفئة: ${p.category}
تاريخ السريان: ${p.effective_date || 'غير محدد'}
الإصدار: ${p.version || '1.0'}
====================================
المحتوى:
${p.content}
====================================
`).join('\n\n');

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت خبير في سياسات الموارد البشرية. لديك قاعدة معرفة شاملة بجميع سياسات الشركة:

${policyKnowledge}

السؤال من الموظف: ${question}

قدم إجابة شاملة ودقيقة باللغة العربية:

1. الإجابة المباشرة على السؤال
2. استشهد بالسياسة المحددة ورقم الإصدار
3. اقتبس النص الأصلي من السياسة ذات الصلة
4. إذا كان السؤال يتعلق بعدة سياسات، اذكر جميع السياسات ذات الصلة
5. قدم أمثلة عملية إن أمكن
6. إذا لم تجد إجابة واضحة في السياسات، أشر لذلك واقترح الأفضل مهنياً

استخدم تنسيق واضح مع النقاط والترقيم.`,
        add_context_from_internet: false
      });

      const assistantMessage = {
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        citations: policies
          .filter(p => response.includes(p.policy_title))
          .map(p => p.policy_title)
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Q&A error:', error);
      toast.error('حدث خطأ في المعالجة');
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'عذراً، حدث خطأ في معالجة سؤالك. يرجى المحاولة مرة أخرى.',
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const filteredPolicies = policies.filter(p => {
    const matchesSearch = searchTerm === "" || 
      p.policy_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.content?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const categories = [...new Set(policies.map(p => p.category))];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Policies Library */}
      <div className="lg:col-span-1 space-y-4">
        <Card className="border-2 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              مكتبة السياسات ({policies.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Upload for Managers */}
            {isManager && (
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-4 border-2 border-dashed border-blue-300">
                <input
                  type="file"
                  accept=".pdf,.docx,.doc"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="policy-upload"
                  disabled={uploading}
                />
                <label htmlFor="policy-upload">
                  <Button
                    type="button"
                    disabled={uploading}
                    className="w-full bg-blue-600"
                    onClick={() => document.getElementById('policy-upload').click()}
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                        جاري الرفع...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 ml-2" />
                        رفع سياسة جديدة
                      </>
                    )}
                  </Button>
                </label>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  PDF, DOCX - سيتم تحليلها تلقائياً
                </p>
              </div>
            )}

            {/* Search & Filter */}
            <div className="space-y-2">
              <Input
                placeholder="بحث في السياسات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
              
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="all">جميع الفئات</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Policies List */}
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {filteredPolicies.map((policy, idx) => (
                <motion.div
                  key={policy.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white border border-gray-200 rounded-lg p-3 hover:border-blue-400 transition-all cursor-pointer"
                  onClick={() => {
                    setInput(`ما هي تفاصيل سياسة "${policy.policy_title}"؟`);
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm text-gray-900">{policy.policy_title}</h4>
                      <p className="text-xs text-gray-500 mt-1">
                        {policy.effective_date ? new Date(policy.effective_date).toLocaleDateString('ar-SA') : ''}
                      </p>
                    </div>
                    <Badge className="bg-blue-100 text-blue-700 text-xs">
                      {policy.category}
                    </Badge>
                  </div>
                  {policy.version && (
                    <Badge variant="outline" className="text-xs mt-2">
                      v{policy.version}
                    </Badge>
                  )}
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Q&A Chat Interface */}
      <div className="lg:col-span-2">
        <Card className="border-2 border-purple-200">
          <CardHeader className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-6 h-6" />
              اسأل عن السياسات
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {/* Messages */}
            <div className="h-[500px] overflow-y-auto p-4 space-y-4 bg-gray-50">
              <AnimatePresence>
                {messages.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] rounded-2xl p-4 ${
                      msg.role === 'user' 
                        ? 'bg-purple-600 text-white' 
                        : 'bg-white border border-gray-200 shadow-md'
                    }`}>
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                      
                      {msg.citations?.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-300">
                          <p className="text-xs font-semibold mb-2">📚 السياسات المرجعية:</p>
                          {msg.citations.map((citation, i) => (
                            <Badge key={i} variant="outline" className="text-xs mr-1 mb-1">
                              {citation}
                            </Badge>
                          ))}
                        </div>
                      )}
                      
                      <p className={`text-xs mt-2 ${msg.role === 'user' ? 'text-purple-100' : 'text-gray-500'}`}>
                        {msg.timestamp.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </motion.div>
                ))}
                {loading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-start"
                  >
                    <div className="bg-white border border-gray-200 rounded-2xl p-4">
                      <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            {/* Suggested Questions */}
            <div className="p-3 border-t bg-blue-50">
              <p className="text-xs text-gray-600 mb-2">💡 أسئلة شائعة:</p>
              <div className="flex flex-wrap gap-2">
                {[
                  'ما هي سياسة الإجازات السنوية؟',
                  'كيف أطلب إجازة مرضية؟',
                  'ما هي ساعات العمل الرسمية؟',
                  'ما هي سياسة العمل عن بعد؟'
                ].map((q, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setInput(q);
                      setTimeout(handleAskQuestion, 100);
                    }}
                    className="text-xs bg-white hover:bg-blue-100"
                  >
                    {q}
                  </Button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="p-4 border-t bg-white">
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAskQuestion()}
                  placeholder="اسأل أي سؤال عن السياسات..."
                  className="flex-1"
                  disabled={loading}
                />
                <Button 
                  onClick={handleAskQuestion} 
                  disabled={loading || !input.trim()}
                  className="bg-purple-600"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}