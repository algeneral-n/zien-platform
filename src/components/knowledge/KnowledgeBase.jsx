import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, FileText, Link, Sparkles, Upload, Brain, BookOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function KnowledgeBase() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [indexedDocs, setIndexedDocs] = useState(0);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const docs = await base44.entities.KnowledgeDocument.list();
      setIndexedDocs(docs.length);
    } catch (error) {
      console.error('Load stats error:', error);
    }
  };

  const searchKnowledge = async () => {
    if (!query.trim()) return;

    setLoading(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت محرك بحث ذكي في قاعدة معرفة منصة ZIEN.
        
استعلام المستخدم: "${query}"

ابحث في قاعدة المعرفة وقدم:
1. إجابة مباشرة ودقيقة
2. مقتطفات من التوثيق ذات الصلة
3. روابط للموارد المفيدة

قدم النتائج بشكل واضح ومنظم بالعربية.`,
        add_context_from_internet: false
      });

      setResults([{
        type: 'answer',
        title: 'إجابة مباشرة',
        content: response,
        relevance: 100
      }]);

      // Search indexed documents
      const docs = await base44.entities.KnowledgeDocument.list();
      const matchedDocs = docs.filter(doc => 
        doc.title.toLowerCase().includes(query.toLowerCase()) ||
        doc.content.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 5);

      if (matchedDocs.length > 0) {
        setResults(prev => [...prev, ...matchedDocs.map(doc => ({
          type: 'document',
          title: doc.title,
          content: doc.content.substring(0, 200) + '...',
          category: doc.category,
          url: doc.url,
          relevance: 85
        }))]);
      }
    } catch (error) {
      console.error('Search error:', error);
      setResults([{
        type: 'error',
        title: 'خطأ في البحث',
        content: 'حدث خطأ أثناء البحث. حاول مرة أخرى.'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    for (const file of files) {
      try {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        
        const extractedContent = await base44.integrations.Core.InvokeLLM({
          prompt: `استخرج النص الكامل من هذا الملف واجعله قابلاً للبحث`,
          file_urls: [file_url]
        });

        await base44.entities.KnowledgeDocument.create({
          title: file.name,
          content: extractedContent,
          category: 'uploaded',
          file_url: file_url,
          indexed_date: new Date().toISOString()
        });

        loadStats();
      } catch (error) {
        console.error('Upload error:', error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl">قاعدة المعرفة الذكية</CardTitle>
                <p className="text-sm text-gray-600 mt-1">اسأل أي سؤال واحصل على إجابات فورية</p>
              </div>
            </div>
            <Badge className="bg-purple-100 text-purple-700">
              <BookOpen className="w-4 h-4 ml-1" />
              {indexedDocs} مستند مفهرس
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          <div className="flex gap-3 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && searchKnowledge()}
                placeholder="اسأل أي سؤال عن المنصة..."
                className="pr-10 h-12"
              />
            </div>
            <Button 
              onClick={searchKnowledge} 
              disabled={loading}
              className="bg-gradient-to-r from-purple-500 to-pink-600 h-12 px-6"
            >
              {loading ? 'جاري البحث...' : 'بحث'}
            </Button>
            <input
              type="file"
              id="kb-upload"
              multiple
              accept=".pdf,.docx,.txt,.md"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button
              onClick={() => document.getElementById('kb-upload').click()}
              variant="outline"
              className="h-12"
            >
              <Upload className="w-4 h-4 ml-2" />
              رفع
            </Button>
          </div>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {results.map((result, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Card className={`${
                      result.type === 'answer' 
                        ? 'bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-300' 
                        : 'bg-white'
                    }`}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center flex-shrink-0">
                            {result.type === 'answer' && <Sparkles className="w-5 h-5 text-white" />}
                            {result.type === 'document' && <FileText className="w-5 h-5 text-white" />}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-bold text-gray-900">{result.title}</h4>
                              {result.relevance && (
                                <Badge variant="outline" className="text-xs">
                                  {result.relevance}% ذو صلة
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">{result.content}</p>
                            {result.url && (
                              <Button
                                variant="link"
                                className="p-0 h-auto mt-2"
                                onClick={() => window.open(result.url, '_blank')}
                              >
                                <Link className="w-3 h-3 ml-1" />
                                عرض المصدر الكامل
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </div>
  );
}