import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useLanguage } from "../components/hooks/useLanguage";
import I18nLanguageSwitcher from "../components/i18n/LanguageSwitcher";
import {
  Users, Calculator, FileText, CreditCard, Shield, 
  Brain, CheckCircle, Bell, FileSpreadsheet, FileSignature,
  MessageSquare, BarChart3, TrendingUp, Sparkles, Bot,
  Zap, Award, Target, Rocket, Crown
} from "lucide-react";

export default function WhyUs() {
  const { isRTL } = useLanguage();

  const services = [
    {
      icon: Users,
      title: isRTL ? "نظام موارد بشرية متكامل" : "Complete HR System",
      description: isRTL 
        ? "إدارة الموظفين، الرواتب، الحضور، الإجازات، التدريب وتقييم الأداء"
        : "Manage employees, salaries, attendance, leaves, training and performance",
      color: "from-pink-500 to-rose-500",
      features: isRTL 
        ? ["إدارة الموظفين", "الحضور والانصراف", "الرواتب التلقائية", "تقييم الأداء"]
        : ["Employee Management", "Attendance Tracking", "Auto Payroll", "Performance Reviews"]
    },
    {
      icon: Calculator,
      title: isRTL ? "نظام محاسبي متكامل" : "Complete Accounting System",
      description: isRTL 
        ? "إدارة الفواتير، المدفوعات، المصروفات والتقارير المالية الشاملة"
        : "Manage invoices, payments, expenses and comprehensive financial reports",
      color: "from-orange-500 to-red-500",
      features: isRTL 
        ? ["الفواتير الإلكترونية", "تتبع المدفوعات", "التقارير المالية", "الضرائب"]
        : ["E-Invoicing", "Payment Tracking", "Financial Reports", "Tax Management"]
    },
    {
      icon: CreditCard,
      title: isRTL ? "إدارة المدفوعات" : "Payment Management",
      description: isRTL 
        ? "تحكم كامل بالمدفوعات، الاشتراكات المتكررة وتسوية الحسابات"
        : "Full control over payments, recurring subscriptions and reconciliation",
      color: "from-green-500 to-teal-500",
      features: isRTL 
        ? ["بوابات دفع متعددة", "اشتراكات متكررة", "تسوية تلقائية", "تذكيرات دفع"]
        : ["Multiple Gateways", "Recurring Billing", "Auto Reconciliation", "Payment Reminders"]
    },
    {
      icon: Shield,
      title: isRTL ? "نظام إداري متكامل" : "Complete Management System",
      description: isRTL 
        ? "إدارة الشركات، المستخدمين، الصلاحيات والأمان المتقدم"
        : "Manage companies, users, permissions and advanced security",
      color: "from-purple-500 to-violet-500",
      features: isRTL 
        ? ["صلاحيات متقدمة", "Multi-Tenant", "سجلات التدقيق", "الأمان المتقدم"]
        : ["Advanced Permissions", "Multi-Tenant", "Audit Logs", "Advanced Security"]
    },
    {
      icon: Bot,
      title: isRTL ? "مساعد ذكي RARE AI" : "RARE AI Assistant",
      description: isRTL 
        ? "مساعد ذكي بالصوت والنص، تحليل الملفات وإنشاء المحتوى تلقائياً"
        : "Smart voice & text assistant, file analysis and auto content generation",
      color: "from-purple-600 to-pink-600",
      features: isRTL 
        ? ["مساعد صوتي", "تحليل ذكي", "إنشاء المحتوى", "رؤى تنبؤية"]
        : ["Voice Assistant", "Smart Analysis", "Content Generation", "Predictive Insights"]
    },
    {
      icon: CheckCircle,
      title: isRTL ? "إدارة المهام والتذكيرات" : "Tasks & Reminders",
      description: isRTL 
        ? "تنظيم المهام، التذكيرات الذكية ومتابعة التقدم بشكل تلقائي"
        : "Organize tasks, smart reminders and automatic progress tracking",
      color: "from-blue-500 to-cyan-500",
      features: isRTL 
        ? ["مهام ذكية", "تذكيرات تلقائية", "تتبع التقدم", "تنبيهات فورية"]
        : ["Smart Tasks", "Auto Reminders", "Progress Tracking", "Real-time Alerts"]
    },
    {
      icon: FileText,
      title: isRTL ? "الفواتير الذكية" : "Smart Invoicing",
      description: isRTL 
        ? "إنشاء فواتير احترافية، إرسال تلقائي وتتبع حالة الدفع"
        : "Create professional invoices, auto-send and track payment status",
      color: "from-blue-500 to-indigo-500",
      features: isRTL 
        ? ["قوالب احترافية", "إرسال تلقائي", "تتبع الحالة", "تذكيرات دفع"]
        : ["Professional Templates", "Auto-Send", "Status Tracking", "Payment Reminders"]
    },
    {
      icon: FileSignature,
      title: isRTL ? "إدارة العقود" : "Contract Management",
      description: isRTL 
        ? "إنشاء وإدارة العقود، التوقيع الإلكتروني والتجديد التلقائي"
        : "Create and manage contracts, e-signature and auto-renewal",
      color: "from-indigo-500 to-purple-500",
      features: isRTL 
        ? ["قوالب قانونية", "توقيع إلكتروني", "تجديد تلقائي", "تذكيرات انتهاء"]
        : ["Legal Templates", "E-Signature", "Auto-Renewal", "Expiry Reminders"]
    },
    {
      icon: FileSpreadsheet,
      title: isRTL ? "عروض الأسعار" : "Price Quotations",
      description: isRTL 
        ? "إنشاء عروض أسعار احترافية وتحويلها لفواتير بضغطة زر"
        : "Create professional quotes and convert to invoices instantly",
      color: "from-cyan-500 to-blue-500",
      features: isRTL 
        ? ["قوالب مخصصة", "تحويل سريع", "تتبع الحالة", "مكتبة منتجات"]
        : ["Custom Templates", "Quick Convert", "Status Tracking", "Product Library"]
    },
    {
      icon: MessageSquare,
      title: isRTL ? "نظام الدردشة الموحد" : "Unified Chat System",
      description: isRTL 
        ? "تواصل فوري بين الفرق، قنوات مخصصة ومشاركة الملفات"
        : "Real-time team communication, custom channels and file sharing",
      color: "from-blue-500 to-sky-500",
      features: isRTL 
        ? ["دردشة فورية", "قنوات متعددة", "مشاركة الملفات", "إشعارات ذكية"]
        : ["Real-time Chat", "Multiple Channels", "File Sharing", "Smart Notifications"]
    },
    {
      icon: BarChart3,
      title: isRTL ? "تقارير وتحليلات متقدمة" : "Advanced Reports & Analytics",
      description: isRTL 
        ? "تقارير مالية شاملة، تحليلات ذكية ورؤى تنبؤية"
        : "Comprehensive financial reports, smart analytics and predictive insights",
      color: "from-indigo-500 to-blue-500",
      features: isRTL 
        ? ["تقارير مخصصة", "تحليلات AI", "رؤى تنبؤية", "لوحات تحكم"]
        : ["Custom Reports", "AI Analytics", "Predictive Insights", "Dashboards"]
    },
    {
      icon: TrendingUp,
      title: isRTL ? "إدارة المبيعات CRM" : "Sales Management CRM",
      description: isRTL 
        ? "متابعة العملاء المحتملين، تحليل المبيعات والتسويق الذكي"
        : "Lead tracking, sales analysis and smart marketing",
      color: "from-cyan-500 to-blue-600",
      features: isRTL 
        ? ["إدارة العملاء", "تتبع المبيعات", "تسويق بالبريد", "تحليلات ذكية"]
        : ["Customer Management", "Sales Tracking", "Email Marketing", "Smart Analytics"]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-sky-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 px-4" dir={isRTL ? "rtl" : "ltr"}>
      {/* Language Switcher - Top Right */}
      <div className="fixed top-4 right-4 z-50">
        <I18nLanguageSwitcher variant="default" size="sm" showLabel={true} />
      </div>
      
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#00B4D8] to-[#0077B6] px-6 py-2 rounded-full mb-6">
            <Crown className="w-5 h-5 text-white" />
            <span className="text-white font-bold text-sm">
              {isRTL ? "منصة ZIEN - الحل الشامل لإدارة الأعمال" : "ZIEN Platform - Complete Business Solution"}
            </span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-black text-gray-900 dark:text-white mb-6 bg-gradient-to-r from-[#00B4D8] via-[#0077B6] to-[#03045E] bg-clip-text text-transparent">
            {isRTL ? "لماذا نحن؟" : "Why Us?"}
          </h1>
          
          <p className="text-xl text-gray-700 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
            {isRTL 
              ? "نقدم لك منصة متكاملة تجمع كل ما تحتاجه لإدارة شركتك بكفاءة وذكاء في مكان واحد 🚀"
              : "We provide you with an integrated platform that combines everything you need to manage your company efficiently and smartly in one place 🚀"}
          </p>
        </motion.div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {services.map((service, idx) => {
            const Icon = service.icon;
            
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ scale: 1.05, y: -10 }}
              >
                <Card className="h-full bg-white dark:bg-gray-800 border-2 border-transparent hover:border-[#00B4D8] shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-start gap-4">
                      <div className={`w-16 h-16 bg-gradient-to-br ${service.color} rounded-2xl flex items-center justify-center shadow-2xl flex-shrink-0`}>
                        <Icon className="w-9 h-9 text-white" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                          {service.title}
                        </CardTitle>
                        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                          {service.description}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {service.features.map((feature, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {feature}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Why Choose Us Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-gradient-to-br from-[#00B4D8] via-[#0077B6] to-[#03045E] rounded-3xl p-8 md:p-12 text-white shadow-2xl"
        >
          <h2 className="text-4xl font-black mb-8 text-center">
            {isRTL ? "✨ لماذا تختار ZIEN؟" : "✨ Why Choose ZIEN?"}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Zap,
                title: isRTL ? "سرعة وكفاءة" : "Speed & Efficiency",
                desc: isRTL ? "أتمتة ذكية توفر 70% من وقتك" : "Smart automation saves 70% of your time"
              },
              {
                icon: Award,
                title: isRTL ? "جودة عالمية" : "World-Class Quality",
                desc: isRTL ? "معايير عالمية في كل خدمة" : "Global standards in every service"
              },
              {
                icon: Target,
                title: isRTL ? "حلول مخصصة" : "Custom Solutions",
                desc: isRTL ? "يتكيف مع احتياجات شركتك" : "Adapts to your company's needs"
              },
              {
                icon: Rocket,
                title: isRTL ? "ابتكار مستمر" : "Continuous Innovation",
                desc: isRTL ? "تحديثات وميزات جديدة دائماً" : "Always new updates and features"
              }
            ].map((item, i) => {
              const ItemIcon = item.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="text-center"
                >
                  <div className="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-white/30">
                    <ItemIcon className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                  <p className="text-white/80 text-sm">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="text-center mt-16"
        >
          <Card className="bg-white dark:bg-gray-800 border-4 border-[#00B4D8] shadow-2xl max-w-2xl mx-auto">
            <CardContent className="p-8">
              <Sparkles className="w-16 h-16 text-[#00B4D8] mx-auto mb-4" />
              <h3 className="text-3xl font-black text-gray-900 dark:text-white mb-4">
                {isRTL ? "🎉 ابدأ الآن مجاناً" : "🎉 Start Free Now"}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {isRTL 
                  ? "جرب جميع الخدمات مجاناً لمدة 14 يوم - بدون بطاقة ائتمان"
                  : "Try all services free for 14 days - no credit card required"}
              </p>
              <div className="flex flex-wrap gap-3 justify-center mb-6">
                <Badge className="bg-green-500 text-white px-4 py-2">
                  ✅ {isRTL ? "تجربة مجانية 14 يوم" : "14-day free trial"}
                </Badge>
                <Badge className="bg-blue-500 text-white px-4 py-2">
                  ⚡ {isRTL ? "إعداد في 5 دقائق" : "Setup in 5 minutes"}
                </Badge>
                <Badge className="bg-purple-500 text-white px-4 py-2">
                  🤖 {isRTL ? "مساعد AI مجاني" : "Free AI Assistant"}
                </Badge>
              </div>
              
              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link to={createPageUrl("RegisterCompany")} className="w-full sm:w-auto">
                  <Button size="lg" className="w-full bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white hover:opacity-90">
                    {isRTL ? "سجل شركتك" : "Register Company"}
                  </Button>
                </Link>
                <Button 
                  size="lg" 
                  variant="outline"
                  onClick={() => window.location.href = 'mailto:ZAIN-NADER@OUTLOOK.COM'}
                  className="w-full sm:w-auto"
                >
                  {isRTL ? "تواصل معنا" : "Contact Us"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}