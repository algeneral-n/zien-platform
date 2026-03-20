import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BookOpen, Search, ThumbsUp, Eye, Plus, Edit, Trash2,
  Brain, Sparkles, FileText, HelpCircle, MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function KnowledgeBaseManager({ user }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [aiSearching, setAiSearching] = useState(false);
  const [aiResults, setAiResults] = useState(null);

  const queryClient = useQueryClient();

  const { data: articles = [] } = useQuery({
    queryKey: ['knowledge_articles'],
    queryFn: () => base44.entities.KnowledgeBaseArticle.filter({ is_published: true })
  });

  const categories = [
    { id: "all", label: "الكل", icon: BookOpen },
    { id: "getting_started", label: "البداية", icon: Sparkles },
    { id: "features", label: "الميزات", icon: FileText },
    { id: "troubleshooting", label: "حل المشاكل", icon: HelpCircle },
    { id: "best_practices", label: "أفضل الممارسات", icon: ThumbsUp },
    { id: "api_docs", label: "API", icon: Brain },
    { id: "tutorials", label: "دروس", icon: MessageSquare },
    { id: "faq", label: "أسئلة شائعة", icon: HelpCircle }
  ];

  const handleAISearch = async (query) => {
    if (!query.trim()) return;

    setAiSearching(true);
    try {
      // Track analytics
      await base44.entities.AnalyticsEvent.create({
        user_email: user.email,
        event_type: "knowledge_base_search",
        event_name: query,
        metadata: { query }
      });

      // Use LLM to search and understand the query
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت خبير في قاعدة المعرفة. المستخدم يسأل: "${query}"
        
قاعدة المعرفة المتاحة:
${articles.map(a => `- ${a.title}: ${a.content.substring(0, 200)}...`).join('\n')}

قدم:
1. فهم السؤال وما يبحث عنه المستخدم
2. أفضل 3 مقالات ذات صلة (بالعنوان والسبب)
3. إجابة مباشرة ومختصرة على السؤال
4. روابط إضافية مفيدة`,
        response_json_schema: {
          type: "object",
          properties: {
            understanding: { type: "string" },
            relevant_articles: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  reason: { type: "string" }
                }
              }
            },
            direct_answer: { type: "string" },
            next_steps: { type: "array", items: { type: "string" } }
          }
        }
      });

      setAiResults(response);
    } catch (error) {
      console.error("AI search error:", error);
      toast.error("حدث خطأ في البحث");
    } finally {
      setAiSearching(false);
    }
  };

  const trackView = async (articleId) => {
    try {
      const article = articles.find(a => a.id === articleId);
      if (article) {
        await base44.entities.KnowledgeBaseArticle.update(articleId, {
          view_count: (article.view_count || 0) + 1
        });
        queryClient.invalidateQueries(['knowledge_articles']);
      }
    } catch (error) {
      console.error("Track view error:", error);
    }
  };

  const markHelpful = async (articleId) => {
    try {
      const article = articles.find(a => a.id === articleId);
      if (article) {
        await base44.entities.KnowledgeBaseArticle.update(articleId, {
          helpful_count: (article.helpful_count || 0) + 1
        });
        queryClient.invalidateQueries(['knowledge_articles']);
        toast.success("شكراً لتقييمك!");
      }
    } catch (error) {
      console.error("Mark helpful error:", error);
    }
  };

  const filteredArticles = articles.filter(article => {
    const matchesCategory = selectedCategory === "all" || article.category === selectedCategory;
    const matchesSearch = !searchQuery || 
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* AI Search Bar */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Brain className="w-8 h-8 text-purple-600" />
            <div>
              <h3 className="font-bold text-lg">🤖 ابحث بالذكاء الاصطناعي</h3>
              <p className="text-sm text-gray-600">اسأل أي سؤال وسأساعدك في إيجاد الإجابة</p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Input
              placeholder="مثال: كيف أنشئ فاتورة احترافية؟"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAISearch(searchQuery)}
              className="flex-1"
            />
            <Button
              onClick={() => handleAISearch(searchQuery)}
              disabled={aiSearching}
              className="bg-gradient-to-r from-purple-600 to-blue-600"
            >
              {aiSearching ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin">⚡</span>
                  يبحث...
                </span>
              ) : (
                <><Search className="w-4 h-4 ml-2" /> بحث ذكي</>
              )}
            </Button>
          </div>

          {/* AI Results */}
          <AnimatePresence>
            {aiResults && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-4 space-y-3"
              >
                <div className="p-4 bg-white rounded-lg border border-purple-200">
                  <p className="text-sm text-gray-600 mb-2">💡 فهم السؤال:</p>
                  <p className="text-sm">{aiResults.understanding}</p>
                </div>

                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm font-bold text-green-900 mb-2">✅ الإجابة المباشرة:</p>
                  <p className="text-sm text-green-800">{aiResults.direct_answer}</p>
                </div>

                {aiResults.relevant_articles?.length > 0 && (
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm font-bold text-blue-900 mb-3">📚 مقالات ذات صلة:</p>
                    <div className="space-y-2">
                      {aiResults.relevant_articles.map((article, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="text-blue-600 font-bold">{idx + 1}.</span>
                          <div>
                            <p className="font-semibold text-sm">{article.title}</p>
                            <p className="text-xs text-gray-600">{article.reason}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {aiResults.next_steps?.length > 0 && (
                  <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <p className="text-sm font-bold text-orange-900 mb-2">🎯 الخطوات التالية:</p>
                    <ul className="space-y-1">
                      {aiResults.next_steps.map((step, idx) => (
                        <li key={idx} className="text-sm text-orange-800 flex items-center gap-2">
                          <span>•</span>
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map(cat => {
          const Icon = cat.icon;
          return (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(cat.id)}
              className={selectedCategory === cat.id ? "bg-gradient-to-r from-blue-600 to-cyan-600" : ""}
            >
              <Icon className="w-4 h-4 ml-1" />
              {cat.label}
            </Button>
          );
        })}
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredArticles.map((article, idx) => (
          <motion.div
            key={article.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">{article.title}</CardTitle>
                  <Badge className="bg-blue-100 text-blue-700 text-xs">
                    {categories.find(c => c.id === article.category)?.label || article.category}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                  {article.content.substring(0, 150)}...
                </p>

                <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {article.view_count || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <ThumbsUp className="w-3 h-3" />
                    {article.helpful_count || 0}
                  </span>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setSelectedArticle(article);
                      trackView(article.id);
                    }}
                  >
                    <BookOpen className="w-4 h-4 ml-1" />
                    اقرأ
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => markHelpful(article.id)}
                  >
                    <ThumbsUp className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {filteredArticles.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">لا توجد مقالات</p>
        </div>
      )}

      {/* Article Detail Dialog */}
      {selectedArticle && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[80vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold">{selectedArticle.title}</h2>
              <Button variant="ghost" onClick={() => setSelectedArticle(null)}>✕</Button>
            </div>
            
            <div className="p-6">
              <div className="prose max-w-none">
                <p className="whitespace-pre-wrap">{selectedArticle.content}</p>
              </div>

              {selectedArticle.tags?.length > 0 && (
                <div className="mt-6 flex gap-2 flex-wrap">
                  {selectedArticle.tags.map((tag, idx) => (
                    <Badge key={idx} variant="outline">{tag}</Badge>
                  ))}
                </div>
              )}

              <div className="mt-6 pt-6 border-t">
                <p className="text-sm text-gray-600 mb-3">هل كانت هذه المقالة مفيدة؟</p>
                <Button
                  onClick={() => {
                    markHelpful(selectedArticle.id);
                    setSelectedArticle(null);
                  }}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <ThumbsUp className="w-4 h-4 ml-2" />
                  نعم، كانت مفيدة
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}