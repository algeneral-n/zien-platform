import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Search, Video, FileText, HelpCircle, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";

export default function HelpCenter() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: articles = [] } = useQuery({
    queryKey: ['kb_articles'],
    queryFn: () => base44.entities.KnowledgeBaseArticle.filter({ is_published: true })
  });

  const faqs = [
    {
      question: "كيف أنشئ فاتورة جديدة؟",
      answer: "انتقل إلى صفحة الفواتير، اضغط 'فاتورة جديدة'، املأ البيانات، ثم احفظ أو أرسل مباشرة."
    },
    {
      question: "كيف أدعو أعضاء الفريق؟",
      answer: "من صفحة الشركة، اختر 'دعوة مستخدم'، أدخل البريد الإلكتروني والصلاحيات."
    },
    {
      question: "كيف أستخدم المساعد الذكي RARE؟",
      answer: "اضغط على الأيقونة العائمة في الأسفل، تحدث أو اكتب سؤالك، سيجيبك RARE فوراً."
    },
    {
      question: "كيف أتتبع المدفوعات؟",
      answer: "من صفحة المدفوعات، يمكنك تسجيل دفعة جديدة، ربطها بفاتورة، ومتابعة حالتها."
    },
    {
      question: "هل يدعم النظام عدة لغات؟",
      answer: "نعم، يدعم النظام 10 لغات بما فيها العربية والإنجليزية. غير اللغة من الإعدادات."
    }
  ];

  const tutorials = [
    {
      title: "دليل البداية السريعة",
      duration: "5 دقائق",
      category: "البداية",
      icon: Video,
      link: "#"
    },
    {
      title: "إدارة الفواتير والعقود",
      duration: "10 دقائق",
      category: "المالية",
      icon: FileText,
      link: "#"
    },
    {
      title: "استخدام RARE AI بفعالية",
      duration: "7 دقائق",
      category: "الذكاء الاصطناعي",
      icon: Video,
      link: "#"
    },
    {
      title: "إعداد التكاملات",
      duration: "8 دقائق",
      category: "التكاملات",
      icon: FileText,
      link: "#"
    }
  ];

  const filteredArticles = articles.filter(article =>
    article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    article.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredFaqs = faqs.filter(faq =>
    faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-500 to-cyan-600 rounded-3xl p-8 text-white shadow-2xl"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
            <HelpCircle className="w-10 h-10 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold mb-2">مركز المساعدة</h1>
            <p className="text-lg text-white/90">كل ما تحتاجه للنجاح مع ZIEN</p>
          </div>
        </div>
      </motion.div>

      {/* Search */}
      <Card>
        <CardContent className="py-4">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث في الأسئلة الشائعة والمقالات..."
              className="pr-12 text-lg"
            />
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="faq" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="faq">الأسئلة الشائعة</TabsTrigger>
          <TabsTrigger value="tutorials">دروس تعليمية</TabsTrigger>
          <TabsTrigger value="articles">المقالات</TabsTrigger>
        </TabsList>

        <TabsContent value="faq" className="space-y-4">
          {filteredFaqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <h3 className="font-bold text-lg text-gray-900 mb-3 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-blue-600" />
                    {faq.question}
                  </h3>
                  <p className="text-gray-700">{faq.answer}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </TabsContent>

        <TabsContent value="tutorials" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tutorials.map((tutorial, index) => {
              const Icon = tutorial.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="hover:shadow-xl transition-all cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                          <Icon className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg mb-2">{tutorial.title}</h3>
                          <div className="flex items-center gap-3">
                            <Badge variant="outline">{tutorial.category}</Badge>
                            <span className="text-sm text-gray-500">{tutorial.duration}</span>
                          </div>
                        </div>
                        <ExternalLink className="w-5 h-5 text-gray-400" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="articles" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredArticles.map((article, index) => (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <Badge className="mb-3">{article.category}</Badge>
                    <h3 className="font-bold text-lg mb-2">{article.title}</h3>
                    <p className="text-sm text-gray-600 line-clamp-3">{article.content}</p>
                    <p className="text-xs text-gray-500 mt-3">
                      {article.view_count} مشاهدة
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}