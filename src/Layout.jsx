import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "./utils";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import PWAInstallPrompt from "./components/pwa/PWAInstallPrompt";
import OfflineIndicator from "./components/pwa/OfflineIndicator";
import PWAManager from "./components/pwa/PWAManager";
import OfflineDataManager from "./components/pwa/OfflineDataManager";
import IOSInstallGuide from "./components/pwa/IOSInstallGuide";
import DraggableFloatingAI from "./components/rare/DraggableFloatingAI";
import ContractReminders from "./components/contracts/ContractReminders";
import ActivityTracker from "./components/rare/ActivityTracker";
import AdvancedSearch from "./components/search/AdvancedSearch";
import LiveChatDialog from "./components/support/LiveChatDialog";
import NotificationCenter from "./components/notifications/NotificationCenter";
import SmartNotificationCenter from "./components/notifications/SmartNotificationCenter";
import RealtimeNotificationEngine from "./components/notifications/RealtimeNotificationEngine";
import InAppNotificationCenter from "./components/notifications/InAppNotificationCenter";
import UnifiedSearch from "./components/search/UnifiedSearch";
import QuickNavigator from "./components/navigation/QuickNavigator";
import AIChatbot from "./components/support/AIChatbot";
import LanguageSwitcher from "./components/language/LanguageSwitcher";
import I18nLanguageSwitcher from "./components/i18n/LanguageSwitcher";
import TranslationProvider from "./components/i18n/TranslationProvider";
import "./components/i18n/polyfillGetTranslation";
import AppLibraryView from "./components/library/AppLibraryView";
import AuthGuard from "./components/auth/AuthGuard";
import EnhancedSecurityGuard from "./components/security/EnhancedSecurityGuard";
import PostAuthProcessor from "./components/auth/PostAuthProcessor";
import MultiTenantLoginGuard from "./components/auth/MultiTenantLoginGuard";

import SplashScreen from "./components/splash/SplashScreen";
import EnhancedVoiceAssistant from "./components/voice/EnhancedVoiceAssistant";
import LoadingSpinner from "./components/shared/LoadingSpinner";
import { useLanguage } from "./components/hooks/useLanguage";
import MobileBottomNav from "./components/mobile/MobileBottomNav";
import PerformanceOptimizer from "./components/performance/PerformanceOptimizer";
import DataPrefetcher from "./components/performance/DataPrefetcher";
import SwipeNavigator from "./components/navigation/SwipeNavigator";
import ZienThemeProvider, { useTheme } from "./components/theme/ZienThemeProvider";
import ThemeManager from "./components/theme/ThemeManager";
import MobileRAREButton from "./components/rare/MobileRAREButton";
import {
  LayoutDashboard, Building2, FileText, HelpCircle, Ticket, FileSpreadsheet, FileSignature, CreditCard,
  MessageSquare, BarChart3, Bot, Menu, LogOut, Bell, Settings, Plug,
  Users, Shield, Activity, Award, Calculator, Search, Crown, Mail, Sparkles, Phone,
  CheckCircle, Grid3x3, MapPin, Folder, Brain, TrendingUp, Key, Calendar, Eye as EyeIcon,
  HardDrive, Car
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useQueryClient } from "@tanstack/react-query";

// Inner component that uses useTheme (must be inside ZienThemeProvider)
const LayoutInner = ({ children, currentPageName }) => {
  const navigate = useNavigate();
  const { t, currentLang, changeLanguage, supportedLanguages } = useLanguage();
  const themeContext = useTheme();
  const theme = themeContext?.theme || 'light';
  const toggleTheme = themeContext?.toggleTheme || (() => {});
  const isRTL = themeContext?.isRTL || false;
  const setIsRTL = themeContext?.setIsRTL || (() => {});
  
  const currentLanguage = currentLang;
  const [user, setUser] = useState(null);
  const [appsMenuOpen, setAppsMenuOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [unifiedSearchOpen, setUnifiedSearchOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [aiChatMinimized, setAiChatMinimized] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [voiceCallOpen, setVoiceCallOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [quickNavOpen, setQuickNavOpen] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!queryClient) return;
    queryClient.setDefaultOptions({
      queries: {
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false,
        retry: 0,
        retryDelay: (attempt) => Math.min(5000, 500 + attempt * 500) + Math.floor(Math.random() * 500),
        staleTime: 10 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
      },
      mutations: { retry: 0 }
    });
  }, [queryClient]);

  // Public pages that don't require authentication
  const publicPages = ['About', 'WhyUs', 'RegisterCompany', 'Landing', 'Demo', 'Home'];
  const isPublicPage = publicPages.includes(currentPageName);

  useEffect(() => {
    if (!isPublicPage) {
      checkAuthAndLoadUser();
    }
    
    if (currentPageName) {
      ActivityTracker.trackPageView(currentPageName);
    }
  }, [currentPageName, isPublicPage]);

  useEffect(() => {
    if (user?.email) {
      RealtimeNotificationEngine.startListening(user.email);
      RealtimeNotificationEngine.requestPermission();
      
      // Load companies once user is known
      loadCompanies(user.email);

      return () => {
        RealtimeNotificationEngine.stopListening();
      };
    }
  }, [user]);

  useEffect(() => {
    const lang = supportedLanguages.find(l => l.code === currentLanguage);
    if (setIsRTL) {
      setIsRTL(lang?.dir === 'rtl');
    }
  }, [currentLanguage, supportedLanguages, setIsRTL]);

  const checkAuthAndLoadUser = async () => {
    try {
      const userData = await base44.auth.me();
      if (userData.email === 'algeneral.n.s@gmail.com') {
        userData.role = 'admin';
        userData.isPlatformOwner = true;
      }

      setUser(userData);
      if (typeof window !== 'undefined') {
        window.__B44_USER_EMAIL = userData.email;
      }

      // بعد تسجيل الدخول، وجّه المستخدم للصفحة الرئيسية إن كان على صفحة عامة
      if (isPublicPage) {
        navigate(createPageUrl('Home'));
      }

      if (userData.role !== 'admin') {
        checkSubscriptionStatus(userData);
      }
    } catch (error) {
      console.error("Error loading user:", error);
      base44.auth.redirectToLogin(createPageUrl('Home'));
    }
  };

  const checkSubscriptionStatus = async (userData) => {
    try {
      const companiesData = await base44.entities.Company.filter({ admin_email: userData.email });
      
      if (companiesData.length > 0) {
        const company = companiesData[0];
        const subscriptionTier = company.subscription_tier || 'free';
        localStorage.setItem('subscription_tier', subscriptionTier);
        
        if (subscriptionTier === 'free' && isRestrictedPage(currentPageName)) {
          window.location.href = createPageUrl('Subscriptions');
        }
      }
    } catch (error) {
      console.error("Error checking subscription:", error);
    }
  };

  const isRestrictedPage = (pageName) => {
    const freePlanPages = ['Dashboard', 'Subscriptions', 'About', 'Settings'];
    return !freePlanPages.includes(pageName);
  };

  const loadCompanies = async (adminEmail) => {
    try {
      if (!adminEmail) return;
      const companiesData = await base44.entities.Company.filter({ admin_email: adminEmail }, '-updated_date', 50);
      setCompanies(companiesData);
      if (companiesData.length > 0 && !selectedCompany) {
        setSelectedCompany(companiesData[0]);
      }
    } catch (error) {
      console.error("Error loading companies:", error);
    }
  };

  const getAllApps = () => {
    const SUPER_ADMIN_EMAIL = "algeneral.n.s@gmail.com";
    const isSuperAdmin = user?.email === SUPER_ADMIN_EMAIL;

    const apps = [
      { name: isRTL ? "لوحة التحكم" : "Dashboard", icon: LayoutDashboard, page: "AccountingDashboard", color: "from-cyan-500 to-blue-600", group: isRTL ? "حسابات" : "Accounting", rareAgent: "accounting" },
      { name: t("invoices"), icon: FileText, page: "Invoices", color: "from-blue-500 to-indigo-500", group: isRTL ? "حسابات" : "Accounting", rareAgent: "accounting" },
      { name: t("payments"), icon: CreditCard, page: "Payments", color: "from-green-500 to-teal-500", group: isRTL ? "حسابات" : "Accounting", rareAgent: "accounting" },
      { name: t("accounting"), icon: Calculator, page: "Accounting", color: "from-orange-500 to-red-500", group: isRTL ? "حسابات" : "Accounting", rareAgent: "accounting" },
      { name: t("subscriptions"), icon: Crown, page: "Subscriptions", color: "from-purple-500 to-pink-500", group: isRTL ? "حسابات" : "Accounting", rareAgent: "accounting" },
      { name: isRTL ? "تقارير مالية" : "Financial Reports", icon: BarChart3, page: "Reports", color: "from-indigo-500 to-blue-500", group: isRTL ? "حسابات" : "Accounting", rareAgent: "accounting" },

      { name: isRTL ? "لوحة التحكم" : "Dashboard", icon: LayoutDashboard, page: "WorkplaceDashboard", color: "from-purple-600 to-pink-600", group: isRTL ? "موظفين" : "Employees", rareAgent: "business" },
      { name: isRTL ? "بوابة الموظف" : "Employee Portal", icon: Users, page: "EmployeePortal", color: "from-indigo-500 to-purple-500", group: isRTL ? "موظفين" : "Employees", rareAgent: "business" },
      { name: isRTL ? "التعاون الجماعي" : "Team Collaboration", icon: Users, page: "TeamCollaboration", color: "from-purple-500 to-pink-500", group: isRTL ? "موظفين" : "Employees", rareAgent: "business" },
      { name: t("projects"), icon: Folder, page: "Projects", color: "from-purple-500 to-indigo-500", group: isRTL ? "موظفين" : "Employees", rareAgent: "business" },
      { name: t("crm"), icon: Users, page: "CRM", color: "from-blue-500 to-cyan-500", group: isRTL ? "موظفين" : "Employees", rareAgent: "business" },
      { name: t("emailMarketing"), icon: Mail, page: "EmailMarketing", color: "from-red-500 to-orange-500", group: isRTL ? "موظفين" : "Employees", rareAgent: "business" },
      { name: t("chat"), icon: MessageSquare, page: "Chat", color: "from-blue-500 to-sky-500", group: isRTL ? "موظفين" : "Employees", rareAgent: "business" },
      { name: t("contentStudio"), icon: Sparkles, page: "ContentStudio", color: "from-pink-500 to-rose-500", group: isRTL ? "موظفين" : "Employees", rareAgent: "business" },
      { name: t("quotes"), icon: FileSpreadsheet, page: "Quotes", color: "from-cyan-500 to-blue-500", group: isRTL ? "موظفين" : "Employees", rareAgent: "business" },
      { name: t("contracts"), icon: FileSignature, page: "Contracts", color: "from-indigo-500 to-purple-500", group: isRTL ? "موظفين" : "Employees", rareAgent: "business" },
      { name: t("salesAnalytics"), icon: TrendingUp, page: "SalesAnalytics", color: "from-cyan-500 to-blue-500", group: isRTL ? "موظفين" : "Employees", rareAgent: "business" },

      { name: isRTL ? "لوحة التحكم" : "Dashboard", icon: LayoutDashboard, page: "CompanyMgmtDashboard", color: "from-orange-600 to-red-600", group: isRTL ? "إدارة" : "Management", rareAgent: "management" },
      { name: isRTL ? "إدارة المستخدمين" : "User Management", icon: Users, page: "CompanyUsers", color: "from-cyan-500 to-blue-500", group: isRTL ? "إدارة" : "Management", rareAgent: "management" },
      { name: t("hrSystem"), icon: Users, page: "HRSystem", color: "from-pink-500 to-rose-500", group: isRTL ? "إدارة" : "Management", rareAgent: "management" },
      { name: t("tasks"), icon: CheckCircle, page: "Tasks", color: "from-blue-500 to-cyan-500", group: isRTL ? "إدارة" : "Management", rareAgent: "management" },
      { name: t("alerts"), icon: Bell, page: "AlertManagement", color: "from-orange-500 to-amber-500", group: isRTL ? "إدارة" : "Management", rareAgent: "management" },
      { name: t("advancedAnalytics"), icon: Brain, page: "AdvancedAnalytics", color: "from-cyan-500 to-blue-600", group: isRTL ? "إدارة" : "Management", rareAgent: "management" },
      { name: t("customReports"), icon: BarChart3, page: "CustomReports", color: "from-blue-500 to-cyan-500", group: isRTL ? "إدارة" : "Management", rareAgent: "management" },
      { name: t("aiAnalytics"), icon: TrendingUp, page: "AIAnalytics", color: "from-purple-500 to-pink-500", group: isRTL ? "إدارة" : "Management", rareAgent: "management" },

      { name: isRTL ? "لوحة التحكم" : "Dashboard", icon: LayoutDashboard, page: "ExecutiveDashboard", color: "from-yellow-600 to-orange-600", group: isRTL ? "مسؤول" : "Executive", rareAgent: "executive" },
      { name: t("roleManagement"), icon: Shield, page: "RoleManagement", color: "from-purple-500 to-violet-500", group: isRTL ? "مسؤول" : "Executive", rareAgent: "executive" },
      { name: t("systemAnalytics"), icon: BarChart3, page: "SystemAnalytics", color: "from-blue-600 to-indigo-600", group: isRTL ? "مسؤول" : "Executive", rareAgent: "executive" },

      { name: isRTL ? "من نحن" : "About Us", icon: Award, page: "About", color: "from-cyan-500 to-blue-500", group: isRTL ? "زين" : "ZIEN" },
      { name: isRTL ? "لماذا نحن" : "Why Us", icon: Sparkles, page: "WhyUs", color: "from-purple-500 to-pink-500", group: isRTL ? "زين" : "ZIEN" },
      { name: isRTL ? "التجربة" : "Demo", icon: EyeIcon, page: "Demo", color: "from-green-500 to-emerald-500", group: isRTL ? "زين" : "ZIEN" },
      { name: isRTL ? "تسجيل شركة" : "Register Company", icon: Building2, page: "RegisterCompany", color: "from-blue-500 to-indigo-500", group: isRTL ? "زين" : "ZIEN" },
      { name: isRTL ? "الأسئلة الشائعة" : "FAQ", icon: HelpCircle, page: "HelpCenter", color: "from-blue-500 to-cyan-500", group: isRTL ? "زين" : "ZIEN" },
      { name: isRTL ? "دليل الاستخدام" : "User Guide", icon: Users, page: "HelpCenter", color: "from-indigo-500 to-purple-500", group: isRTL ? "زين" : "ZIEN" },
      { name: isRTL ? "دليل RARE" : "RARE Guide", icon: Bot, page: "HelpCenter", color: "from-purple-500 to-pink-500", group: isRTL ? "زين" : "ZIEN" },
      { name: isRTL ? "سياسة الخصوصية" : "Privacy Policy", icon: Shield, page: "HelpCenter", color: "from-green-500 to-emerald-500", group: isRTL ? "زين" : "ZIEN" },

      { name: t("settings"), icon: Settings, page: "Settings", color: "from-gray-500 to-slate-500", group: isRTL ? "المزيد" : "More" },
      { name: t("maps"), icon: MapPin, page: "Maps", color: "from-green-500 to-emerald-500", group: isRTL ? "المزيد" : "More" },
      { name: t("carPlay"), icon: Phone, page: "CarPlay", color: "from-orange-500 to-amber-500", group: isRTL ? "المزيد" : "More" },
      { name: isRTL ? "إعداد CarPlay" : "CarPlay Setup", icon: Car, page: "CarPlaySetup", color: "from-cyan-500 to-blue-500", group: isRTL ? "المزيد" : "More" },
      { name: isRTL ? "التخزين السحابي" : "Cloud Storage", icon: HardDrive, page: "CloudStorage", color: "from-cyan-500 to-blue-500", group: isRTL ? "المزيد" : "More" },
      { name: t("integrations"), icon: Plug, page: "Integrations", color: "from-teal-500 to-cyan-500", group: isRTL ? "المزيد" : "More" },
      { name: t("helpCenter"), icon: HelpCircle, page: "HelpCenter", color: "from-blue-500 to-cyan-500", group: isRTL ? "المزيد" : "More" },
      { name: t("supportTickets"), icon: Ticket, page: "SupportTickets", color: "from-purple-500 to-pink-500", group: isRTL ? "المزيد" : "More" }
    ];

    if (isSuperAdmin) {
      const founderGroup = isRTL ? "المؤسس" : "Founder";
      apps.push(
        { name: isRTL ? "لوحة المؤسس" : "Founder Dashboard", icon: Crown, page: "FounderDashboard", color: "from-yellow-600 to-orange-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: isRTL ? "RARE المدير" : "RARE Director", icon: Bot, page: "RAREAI", color: "from-purple-600 to-pink-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: isRTL ? "RARE AI المحسن" : "Enhanced RARE AI", icon: Brain, page: "EnhancedRAREAI", color: "from-purple-500 to-pink-500", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: t("adminPanel"), icon: Shield, page: "AdminPanel", color: "from-yellow-600 to-orange-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: t("platformControl"), icon: Shield, page: "PlatformControl", color: "from-purple-600 to-pink-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: t("masterPlan"), icon: Activity, page: "Roadmap", color: "from-indigo-600 to-purple-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: t("controlRoom"), icon: Shield, page: "ControlRoom", color: "from-red-600 to-rose-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: isRTL ? "إدارة كل المستخدمين" : "All Users Management", icon: Users, page: "UserManagement", color: "from-orange-600 to-red-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: isRTL ? "إدارة المنصة الشاملة" : "Platform Management", icon: Shield, page: "PlatformUserManagement", color: "from-yellow-600 to-orange-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: isRTL ? "صلاحيات المستخدمين" : "User Roles & Permissions", icon: Shield, page: "UserRolesManagement", color: "from-indigo-500 to-purple-500", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: t("companies"), icon: Building2, page: "Companies", color: "from-yellow-600 to-orange-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: t("agentActions"), icon: Activity, page: "AgentActions", color: "from-pink-600 to-fuchsia-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: t("subscriptionsMgmt"), icon: Crown, page: "SubscriptionManagement", color: "from-violet-600 to-purple-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: t("apiManagement"), icon: Key, page: "APIManagement", color: "from-green-600 to-emerald-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: t("approvalCenter"), icon: CheckCircle, page: "ApprovalCenter", color: "from-orange-600 to-red-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: t("auditLogs"), icon: Shield, page: "AuditLogs", color: "from-red-500 to-orange-500", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: isRTL ? "البنية المعمارية" : "Architecture", icon: Grid3x3, page: "Architecture", color: "from-blue-600 to-purple-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: isRTL ? "الديمو الشامل" : "Platform Demo", icon: EyeIcon, page: "PlatformDemo", color: "from-yellow-600 to-orange-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" },
        { name: isRTL ? "تحكم المؤسس" : "Founder Control", icon: Shield, page: "FounderControl", color: "from-yellow-600 to-orange-600", group: founderGroup, superAdminOnly: true, rareAgent: "director" }
        );
    }

    return apps;
  };

  const allApps = getAllApps();
  const groupedApps = allApps.reduce((acc, app) => {
    if (!acc[app.group]) acc[app.group] = [];
    acc[app.group].push(app);
    return acc;
  }, {});

  const settingsMenuItem = { name: t("settings"), icon: Settings, page: "Settings", color: "text-gray-600" };

  return (
    <>
      <PWAManager />
      {!isPublicPage && <ContractReminders />}
      {!isPublicPage && <PostAuthProcessor />}
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      
      <div className="zien-founder-theme min-h-screen bg-gradient-to-br from-cyan-50/30 via-white to-sky-50/30 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 relative transition-all duration-300 pb-24 md:pb-0">
        <style>{`
                        .zien-founder-theme .bg-gradient-to-r,
                        .zien-founder-theme .bg-gradient-to-l,
                        .zien-founder-theme .bg-gradient-to-b,
                        .zien-founder-theme .bg-gradient-to-t,
                        .zien-founder-theme .bg-gradient-to-br,
                        .zien-founder-theme .bg-gradient-to-bl,
                        .zien-founder-theme .bg-gradient-to-tr,
                        .zien-founder-theme .bg-gradient-to-tl {
                          background-image: linear-gradient(135deg, #0d2847, #1a4a6e) !important;
                        }
                        .zien-founder-theme .border-purple-100,
                        .zien-founder-theme .border-pink-100,
                        .zien-founder-theme .border-blue-100,
                        .zien-founder-theme .border-cyan-100,
                        .zien-founder-theme .border-rose-100,
                        .zien-founder-theme .border-orange-100 {
                          border-color: rgba(91, 192, 235, 0.4) !important;
                        }
                      `}</style>
                      <style>{`
                        /* Founder Single-Color Mode */
                        .zien-founder-theme,
                        .zien-founder-theme main,
                        .zien-founder-theme header,
                        .zien-founder-theme .zien-card,
                        .zien-founder-theme [class*="Card"] {
                          background: #0d2847 !important;
                          background-image: none !important;
                        }
                        .zien-founder-theme *,
                        .zien-founder-theme .text-gray-900,
                        .zien-founder-theme .text-gray-800,
                        .zien-founder-theme .text-gray-700,
                        .zien-founder-theme .text-gray-600,
                        .zien-founder-theme .text-gray-500 {
                          color: #ffffff !important;
                        }
                        .zien-founder-theme .bg-white,
                        .zien-founder-theme .bg-white\/80,
                        .zien-founder-theme .bg-white\/90,
                        .zien-founder-theme .bg-gray-50,
                        .zien-founder-theme .bg-gray-100,
                        .zien-founder-theme [class*="bg-gradient"],
                        .zien-founder-theme .bg-gradient-to-r,
                        .zien-founder-theme .bg-gradient-to-l,
                        .zien-founder-theme .bg-gradient-to-b,
                        .zien-founder-theme .bg-gradient-to-t,
                        .zien-founder-theme .bg-gradient-to-br,
                        .zien-founder-theme .bg-gradient-to-bl,
                        .zien-founder-theme .bg-gradient-to-tr,
                        .zien-founder-theme .bg-gradient-to-tl {
                          background: #0d2847 !important;
                          background-image: none !important;
                        }
                        .zien-founder-theme button,
                        .zien-founder-theme .btn,
                        .zien-founder-theme [role="button"] {
                          background: #0d2847 !important;
                          color: #ffffff !important;
                          border-color: rgba(255,255,255,0.18) !important;
                        }
                        .zien-founder-theme button:hover,
                        .zien-founder-theme .btn:hover {
                          background: #143c5a !important;
                        }
                        .zien-founder-theme input,
                        .zien-founder-theme textarea,
                        .zien-founder-theme select,
                        .zien-founder-theme [role="combobox"] {
                          background: rgba(255,255,255,0.06) !important;
                          color: #ffffff !important;
                          border-color: rgba(255,255,255,0.18) !important;
                        }
                        .zien-founder-theme ::placeholder {
                          color: rgba(255,255,255,0.7) !important;
                        }
                        .zien-founder-theme .badge,
                        .zien-founder-theme [class*="Badge"],
                        .zien-founder-theme .border,
                        .zien-founder-theme [class*="border-"] {
                          border-color: rgba(255,255,255,0.18) !important;
                          color: #ffffff !important;
                          background: rgba(255,255,255,0.06) !important;
                        }
                      `}</style>
        {!isPublicPage && (
          <header className="bg-[#1a3a5c] dark:bg-[#0a1929] border-b border-[#3a8cc2]/30 fixed top-0 left-0 right-0 z-[100] shadow-lg safe-top hidden md:block">
            <div className="px-4 py-3 flex items-center justify-between gap-4 bg-gradient-to-r from-[#0d2847] to-[#1a4a6e] dark:from-[#0a1929] dark:to-[#0d2847] border-b-3 border-[#5bc0eb]/40 shadow-[0_8px_30px_rgba(0,0,0,0.4),0_4px_15px_rgba(91,192,235,0.15),inset_0_1px_0_rgba(91,192,235,0.2)]">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => base44.auth.logout(createPageUrl('Landing'))} className="h-10 px-4 rounded-xl bg-gradient-to-b from-[#1a4a6e]/80 to-[#0d2847]/90 hover:from-[#1a4a6e] hover:to-[#143c5a] border-2 border-[#5bc0eb]/50 hover:border-[#5bc0eb]/70 backdrop-blur-sm flex items-center gap-2 transition-all shadow-[0_4px_15px_rgba(0,0,0,0.3),0_0_20px_rgba(91,192,235,0.1),inset_0_1px_0_rgba(255,255,255,0.1)]">
                  <LogOut className="w-4 h-4 text-[#5bc0eb]" />
                  <span className="text-xs font-bold text-white/90">{currentLanguage === 'ar' ? 'خروج' : 'Exit'}</span>
                </Button>
              </div>

              <div className="flex items-center gap-2 flex-1 justify-center">
                <Button variant="ghost" size="sm" onClick={() => setAppsMenuOpen(!appsMenuOpen)} className="h-10 px-4 rounded-xl bg-gradient-to-b from-[#1a4a6e]/80 to-[#0d2847]/90 hover:from-[#1a4a6e] hover:to-[#143c5a] border-2 border-[#5bc0eb]/50 hover:border-[#5bc0eb]/70 backdrop-blur-sm flex items-center gap-2 transition-all shadow-[0_4px_15px_rgba(0,0,0,0.3),0_0_20px_rgba(91,192,235,0.1),inset_0_1px_0_rgba(255,255,255,0.1)]">
                  <Menu className="w-4 h-4 text-[#5bc0eb]" />
                  <span className="text-xs font-bold text-white/90">{isRTL ? 'القائمة' : 'Menu'}</span>
                </Button>
                <InAppNotificationCenter user={user} />
                <Button variant="ghost" size="sm" className="h-10 px-4 rounded-xl bg-gradient-to-b from-[#1a4a6e]/80 to-[#0d2847]/90 hover:from-[#1a4a6e] hover:to-[#143c5a] border-2 border-[#5bc0eb]/50 hover:border-[#5bc0eb]/70 backdrop-blur-sm flex items-center gap-2 transition-all shadow-[0_4px_15px_rgba(0,0,0,0.3),0_0_20px_rgba(91,192,235,0.1),inset_0_1px_0_rgba(255,255,255,0.1)]" onClick={() => setQuickNavOpen(true)}>
                  <Search className="w-4 h-4 text-[#5bc0eb]" />
                  <span className="text-xs font-bold text-white/90">{isRTL ? 'بحث' : 'Search'}</span>
                  <kbd className="hidden md:inline-block bg-[#0d2847]/60 px-1.5 py-0.5 rounded text-[10px] font-bold text-[#5bc0eb]/80 border border-[#5bc0eb]/30">Ctrl+K</kbd>
                </Button>
                <I18nLanguageSwitcher variant="ghost" size="sm" showLabel={true} />
              </div>

              <div className="flex items-center gap-2">
                {user?.isPlatformOwner && (
                  <>
                    <Link to={createPageUrl('OwnerLogin')}>
                      <Button variant="ghost" size="sm" className="h-10 w-10 p-0 rounded-xl bg-gradient-to-b from-[#1a4a6e]/80 to-[#0d2847]/90 hover:from-[#1a4a6e] hover:to-[#143c5a] border-2 border-[#5bc0eb]/50 hover:border-[#5bc0eb]/70 backdrop-blur-sm relative transition-all shadow-[0_4px_15px_rgba(0,0,0,0.3),0_0_20px_rgba(91,192,235,0.1),inset_0_1px_0_rgba(255,255,255,0.1)]" title="دخول المؤسس">
                        <Shield className="w-5 h-5 text-[#5bc0eb]" />
                        <Crown className="w-3 h-3 text-[#5bc0eb] absolute -top-1 -right-1" />
                      </Button>
                    </Link>
                    <Link to={createPageUrl('RAREAI')}>
                      <Button variant="ghost" size="sm" className="h-10 px-4 rounded-xl bg-gradient-to-b from-[#1a4a6e]/80 to-[#0d2847]/90 hover:from-[#1a4a6e] hover:to-[#143c5a] border-2 border-[#5bc0eb]/50 hover:border-[#5bc0eb]/70 backdrop-blur-sm flex items-center gap-2 transition-all shadow-[0_4px_15px_rgba(0,0,0,0.3),0_0_20px_rgba(91,192,235,0.1),inset_0_1px_0_rgba(255,255,255,0.1)]" title="RARE المدير">
                        <Bot className="w-5 h-5 text-[#5bc0eb]" />
                        <span className="text-xs font-bold text-white/90">RARE المدير</span>
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </header>
        )}

        <main className="pt-0 md:pt-12 pb-4 px-2 sm:px-6 lg:px-8 relative z-0 w-full max-w-full overflow-x-hidden">
          <SwipeNavigator enabled={true}>
            <div className="w-full max-w-7xl mx-auto">{children}</div>
          </SwipeNavigator>
        </main>

        <PerformanceOptimizer prefetchPages={['/Dashboard', '/Invoices', '/Companies', '/Payments', '/Contracts']} />
        <DataPrefetcher />

        {!isPublicPage && (
          <div className="md:hidden">
            <MobileBottomNav currentPage={currentPageName} />
          </div>
        )}

        {!isPublicPage && <MobileRAREButton />}
      </div>

      <AnimatePresence>
        {appsMenuOpen && <AppLibraryView apps={allApps} onClose={() => setAppsMenuOpen(false)} user={user} />}
      </AnimatePresence>

      <PWAInstallPrompt />
      <IOSInstallGuide />

      {!isPublicPage && (
        <div className="hidden lg:block">
          <DraggableFloatingAI />
        </div>
      )}

      {searchOpen && <AdvancedSearch isOpen={searchOpen} onClose={() => setSearchOpen(false)} />}
      {unifiedSearchOpen && <UnifiedSearch isOpen={unifiedSearchOpen} onClose={() => setUnifiedSearchOpen(false)} />}
      {quickNavOpen && <QuickNavigator isOpen={quickNavOpen} onClose={() => setQuickNavOpen(false)} />}
      {chatOpen && <LiveChatDialog isOpen={chatOpen} onClose={() => setChatOpen(false)} />}
      {isNavigating && <LoadingSpinner fullScreen={true} />}
    </>
  );
};

// Main Layout wrapper
export default function Layout({ children, currentPageName }) {
  const publicPages = ['About', 'WhyUs', 'RegisterCompany', 'Landing', 'Demo', 'Home'];
  const isPublicPage = publicPages.includes(currentPageName);

  return (
    <TranslationProvider>
      <ZienThemeProvider>
        {isPublicPage ? (
          <OfflineDataManager>
            <LayoutInner currentPageName={currentPageName}>{children}</LayoutInner>
          </OfflineDataManager>
        ) : (
          <MultiTenantLoginGuard>
            <EnhancedSecurityGuard>
              <OfflineDataManager>
                <LayoutInner currentPageName={currentPageName}>{children}</LayoutInner>
              </OfflineDataManager>
            </EnhancedSecurityGuard>
          </MultiTenantLoginGuard>
        )}
      </ZienThemeProvider>
    </TranslationProvider>
  );
}