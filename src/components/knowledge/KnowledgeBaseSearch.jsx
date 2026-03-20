import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, BookOpen, ThumbsUp, ExternalLink, Sparkles, TrendingUp, FileText, Lightbulb } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import KnowledgeBaseService from "./KnowledgeBaseService";

export default function KnowledgeBaseSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [answer, setAnswer] = useState("");
  const [confidence, setConfidence] = useState(0);
  const [searching, setSearching] = useState(false);
  const [popularDocs, setPopularDocs] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categories = [
    { value: "all", label: "الكل", icon: BookOpen },
    { value: "user_guide", label: "دليل المستخدم", icon: BookOpen },
    { value: "tutorial", label: "دروس تعليمية", icon: Lightbulb },
    { value: "faq", label: "أسئلة شائعة", icon: FileText },
    { value: "troubleshooting", label: "حل المشاكل", icon: Sparkles },
    { value: "best_practices", label: "أفضل الممارسات", icon: TrendingUp }
  ];

  useEffect(() => {
    loadPopularDocs();
  }, []);

  const loadPopularDocs = async () => {
    const result = await KnowledgeBaseService.getPopular(5);
    if (result.success) {
      setPopularDocs(result.documents);
    }
  };

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;

    setSearching(true);
    const result = await KnowledgeBaseService.search(query, {
      category: selectedCategory !== "all" ? selectedCategory : undefined
    });

    if (result.success) {
      setResults(result.results);
      setAnswer(result.answer);
      setConfidence(result.confidence || 0);
    }
    setSearching(false);
  };

  const markHelpful = async (docId) => {
    await KnowledgeBaseService.markHelpful(docId);
    // Refresh results
    if (results.length > 0) {
      const updatedResults = results.map(r => 
        r.id === docId ? {...r, helpful_count: (r.helpful_count || 0) + 1} : r
      );
      setResults(updatedResults);
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      user_guide: "bg-blue-100 text-blue-700",
      tutorial: "bg-purple-100 text-purple-700",
      faq: "bg-green-100 text-green-700",
      troubleshooting: "bg-orange-100 text-orange-700",
      best_practices: "bg-cyan-100 text-cyan-700",
      feature: "bg-pink-100 text-pink-700"
    };
    return colors[category] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <Card className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-white border-0 shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <BookOpen className="w-7 h-7" />
            </div>
            <div>
              <CardTitle className="text-2xl">قاعدة المعرفة الذكية</CardTitle>
              <p className="text-white/90 text-sm">ابحث عن أي معلومة واحصل على إجابات فورية</p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Search Box */}
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex gap-3">
              <Input
                placeholder="اسأل أي سؤال... مثل: كيف أنشئ فاتورة؟"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 h-12 text-lg"
              />
              <Button 
                type="submit" 
                disabled={searching || !query.trim()}
                className="bg-gradient-to-r from-purple-600 to-pink-600 h-12 px-8"
              >
                {searching ? (
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                ) : (
                  <>
                    <Search className="w-5 h-5 ml-2" />
                    بحث
                  </>
                )}
              </Button>
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const Icon = cat.icon;
                return (
                  <Button
                    key={cat.value}
                    type="button"
                    variant={selectedCategory === cat.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(cat.value)}
                    className={selectedCategory === cat.value ? "bg-purple-600" : ""}
                  >
                    <Icon className="w-4 h-4 ml-1" />
                    {cat.label}
                  </Button>
                );
              })}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* AI Answer */}
      <AnimatePresence>
        {answer && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="bg-gradient-to-r from-cyan-50 to-blue-50 border-2 border-cyan-200">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-gray-900 mb-2">إجابة RARE AI</h3>
                    <p className="text-gray-700 leading-relaxed mb-3">{answer}</p>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-cyan-100 text-cyan-700">
                        دقة {confidence}%
                      </Badge>
                      {confidence > 80 && (
                        <span className="text-sm text-gray-600">✓ إجابة موثوقة</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Results */}
      {results.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-900">مستندات ذات صلة ({results.length})</h3>
          {results.map((doc, index) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-gray-900 mb-2">{doc.title}</h4>
                      <p className="text-sm text-gray-600 mb-3">
                        {doc.metadata?.summary || doc.content.substring(0, 200)}...
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge className={getCategoryColor(doc.category)}>
                        {doc.category}
                      </Badge>
                      {doc.tags?.slice(0, 3).map((tag, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      <span className="text-xs text-gray-500">
                        {doc.views_count || 0} مشاهدة
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markHelpful(doc.id)}
                      >
                        <ThumbsUp className="w-4 h-4 ml-1" />
                        {doc.helpful_count || 0}
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => window.open(`/knowledge/${doc.id}`, '_blank')}
                      >
                        <ExternalLink className="w-4 h-4 ml-1" />
                        عرض
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Popular Documents */}
      {results.length === 0 && popularDocs.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            المستندات الأكثر شعبية
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {popularDocs.map((doc) => (
              <Card key={doc.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <h4 className="font-bold text-gray-900 mb-2">{doc.title}</h4>
                  <div className="flex items-center justify-between">
                    <Badge className={getCategoryColor(doc.category)}>
                      {doc.category}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {doc.views_count} مشاهدة
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}