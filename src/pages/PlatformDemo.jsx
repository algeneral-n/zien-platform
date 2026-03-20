import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Download, Database, Users, FileText, Building2, Shield,
  CheckCircle, BarChart3, Package, Sparkles, Crown, Eye,
  FileSpreadsheet, FileSignature, CreditCard, MessageSquare,
  Activity, Brain, MapPin, HardDrive, Zap, Lock, Code,
  Layers, Cloud, Cpu, Smartphone
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

/**
 * ديمو متكامل للمنصة - للمؤسس فقط
 * يعرض كل أركان المنصة + تنزيل البيانات
 */
export default function PlatformDemo() {
  const [activeTab, setActiveTab] = useState("overview");
  const [downloadProgress, setDownloadProgress] = useState(false);

  // تنزيل ديمو شامل
  const downloadDemoMutation = useMutation({
    mutationFn: async () => {
      const demoData = await generateComprehensiveDemo();
      
      // تحويل إلى JSON وتنزيل
      const blob = new Blob([JSON.stringify(demoData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ZIEN-Platform-Demo-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      URL.revokeObjectURL(url);
      a.remove();
      
      return demoData;
    },
    onSuccess: () => {
      toast.success("✅ تم تنزيل الديمو الشامل");
      setDownloadProgress(false);
    }
  });

  const generateComprehensiveDemo = async () => {
    setDownloadProgress(true);

    // جلب كل البيانات من المنصة
    const [
      companies,
      users,
      invoices,
      contracts,
      quotes,
      payments,
      employees,
      tasks,
      channels,
      rareLogs
    ] = await Promise.all([
      base44.asServiceRole.entities.Company.list(),
      base44.asServiceRole.entities.User.list(),
      base44.asServiceRole.entities.Invoice.list(),
      base44.asServiceRole.entities.Contract.list(),
      base44.asServiceRole.entities.Quote.list(),
      base44.asServiceRole.entities.Payment.list(),
      base44.asServiceRole.entities.Employee.list(),
      base44.asServiceRole.entities.Task.list(),
      base44.asServiceRole.entities.Channel.list(),
      base44.asServiceRole.entities.RARELog.list()
    ]);

    return {
      metadata: {
        platform: "ZIEN Platform",
        version: "1.0.0",
        generated_at: new Date().toISOString(),
        generated_by: "algeneral.n.s@gmail.com"
      },
      statistics: {
        total_companies: companies.length,
        total_users: users.length,
        total_invoices: invoices.length,
        total_contracts: contracts.length,
        total_quotes: quotes.length,
        total_payments: payments.length,
        total_employees: employees.length,
        total_tasks: tasks.length,
        total_channels: channels.length,
        total_logs: rareLogs.length
      },
      data: {
        companies: companies.map(c => ({
          ...c,
          _demo_note: "بيانات حقيقية من المنصة"
        })),
        users: users.map(u => ({
          id: u.id,
          email: u.email,
          full_name: u.full_name,
          role: u.role,
          company_id: u.company_id,
          department: u.department,
          department_role: u.department_role,
          is_active: u.is_active,
          created_date: u.created_date
        })),
        invoices: invoices.slice(0, 50),
        contracts: contracts.slice(0, 20),
        quotes: quotes.slice(0, 20),
        payments: payments.slice(0, 50),
        employees: employees.slice(0, 100),
        tasks: tasks.slice(0, 50),
        channels: channels.slice(0, 30),
        rare_logs: rareLogs.slice(0, 100)
      },
      architecture: {
        frontend: {
          framework: "React 18",
          styling: "Tailwind CSS",
          animations: "Framer Motion",
          pages_count: 25,
          components_count: 100,
          languages: 15,
          features: [
            "PWA متقدم",
            "Offline First",
            "Real-time Updates",
            "Multi-language",
            "Dark Mode",
            "3D Mode",
            "Voice Control",
            "CarPlay Integration"
          ]
        },
        backend: {
          runtime: "Deno Deploy",
          functions_count: 25,
          integrations: [
            "OpenAI GPT-4",
            "ElevenLabs Voice",
            "Google Calendar",
            "Google Drive",
            "Stripe",
            "DocuSign"
          ]
        },
        database: {
          provider: "Base44 Entities",
          entities_count: 50,
          security: "Row Level Security (RLS)",
          features: ["Real-time", "Auto-scaling", "Validation", "Relationships"]
        },
        security: {
          authentication: ["OAuth 2.0", "Google SSO", "Email/Password"],
          authorization: "Multi-tenant RLS",
          encryption: "End-to-End",
          monitoring: "RARE AI Security Agent"
        }
      },
      features_showcase: {
        accounting: [
          "نظام فواتير كامل",
          "إدارة المدفوعات",
          "تقارير مالية متقدمة",
          "تكامل Stripe",
          "عروض أسعار احترافية"
        ],
        hr: [
          "إدارة الموظفين",
          "نظام الحضور والانصراف",
          "إدارة الرواتب",
          "طلبات الإجازات",
          "تقييم الأداء"
        ],
        ai_powered: [
          "RARE AI Assistant - 8 لهجات",
          "Voice to Voice",
          "Document Analysis",
          "Predictive Analytics",
          "Auto Report Generation",
          "Meeting Summarization"
        ],
        collaboration: [
          "دردشة جماعية",
          "إدارة المشاريع",
          "مشاركة الملفات",
          "لوحات المهام",
          "تحديثات فورية"
        ],
        mobile: [
          "تطبيق PWA",
          "CarPlay Integration",
          "Voice Navigation",
          "Offline Mode",
          "Push Notifications"
        ]
      }
    };
  };

  const demoSections = [
    { 
      id: "accounting", 
      title: "نظام المحاسبة", 
      icon: FileText,
      color: "from-blue-500 to-cyan-500",
      items: ["فواتير", "مدفوعات", "تقارير مالية", "عروض أسعار", "عقود"]
    },
    { 
      id: "hr", 
      title: "الموارد البشرية", 
      icon: Users,
      color: "from-purple-500 to-pink-500",
      items: ["الموظفين", "الحضور", "الرواتب", "الإجازات", "التقييمات"]
    },
    { 
      id: "ai", 
      title: "الذكاء الاصطناعي", 
      icon: Brain,
      color: "from-green-500 to-emerald-500",
      items: ["RARE Assistant", "Voice AI", "Document Analysis", "Predictions", "Auto Reports"]
    },
    { 
      id: "collaboration", 
      title: "التعاون", 
      icon: MessageSquare,
      color: "from-orange-500 to-red-500",
      items: ["الدردشة", "المشاريع", "المهام", "التخزين السحابي", "الاجتماعات"]
    },
    { 
      id: "mobile", 
      title: "تجربة الموبايل", 
      icon: Smartphone,
      color: "from-cyan-500 to-blue-500",
      items: ["PWA", "CarPlay", "Voice Control", "Offline Mode", "Maps"]
    },
    { 
      id: "security", 
      title: "الأمان", 
      icon: Shield,
      color: "from-red-500 to-pink-500",
      items: ["Multi-tenant", "RLS", "OAuth 2.0", "Audit Logs", "RARE Security Agent"]
    }
  ];

  const architectureStats = [
    { label: "صفحات", value: "25+", icon: FileText, color: "text-blue-600" },
    { label: "مكونات", value: "100+", icon: Package, color: "text-purple-600" },
    { label: "كيانات", value: "50+", icon: Database, color: "text-green-600" },
    { label: "وظائف خلفية", value: "25+", icon: Zap, color: "text-orange-600" },
    { label: "لغات", value: "15", icon: Layers, color: "text-cyan-600" },
    { label: "تكاملات", value: "10+", icon: Cloud, color: "text-pink-600" }
  ];

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-600 to-orange-600 text-white rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Eye className="w-10 h-10" />
              ديمو المنصة الشامل
            </h1>
            <p className="opacity-90 mt-1">عرض تفصيلي لكل أركان ZIEN Platform</p>
          </div>
          <Button 
            size="lg"
            onClick={() => downloadDemoMutation.mutate()}
            disabled={downloadProgress}
            className="bg-white text-orange-600 hover:bg-gray-100"
          >
            <Download className="w-5 h-5 ml-2" />
            {downloadProgress ? "جاري التنزيل..." : "تنزيل الديمو الشامل"}
          </Button>
        </div>
      </div>

      {/* Architecture Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {architectureStats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ scale: 1.05 }}
            >
              <Card className="text-center">
                <CardContent className="p-4">
                  <Icon className={`w-8 h-8 ${stat.color} mx-auto mb-2`} />
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-gray-600">{stat.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Demo Sections */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-3 lg:grid-cols-6 w-full">
          {demoSections.map(section => {
            const Icon = section.icon;
            return (
              <TabsTrigger key={section.id} value={section.id} className="gap-2">
                <Icon className="w-4 h-4" />
                <span className="hidden md:inline">{section.title}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {demoSections.map(section => {
          const Icon = section.icon;
          return (
            <TabsContent key={section.id} value={section.id}>
              <Card className="border-2">
                <CardHeader>
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${section.color} flex items-center justify-center mb-4 shadow-xl`}>
                    <Icon className="w-10 h-10 text-white" />
                  </div>
                  <CardTitle className="text-2xl">{section.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {section.items.map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-center gap-3 p-3 bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg border border-blue-200 hover:border-blue-400 transition-all"
                      >
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="font-semibold">{item}</span>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>

      {/* Architecture Visualization */}
      <Card className="bg-gradient-to-br from-slate-900 to-blue-900 text-white border-0">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-3">
            <Layers className="w-8 h-8" />
            البنية المعمارية التفاعلية
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Frontend Layer */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border-2 border-white/20"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                <Smartphone className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Frontend Layer</h3>
                <p className="text-sm opacity-80">React + TypeScript + Tailwind</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="bg-white/5 rounded-lg p-3">
                <p className="font-bold">25+</p>
                <p className="text-xs opacity-80">صفحات تفاعلية</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="font-bold">100+</p>
                <p className="text-xs opacity-80">مكونات</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="font-bold">15</p>
                <p className="text-xs opacity-80">لغة</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="font-bold">PWA</p>
                <p className="text-xs opacity-80">Progressive Web App</p>
              </div>
            </div>
          </motion.div>

          {/* Backend Layer */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border-2 border-white/20"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                <Cpu className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Backend Functions</h3>
                <p className="text-sm opacity-80">Deno Deploy + External APIs</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="bg-white/5 rounded-lg p-3">
                <p className="font-bold">25+</p>
                <p className="text-xs opacity-80">وظائف خلفية</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="font-bold">10+</p>
                <p className="text-xs opacity-80">تكاملات API</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="font-bold">AI</p>
                <p className="text-xs opacity-80">معالجة ذكية</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="font-bold">Real-time</p>
                <p className="text-xs opacity-80">تحديثات فورية</p>
              </div>
            </div>
          </motion.div>

          {/* Database Layer */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border-2 border-white/20"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                <Database className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Database Layer</h3>
                <p className="text-sm opacity-80">Base44 Entities + RLS Security</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="bg-white/5 rounded-lg p-3">
                <p className="font-bold">50+</p>
                <p className="text-xs opacity-80">كيانات</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="font-bold">RLS</p>
                <p className="text-xs opacity-80">Row Level Security</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="font-bold">Multi-tenant</p>
                <p className="text-xs opacity-80">عزل كامل</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="font-bold">Auto-scale</p>
                <p className="text-xs opacity-80">توسع تلقائي</p>
              </div>
            </div>
          </motion.div>

          {/* Security Layer */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border-2 border-green-500/50"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                <Lock className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Security & Protection</h3>
                <p className="text-sm opacity-80">RARE AI Security Monitor</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="bg-green-500/20 rounded-lg p-3 border border-green-400/50">
                <CheckCircle className="w-5 h-5 mb-1 text-green-400" />
                <p className="text-xs">OAuth 2.0</p>
              </div>
              <div className="bg-green-500/20 rounded-lg p-3 border border-green-400/50">
                <CheckCircle className="w-5 h-5 mb-1 text-green-400" />
                <p className="text-xs">SSO Google</p>
              </div>
              <div className="bg-green-500/20 rounded-lg p-3 border border-green-400/50">
                <CheckCircle className="w-5 h-5 mb-1 text-green-400" />
                <p className="text-xs">Multi-tenant RLS</p>
              </div>
              <div className="bg-green-500/20 rounded-lg p-3 border border-green-400/50">
                <CheckCircle className="w-5 h-5 mb-1 text-green-400" />
                <p className="text-xs">Audit Logs</p>
              </div>
            </div>
          </motion.div>
        </CardContent>
      </Card>

      {/* Sample Data Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Activity className="w-6 h-6 text-purple-600" />
            معاينة البيانات التجريبية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
            <pre className="text-green-400 text-xs font-mono">
{`{
  "metadata": {
    "platform": "ZIEN Platform",
    "version": "1.0.0",
    "generated_for": "المؤسس - algeneral.n.s@gmail.com"
  },
  "features": {
    "accounting": "✅ نظام محاسبة كامل",
    "hr": "✅ إدارة موارد بشرية",
    "ai": "✅ RARE AI Assistant",
    "voice": "✅ Voice to Voice",
    "mobile": "✅ PWA + CarPlay",
    "security": "✅ Multi-tenant RLS"
  },
  "architecture": {
    "frontend": "React 18 + TypeScript + Tailwind",
    "backend": "Deno Deploy + 25 Functions",
    "database": "Base44 Entities + 50 Entities",
    "integrations": "OpenAI, Google, Stripe, ElevenLabs"
  }
}`}
            </pre>
          </div>
          <p className="text-xs text-gray-600 mt-3 text-center">
            💾 اضغط "تنزيل الديمو الشامل" للحصول على البيانات الكاملة
          </p>
        </CardContent>
      </Card>

      {/* Footer Note */}
      <Card className="bg-gradient-to-r from-purple-500 to-pink-600 text-white border-0">
        <CardContent className="p-6 text-center">
          <Crown className="w-12 h-12 mx-auto mb-3" />
          <h3 className="text-xl font-bold mb-2">مخصص للمؤسس فقط</h3>
          <p className="opacity-90 text-sm">
            هذا الديمو يحتوي على جميع بيانات المنصة الحقيقية والبنية المعمارية الكاملة
          </p>
        </CardContent>
      </Card>
    </div>
  );
}