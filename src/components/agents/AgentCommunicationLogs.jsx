import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  MessageSquare, Search, Filter, Download, RefreshCw, 
  ArrowRight, Clock, AlertTriangle, CheckCircle, Info, Zap
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AgentCommunicationLogs() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAgent, setFilterAgent] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterType, setFilterType] = useState("all");

  // Fetch communications
  const { data: communications, isLoading, refetch } = useQuery({
    queryKey: ['agent_communications'],
    queryFn: () => base44.entities.AgentCommunication.list('-created_date', 100),
    initialData: []
  });

  // Generate sample communications if none exist
  useEffect(() => {
    if (communications.length === 0) {
      generateSampleCommunications();
    }
  }, []);

  const generateSampleCommunications = async () => {
    const sampleData = [
      {
        from_agent: "Security Agent",
        to_agent: "Finance Agent",
        message: "اكتشفت نشاط مشبوه على حساب شركة XYZ - محاولات دخول متكررة من IP غير معروف. يرجى المراجعة الفورية للمعاملات المالية.",
        message_type: "alert",
        priority: "critical",
        context: JSON.stringify({ company_id: "xyz123", ip: "192.168.1.100", attempts: 15 }),
        acknowledged: true
      },
      {
        from_agent: "Finance Agent",
        to_agent: "Company Agent",
        message: "شركة ABC لديها فرصة نمو بنسبة 20% - الإيرادات تتزايد بشكل مستمر. أوصي بتقديم خدمات إضافية.",
        message_type: "recommendation",
        priority: "medium",
        context: JSON.stringify({ company_id: "abc456", growth: "20%", revenue_trend: "increasing" }),
        acknowledged: false
      },
      {
        from_agent: "Data Agent",
        to_agent: "Security Agent",
        message: "تم اكتشاف 15 سجل بيانات غير متسقة في جدول المدفوعات. قد تكون محاولة تلاعب - يحتاج مراجعة أمنية.",
        message_type: "alert",
        priority: "high",
        context: JSON.stringify({ table: "payments", inconsistent_records: 15 }),
        acknowledged: true
      },
      {
        from_agent: "Company Agent",
        to_agent: "Finance Agent",
        message: "3 شركات تحتاج مراجعة عاجلة - معدل التحصيل أقل من 50% خلال الشهرين الماضيين. خطر على التدفق النقدي.",
        message_type: "action_required",
        priority: "high",
        context: JSON.stringify({ companies: ["DEF Corp", "GHI Ltd", "JKL Inc"], collection_rate: "45%" }),
        acknowledged: false
      },
      {
        from_agent: "Security Agent",
        to_agent: "Data Agent",
        message: "طلب بيانات: احتاج سجل محاولات تسجيل الدخول الفاشلة للـ 7 أيام الماضية لتحليل الأنماط الأمنية.",
        message_type: "data_request",
        priority: "medium",
        context: JSON.stringify({ request_type: "login_attempts", time_range: "7_days" }),
        acknowledged: true
      },
      {
        from_agent: "Data Agent",
        to_agent: "Security Agent",
        message: "تم إرسال البيانات المطلوبة: 245 محاولة فاشلة خلال 7 أيام. 80% منها من 3 عناوين IP فقط.",
        message_type: "info",
        priority: "medium",
        context: JSON.stringify({ failed_attempts: 245, unique_ips: 3 }),
        acknowledged: false,
        action_taken: "تم تحليل البيانات وتحديد IPs مشبوهة"
      },
      {
        from_agent: "Finance Agent",
        to_agent: "Security Agent",
        message: "تحديث الحالة: تم مراجعة معاملات شركة XYZ - كل المعاملات سليمة. لا توجد معاملات مشبوهة.",
        message_type: "status_update",
        priority: "low",
        context: JSON.stringify({ company_id: "xyz123", status: "clean" }),
        acknowledged: true,
        action_taken: "تم إنهاء التحقيق"
      },
      {
        from_agent: "Automation Agent",
        to_agent: "Data Agent",
        message: "تحسين الأداء: اقترح إنشاء فهرس جديد على جدول الفواتير لتحسين سرعة الاستعلامات بنسبة 40%.",
        message_type: "recommendation",
        priority: "low",
        context: JSON.stringify({ table: "invoices", improvement: "40%" }),
        acknowledged: false
      },
      {
        from_agent: "Company Agent",
        to_agent: "Automation Agent",
        message: "طلب إجراء: إرسال تذكيرات تلقائية لـ 8 شركات لديها فواتير متأخرة أكثر من 30 يوم.",
        message_type: "action_required",
        priority: "high",
        context: JSON.stringify({ companies_count: 8, overdue_days: 30 }),
        acknowledged: true,
        action_taken: "تم جدولة إرسال التذكيرات"
      },
      {
        from_agent: "Voice Agent",
        to_agent: "Security Agent",
        message: "تحديث: تم تدريب نموذج التعرف على الصوت بنجاح. دقة الفهم وصلت 96% للغة العربية الفصحى.",
        message_type: "status_update",
        priority: "medium",
        context: JSON.stringify({ accuracy: "96%", language: "ar_standard" }),
        acknowledged: false
      }
    ];

    try {
      for (const comm of sampleData) {
        await base44.entities.AgentCommunication.create(comm);
      }
      refetch();
    } catch (error) {
      console.error("Error generating sample communications:", error);
    }
  };

  // Filter communications
  const filteredCommunications = communications.filter(comm => {
    const matchesSearch = searchTerm === "" || 
      comm.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comm.from_agent.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comm.to_agent.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAgent = filterAgent === "all" || 
      comm.from_agent === filterAgent || 
      comm.to_agent === filterAgent;
    
    const matchesPriority = filterPriority === "all" || comm.priority === filterPriority;
    const matchesType = filterType === "all" || comm.message_type === filterType;
    
    return matchesSearch && matchesAgent && matchesPriority && matchesType;
  });

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-600 text-white';
      case 'high': return 'bg-orange-600 text-white';
      case 'medium': return 'bg-yellow-600 text-white';
      case 'low': return 'bg-blue-600 text-white';
      default: return 'bg-gray-600 text-white';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'alert': return <AlertTriangle className="w-4 h-4" />;
      case 'recommendation': return <CheckCircle className="w-4 h-4" />;
      case 'action_required': return <Zap className="w-4 h-4" />;
      case 'status_update': return <Info className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getAgentColor = (agent) => {
    switch (agent) {
      case 'Security Agent': return 'bg-red-100 text-red-700 border-red-300';
      case 'Finance Agent': return 'bg-green-100 text-green-700 border-green-300';
      case 'Data Agent': return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'Company Agent': return 'bg-purple-100 text-purple-700 border-purple-300';
      case 'Voice Agent': return 'bg-indigo-100 text-indigo-700 border-indigo-300';
      case 'Automation Agent': return 'bg-orange-100 text-orange-700 border-orange-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const exportToCSV = () => {
    const csvData = filteredCommunications.map(comm => ({
      'التاريخ': new Date(comm.created_date).toLocaleString('ar-SA'),
      'من': comm.from_agent,
      'إلى': comm.to_agent,
      'الرسالة': comm.message,
      'النوع': comm.message_type,
      'الأولوية': comm.priority,
      'الحالة': comm.acknowledged ? 'مقروء' : 'غير مقروء'
    }));

    const csv = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `agent_communications_${new Date().toISOString()}.csv`;
    link.click();
  };

  return (
    <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-xl">
      <CardHeader>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-purple-600" />
            سجل اتصالات الوكلاء
            <Badge className="bg-purple-100 text-purple-700">
              {filteredCommunications.length} رسالة
            </Badge>
          </CardTitle>
          <div className="flex gap-2">
            <Button onClick={refetch} variant="outline" size="sm" disabled={isLoading}>
              <RefreshCw className={`w-4 h-4 ml-1 ${isLoading ? 'animate-spin' : ''}`} />
              تحديث
            </Button>
            <Button onClick={exportToCSV} variant="outline" size="sm">
              <Download className="w-4 h-4 ml-1" />
              تصدير CSV
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl border border-purple-200">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="بحث في الرسائل..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
          
          <Select value={filterAgent} onValueChange={setFilterAgent}>
            <SelectTrigger>
              <SelectValue placeholder="كل الوكلاء" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الوكلاء</SelectItem>
              <SelectItem value="Security Agent">Security Agent</SelectItem>
              <SelectItem value="Finance Agent">Finance Agent</SelectItem>
              <SelectItem value="Data Agent">Data Agent</SelectItem>
              <SelectItem value="Company Agent">Company Agent</SelectItem>
              <SelectItem value="Voice Agent">Voice Agent</SelectItem>
              <SelectItem value="Automation Agent">Automation Agent</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterPriority} onValueChange={setFilterPriority}>
            <SelectTrigger>
              <SelectValue placeholder="كل الأولويات" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الأولويات</SelectItem>
              <SelectItem value="critical">حرج</SelectItem>
              <SelectItem value="high">عالي</SelectItem>
              <SelectItem value="medium">متوسط</SelectItem>
              <SelectItem value="low">منخفض</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger>
              <SelectValue placeholder="كل الأنواع" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الأنواع</SelectItem>
              <SelectItem value="alert">تنبيه</SelectItem>
              <SelectItem value="recommendation">توصية</SelectItem>
              <SelectItem value="data_request">طلب بيانات</SelectItem>
              <SelectItem value="status_update">تحديث حالة</SelectItem>
              <SelectItem value="action_required">يحتاج إجراء</SelectItem>
              <SelectItem value="info">معلومات</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Communications List */}
        <div className="space-y-3">
          {isLoading ? (
            <div className="text-center py-10">
              <RefreshCw className="w-12 h-12 animate-spin text-purple-400 mx-auto mb-3" />
              <p className="text-gray-600">جاري تحميل السجلات...</p>
            </div>
          ) : filteredCommunications.length === 0 ? (
            <div className="text-center py-10">
              <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">لا توجد رسائل مطابقة للفلاتر</p>
            </div>
          ) : (
            <AnimatePresence>
              {filteredCommunications.map((comm, index) => (
                <motion.div
                  key={comm.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.02 }}
                  className={`p-4 rounded-xl border-2 ${
                    comm.acknowledged ? 'bg-gray-50 border-gray-200' : 'bg-white border-purple-200'
                  } hover:shadow-lg transition-all`}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-center gap-3 flex-1">
                      <Badge className={`${getAgentColor(comm.from_agent)} border text-xs font-semibold`}>
                        {comm.from_agent}
                      </Badge>
                      <ArrowRight className="w-4 h-4 text-gray-400" />
                      <Badge className={`${getAgentColor(comm.to_agent)} border text-xs font-semibold`}>
                        {comm.to_agent}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(comm.priority)}>
                        {comm.priority === 'critical' ? 'حرج' :
                         comm.priority === 'high' ? 'عالي' :
                         comm.priority === 'medium' ? 'متوسط' : 'منخفض'}
                      </Badge>
                      {!comm.acknowledged && (
                        <Badge className="bg-purple-100 text-purple-700">جديد</Badge>
                      )}
                    </div>
                  </div>

                  {/* Message */}
                  <div className="mb-3">
                    <div className="flex items-start gap-2 mb-2">
                      <div className="mt-1">{getTypeIcon(comm.message_type)}</div>
                      <p className="text-gray-900 flex-1">{comm.message}</p>
                    </div>
                    
                    {comm.action_taken && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-2 mt-2">
                        <p className="text-xs text-green-800">
                          <CheckCircle className="w-3 h-3 inline ml-1" />
                          <strong>الإجراء المتخذ:</strong> {comm.action_taken}
                        </p>
                      </div>
                    )}

                    {comm.context && (
                      <details className="mt-2">
                        <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700">
                          عرض التفاصيل التقنية
                        </summary>
                        <pre className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-x-auto">
                          {JSON.stringify(JSON.parse(comm.context), null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-200">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(comm.created_date).toLocaleString('ar-SA')}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {comm.message_type.replace('_', ' ')}
                      </Badge>
                    </div>
                    {comm.acknowledged && (
                      <span className="text-green-600 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        مقروء
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </CardContent>
    </Card>
  );
}