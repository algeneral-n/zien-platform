import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, 
  TrendingUp, 
  AlertTriangle, 
  Lightbulb, 
  Download,
  RefreshCw,
  BarChart3,
  PieChart,
  FileText,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AIPoweredReporting() {
  const [generating, setGenerating] = useState(false);
  const [report, setReport] = useState(null);
  const [customPrompt, setCustomPrompt] = useState("");

  const { data: invoices } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list(),
    initialData: []
  });

  const { data: payments } = useQuery({
    queryKey: ['payments'],
    queryFn: () => base44.entities.Payment.list(),
    initialData: []
  });

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const reportTypes = [
    {
      id: "financial",
      title: "تقرير مالي شامل",
      description: "تحليل الإيرادات والمصروفات والتدفق النقدي",
      icon: BarChart3,
      color: "from-green-500 to-emerald-600",
      prompt: "قم بتحليل مالي شامل للبيانات التالية وأعطني رؤى استراتيجية"
    },
    {
      id: "performance",
      name: "تحليل الأداء",
      description: "مقارنة الأداء والاتجاهات الزمنية",
      icon: TrendingUp,
      color: "from-blue-500 to-cyan-600",
      prompt: "قم بتحليل أداء الشركات والفواتير وأعطني توصيات للتحسين"
    },
    {
      id: "risks",
      title: "تقييم المخاطر",
      description: "كشف المخاطر المالية والتشغيلية",
      icon: AlertTriangle,
      color: "from-red-500 to-orange-600",
      prompt: "قم بتحليل المخاطر المحتملة في البيانات المالية وأعطني استراتيجيات للتخفيف منها"
    },
    {
      id: "insights",
      title: "رؤى ذكية",
      description: "اكتشافات واقتراحات مدعومة بـ AI",
      icon: Lightbulb,
      color: "from-purple-500 to-pink-600",
      prompt: "استخرج رؤى ذكية واكتشافات غير واضحة من البيانات المالية"
    }
  ];

  const generateReport = async (reportType) => {
    setGenerating(true);
    setReport(null);

    try {
      // Prepare context data
      const contextData = {
        totalInvoices: invoices.length,
        totalRevenue: payments
          .filter(p => p.status === "مكتمل")
          .reduce((sum, p) => sum + (p.amount || 0), 0),
        pendingInvoices: invoices.filter(i => i.status === "معلقة").length,
        overdueInvoices: invoices.filter(i => i.status === "متأخرة").length,
        totalCompanies: companies.length,
        avgInvoiceValue: invoices.length > 0 
          ? invoices.reduce((sum, i) => sum + (i.total_amount || 0), 0) / invoices.length 
          : 0,
        monthlyRevenue: calculateMonthlyRevenue(),
        topClients: getTopClients()
      };

      const selectedType = reportTypes.find(t => t.id === reportType);
      
      const prompt = `${selectedType.prompt}

البيانات:
- عدد الفواتير: ${contextData.totalInvoices}
- إجمالي الإيرادات: ${contextData.totalRevenue.toLocaleString()} AED
- فواتير معلقة: ${contextData.pendingInvoices}
- فواتير متأخرة: ${contextData.overdueInvoices}
- عدد الشركات: ${contextData.totalCompanies}
- متوسط قيمة الفاتورة: ${contextData.avgInvoiceValue.toFixed(2)} AED

الإيرادات الشهرية: ${JSON.stringify(contextData.monthlyRevenue)}
أفضل العملاء: ${JSON.stringify(contextData.topClients)}

قدم تحليلاً مفصلاً مع:
1. نظرة عامة تنفيذية
2. نقاط قوة رئيسية (3-5)
3. مجالات تحتاج تحسين (3-5)
4. توصيات قابلة للتنفيذ (5+)
5. توقعات مستقبلية

استخدم أرقام دقيقة وأمثلة محددة.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false
      });

      setReport({
        type: reportType,
        title: selectedType.title,
        content: response,
        generatedAt: new Date(),
        data: contextData
      });

    } catch (error) {
      console.error("Error generating report:", error);
      alert("حدث خطأ أثناء توليد التقرير");
    } finally {
      setGenerating(false);
    }
  };

  const generateCustomReport = async () => {
    if (!customPrompt.trim()) {
      alert("يرجى كتابة سؤالك أو طلبك");
      return;
    }

    setGenerating(true);
    setReport(null);

    try {
      const contextData = {
        invoices: invoices.slice(0, 10), // Sample
        payments: payments.slice(0, 10),
        companies: companies.slice(0, 5)
      };

      const prompt = `${customPrompt}

استخدم البيانات التالية للإجابة:
${JSON.stringify(contextData, null, 2)}

قدم إجابة مفصلة ومفيدة مع أمثلة محددة من البيانات.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false
      });

      setReport({
        type: "custom",
        title: "تقرير مخصص",
        content: response,
        generatedAt: new Date(),
        prompt: customPrompt
      });

      setCustomPrompt("");

    } catch (error) {
      console.error("Error generating custom report:", error);
      alert("حدث خطأ أثناء توليد التقرير");
    } finally {
      setGenerating(false);
    }
  };

  const calculateMonthlyRevenue = () => {
    const monthlyData = {};
    
    payments.forEach(payment => {
      if (payment.status === "مكتمل" && payment.payment_date) {
        const month = new Date(payment.payment_date).toLocaleDateString('ar-SA', { 
          year: 'numeric', 
          month: 'long' 
        });
        monthlyData[month] = (monthlyData[month] || 0) + (payment.amount || 0);
      }
    });

    return monthlyData;
  };

  const getTopClients = () => {
    const clientRevenue = {};
    
    invoices.forEach(invoice => {
      if (invoice.client_name && invoice.status === "مدفوعة") {
        clientRevenue[invoice.client_name] = 
          (clientRevenue[invoice.client_name] || 0) + (invoice.total_amount || 0);
      }
    });

    return Object.entries(clientRevenue)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, revenue]) => ({ name, revenue }));
  };

  const downloadReport = () => {
    if (!report) return;

    const content = `# ${report.title}
تم التوليد: ${report.generatedAt.toLocaleString('ar-SA')}

${report.content}

---
تم التوليد بواسطة RARE AI - ZIEN PLATFORM
`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report_${report.type}_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-[#00B4D8]" />
            تقارير ذكية بتقنية AI
          </h2>
          <p className="text-gray-600 mt-1">احصل على رؤى عميقة وتحليلات احترافية بثوانٍ</p>
        </div>
      </div>

      {/* Report Type Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {reportTypes.map((type, index) => {
          const Icon = type.icon;
          return (
            <motion.div
              key={type.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card 
                className="cursor-pointer hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-[#00B4D8]/30"
                onClick={() => generateReport(type.id)}
              >
                <CardContent className="p-6">
                  <div className={`w-12 h-12 bg-gradient-to-br ${type.color} rounded-xl flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{type.title}</h3>
                  <p className="text-sm text-gray-600">{type.description}</p>
                  <Button 
                    disabled={generating}
                    className="w-full mt-4 bg-gradient-to-r from-[#00B4D8] to-[#0077B6]"
                  >
                    {generating ? "جاري التوليد..." : "توليد التقرير"}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Custom Report Prompt */}
      <Card className="border-2 border-[#00B4D8]/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-[#00B4D8]" />
            اسأل RARE أي سؤال
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="مثال: ما هي الشركات الأكثر ربحية؟ أو كيف يمكنني تحسين التدفق النقدي؟"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            rows={3}
            className="resize-none"
          />
          <Button
            onClick={generateCustomReport}
            disabled={generating || !customPrompt.trim()}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-600"
          >
            {generating ? (
              <>
                <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                RARE يفكر...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 ml-2" />
                احصل على الإجابة
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Generated Report */}
      <AnimatePresence>
        {report && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="border-2 border-[#00B4D8]/30 bg-gradient-to-br from-white to-blue-50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-[#00B4D8]" />
                      {report.title}
                    </CardTitle>
                    <p className="text-sm text-gray-600 mt-1">
                      تم التوليد: {report.generatedAt.toLocaleString('ar-SA')}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => generateReport(report.type)}
                      className="border-[#00B4D8]/30"
                    >
                      <RefreshCw className="w-4 h-4 ml-1" />
                      إعادة التوليد
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={downloadReport}
                      className="border-[#00B4D8]/30"
                    >
                      <Download className="w-4 h-4 ml-1" />
                      تحميل
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
                    {report.content}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading State */}
      {generating && (
        <Card className="border-2 border-[#00B4D8]/30">
          <CardContent className="py-12">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-12 h-12 text-[#00B4D8] animate-spin" />
              <div className="text-center">
                <p className="font-semibold text-gray-900 mb-1">RARE يحلل البيانات...</p>
                <p className="text-sm text-gray-600">قد يستغرق الأمر 10-30 ثانية</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}