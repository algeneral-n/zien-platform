import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { FileText, Bot, Menu, X, User, Users, FileSignature, LogOut, LayoutDashboard, Globe, Palette, Fingerprint, Lock, Mail, Phone, Search, FileSpreadsheet, CreditCard, MessageSquare, BarChart3, Car, MapPin, Crown, Calculator, Sparkles, Award, Settings, CheckCircle, Bell, Folder, TrendingUp, Shield, Activity, Building2, Key, Check, Briefcase, Brain, HardDrive, Plug, HelpCircle, Ticket, Grid3x3, ChevronRight, Eye } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../hooks/useLanguage";

const MobileBottomNav = React.memo(({ currentPage, notificationsCount = 0 }) => {
  const { t, currentLang: currentLanguage, supportedLanguages } = useLanguage();
  const [servicesLibraryOpen, setServicesLibraryOpen] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Load user data
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();
  }, []);
  
  const navItems = currentLanguage === 'ar' ? [
    { id: "home", icon: Grid3x3, label: "الخدمات", isHome: true },
    { id: "search", icon: Search, label: "بحث", page: "AdvancedSearch" },
    { id: "ai", icon: Bot, label: "RARE", page: "RAREAssistant" },
    { id: "language", icon: Globe, label: "لغة", isLanguage: true }
  ] : [
    { id: "home", icon: Grid3x3, label: "Services", isHome: true },
    { id: "search", icon: Search, label: "Search", page: "AdvancedSearch" },
    { id: "ai", icon: Bot, label: "RARE", page: "RAREAssistant" },
    { id: "language", icon: Globe, label: "Language", isLanguage: true }
  ];

  const moreMenuItems = currentLanguage === 'ar' ? [
    { icon: Search, label: "البحث", page: "AdvancedSearch" },
    { icon: User, label: "الحساب", page: "Settings" },
    { icon: Globe, label: "اللغة", page: "language", isLanguage: true },
    { icon: Palette, label: "المظهر", page: "theme", isTheme: true },
    { icon: Fingerprint, label: "البصمة", page: "biometric", isBiometric: true },
    { icon: LogOut, label: "تسجيل الخروج", page: "logout", action: () => base44.auth.logout() }
  ] : [
    { icon: Search, label: "Search", page: "AdvancedSearch" },
    { icon: User, label: "Account", page: "Settings" },
    { icon: Globe, label: "Language", page: "language", isLanguage: true },
    { icon: Palette, label: "Theme", page: "theme", isTheme: true },
    { icon: Fingerprint, label: "Biometric", page: "biometric", isBiometric: true },
    { icon: LogOut, label: "Logout", page: "logout", action: () => base44.auth.logout() }
  ];

  const getAllApps = () => {
    const SUPER_ADMIN_EMAIL = "algeneral.n.s@gmail.com";
    const isSuperAdmin = user?.email === SUPER_ADMIN_EMAIL;
    const isRTL = currentLanguage === 'ar';

    const apps = [
      // حافظة الحسابات
      { icon: FileText, label: isRTL ? "الفواتير" : "Invoices", page: "Invoices", color: "from-blue-500 to-indigo-500", group: isRTL ? "حسابات" : "Accounting" },
      { icon: CreditCard, label: isRTL ? "المدفوعات" : "Payments", page: "Payments", color: "from-green-500 to-teal-500", group: isRTL ? "حسابات" : "Accounting" },
      { icon: Calculator, label: isRTL ? "المحاسبة" : "Accounting", page: "Accounting", color: "from-orange-500 to-red-500", group: isRTL ? "حسابات" : "Accounting" },
      { icon: Crown, label: isRTL ? "الاشتراكات" : "Subscriptions", page: "Subscriptions", color: "from-purple-500 to-pink-500", group: isRTL ? "حسابات" : "Accounting" },
      { icon: BarChart3, label: isRTL ? "تقارير مالية" : "Financial Reports", page: "Reports", color: "from-indigo-500 to-blue-500", group: isRTL ? "حسابات" : "Accounting" },

      // حافظة الموظفين
      { icon: LayoutDashboard, label: isRTL ? "لوحة التحكم" : "Dashboard", page: "WorkplaceDashboard", color: "from-purple-600 to-pink-600", group: isRTL ? "موظفين" : "Employees" },
      { icon: Users, label: isRTL ? "بوابة الموظف" : "Employee Portal", page: "EmployeePortal", color: "from-indigo-500 to-purple-500", group: isRTL ? "موظفين" : "Employees" },
      { icon: Users, label: isRTL ? "التعاون الجماعي" : "Team Collaboration", page: "TeamCollaboration", color: "from-purple-500 to-pink-500", group: isRTL ? "موظفين" : "Employees" },
      { icon: Folder, label: isRTL ? "المشاريع" : "Projects", page: "Projects", color: "from-purple-500 to-indigo-500", group: isRTL ? "موظفين" : "Employees" },
      { icon: Users, label: "CRM", page: "CRM", color: "from-blue-500 to-cyan-500", group: isRTL ? "موظفين" : "Employees" },
      { icon: Mail, label: isRTL ? "التسويق بالبريد" : "Email Marketing", page: "EmailMarketing", color: "from-red-500 to-orange-500", group: isRTL ? "موظفين" : "Employees" },
      { icon: MessageSquare, label: isRTL ? "الدردشة" : "Chat", page: "Chat", color: "from-blue-500 to-sky-500", group: isRTL ? "موظفين" : "Employees" },
      { icon: Sparkles, label: isRTL ? "استوديو المحتوى" : "Content Studio", page: "ContentStudio", color: "from-pink-500 to-rose-500", group: isRTL ? "موظفين" : "Employees" },
      { icon: FileSpreadsheet, label: isRTL ? "عروض الأسعار" : "Quotes", page: "Quotes", color: "from-cyan-500 to-blue-500", group: isRTL ? "موظفين" : "Employees" },
      { icon: FileSignature, label: isRTL ? "العقود" : "Contracts", page: "Contracts", color: "from-indigo-500 to-purple-500", group: isRTL ? "موظفين" : "Employees" },
      { icon: TrendingUp, label: isRTL ? "تحليلات المبيعات" : "Sales Analytics", page: "SalesAnalytics", color: "from-cyan-500 to-blue-500", group: isRTL ? "موظفين" : "Employees" },

      // حافظة الحسابات - RARE المحاسبي
      { icon: LayoutDashboard, label: isRTL ? "لوحة التحكم" : "Dashboard", page: "AccountingDashboard", color: "from-cyan-500 to-blue-600", group: isRTL ? "حسابات" : "Accounting" },
      { icon: FileText, label: isRTL ? "الفواتير" : "Invoices", page: "Invoices", color: "from-blue-500 to-indigo-500", group: isRTL ? "حسابات" : "Accounting" },
      { icon: CreditCard, label: isRTL ? "المدفوعات" : "Payments", page: "Payments", color: "from-green-500 to-teal-500", group: isRTL ? "حسابات" : "Accounting" },
      { icon: Calculator, label: isRTL ? "المحاسبة" : "Accounting", page: "Accounting", color: "from-orange-500 to-red-500", group: isRTL ? "حسابات" : "Accounting" },
      { icon: Crown, label: isRTL ? "الاشتراكات" : "Subscriptions", page: "Subscriptions", color: "from-purple-500 to-pink-500", group: isRTL ? "حسابات" : "Accounting" },
      { icon: BarChart3, label: isRTL ? "تقارير مالية" : "Financial Reports", page: "Reports", color: "from-indigo-500 to-blue-500", group: isRTL ? "حسابات" : "Accounting" },

      // حافظة الإدارة - RARE الإداري
      { icon: LayoutDashboard, label: isRTL ? "لوحة التحكم" : "Dashboard", page: "CompanyMgmtDashboard", color: "from-orange-600 to-red-600", group: isRTL ? "إدارة" : "Management" },
      { icon: Users, label: isRTL ? "إدارة المستخدمين" : "User Management", page: "CompanyUsers", color: "from-cyan-500 to-blue-500", group: isRTL ? "إدارة" : "Management" },
      { icon: Users, label: isRTL ? "الموارد البشرية" : "HR System", page: "HRSystem", color: "from-pink-500 to-rose-500", group: isRTL ? "إدارة" : "Management" },
      { icon: CheckCircle, label: isRTL ? "المهام" : "Tasks", page: "Tasks", color: "from-blue-500 to-cyan-500", group: isRTL ? "إدارة" : "Management" },
      { icon: Bell, label: isRTL ? "التنبيهات" : "Alerts", page: "AlertManagement", color: "from-orange-500 to-amber-500", group: isRTL ? "إدارة" : "Management" },
      { icon: Brain, label: isRTL ? "تحليلات متقدمة" : "Advanced Analytics", page: "AdvancedAnalytics", color: "from-cyan-500 to-blue-600", group: isRTL ? "إدارة" : "Management" },
      { icon: BarChart3, label: isRTL ? "التقارير المخصصة" : "Custom Reports", page: "CustomReports", color: "from-blue-500 to-cyan-500", group: isRTL ? "إدارة" : "Management" },
      { icon: TrendingUp, label: isRTL ? "التحليلات الذكية" : "AI Analytics", page: "AIAnalytics", color: "from-purple-500 to-pink-500", group: isRTL ? "إدارة" : "Management" },

      // حافظة المسؤول - RARE الأول
      { icon: LayoutDashboard, label: isRTL ? "لوحة التحكم" : "Dashboard", page: "ExecutiveDashboard", color: "from-yellow-600 to-orange-600", group: isRTL ? "مسؤول" : "Executive" },
      { icon: Shield, label: isRTL ? "إدارة الأدوار" : "Role Management", page: "RoleManagement", color: "from-purple-500 to-violet-500", group: isRTL ? "مسؤول" : "Executive" },
      { icon: BarChart3, label: isRTL ? "تحليلات النظام" : "System Analytics", page: "SystemAnalytics", color: "from-blue-600 to-indigo-600", group: isRTL ? "مسؤول" : "Executive" },
      { icon: MessageSquare, label: isRTL ? "الدردشة الشاملة" : "Unified Chat", page: "Chat", color: "from-blue-500 to-sky-500", group: isRTL ? "مسؤول" : "Executive" },

      // حافظة زين
      { icon: Award, label: isRTL ? "من نحن" : "About Us", page: "About", color: "from-cyan-500 to-blue-500", group: isRTL ? "زين" : "ZIEN" },
      { icon: Sparkles, label: isRTL ? "لماذا نحن" : "Why Us", page: "WhyUs", color: "from-purple-500 to-pink-500", group: isRTL ? "زين" : "ZIEN" },
      { icon: Eye, label: isRTL ? "التجربة" : "Demo", page: "Demo", color: "from-green-500 to-emerald-500", group: isRTL ? "زين" : "ZIEN" },
      { icon: Building2, label: isRTL ? "تسجيل شركة" : "Register Company", page: "RegisterCompany", color: "from-blue-500 to-indigo-500", group: isRTL ? "زين" : "ZIEN" },
      { icon: HelpCircle, label: isRTL ? "الأسئلة الشائعة" : "FAQ", page: "HelpCenter", color: "from-blue-500 to-cyan-500", group: isRTL ? "زين" : "ZIEN" },
      { icon: Users, label: isRTL ? "دليل الاستخدام" : "User Guide", page: "HelpCenter", color: "from-indigo-500 to-purple-500", group: isRTL ? "زين" : "ZIEN" },
      { icon: Bot, label: isRTL ? "دليل RARE" : "RARE Guide", page: "HelpCenter", color: "from-purple-500 to-pink-500", group: isRTL ? "زين" : "ZIEN" },
      { icon: Shield, label: isRTL ? "سياسة الخصوصية" : "Privacy Policy", page: "HelpCenter", color: "from-green-500 to-emerald-500", group: isRTL ? "زين" : "ZIEN" },

      // حافظة المزيد
      { icon: Settings, label: isRTL ? "الإعدادات" : "Settings", page: "Settings", color: "from-gray-500 to-slate-500", group: isRTL ? "المزيد" : "More" },
      { icon: MapPin, label: isRTL ? "الخرائط" : "Maps", page: "Maps", color: "from-green-500 to-emerald-500", group: isRTL ? "المزيد" : "More" },
      { icon: Phone, label: "CarPlay", page: "CarPlay", color: "from-orange-500 to-amber-500", group: isRTL ? "المزيد" : "More" },
      { icon: Car, label: isRTL ? "إعداد CarPlay" : "CarPlay Setup", page: "CarPlaySetup", color: "from-cyan-500 to-blue-500", group: isRTL ? "المزيد" : "More" },
      { icon: HardDrive, label: isRTL ? "التخزين السحابي" : "Cloud Storage", page: "CloudStorage", color: "from-cyan-500 to-blue-500", group: isRTL ? "المزيد" : "More" },
      { icon: Plug, label: isRTL ? "التكاملات" : "Integrations", page: "Integrations", color: "from-teal-500 to-cyan-500", group: isRTL ? "المزيد" : "More" },
      { icon: HelpCircle, label: isRTL ? "مركز المساعدة" : "Help Center", page: "HelpCenter", color: "from-blue-500 to-cyan-500", group: isRTL ? "المزيد" : "More" },
      { icon: Ticket, label: isRTL ? "تذاكر الدعم" : "Support Tickets", page: "SupportTickets", color: "from-purple-500 to-pink-500", group: isRTL ? "المزيد" : "More" },

      // حافظة المؤسس - للمؤسس فقط (RARE المدير)
      ...(isSuperAdmin ? [
        { icon: Crown, label: isRTL ? "لوحة المؤسس" : "Founder Dashboard", page: "FounderDashboard", color: "from-yellow-600 to-orange-600", group: isRTL ? "المؤسس" : "Founder", superAdminOnly: true },
        { icon: Bot, label: isRTL ? "RARE المدير" : "RARE Director", page: "RAREAI", color: "from-purple-600 to-pink-600", group: isRTL ? "المؤسس" : "Founder", superAdminOnly: true },
        { icon: Shield, label: isRTL ? "لوحة الإدارة" : "Admin Panel", page: "AdminPanel", color: "from-yellow-600 to-orange-600", group: isRTL ? "المؤسس" : "Founder", superAdminOnly: true },
        { icon: Shield, label: isRTL ? "التحكم بالمنصة" : "Platform Control", page: "PlatformControl", color: "from-purple-600 to-pink-600", group: isRTL ? "المؤسس" : "Founder", superAdminOnly: true },
        { icon: Activity, label: isRTL ? "المخطط الرئيسي" : "Master Plan", page: "Roadmap", color: "from-indigo-600 to-purple-600", group: isRTL ? "المؤسس" : "Founder", superAdminOnly: true },
        { icon: Shield, label: isRTL ? "غرفة التحكم" : "Control Room", page: "ControlRoom", color: "from-red-600 to-rose-600", group: isRTL ? "المؤسس" : "Founder", superAdminOnly: true },
        { icon: Users, label: isRTL ? "المستخدمين" : "Users", page: "UserManagement", color: "from-orange-600 to-red-600", group: isRTL ? "المؤسس" : "Founder", superAdminOnly: true },
        { icon: Building2, label: isRTL ? "الشركات" : "Companies", page: "Companies", color: "from-yellow-600 to-orange-600", group: isRTL ? "المؤسس" : "Founder", superAdminOnly: true },
        { icon: Activity, label: isRTL ? "إجراءات الوكلاء" : "Agent Actions", page: "AgentActions", color: "from-pink-600 to-fuchsia-600", group: isRTL ? "المؤسس" : "Founder", superAdminOnly: true },
        { icon: Crown, label: isRTL ? "إدارة الاشتراكات" : "Subscriptions Mgmt", page: "SubscriptionManagement", color: "from-violet-600 to-purple-600", group: isRTL ? "المؤسس" : "Founder", superAdminOnly: true },
        { icon: Key, label: isRTL ? "إدارة API" : "API Management", page: "APIManagement", color: "from-green-600 to-emerald-600", group: isRTL ? "المؤسس" : "Founder", superAdminOnly: true },
        { icon: CheckCircle, label: isRTL ? "مركز الموافقات" : "Approval Center", page: "ApprovalCenter", color: "from-orange-600 to-red-600", group: isRTL ? "المؤسس" : "Founder", superAdminOnly: true },
        { icon: Shield, label: isRTL ? "سجلات التدقيق" : "Audit Logs", page: "AuditLogs", color: "from-red-500 to-orange-500", group: isRTL ? "المؤسس" : "Founder", superAdminOnly: true },
        { icon: Grid3x3, label: isRTL ? "البنية المعمارية" : "Architecture", page: "Architecture", color: "from-blue-600 to-purple-600", group: isRTL ? "المؤسس" : "Founder", superAdminOnly: true }
      ] : [])
    ];
    
    return apps;
  };

  const allApps = getAllApps();
  const groupedApps = allApps.reduce((acc, app) => {
    if (!acc[app.group]) acc[app.group] = [];
    acc[app.group].push(app);
    return acc;
  }, {});

  return (
    <>
      <motion.nav
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-[#0d2847] to-[#1a4a6e] dark:from-[#0a1929] dark:to-[#0d2847] backdrop-blur-xl border-t-3 border-[#5bc0eb]/50 shadow-[0_-8px_30px_rgba(0,0,0,0.4),0_-4px_15px_rgba(91,192,235,0.15),inset_0_1px_0_rgba(91,192,235,0.2)] z-50 md:hidden"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 8px)' }}
      >
        <div className="flex items-center justify-around px-3 py-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.page;

            // Home Button - Opens Services Library
            if (item.isHome) {
              return (
                <button
                  key={item.id}
                  onClick={() => setServicesLibraryOpen(!servicesLibraryOpen)}
                  className="flex flex-col items-center gap-1 flex-1"
                >
                  <motion.div
                    whileTap={{ scale: 0.85 }}
                    className="p-3 rounded-xl bg-[#0d2847]/60 hover:bg-[#1a4a6e]/70 border-2 border-[#5bc0eb]/40 hover:border-[#5bc0eb]/60 backdrop-blur-sm shadow-[0_4px_15px_rgba(0,0,0,0.3),0_0_15px_rgba(91,192,235,0.1),inset_0_1px_0_rgba(255,255,255,0.1)] transition-all"
                  >
                    <Icon className="w-5 h-5 text-[#5bc0eb]" />
                  </motion.div>
                  <span className="text-[10px] font-bold text-white/90">
                    {item.label}
                  </span>
                </button>
              );
            }

            // Language Button
            if (item.isLanguage) {
              return (
                <button
                  key={item.id}
                  onClick={() => setLanguageMenuOpen(!languageMenuOpen)}
                  className="flex flex-col items-center gap-1 flex-1"
                >
                  <motion.div
                    whileTap={{ scale: 0.85 }}
                    className="p-3 rounded-xl bg-[#0d2847]/60 hover:bg-[#1a4a6e]/70 border-2 border-[#5bc0eb]/40 hover:border-[#5bc0eb]/60 backdrop-blur-sm shadow-[0_4px_15px_rgba(0,0,0,0.3),0_0_15px_rgba(91,192,235,0.1),inset_0_1px_0_rgba(255,255,255,0.1)] transition-all"
                  >
                    <Icon className="w-5 h-5 text-[#5bc0eb]" />
                  </motion.div>
                  <span className="text-[10px] font-bold text-white/90">
                    {item.label}
                  </span>
                </button>
              );
            }

            return (
              <Link
                key={item.id}
                to={createPageUrl(item.page)}
                aria-label={`انتقال إلى صفحة ${item.label}`}
                className="flex flex-col items-center gap-1 flex-1 relative"
              >
                <motion.div
                  whileTap={{ scale: 0.85 }}
                  className={`p-3 rounded-xl transition-all ${
                    isActive
                      ? 'bg-gradient-to-br from-[#5bc0eb] to-[#3a8cc2] border-2 border-white/30 shadow-[0_4px_20px_rgba(91,192,235,0.4),0_0_20px_rgba(91,192,235,0.2)]'
                      : 'bg-[#0d2847]/60 hover:bg-[#1a4a6e]/70 border-2 border-[#5bc0eb]/40 hover:border-[#5bc0eb]/60 backdrop-blur-sm shadow-[0_4px_15px_rgba(0,0,0,0.3),0_0_15px_rgba(91,192,235,0.1),inset_0_1px_0_rgba(255,255,255,0.1)]'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]' : 'text-[#5bc0eb]'}`} />
                </motion.div>
                <span className={`text-[10px] font-bold ${
                  isActive ? 'text-white' : 'text-white/90'
                }`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
          
          {/* More Settings Menu */}
          <button
            onClick={() => setMoreMenuOpen(!moreMenuOpen)}
            className="flex flex-col items-center gap-1 flex-1"
          >
            <motion.div
              whileTap={{ scale: 0.85 }}
              className="p-3 rounded-xl bg-[#0d2847]/60 hover:bg-[#1a4a6e]/70 border-2 border-[#5bc0eb]/40 hover:border-[#5bc0eb]/60 backdrop-blur-sm shadow-[0_4px_15px_rgba(0,0,0,0.3),0_0_15px_rgba(91,192,235,0.1),inset_0_1px_0_rgba(255,255,255,0.1)] transition-all"
            >
              <User className="w-5 h-5 text-[#5bc0eb]" />
            </motion.div>
            <span className="text-[10px] font-bold text-white/90">
              {t('more') || (currentLanguage === 'ar' ? 'المزيد' : 'More')}
            </span>
          </button>
        </div>
      </motion.nav>

      {/* Services Library - Same as Web Design */}
      <AnimatePresence>
        {servicesLibraryOpen && (
          <>
            {/* الخلفية الضبابية الغامقة */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-xl z-40"
              onClick={() => setServicesLibraryOpen(false)}
            />

            {/* الحاوية الزجاجية الرئيسية - نفس تصميم الويب */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 50 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="md:hidden fixed inset-0 z-50 overflow-hidden border-2 border-[#5bc0eb]/30 shadow-[0_0_50px_rgba(91,192,235,0.15)] bg-gradient-to-b from-[#0d2847]/95 to-[#0a1929]/98 backdrop-blur-3xl"
            >
              {/* تأثير الخلفية المتحركة */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[#5bc0eb]/20 blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[#3B7DD8]/20 blur-[120px] animate-pulse" />
              </div>

              {/* الشريط العلوي الزجاجي */}
              <div className="relative z-20 flex items-center justify-between px-4 py-4 border-b-3 border-[#5bc0eb]/50 bg-gradient-to-r from-[#0d2847]/80 to-[#1a4a6e]/60 backdrop-blur-md shadow-[0_4px_20px_rgba(91,192,235,0.1)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1a4a6e]/60 to-[#143c5a]/40 border-2 border-[#5bc0eb]/40 flex items-center justify-center shadow-[0_0_20px_rgba(91,192,235,0.2)]">
                    <Grid3x3 className="w-5 h-5 text-[#5bc0eb]" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-white drop-shadow-lg">
                      {currentLanguage === 'ar' ? 'مكتبة التطبيقات' : 'App Library'}
                    </h2>
                    <p className="text-[#7ab8d9] text-xs font-medium">
                      {currentLanguage === 'ar' ? 'عالمك الرقمي في مكان واحد' : 'Your digital world'}
                    </p>
                  </div>
                </div>
                
                <button
                  onClick={() => setServicesLibraryOpen(false)}
                  className="w-9 h-9 rounded-full bg-[#0d2847]/60 hover:bg-red-500/20 border-2 border-[#5bc0eb]/40 hover:border-red-500/60 flex items-center justify-center transition-all group shadow-[0_0_15px_rgba(91,192,235,0.15)]"
                >
                  <X className="w-5 h-5 text-[#5bc0eb] group-hover:text-red-400" />
                </button>
              </div>

              {/* المحتوى الرئيسي */}
              <div className="relative z-10 p-4 overflow-y-auto h-[calc(100%-80px)] custom-scrollbar">
                <AnimatePresence mode="wait">
                  {!selectedFolder ? (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="grid grid-cols-2 gap-4"
                    >
                      {Object.entries(groupedApps).map(([groupName, apps], idx) => (
                        <motion.div
                          key={groupName}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedFolder(groupName)}
                          className="group cursor-pointer relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0d2847]/80 to-[#1a4a6e]/60 border-2 border-[#5bc0eb]/40 shadow-[0_15px_40px_rgba(0,0,0,0.4),0_0_20px_rgba(91,192,235,0.1)] transition-all duration-300"
                        >
                          {/* تأثير اللمعان */}
                          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-transparent pointer-events-none" />
                          
                          <div className="p-4 relative z-10 h-full flex flex-col">
                            <div className="flex justify-between items-start mb-3">
                              <div className="bg-[#0d2847]/70 backdrop-blur-md rounded-lg px-2 py-1 border border-[#5bc0eb]/50 shadow-[0_0_10px_rgba(91,192,235,0.1)]">
                                <h3 className="text-xs font-bold text-white tracking-wide">
                                  {groupName}
                                </h3>
                              </div>
                              <span className="w-6 h-6 rounded-full bg-[#0d2847]/70 flex items-center justify-center text-[10px] text-[#5bc0eb] font-bold border border-[#5bc0eb]/50">
                                {apps.length}
                              </span>
                            </div>

                            {/* معاينة الأيقونات */}
                            <div className="grid grid-cols-3 gap-1.5 mb-2 flex-1">
                              {apps.slice(0, 6).map((app, i) => {
                                const AppIcon = app.icon;
                                return (
                                  <div key={i} className="flex flex-col items-center justify-center gap-0.5">
                                    <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${app.color} flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.3)]`}>
                                      <AppIcon className="w-3.5 h-3.5 text-white" />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            <div className="flex items-center justify-end gap-1 text-white/40 text-[10px] font-medium">
                              <span>{currentLanguage === 'ar' ? 'فتح' : 'Open'}</span>
                              <ChevronRight className={`w-3 h-3 ${currentLanguage !== 'ar' && 'rotate-180'}`} />
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 50 }}
                      className="h-full"
                    >
                      {/* زر الرجوع والهيدر */}
                      <div className="flex items-center gap-3 mb-6">
                        <button
                          onClick={() => setSelectedFolder(null)}
                          className="w-10 h-10 rounded-xl bg-[#0d2847]/70 hover:bg-[#1a4a6e]/60 border-2 border-[#5bc0eb]/50 flex items-center justify-center text-[#5bc0eb] transition-all shadow-[0_0_15px_rgba(91,192,235,0.15)]"
                        >
                          <ChevronRight className={`w-5 h-5 ${currentLanguage === 'ar' ? '' : 'rotate-180'}`} />
                        </button>
                        <div>
                          <h2 className="text-xl font-black text-white drop-shadow-lg">
                            {selectedFolder}
                          </h2>
                          <p className="text-[#5bc0eb] text-xs">
                            {groupedApps[selectedFolder]?.length} {currentLanguage === 'ar' ? 'خدمة' : 'apps'}
                          </p>
                        </div>
                      </div>

                      {/* شبكة التطبيقات */}
                      <div className="grid grid-cols-4 gap-3">
                        {groupedApps[selectedFolder]?.map((app, i) => {
                          const AppIcon = app.icon;
                          return (
                            <motion.div
                              key={app.page + i}
                              initial={{ opacity: 0, scale: 0.8, y: 20 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              transition={{ delay: i * 0.03 }}
                            >
                              <Link
                                to={createPageUrl(app.page)}
                                onClick={() => { setServicesLibraryOpen(false); setSelectedFolder(null); }}
                                className="block group"
                              >
                                <div className="flex flex-col items-center gap-1.5">
                                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${app.color} flex items-center justify-center shadow-[0_8px_20px_rgba(0,0,0,0.3)] group-active:scale-95 transition-transform border border-white/20`}>
                                    <AppIcon className="w-7 h-7 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]" />
                                  </div>
                                  <span className="text-[10px] font-bold text-white/90 text-center leading-tight line-clamp-2 max-w-[60px]">
                                    {app.label}
                                  </span>
                                </div>
                              </Link>
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* More Menu Drawer */}
      <AnimatePresence>
        {moreMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMoreMenuOpen(false)}
              className="md:hidden fixed inset-0 bg-black/50 z-40"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25 }}
              className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 rounded-t-3xl shadow-2xl z-50 max-h-[70vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {currentLanguage === 'ar' ? 'المزيد' : 'More'}
                  </h3>
                  <button onClick={() => setMoreMenuOpen(false)}>
                    <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-4 pb-4">
                  {moreMenuItems.map((service, i) => {
                    const Icon = service.icon;
                    
                    // Logout Button
                    if (service.action) {
                      return (
                        <button
                          key={i}
                          onClick={() => {
                            service.action();
                            setMoreMenuOpen(false);
                          }}
                          className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                          <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                            <Icon className="w-6 h-6 text-white" />
                          </div>
                          <span className="text-xs text-center text-gray-900 dark:text-white font-medium">
                            {service.label}
                          </span>
                        </button>
                      );
                    }
                    
                    // Language Selector
                    if (service.isLanguage) {
                      return (
                        <button
                          key={i}
                          onClick={() => {
                            setMoreMenuOpen(false);
                            setLanguageMenuOpen(true);
                          }}
                          className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
                            <Icon className="w-6 h-6 text-white" />
                          </div>
                          <span className="text-xs text-center text-gray-900 dark:text-white font-medium">
                            {service.label}
                          </span>
                        </button>
                      );
                    }
                    
                    // Theme Selector
                    if (service.isTheme) {
                      return (
                        <button
                          key={i}
                          onClick={() => {
                            const currentTheme = localStorage.getItem('theme') || 'light';
                            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
                            localStorage.setItem('theme', newTheme);
                            if (newTheme === 'dark') {
                              document.documentElement.classList.add('dark');
                              document.body.style.backgroundColor = '#1a1a1a';
                              document.body.style.color = '#ffffff';
                            } else {
                              document.documentElement.classList.remove('dark');
                              document.body.style.backgroundColor = '';
                              document.body.style.color = '';
                            }
                            setMoreMenuOpen(false);
                            window.dispatchEvent(new Event('themeChanged'));
                          }}
                          className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                            <Icon className="w-6 h-6 text-white" />
                          </div>
                          <span className="text-xs text-center text-gray-900 dark:text-white font-medium">
                            {service.label}
                          </span>
                        </button>
                      );
                    }
                    
                    // Biometric Settings
                    if (service.isBiometric) {
                      return (
                        <Link
                          key={i}
                          to={createPageUrl('OwnerLogin')}
                          onClick={() => setMoreMenuOpen(false)}
                          className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                            <Icon className="w-6 h-6 text-white" />
                          </div>
                          <span className="text-xs text-center text-gray-900 dark:text-white font-medium">
                            {service.label}
                          </span>
                        </Link>
                      );
                    }
                    
                    // Default Link
                    return (
                      <Link
                        key={i}
                        to={createPageUrl(service.page)}
                        onClick={() => setMoreMenuOpen(false)}
                        className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800"
                      >
                        <div className="w-12 h-12 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-xl flex items-center justify-center shadow-lg">
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xs text-center text-gray-900 dark:text-white font-medium">
                          {service.label}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </>
          )}
          </AnimatePresence>

          {/* Language Selection Menu */}
          <AnimatePresence>
          {languageMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLanguageMenuOpen(false)}
              className="md:hidden fixed inset-0 bg-black/50 z-40"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25 }}
              className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 rounded-t-3xl shadow-2xl z-50 max-h-[70vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {currentLanguage === 'ar' ? 'اختر اللغة' : 'Select Language'}
                  </h3>
                  <button onClick={() => setLanguageMenuOpen(false)}>
                    <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 pb-4">
                  {supportedLanguages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        localStorage.setItem('language', lang.code);
                        document.documentElement.dir = lang.dir;
                        document.documentElement.lang = lang.code;
                        document.body.dir = lang.dir;
                        window.dispatchEvent(new Event('languageChanged'));
                        setLanguageMenuOpen(false);
                        window.location.reload();
                      }}
                      className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                        currentLanguage === lang.code
                          ? 'bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/30 dark:to-cyan-900/30 border-blue-500'
                          : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-blue-300'
                      }`}
                    >
                      <span className="text-3xl">{lang.flag}</span>
                      <div className="flex-1 text-left">
                        <div className="font-bold text-gray-900 dark:text-white text-sm">
                          {lang.name}
                        </div>
                      </div>
                      {currentLanguage === lang.code && (
                        <Check className="w-5 h-5 text-blue-600" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-xs text-gray-500 text-center">
                    {currentLanguage === 'ar' ? '🤖 مدعوم بالترجمة الآلية عبر RARE AI' : '🤖 Powered by RARE AI Auto-Translation'}
                  </p>
                </div>
              </div>
            </motion.div>
          </>
          )}
          </AnimatePresence>
          </>
          );
          });

          export default MobileBottomNav;