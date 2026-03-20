import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, TrendingUp, Database, Building2, Mic, Network, Activity, MessageSquare } from "lucide-react";
import { motion } from "framer-motion";
import EnhancedSecurityAgent from "./EnhancedSecurityAgent";
import EnhancedFinanceAgent from "./EnhancedFinanceAgent";
import EnhancedDataAgent from "./EnhancedDataAgent";
import EnhancedCompanyAgent from "./EnhancedCompanyAgent";
import EnhancedVoiceAgent from "./EnhancedVoiceAgent";
import EnhancedCustomerSupportAgent from "./EnhancedCustomerSupportAgent";
import AgentCommunicationLogs from "./AgentCommunicationLogs";

export default function MultiAgentDashboard({ companies = [], invoices = [], users = [] }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [agentCommunications, setAgentCommunications] = useState([]);

  // Generate mock data for agents
  const securityData = {
    status: "active",
    threats: [
      { 
        title: "محاولات دخول مشبوهة", 
        description: "5 محاولات فاشلة من IP واحد", 
        severity: "high",
        resolved: false
      },
      {
        title: "نشاط غير عادي",
        description: "مستخدم يحاول الوصول لبيانات حساسة",
        severity: "medium",
        resolved: false
      }
    ],
    recommendations: [
      "تفعيل المصادقة الثنائية لجميع المستخدمين",
      "مراجعة صلاحيات الوصول للبيانات الحساسة",
      "تحديث قواعد جدار الحماية"
    ]
  };

  const financeData = {
    status: "active",
    insights: [
      {
        title: "زيادة الإيرادات بـ 15%",
        description: "مقارنة بالشهر الماضي، مع تحسن في معدل التحصيل",
        impact: "+15% MoM"
      },
      {
        title: "فرصة تحسين التدفق النقدي",
        description: "تقليل فترة الدفع من 45 إلى 30 يوم",
        impact: "+20K AED/شهر"
      }
    ],
    alerts: [
      {
        title: "فواتير متأخرة تتطلب متابعة",
        message: "8 فواتير متأخرة بمجموع 45,000 AED"
      }
    ]
  };

  const dataData = {
    status: "active",
    optimizations: [
      {
        title: "تحسين سرعة الاستعلامات",
        description: "إنشاء فهرس لتحسين أداء البحث بنسبة 40%",
        improvement: "40% أسرع"
      },
      {
        title: "تنظيف البيانات المكررة",
        description: "اكتشاف 125 سجل مكرر يمكن دمجها",
        improvement: "تحرير 2MB"
      }
    ],
    issues: [
      {
        title: "بيانات غير مكتملة",
        description: "15 فاتورة بدون رقم عميل"
      }
    ]
  };

  const companyData = {
    status: "active",
    monitoring: companies.map(company => ({
      name: company.name,
      status: Math.random() > 0.7 ? 'attention' : 'healthy',
      issue: "معدل تحصيل منخفض - 45%",
      priority: "متوسط"
    })),
    recommendations: [
      {
        title: "توسيع خدمات الشركة ABC",
        description: "الشركة تنمو بسرعة - اقترح خدمات إضافية"
      },
      {
        title: "مراجعة عقود الشركات المتعثرة",
        description: "3 شركات بمعدل تحصيل أقل من 50%"
      }
    ]
  };

  const voiceData = {
    status: "preparing",
    interactions: [
      { command: "Hey RARE, أظهر لي الفواتير المتأخرة", timestamp: "منذ ساعة" },
      { command: "RARE, إنشاء تقرير مالي شهري", timestamp: "منذ 3 ساعات" }
    ]
  };

  // Generate agent communications
  useEffect(() => {
    const communications = [
      {
        from: "Security Agent",
        to: "Finance Agent",
        message: "كشفت نشاط مشبوه على حساب شركة XYZ - يرجى المراجعة",
        timestamp: new Date(Date.now() - 10 * 60000).toISOString(),
        priority: "high"
      },
      {
        from: "Finance Agent",
        to: "Company Agent",
        message: "شركة ABC لديها فرصة نمو 20% - توصي بخدمات إضافية",
        timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
        priority: "medium"
      },
      {
        from: "Data Agent",
        to: "Security Agent",
        message: "تم اكتشاف 15 سجل بيانات غير متسقة - قد تكون محاولة تلاعب",
        timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
        priority: "high"
      },
      {
        from: "Company Agent",
        to: "Finance Agent",
        message: "3 شركات تحتاج مراجعة عاجلة لمعدلات التحصيل",
        timestamp: new Date(Date.now() - 60 * 60000).toISOString(),
        priority: "medium"
      }
    ];
    setAgentCommunications(communications);
  }, []);

  const agents = [
    { id: "security", name: "Security Agent", icon: Shield, color: "red", status: "active" },
    { id: "finance", name: "Finance Agent", icon: TrendingUp, color: "green", status: "active" },
    { id: "data", name: "Data Agent", icon: Database, color: "blue", status: "active" },
    { id: "company", name: "Company Agent", icon: Building2, color: "purple", status: "active" },
    { id: "voice", name: "Voice Agent", icon: Mic, color: "indigo", status: "preparing" }
  ];

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-2 md:grid-cols-7 w-full h-auto p-2 gap-1 bg-gradient-to-r from-purple-50 to-indigo-50">
          <TabsTrigger value="overview" className="flex items-center gap-2 py-3">
            <Network className="w-5 h-5" />
            <span className="hidden md:inline">نظرة</span>
          </TabsTrigger>
          <TabsTrigger value="logs" className="flex items-center gap-2 py-3">
            <MessageSquare className="w-5 h-5" />
            <span className="hidden md:inline">السجلات</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2 py-3">
            <Shield className="w-5 h-5" />
            <span className="hidden md:inline">Security</span>
          </TabsTrigger>
          <TabsTrigger value="finance" className="flex items-center gap-2 py-3">
            <TrendingUp className="w-5 h-5" />
            <span className="hidden md:inline">Finance</span>
          </TabsTrigger>
          <TabsTrigger value="data" className="flex items-center gap-2 py-3">
            <Database className="w-5 h-5" />
            <span className="hidden md:inline">Data</span>
          </TabsTrigger>
          <TabsTrigger value="company" className="flex items-center gap-2 py-3">
            <Building2 className="w-5 h-5" />
            <span className="hidden md:inline">Company</span>
          </TabsTrigger>
          <TabsTrigger value="voice" className="flex items-center gap-2 py-3">
            <Mic className="w-5 h-5" />
            <span className="hidden md:inline">Voice</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="space-y-6">
            {/* Agent Status Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {agents.map((agent, index) => {
                const Icon = agent.icon;
                return (
                  <motion.div
                    key={agent.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => setActiveTab(agent.id)}
                    className="cursor-pointer"
                  >
                    <Card className={`hover:shadow-xl transition-all bg-gradient-to-br from-${agent.color}-50 to-${agent.color}-100 border-${agent.color}-200`}>
                      <CardContent className="p-4 text-center">
                        <div className={`w-12 h-12 bg-gradient-to-br from-${agent.color}-500 to-${agent.color}-600 rounded-xl flex items-center justify-center mx-auto mb-3`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <h4 className="font-bold text-sm text-gray-900 mb-1">{agent.name}</h4>
                        <Badge className={agent.status === 'active' ? 'bg-green-100 text-green-700 text-xs' : 'bg-yellow-100 text-yellow-700 text-xs'}>
                          {agent.status === 'active' ? (
                            <>
                              <Activity className="w-3 h-3 ml-1 animate-pulse" />
                              نشط
                            </>
                          ) : (
                            'قيد الإعداد'
                          )}
                        </Badge>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>

            {/* Inter-Agent Communications */}
            <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Network className="w-6 h-6 text-purple-600" />
                  التواصل بين الوكلاء
                  <Badge className="bg-purple-100 text-purple-700">
                    {agentCommunications.length} رسالة
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {agentCommunications.map((comm, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`p-4 rounded-xl border-2 ${
                        comm.priority === 'high' 
                          ? 'bg-red-50 border-red-200' 
                          : 'bg-blue-50 border-blue-200'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Badge className="bg-purple-600 text-white text-xs">
                            {comm.from}
                          </Badge>
                          <span className="text-gray-400">→</span>
                          <Badge variant="outline" className="text-xs">
                            {comm.to}
                          </Badge>
                        </div>
                        <Badge className={comm.priority === 'high' ? 'bg-red-600 text-white' : 'bg-blue-600 text-white'}>
                          {comm.priority === 'high' ? 'عاجل' : 'عادي'}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-700">{comm.message}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(comm.timestamp).toLocaleString('ar-SA')}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* System Overview */}
            <Card className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-xl">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-4">📊 نظرة عامة على النظام</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm opacity-90 mb-1">وكلاء نشطة</p>
                    <p className="text-3xl font-bold">{agents.filter(a => a.status === 'active').length}/5</p>
                  </div>
                  <div>
                    <p className="text-sm opacity-90 mb-1">رسائل تواصل</p>
                    <p className="text-3xl font-bold">{agentCommunications.length}</p>
                  </div>
                  <div>
                    <p className="text-sm opacity-90 mb-1">تنبيهات عاجلة</p>
                    <p className="text-3xl font-bold">
                      {agentCommunications.filter(c => c.priority === 'high').length}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm opacity-90 mb-1">كفاءة النظام</p>
                    <p className="text-3xl font-bold">96%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="logs" className="mt-6">
          <AgentCommunicationLogs />
        </TabsContent>

        <TabsContent value="security" className="mt-6">
          <EnhancedSecurityAgent {...securityData} />
        </TabsContent>

        <TabsContent value="finance" className="mt-6">
          <EnhancedFinanceAgent {...financeData} />
        </TabsContent>

        <TabsContent value="data" className="mt-6">
          <EnhancedDataAgent {...dataData} />
        </TabsContent>

        <TabsContent value="company" className="mt-6">
          <EnhancedCompanyAgent {...companyData} />
        </TabsContent>

        <TabsContent value="voice" className="mt-6">
          <EnhancedVoiceAgent {...voiceData} />
        </TabsContent>
        
        <TabsContent value="support" className="mt-6">
          <EnhancedCustomerSupportAgent />
        </TabsContent>
      </Tabs>
    </div>
  );
}