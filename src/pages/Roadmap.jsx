import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Circle, Clock, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function Roadmap() {
  const roadmapItems = [
    { id: 1, title: "تعريف النظام", description: "منصة SaaS متعددة الشركات Multi‑Tenant مع RARE", status: "completed" },
    { id: 2, title: "الهدف العام", description: "منصة سحابية قابلة للتوسع مع RARE", status: "completed" },
    { id: 3, title: "المزايا الأساسية", description: "نظام شركات + مستخدمين + AI + RARE", status: "completed" },
    { id: 4, title: "المعمارية الأساسية", description: "Frontend → API → Data → AI → Security", status: "completed" },
    { id: 5, title: "بنية الشركات", description: "companies/{companyId}/data", status: "completed" },
    { id: 6, title: "نظام المستخدمين", description: "userId, role, permissions", status: "completed" },
    { id: 7, title: "نظام الصلاحيات", description: "admin / employee / viewer", status: "completed" },
    { id: 8, title: "قاعدة البيانات", description: "rare_logs, security_events, ai_sessions", status: "completed" },
    { id: 9, title: "بنية API", description: "REST API + Integrations", status: "completed" },
    { id: 10, title: "RARE Assistant", description: "محادثة + صوت + لهجات", status: "completed" },
    { id: 11, title: "RARE Company Brain", description: "تحليل بيانات الشركات", status: "in-progress" },
    { id: 12, title: "RARE Master Brain", description: "مراقبة النظام الكاملة", status: "in-progress" },
    { id: 13, title: "RARE Security Engine", description: "كشف التهديدات والحماية", status: "completed" },
    { id: 14, title: "الواجهة الأمامية", description: "RARE Orb + لوحة AI", status: "completed" },
    { id: 15, title: "لوحة تحكم الشركات", description: "تقارير + فواتير + عقود", status: "completed" },
    { id: 16, title: "لوحة تحكم المنصة", description: "مشاهدة كل الشركات والسجلات", status: "in-progress" },
    { id: 17, title: "نظام الصوت", description: "تسجيل وتحويل كلام لنص", status: "completed" },
    { id: 18, title: "نظام اللهجات", description: "اكتشاف اللهجات العربية", status: "in-progress" },
    { id: 19, title: "النشر", description: "Cloud Deployment", status: "planned" },
    { id: 20, title: "الاختبار", description: "Load Test / Security Test", status: "planned" },
    { id: 21, title: "الإطلاق النهائي", description: "تشغيل المنصّة الكامل", status: "planned" }
  ];

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed": return <CheckCircle className="w-5 h-5 text-green-600" />;
      case "in-progress": return <Clock className="w-5 h-5 text-[#00B4D8] animate-pulse" />;
      default: return <Circle className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "completed": return <Badge className="bg-green-600 text-white">مكتمل ✓</Badge>;
      case "in-progress": return <Badge className="bg-[#00B4D8] text-white">قيد التنفيذ</Badge>;
      default: return <Badge className="bg-slate-400 text-white">مخطط</Badge>;
    }
  };

  const stats = {
    completed: roadmapItems.filter(i => i.status === "completed").length,
    inProgress: roadmapItems.filter(i => i.status === "in-progress").length,
    planned: roadmapItems.filter(i => i.status === "planned").length
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#00B4D8] via-[#0077B6] to-[#1e3a8a] rounded-lg p-8 text-white shadow-lg"
      >
        <div className="flex items-center gap-4 mb-4">
          <Zap className="w-12 h-12" />
          <div>
            <h1 className="text-4xl font-bold">ZIEN + RARE Master Plan</h1>
            <p className="text-lg text-white/90 mt-2">خارطة الطريق الكاملة للمنصة (1-21)</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-2 border-green-200 bg-green-50">
          <CardContent className="p-6">
            <CheckCircle className="w-10 h-10 text-green-600 mb-2" />
            <h3 className="text-3xl font-bold text-green-600">{stats.completed}</h3>
            <p className="text-sm text-gray-700">مكتمل</p>
          </CardContent>
        </Card>

        <Card className="border-2 border-[#00B4D8]/30 bg-cyan-50">
          <CardContent className="p-6">
            <Clock className="w-10 h-10 text-[#00B4D8] mb-2 animate-pulse" />
            <h3 className="text-3xl font-bold text-[#00B4D8]">{stats.inProgress}</h3>
            <p className="text-sm text-gray-700">قيد التنفيذ</p>
          </CardContent>
        </Card>

        <Card className="border-2 border-slate-200 bg-white">
          <CardContent className="p-6">
            <Circle className="w-10 h-10 text-slate-400 mb-2" />
            <h3 className="text-3xl font-bold text-slate-600">{stats.planned}</h3>
            <p className="text-sm text-gray-700">مخطط</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {roadmapItems.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.03 }}
          >
            <Card className={`hover:shadow-lg transition-all ${
              item.status === "completed" ? "border-2 border-green-200 bg-green-50/30" :
              item.status === "in-progress" ? "border-2 border-[#00B4D8]/30 bg-cyan-50/30" :
              "border-slate-200 bg-white"
            }`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    {getStatusIcon(item.status)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg font-bold text-slate-900">
                          {item.id}. {item.title}
                        </span>
                        {getStatusBadge(item.status)}
                      </div>
                      <p className="text-sm text-gray-600">{item.description}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white border-0">
        <CardContent className="p-8 text-center">
          <Zap className="w-16 h-16 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">التقدم الإجمالي</h2>
          <div className="w-full bg-white/20 rounded-full h-4 mb-4">
            <div 
              className="bg-white h-4 rounded-full transition-all duration-500"
              style={{ width: `${(stats.completed / roadmapItems.length) * 100}%` }}
            />
          </div>
          <p className="text-lg">
            {Math.round((stats.completed / roadmapItems.length) * 100)}% مكتمل
          </p>
        </CardContent>
      </Card>
    </div>
  );
}