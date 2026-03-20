import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Search, BookOpen, ExternalLink, ThumbsUp, Eye, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function EnhancedKnowledgeAssistant({ ticket, onArticleSelect }) {
  const [suggestions, setSuggestions] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newArticleSuggestion, setNewArticleSuggestion] = useState(null);

  useEffect(() => {
    if (ticket) {
      loadSuggestions();
      checkForNewArticle();
    }
  }, [ticket]);

  const loadSuggestions = async () => {
    setLoading(true);
    try {
      const articles = await base44.entities.KnowledgeBaseArticle.filter({ 
        is_published: true 
      });

      // AI-based article matching
      const relevanceScores = await base44.integrations.Core.InvokeLLM({
        prompt: `حدد أفضل 3 مقالات معرفية ذات صلة بالتذكرة:

التذكرة: ${ticket.subject} - ${ticket.description}

المقالات المتاحة:
${articles.map((a, i) => `${i}. ${a.title}: ${a.content.substring(0, 150)}...`).join('\n')}

قدم JSON بالشكل: {"matches": [{"index": 0, "relevance": 0.9, "reason": "السبب"}]}`,
        response_json_schema: {
          type: "object",
          properties: {
            matches: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  index: { type: "number" },
                  relevance: { type: "number" },
                  reason: { type: "string" }
                }
              }
            }
          }
        }
      });

      const topArticles = relevanceScores.matches.map(m => ({
        ...articles[m.index],
        relevance: m.relevance,
        reason: m.reason
      }));

      setSuggestions(topArticles);
    } catch (error) {
      console.error('Error loading suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const searchKnowledgeBase = async () => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const articles = await base44.entities.KnowledgeBaseArticle.filter({ 
        is_published: true 
      });

      const filtered = articles.filter(a => 
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.tags?.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
      );

      setSearchResults(filtered);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkForNewArticle = async () => {
    try {
      // Check if this is a common issue
      const similarTickets = await base44.entities.SupportTicket.filter({
        category: ticket.category
      });

      if (similarTickets.length >= 3) {
        const analysis = await base44.integrations.Core.InvokeLLM({
          prompt: `حلل التذاكر المتشابهة التالية وحدد إذا كان يجب إنشاء مقال معرفي:

التذكرة الحالية: ${ticket.subject}

تذاكر مشابهة:
${similarTickets.slice(0, 5).map(t => `- ${t.subject}`).join('\n')}

هل يجب إنشاء مقال؟ إذا نعم، اقترح عنوان ومحتوى أولي.`,
          response_json_schema: {
            type: "object",
            properties: {
              should_create: { type: "boolean" },
              title: { type: "string" },
              content_outline: { type: "string" },
              tags: { type: "array", items: { type: "string" } }
            }
          }
        });

        if (analysis.should_create) {
          setNewArticleSuggestion(analysis);
        }
      }
    } catch (error) {
      console.error('New article check error:', error);
    }
  };

  const createArticle = async (suggestion) => {
    try {
      await base44.entities.KnowledgeBaseArticle.create({
        title: suggestion.title,
        content: suggestion.content_outline,
        category: ticket.category,
        tags: suggestion.tags,
        is_published: false
      });
      
      toast.success('تم إنشاء مسودة المقال');
      setNewArticleSuggestion(null);
    } catch (error) {
      toast.error('فشل إنشاء المقال');
    }
  };

  const viewArticle = async (articleId) => {
    await base44.entities.KnowledgeBaseArticle.update(articleId, {
      view_count: (suggestions.find(s => s.id === articleId)?.view_count || 0) + 1
    });
    onArticleSelect?.(articleId);
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <Card className="border-2 border-blue-200">
        <CardContent className="p-4">
          <div className="flex gap-2">
            <Input
              placeholder="ابحث في قاعدة المعرفة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && searchKnowledgeBase()}
            />
            <Button onClick={searchKnowledgeBase} disabled={loading}>
              <Search className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* AI Suggestions */}
      <Card className="border-2 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="w-5 h-5 text-purple-600" />
            مقالات مقترحة (AI)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-4">
              <Sparkles className="w-8 h-8 text-purple-600 animate-spin mx-auto mb-2" />
              <p className="text-sm text-gray-600">جاري البحث...</p>
            </div>
          ) : (
            <div className="space-y-3">
              {suggestions.map((article, index) => (
                <motion.div
                  key={article.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 bg-purple-50 rounded-lg border border-purple-200 hover:border-purple-400 transition-all"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">{article.title}</h4>
                      <p className="text-xs text-gray-600 mb-2 line-clamp-2">{article.content}</p>
                    </div>
                    <Badge className="bg-purple-100 text-purple-700">
                      {(article.relevance * 100).toFixed(0)}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {article.view_count || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="w-3 h-3" />
                        {article.helpful_count || 0}
                      </span>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => viewArticle(article.id)}>
                      <ExternalLink className="w-3 h-3 ml-1" />
                      عرض
                    </Button>
                  </div>
                  {article.reason && (
                    <p className="text-xs text-purple-600 mt-2 italic">💡 {article.reason}</p>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <Card className="border-2 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Search className="w-5 h-5 text-blue-600" />
              نتائج البحث ({searchResults.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {searchResults.map(article => (
                <div key={article.id} className="p-3 bg-blue-50 rounded-lg flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">{article.title}</p>
                    <div className="flex gap-1 mt-1">
                      {article.tags?.slice(0, 3).map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => viewArticle(article.id)}>
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* New Article Suggestion */}
      {newArticleSuggestion && (
        <Card className="border-2 border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Plus className="w-5 h-5 text-green-600" />
              اقتراح مقال جديد
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-700 mb-2">
                🤖 لاحظت تكرار هذا السؤال. هل تريد إنشاء مقال معرفي؟
              </p>
              <p className="font-semibold text-gray-900 mb-2">{newArticleSuggestion.title}</p>
              <p className="text-xs text-gray-600 mb-3">{newArticleSuggestion.content_outline}</p>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => createArticle(newArticleSuggestion)} className="bg-green-600">
                  <Plus className="w-4 h-4 ml-1" />
                  إنشاء مقال
                </Button>
                <Button size="sm" variant="outline" onClick={() => setNewArticleSuggestion(null)}>
                  تجاهل
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}