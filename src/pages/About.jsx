import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles, Shield, Zap, Globe, TrendingUp, Users,
  CheckCircle, Star, Brain, BarChart3, FileText, 
  MessageSquare, Clock, Award, Smartphone, CreditCard, 
  Headphones, Check
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import I18nLanguageSwitcher from "../components/i18n/LanguageSwitcher";

export default function About() {
  const [currentLanguage, setCurrentLanguage] = useState(() => localStorage.getItem('language') || 'ar');

  useEffect(() => {
    const handleLanguageChange = () => {
      setCurrentLanguage(localStorage.getItem('language') || 'ar');
    };
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  const features = currentLanguage === 'ar' ? [
    {
      icon: Brain,
      title: "ذكاء اصطناعي متقدم",
      description: "نظام RARE الذكي يدير كل شيء تلقائياً - من التذكيرات إلى التحليلات المعقدة",
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: Shield,
      title: "أمان بمستوى البنوك",
      description: "حماية متعددة الطبقات مع تشفير عسكري",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: Zap,
      title: "أداء فائق السرعة",
      description: "استجابة فورية وتحميل سريع لجميع العمليات",
      color: "from-yellow-500 to-orange-500"
    },
    {
      icon: Globe,
      title: "دعم +15 لغة",
      description: "واجهة متعددة اللغات مع دعم كامل للغات RTL",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: BarChart3,
      title: "تقارير وتحليلات شاملة",
      description: "رؤى مالية عميقة مع مخططات تفاعلية",
      color: "from-indigo-500 to-purple-500"
    },
    {
      icon: Users,
      title: "نظام HR كامل",
      description: "إدارة شاملة للموظفين والرواتب والحضور",
      color: "from-pink-500 to-rose-500"
    },
    {
      icon: FileText,
      title: "قوالب احترافية",
      description: "+20 قالب جاهز للفواتير والعقود والتقارير",
      color: "from-blue-500 to-indigo-500"
    },
    {
      icon: Zap,
      title: "أتمتة ذكية",
      description: "أتمتة المهام المتكررة لتوفير الوقت",
      color: "from-orange-500 to-red-500"
    },
    {
      icon: MessageSquare,
      title: "تعاون فوري",
      description: "دردشة مباشرة وتعاون في الوقت الفعلي",
      color: "from-cyan-500 to-blue-500"
    },
    {
      icon: CreditCard,
      title: "اشتراكات مرنة",
      description: "خطط مصممة لتناسب كل حجم عمل",
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: Clock,
      title: "تذكيرات ذكية",
      description: "لن تفوت موعد نهائي مهم مجدداً",
      color: "from-yellow-500 to-orange-500"
    },
    {
      icon: Smartphone,
      title: "تطبيق موبايل متقدم",
      description: "تجربة سلسة على جميع الأجهزة",
      color: "from-green-500 to-emerald-500"
    }
  ] : [
    {
      icon: Brain,
      title: "Advanced AI",
      description: "RARE smart system manages everything automatically - from reminders to complex analytics",
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: Shield,
      title: "Bank-Level Security",
      description: "Multi-layer protection with military encryption",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: Zap,
      title: "Super Fast Performance",
      description: "Instant response and fast loading for all operations",
      color: "from-yellow-500 to-orange-500"
    },
    {
      icon: Globe,
      title: "15+ Languages",
      description: "Multi-language interface with full RTL support",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: BarChart3,
      title: "Comprehensive Reports",
      description: "Deep financial insights with interactive charts",
      color: "from-indigo-500 to-purple-500"
    },
    {
      icon: Users,
      title: "Full HR System",
      description: "Complete employee, payroll and attendance management",
      color: "from-pink-500 to-rose-500"
    },
    {
      icon: FileText,
      title: "Professional Templates",
      description: "20+ ready templates for invoices, contracts and reports",
      color: "from-blue-500 to-indigo-500"
    },
    {
      icon: Zap,
      title: "Smart Automation",
      description: "Automate repetitive tasks to save time",
      color: "from-orange-500 to-red-500"
    },
    {
      icon: MessageSquare,
      title: "Instant Collaboration",
      description: "Live chat and real-time collaboration",
      color: "from-cyan-500 to-blue-500"
    },
    {
      icon: CreditCard,
      title: "Flexible Subscriptions",
      description: "Plans designed to fit every business size",
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: Clock,
      title: "Smart Reminders",
      description: "Never miss an important deadline again",
      color: "from-yellow-500 to-orange-500"
    },
    {
      icon: Smartphone,
      title: "Advanced Mobile App",
      description: "Seamless experience on all devices",
      color: "from-green-500 to-emerald-500"
    }
  ];

  const plans = currentLanguage === 'ar' ? [
    {
      name: "مجاني",
      price: 0,
      priceMonthly: 0,
      priceYearly: 0,
      description: "للتجربة والشركات الناشئة",
      features: [
        "1-5 مستخدمين",
        "إدارة الشركات الأساسية",
        "5 فواتير شهرياً",
        "تقارير أساسية",
        "RARE Assistant محدود",
        "دعم عبر البريد"
      ],
      color: "from-gray-400 to-gray-600",
      popular: false,
      recommended: false
    },
    {
      name: "المبتدئ",
      price: 300,
      priceMonthly: 300,
      priceYearly: 3000,
      description: "للشركات الصغيرة",
      users: "1-10 مستخدمين",
      features: [
        "1-10 مستخدمين",
        "نظام محاسبة كامل",
        "فواتير وعروض أسعار غير محدودة",
        "تقارير مالية متقدمة",
        "RARE Assistant كامل",
        "تذكيرات ذكية",
        "دعم فني أولوية",
        "تكاملات أساسية"
      ],
      color: "from-cyan-500 to-blue-600",
      popular: false,
      recommended: true,
      savings: "وفّر 600 د.إ سنوياً"
    },
    {
      name: "الأعمال",
      price: 1000,
      priceMonthly: 1000,
      priceYearly: 10000,
      description: "للشركات المتوسطة",
      users: "10-50 مستخدم",
      features: [
        "10-50 مستخدم",
        "جميع مميزات المبتدئ +",
        "نظام موارد بشرية HR",
        "إدارة المشاريع",
        "تحليلات AI متقدمة",
        "أتمتة ذكية",
        "تكاملات متقدمة",
        "دعم VIP",
        "تقارير مخصصة"
      ],
      color: "from-purple-500 to-pink-600",
      popular: true,
      recommended: false,
      savings: "وفّر 2,000 د.إ سنوياً"
    },
    {
      name: "الاحترافي",
      price: 5000,
      priceMonthly: 5000,
      priceYearly: 50000,
      description: "للمؤسسات الكبيرة",
      users: "50+ مستخدم",
      features: [
        "50+ مستخدم (غير محدود)",
        "جميع مميزات الأعمال +",
        "RARE المدير (للمؤسس)",
        "تحليلات تنبؤية",
        "أمان متقدم",
        "API مخصص",
        "مدير حساب مخصص",
        "تدريب فريقك",
        "دعم 24/7",
        "SLA مضمون 99.9%"
      ],
      color: "from-orange-500 to-red-600",
      popular: false,
      recommended: false,
      savings: "وفّر 10,000 د.إ سنوياً",
      enterprise: true
    }
  ] : [
    {
      name: "Free",
      price: 0,
      priceMonthly: 0,
      priceYearly: 0,
      description: "For trial and startups",
      features: [
        "1-5 users",
        "Basic company management",
        "5 invoices/month",
        "Basic reports",
        "Limited RARE Assistant",
        "Email support"
      ],
      color: "from-gray-400 to-gray-600",
      popular: false,
      recommended: false
    },
    {
      name: "Starter",
      price: 300,
      priceMonthly: 300,
      priceYearly: 3000,
      description: "For small businesses",
      users: "1-10 users",
      features: [
        "1-10 users",
        "Full accounting system",
        "Unlimited invoices & quotes",
        "Advanced financial reports",
        "Full RARE Assistant",
        "Smart reminders",
        "Priority support",
        "Basic integrations"
      ],
      color: "from-cyan-500 to-blue-600",
      popular: false,
      recommended: true,
      savings: "Save 600 AED/year"
    },
    {
      name: "Business",
      price: 1000,
      priceMonthly: 1000,
      priceYearly: 10000,
      description: "For medium businesses",
      users: "10-50 users",
      features: [
        "10-50 users",
        "All Starter features +",
        "HR System",
        "Project Management",
        "Advanced AI Analytics",
        "Smart Automation",
        "Advanced integrations",
        "VIP support",
        "Custom reports"
      ],
      color: "from-purple-500 to-pink-600",
      popular: true,
      recommended: false,
      savings: "Save 2,000 AED/year"
    },
    {
      name: "Professional",
      price: 5000,
      priceMonthly: 5000,
      priceYearly: 50000,
      description: "For large enterprises",
      users: "50+ users",
      features: [
        "50+ users (unlimited)",
        "All Business features +",
        "RARE Director (for founder)",
        "Predictive analytics",
        "Advanced security",
        "Custom API",
        "Dedicated account manager",
        "Team training",
        "24/7 support",
        "99.9% SLA guaranteed"
      ],
      color: "from-orange-500 to-red-600",
      popular: false,
      recommended: false,
      savings: "Save 10,000 AED/year",
      enterprise: true
    }
  ];

  const stats = currentLanguage === 'ar' ? [
    { value: "500+", label: "مستخدم نشط" },
    { value: "50+", label: "شركة" },
    { value: "10K+", label: "فاتورة" },
    { value: "5", label: "دول" }
  ] : [
    { value: "500+", label: "Active Users" },
    { value: "50+", label: "Companies" },
    { value: "10K+", label: "Invoices" },
    { value: "5", label: "Countries" }
  ];

  const whyBest = currentLanguage === 'ar' ? [
    { icon: Brain, title: "ذكاء حقيقي", desc: "ليس مجرد chatbot - نظام ذكاء متعدد الوكلاء" },
    { icon: Shield, title: "أمان مطلق", desc: "معايير أمان بنكية مع تشفير عسكري" },
    { icon: Zap, title: "سرعة خارقة", desc: "أسرع 10 مرات من المنافسين" },
    { icon: Globe, title: "عالمي ومحلي", desc: "لغات متعددة مع دعم كامل للثقافة المحلية" },
    { icon: TrendingUp, title: "دقة 99.9%", desc: "في التنبؤات والتحليلات" },
    { icon: Clock, title: "توفير 80% من الوقت", desc: "الأتمتة الذكية تنجز المهام تلقائياً" }
  ] : [
    { icon: Brain, title: "True Intelligence", desc: "Not just a chatbot - multi-agent AI system" },
    { icon: Shield, title: "Absolute Security", desc: "Bank-grade standards with military encryption" },
    { icon: Zap, title: "Super Speed", desc: "10x faster than competitors" },
    { icon: Globe, title: "Global & Local", desc: "Multi-language with full cultural support" },
    { icon: TrendingUp, title: "99.9% Accuracy", desc: "In predictions and analytics" },
    { icon: Clock, title: "Save 80% Time", desc: "Smart automation handles tasks automatically" }
  ];



  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 relative pb-20 md:pb-0">
      {/* Language Switcher - Top Right */}
      <div className="fixed top-4 right-4 z-50">
        <I18nLanguageSwitcher variant="default" size="sm" showLabel={true} />
      </div>


      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden bg-gradient-to-r from-[#00B4D8] via-[#0077B6] to-[#1e3a8a] rounded-3xl p-6 md:p-12 text-white mb-12"
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 md:w-60 md:h-60 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-60 h-60 md:w-80 md:h-80 bg-white rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative z-10 text-center">
          <Badge className="mb-4 bg-white/20 text-white border-0">
            <Sparkles className="w-4 h-4 ml-2" />
            {currentLanguage === 'ar' ? 'النظام الأكثر تقدماً في المنطقة' : 'Most Advanced System in the Region'}
          </Badge>
          
          <div className="mb-4">
            <Badge className="bg-white/90 text-[#00B4D8] border-0 px-6 py-3 text-xl md:text-3xl font-black rounded-2xl shadow-xl">
              {currentLanguage === 'ar' ? '🎯 هدفنا' : '🎯 Our Goal'}
            </Badge>
          </div>
          
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-6 md:mb-8 text-white/90">
            {currentLanguage === 'ar' ? 'تمكين الأعمال بالذكاء الاصطناعي' : 'Empower Businesses with AI'}
          </h1>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center px-4">
            <Link to={createPageUrl("RegisterCompany")}>
              <Button size="lg" className="w-full sm:w-auto bg-white text-[#00B4D8] hover:bg-gray-100 font-bold shadow-xl">
                {currentLanguage === 'ar' ? 'سجل شركتك الآن' : 'Register Your Company'}
              </Button>
            </Link>
            <Link to={createPageUrl("Demo")}>
              <Button 
                size="lg" 
                variant="outline" 
                className="w-full sm:w-auto border-2 border-white text-white hover:bg-white/10"
              >
                {currentLanguage === 'ar' ? 'جرب الديمو' : 'Try Demo'}
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Contact Form & Channels */}
      <motion.div
        id="contact-form"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 px-4"
      >
        <Card className="bg-white dark:bg-gray-900 border-2 border-[#00B4D8] shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white p-6 text-center">
            <h3 className="text-2xl md:text-3xl font-bold mb-2">
              {currentLanguage === 'ar' ? '📞 تواصل معنا' : '📞 Contact Us'}
            </h3>
            <p className="text-white/90">
              {currentLanguage === 'ar' ? 'نحن هنا لمساعدتك في أي وقت' : 'We\'re here to help you anytime'}
            </p>
          </div>
          <CardContent className="p-6 md:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Contact Form */}
              <div className="lg:col-span-2">
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  const formData = new FormData(e.target);
                  const name = formData.get('name');
                  const email = formData.get('email');
                  const subject = formData.get('subject');
                  const message = formData.get('message');
                  
                  try {
                    await base44.integrations.Core.SendEmail({
                      to: 'ZAIN-NADER@OUTLOOK.COM',
                      subject: `${subject} - من ${name}`,
                      body: `
                        <h3>رسالة جديدة من موقع ZIEN</h3>
                        <p><strong>الاسم:</strong> ${name}</p>
                        <p><strong>البريد الإلكتروني:</strong> ${email}</p>
                        <p><strong>الموضوع:</strong> ${subject}</p>
                        <p><strong>الرسالة:</strong></p>
                        <p>${message}</p>
                      `
                    });
                    alert(currentLanguage === 'ar' ? 'تم إرسال رسالتك بنجاح! سنتواصل معك قريباً.' : 'Your message has been sent successfully! We will contact you soon.');
                    e.target.reset();
                  } catch (error) {
                    alert(currentLanguage === 'ar' ? 'حدث خطأ في إرسال الرسالة. يرجى المحاولة مرة أخرى.' : 'An error occurred while sending the message. Please try again.');
                  }
                }} className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold mb-2 text-gray-700 dark:text-gray-300">
                      {currentLanguage === 'ar' ? 'الاسم' : 'Name'}
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 focus:border-[#00B4D8] focus:ring-2 focus:ring-[#00B4D8]/20 outline-none transition-all bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      placeholder={currentLanguage === 'ar' ? 'أدخل اسمك' : 'Enter your name'}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold mb-2 text-gray-700 dark:text-gray-300">
                      {currentLanguage === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 focus:border-[#00B4D8] focus:ring-2 focus:ring-[#00B4D8]/20 outline-none transition-all bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      placeholder={currentLanguage === 'ar' ? 'أدخل بريدك الإلكتروني' : 'Enter your email'}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold mb-2 text-gray-700 dark:text-gray-300">
                      {currentLanguage === 'ar' ? 'الموضوع' : 'Subject'}
                    </label>
                    <input
                      type="text"
                      name="subject"
                      required
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 focus:border-[#00B4D8] focus:ring-2 focus:ring-[#00B4D8]/20 outline-none transition-all bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      placeholder={currentLanguage === 'ar' ? 'موضوع الرسالة' : 'Message subject'}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold mb-2 text-gray-700 dark:text-gray-300">
                      {currentLanguage === 'ar' ? 'الرسالة' : 'Message'}
                    </label>
                    <textarea
                      name="message"
                      required
                      rows={5}
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 focus:border-[#00B4D8] focus:ring-2 focus:ring-[#00B4D8]/20 outline-none transition-all bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
                      placeholder={currentLanguage === 'ar' ? 'اكتب رسالتك هنا...' : 'Write your message here...'}
                    />
                  </div>
                  
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white hover:opacity-90 font-bold"
                  >
                    {currentLanguage === 'ar' ? 'إرسال الرسالة' : 'Send Message'}
                  </Button>
                </form>
              </div>
              
              {/* Contact Channels */}
              <div className="space-y-3">
                <h4 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">
                  {currentLanguage === 'ar' ? 'أو تواصل مباشرة' : 'Or Contact Directly'}
                </h4>
                <Button
                  onClick={() => window.location.href = 'tel:+971529211077'}
                  className="w-full bg-white dark:bg-gray-800 text-[#00B4D8] hover:bg-gray-100 dark:hover:bg-gray-700 font-bold border-2 border-[#00B4D8]"
                >
                  <Headphones className="w-5 h-5 ml-2" />
                  {currentLanguage === 'ar' ? 'اتصل الآن' : 'Call Now'}
                </Button>
                <Button
                  onClick={() => window.open('https://wa.me/971529211077', '_blank')}
                  className="w-full bg-green-500 text-white hover:bg-green-600 font-bold"
                >
                  <MessageSquare className="w-5 h-5 ml-2" />
                  {currentLanguage === 'ar' ? 'واتساب' : 'WhatsApp'}
                </Button>
                <Button
                  onClick={() => window.location.href = 'mailto:ZAIN-NADER@OUTLOOK.COM'}
                  className="w-full bg-white dark:bg-gray-800 text-[#00B4D8] hover:bg-gray-100 dark:hover:bg-gray-700 font-bold border-2 border-[#00B4D8]"
                >
                  <MessageSquare className="w-5 h-5 ml-2" />
                  {currentLanguage === 'ar' ? 'أرسل بريد' : 'Send Email'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Vision & Mission Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 px-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-2 border-blue-400 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 hover:shadow-2xl transition-all">
            <CardContent className="p-6">
              <div className="text-5xl mb-4 text-center">🎯</div>
              <div className="flex justify-center mb-3">
                <Badge className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white border-0 px-6 py-2 text-lg font-bold rounded-xl shadow-lg">
                  {currentLanguage === 'ar' ? 'الهدف' : 'Our Goal'}
                </Badge>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 text-center leading-relaxed">
                {currentLanguage === 'ar' 
                  ? 'جعل الذكاء الاصطناعي المتقدم متاحاً لكل الشركات - من الصغيرة إلى الكبيرة - بأسعار معقولة وسهولة استخدام فائقة'
                  : 'Making advanced AI accessible to all businesses - from small to large - with affordable prices and exceptional ease of use'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-purple-400 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 hover:shadow-2xl transition-all">
            <CardContent className="p-6">
              <div className="text-5xl mb-4 text-center">🚀</div>
              <div className="flex justify-center mb-3">
                <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0 px-6 py-2 text-lg font-bold rounded-xl shadow-lg">
                  {currentLanguage === 'ar' ? 'الرؤية' : 'Vision'}
                </Badge>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 text-center leading-relaxed">
                {currentLanguage === 'ar' 
                  ? 'أن نكون المنصة الأولى عالمياً في دمج الذكاء الاصطناعي مع إدارة الأعمال، حيث يعمل AI كمساعد ذكي حقيقي وليس مجرد أداة'
                  : 'To be the world\'s #1 platform integrating AI with business management, where AI works as a true intelligent assistant, not just a tool'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-green-400 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 hover:shadow-2xl transition-all">
            <CardContent className="p-6">
              <div className="text-5xl mb-4 text-center">💡</div>
              <div className="flex justify-center mb-3">
                <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 px-6 py-2 text-lg font-bold rounded-xl shadow-lg">
                  {currentLanguage === 'ar' ? 'القيمة' : 'Value'}
                </Badge>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 text-center leading-relaxed">
                {currentLanguage === 'ar' 
                  ? 'نوفر لك 80% من وقتك ونزيد إنتاجيتك 5 أضعاف من خلال أتمتة ذكية ومساعد AI يفهم احتياجاتك ويتعلم من تفاعلاتك'
                  : 'We save you 80% of your time and increase your productivity 5x through intelligent automation and an AI assistant that understands your needs and learns from your interactions'}
              </p>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* Problem & Solution Section - Table Format */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 px-4"
      >
        <Card className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950 border-2 border-orange-300 dark:border-orange-700 overflow-hidden">
          <CardContent className="p-0">
            {/* Table Header */}
            <div className="grid grid-cols-2 bg-gradient-to-r from-red-500 to-orange-500 text-white">
              <div className="p-4 md:p-6 border-l-2 border-white/20 text-center">
                <h3 className="text-lg md:text-2xl font-bold flex items-center justify-center gap-2">
                  ⚠️ {currentLanguage === 'ar' ? 'المشكلة' : 'Problem'}
                </h3>
              </div>
              <div className="p-4 md:p-6 text-center bg-gradient-to-r from-green-500 to-emerald-500">
                <h3 className="text-lg md:text-2xl font-bold flex items-center justify-center gap-2">
                  ✅ {currentLanguage === 'ar' ? 'الحل' : 'Solution'}
                </h3>
              </div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {[
                {
                  problem: currentLanguage === 'ar' ? 'أنظمة إدارة معقدة تحتاج خبراء ومتخصصين' : 'Complex management systems requiring experts',
                  solution: currentLanguage === 'ar' ? 'واجهة بسيطة وذكية - أي شخص يستطيع الاستخدام' : 'Simple, smart interface - anyone can use'
                },
                {
                  problem: currentLanguage === 'ar' ? 'مهام روتينية تستهلك 6-8 ساعات يومياً' : 'Routine tasks consuming 6-8 hours daily',
                  solution: currentLanguage === 'ar' ? 'RARE AI ينجز المهام تلقائياً في دقائق' : 'RARE AI completes tasks automatically in minutes'
                },
                {
                  problem: currentLanguage === 'ar' ? 'تقارير مملة تحتاج تحليل يدوي معقد' : 'Boring reports needing complex manual analysis',
                  solution: currentLanguage === 'ar' ? 'تقارير ذكية مع رؤى تنبؤية فورية' : 'Smart reports with instant predictive insights'
                },
                {
                  problem: currentLanguage === 'ar' ? 'عدم وجود مساعد يفهم سياق عملك' : 'No assistant understanding your business context',
                  solution: currentLanguage === 'ar' ? 'RARE يتعلم من تفاعلاتك ويفهم احتياجاتك' : 'RARE learns from interactions and understands needs'
                },
                {
                  problem: currentLanguage === 'ar' ? 'تكامل صعب مع أنظمة أخرى' : 'Difficult integration with other systems',
                  solution: currentLanguage === 'ar' ? 'تكاملات جاهزة مع +20 نظام شهير' : 'Ready integrations with 20+ popular systems'
                },
                {
                  problem: currentLanguage === 'ar' ? 'دعم فني بطيء وغير مفيد' : 'Slow and unhelpful technical support',
                  solution: currentLanguage === 'ar' ? 'RARE AI يجيب فوراً 24/7 بـ15 لغة' : 'RARE AI responds instantly 24/7 in 15 languages'
                }
              ].map((row, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="grid grid-cols-2"
                >
                  <div className="p-4 md:p-6 border-l-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                    <div className="flex items-start gap-2">
                      <span className="text-red-500 font-bold text-xl">❌</span>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{row.problem}</p>
                    </div>
                  </div>
                  <div className="p-4 md:p-6 bg-green-50/50 dark:bg-green-950/30">
                    <div className="flex items-start gap-2">
                      <span className="text-green-500 font-bold text-xl">✓</span>
                      <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">{row.solution}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-12 px-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="text-center hover:shadow-xl transition-shadow">
              <CardContent className="p-4 md:p-6">
                <p className="text-2xl md:text-4xl font-bold text-[#00B4D8] mb-1 md:mb-2">{stat.value}</p>
                <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Features Section */}
      <div className="mb-16 px-4">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl md:text-4xl font-bold mb-3 md:mb-4">
            {currentLanguage === 'ar' ? 'المزايا الرئيسية' : 'Key Features'}
          </h2>
          <p className="text-base md:text-xl text-gray-600 dark:text-gray-400">
            {currentLanguage === 'ar' ? 'كل ما تحتاجه لإدارة أعمالك في منصة واحدة قوية' : 'Everything you need to manage your business in one powerful platform'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="hover:shadow-2xl transition-all duration-300 h-full">
                  <CardContent className="p-4 md:p-6">
                    <div className={`w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-3 md:mb-4`}>
                      <Icon className="w-6 h-6 md:w-7 md:h-7 text-white" />
                    </div>
                    <h3 className="text-base md:text-lg font-bold mb-2">{feature.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Pricing Section */}
      <div className="mb-16 px-4">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl md:text-4xl font-bold mb-3 md:mb-4">
            {currentLanguage === 'ar' ? 'الأسعار' : 'Pricing'}
          </h2>
          <p className="text-base md:text-xl text-gray-600 dark:text-gray-400">
            {currentLanguage === 'ar' ? 'خطط تناسب جميع الأحجام' : 'Plans for all sizes'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {plans.map((plan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="relative"
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                  <Badge className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-3 md:px-4 py-1">
                    <Star className="w-3 h-3 ml-1" />
                    {currentLanguage === 'ar' ? 'الأكثر شعبية' : 'Most Popular'}
                  </Badge>
                </div>
              )}
              
              <Card className={`${plan.popular ? 'border-4 border-purple-500 shadow-2xl' : ''} h-full`}>
                <CardContent className="p-4 md:p-6">
                  <div className={`w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br ${plan.color} rounded-2xl flex items-center justify-center mx-auto mb-3 md:mb-4`}>
                    <CreditCard className="w-6 h-6 md:w-8 md:h-8 text-white" />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-center mb-2">{plan.name}</h3>
                  <p className="text-center text-sm text-gray-600 dark:text-gray-400 mb-4">{plan.description}</p>
                  <div className="text-center mb-4">
                    <span className="text-3xl md:text-4xl font-bold">{plan.price}</span>
                    <span className="text-lg text-gray-600 dark:text-gray-400 mr-1">
                      {currentLanguage === 'ar' ? 'د.إ' : 'AED'}
                    </span>
                    <span className="text-gray-600 dark:text-gray-400">
                      {currentLanguage === 'ar' ? '/شهرياً' : '/month'}
                    </span>
                  </div>
                  <ul className="space-y-2 mb-6">
                    {plan.features.map((feature, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link to={createPageUrl("RegisterCompany")}>
                    <Button className={`w-full ${plan.popular ? 'bg-gradient-to-r from-purple-500 to-pink-600' : 'bg-gradient-to-r from-[#00B4D8] to-[#0077B6]'}`}>
                      {currentLanguage === 'ar' 
                        ? 'سجل شركتك'
                        : 'Register Company'}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Why Best Section */}
      <div className="mb-16 px-4">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl md:text-4xl font-bold mb-3 md:mb-4">
            {currentLanguage === 'ar' ? 'لماذا ZIEN الخيار الأفضل؟' : 'Why ZIEN is the Best Choice?'}
          </h2>
          <p className="text-base md:text-xl text-gray-600 dark:text-gray-400">
            {currentLanguage === 'ar' ? 'لسنا مجرد منصة - نحن شريك نجاحك' : "We're not just a platform - we're your success partner"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {whyBest.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="hover:shadow-xl transition-all h-full">
                  <CardContent className="p-4 md:p-6 text-center">
                    <Icon className="w-10 h-10 md:w-12 md:h-12 text-[#00B4D8] mx-auto mb-3 md:mb-4" />
                    <h3 className="text-base md:text-lg font-bold mb-2">{item.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* CTA Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] rounded-3xl p-6 md:p-12 text-white text-center mx-4"
      >
        <Award className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 md:mb-6" />
        <h2 className="text-2xl md:text-4xl font-bold mb-3 md:mb-4">
          {currentLanguage === 'ar' ? 'جاهز لتحويل أعمالك؟' : 'Ready to Transform Your Business?'}
        </h2>
        <p className="text-base md:text-xl text-white/90 mb-6 md:mb-8">
          {currentLanguage === 'ar' ? 'انضم لـ 500+ شركة تثق بـ ZIEN' : 'Join 500+ companies that trust ZIEN'}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to={createPageUrl("RegisterCompany")}>
            <Button size="lg" className="w-full sm:w-auto bg-white text-[#00B4D8] hover:bg-gray-100 font-bold">
              {currentLanguage === 'ar' ? 'سجل شركتك الآن' : 'Register Your Company'}
            </Button>
          </Link>
          <Button 
            size="lg" 
            variant="outline" 
            onClick={() => {
              const contactSection = document.querySelector('#contact-form');
              if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="w-full sm:w-auto border-2 border-white text-white hover:bg-white/10"
          >
            {currentLanguage === 'ar' ? 'تواصل معنا' : 'Contact Us'}
          </Button>
        </div>
        <p className="text-xs md:text-sm text-white/80 mt-4 md:mt-6">
          {currentLanguage === 'ar' 
            ? '✓ لا حاجة لبطاقة ائتمان • ✓ تجربة مجانية 14 يوم • ✓ إلغاء في أي وقت'
            : '✓ No credit card • ✓ 14 day free trial • ✓ Cancel anytime'}
        </p>
      </motion.div>
    </div>
  );
}