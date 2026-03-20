import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Globe, Copy, Check, ChevronDown, ChevronRight, 
  Languages, Code, FileText, Settings, Layers
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from 'sonner';

export default function I18nDocumentation() {
  const [copiedSection, setCopiedSection] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});

  const copyToClipboard = (text, section) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    toast.success('تم النسخ!');
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const CodeBlock = ({ code, section, title }) => (
    <div className="relative">
      <div className="flex items-center justify-between bg-slate-800 text-white px-4 py-2 rounded-t-lg">
        <span className="text-sm font-medium">{title}</span>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => copyToClipboard(code, section)}
          className="text-white hover:bg-slate-700"
        >
          {copiedSection === section ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </Button>
      </div>
      <pre className="bg-slate-900 text-green-400 p-4 rounded-b-lg overflow-x-auto text-xs max-h-96 overflow-y-auto">
        <code>{code}</code>
      </pre>
    </div>
  );

  // ============ الأكواد ============
  const translationsCode = `// نظام الترجمة الشامل - 15 لغة كاملة
export const translations = {
  ar: {
    // General
    platformName: "منصة زين",
    smartPlatform: "منصة ذكية لإدارة أعمالك اليومية",
    welcome: "مرحباً بك",
    loading: "جاري التحميل...",
    saving: "جاري الحفظ...",
    error: "خطأ",
    success: "نجاح",
    
    // Common Actions
    save: "حفظ",
    cancel: "إلغاء",
    send: "إرسال",
    close: "إغلاق",
    edit: "تعديل",
    delete: "حذف",
    add: "إضافة",
    search: "بحث",
    filter: "تصفية",
    export: "تصدير",
    import: "استيراد",
    
    // Navigation
    dashboard: "لوحة التحكم",
    invoices: "الفواتير",
    quotes: "عروض الأسعار",
    contracts: "العقود",
    payments: "المدفوعات",
    settings: "الإعدادات",
    
    // Status
    paid: "مدفوع",
    pending: "معلق",
    overdue: "متأخر",
    active: "نشط",
    completed: "مكتمل",
    
    // Fields
    name: "الاسم",
    email: "البريد الإلكتروني",
    phone: "الهاتف",
    address: "العنوان",
    date: "التاريخ",
    total: "الإجمالي",
    // ... المزيد من الترجمات
  },
  
  en: {
    platformName: "ZIEN Platform",
    smartPlatform: "Smart platform for daily business management",
    welcome: "Welcome",
    loading: "Loading...",
    saving: "Saving...",
    error: "Error",
    success: "Success",
    
    save: "Save",
    cancel: "Cancel",
    send: "Send",
    close: "Close",
    edit: "Edit",
    delete: "Delete",
    add: "Add",
    search: "Search",
    filter: "Filter",
    export: "Export",
    import: "Import",
    
    dashboard: "Dashboard",
    invoices: "Invoices",
    quotes: "Quotes",
    contracts: "Contracts",
    payments: "Payments",
    settings: "Settings",
    
    paid: "Paid",
    pending: "Pending",
    overdue: "Overdue",
    active: "Active",
    completed: "Completed",
    
    name: "Name",
    email: "Email",
    phone: "Phone",
    address: "Address",
    date: "Date",
    total: "Total",
    // ... more translations
  },
  
  fr: { /* French translations */ },
  es: { /* Spanish translations */ },
  de: { /* German translations */ },
  zh: { /* Chinese translations */ },
  hi: { /* Hindi translations */ },
  ur: { /* Urdu translations */ },
  ru: { /* Russian translations */ },
  tr: { /* Turkish translations */ },
  ja: { /* Japanese translations */ },
  ko: { /* Korean translations */ },
  pt: { /* Portuguese translations */ },
  it: { /* Italian translations */ },
  ml: { /* Malayalam translations */ }
};

// اللغات المدعومة
export const supportedLanguages = [
  { code: 'ar', name: 'العربية', flag: '🇸🇦', dir: 'rtl' },
  { code: 'en', name: 'English', flag: '🇬🇧', dir: 'ltr' },
  { code: 'fr', name: 'Français', flag: '🇫🇷', dir: 'ltr' },
  { code: 'es', name: 'Español', flag: '🇪🇸', dir: 'ltr' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪', dir: 'ltr' },
  { code: 'zh', name: '中文', flag: '🇨🇳', dir: 'ltr' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳', dir: 'ltr' },
  { code: 'ur', name: 'اردو', flag: '🇵🇰', dir: 'rtl' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺', dir: 'ltr' },
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷', dir: 'ltr' },
  { code: 'ja', name: '日本語', flag: '🇯🇵', dir: 'ltr' },
  { code: 'ko', name: '한국어', flag: '🇰🇷', dir: 'ltr' },
  { code: 'pt', name: 'Português', flag: '🇵🇹', dir: 'ltr' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹', dir: 'ltr' },
  { code: 'ml', name: 'മലയാളം', flag: '🇮🇳', dir: 'ltr' }
];

// دوال المساعدة
export function getTranslation(key, lang = 'ar') {
  if (!translations[lang]) lang = 'en';
  return translations[lang][key] || translations['en'][key] || key;
}

export function getCurrentLanguage() {
  return localStorage.getItem('language') || 'ar';
}

export function setLanguage(lang) {
  localStorage.setItem('language', lang);
  const dir = ['ar', 'ur'].includes(lang) ? 'rtl' : 'ltr';
  document.documentElement.dir = dir;
  document.documentElement.lang = lang;
  document.body.dir = dir;
  window.dispatchEvent(new Event('languageChanged'));
  window.location.reload();
}`;

  const languageContextCode = `import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from './translations';
import { initializeLanguage, detectTextLanguage } from './LanguageDetector';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return initializeLanguage();
  });

  const changeLanguage = (newLang) => {
    localStorage.setItem('language', newLang);
    setLanguage(newLang);
    
    const direction = ['ar', 'ur', 'he'].includes(newLang) ? 'rtl' : 'ltr';
    document.documentElement.dir = direction;
    document.documentElement.lang = newLang;
    document.body.dir = direction;
    
    window.dispatchEvent(new Event('languageChanged'));
  };

  const t = (key, params = {}) => {
    let translation = translations[language]?.[key] || translations['en']?.[key] || key;
    
    // دعم المعاملات في الترجمة
    Object.keys(params).forEach(paramKey => {
      translation = translation.replace(\`{\${paramKey}}\`, params[paramKey]);
    });
    
    return translation;
  };

  const autoDetectLanguage = (text) => {
    return detectTextLanguage(text);
  };

  const dir = ['ar', 'ur', 'he'].includes(language) ? 'rtl' : 'ltr';

  useEffect(() => {
    const direction = ['ar', 'ur', 'he'].includes(language) ? 'rtl' : 'ltr';
    document.documentElement.dir = direction;
    document.documentElement.lang = language;
    document.body.dir = direction;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ 
      language, 
      changeLanguage, 
      t, 
      dir,
      autoDetectLanguage,
      availableLanguages: Object.keys(translations)
    }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};`;

  const useLanguageHookCode = `import { useState, useEffect } from 'react';
import { 
  getTranslation, 
  setLanguage, 
  getCurrentLanguage, 
  supportedLanguages 
} from '../i18n/translations';

export const useLanguage = () => {
  const [lang, setLang] = useState(getCurrentLanguage());

  useEffect(() => {
    const handleSwitch = () => {
      setLang(getCurrentLanguage());
    };

    window.addEventListener('languageChanged', handleSwitch);
    return () => window.removeEventListener('languageChanged', handleSwitch);
  }, []);

  return {
    t: (key) => getTranslation(key, lang),
    changeLanguage: setLanguage,
    currentLang: lang,
    isRTL: ['ar', 'ur'].includes(lang),
    supportedLanguages
  };
};`;

  const languageSwitcherCode = `import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Globe, Check } from 'lucide-react';
import { useLanguage } from "../hooks/useLanguage";
import { supportedLanguages } from './translations';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function LanguageSwitcher({ variant = "default", size = "default" }) {
  const { currentLang: language, changeLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const currentLang = supportedLanguages.find(l => l.code === language);

  const handleLanguageChange = (langCode) => {
    changeLanguage(langCode);
    setIsOpen(false);
    const langName = supportedLanguages.find(l => l.code === langCode)?.name;
    toast.success(\`تم تغيير اللغة إلى \${langName}\`);
  };

  return (
    <div className="relative">
      <Button
        variant={variant}
        size={size}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2"
      >
        <Globe className="w-4 h-4" />
        <span>{currentLang?.name}</span>
      </Button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute left-0 mt-2 w-48 bg-white rounded-lg shadow-xl z-50"
            >
              {supportedLanguages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleLanguageChange(lang.code)}
                  className={\`w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-100 \${
                    language === lang.code ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                  }\`}
                >
                  <span className="text-2xl">{lang.flag}</span>
                  <span className="font-medium">{lang.name}</span>
                  {language === lang.code && <Check className="w-5 h-5 text-blue-600 ml-auto" />}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}`;

  const usageExampleCode = `// استخدام نظام الترجمة في المكونات

import { useLanguage } from './components/hooks/useLanguage';

function MyComponent() {
  const { t, currentLang, isRTL, changeLanguage } = useLanguage();

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'}>
      <h1>{t('welcome')}</h1>
      <p>{t('loading')}</p>
      
      <button onClick={() => changeLanguage('en')}>
        English
      </button>
      <button onClick={() => changeLanguage('ar')}>
        العربية
      </button>
    </div>
  );
}

// أو باستخدام Context
import { useLanguage } from './components/i18n/LanguageContext';

function AnotherComponent() {
  const { t, language, changeLanguage, dir } = useLanguage();

  return (
    <div dir={dir}>
      <h1>{t('dashboard')}</h1>
      {/* المحتوى */}
    </div>
  );
}`;

  const sections = [
    {
      id: 'translations',
      title: 'ملف الترجمات الرئيسي',
      description: 'يحتوي على جميع الترجمات لـ 15 لغة',
      file: 'components/i18n/translations.js',
      code: translationsCode,
      icon: Languages
    },
    {
      id: 'context',
      title: 'سياق اللغة (Context)',
      description: 'React Context لإدارة اللغة عبر التطبيق',
      file: 'components/i18n/LanguageContext.js',
      code: languageContextCode,
      icon: Layers
    },
    {
      id: 'hook',
      title: 'Hook اللغة',
      description: 'Hook مبسط للوصول للترجمات',
      file: 'components/hooks/useLanguage.js',
      code: useLanguageHookCode,
      icon: Code
    },
    {
      id: 'switcher',
      title: 'مكون تبديل اللغة',
      description: 'مكون UI لتبديل اللغات',
      file: 'components/i18n/LanguageSwitcher.jsx',
      code: languageSwitcherCode,
      icon: Globe
    },
    {
      id: 'usage',
      title: 'أمثلة الاستخدام',
      description: 'كيفية استخدام النظام في المكونات',
      file: 'Usage Examples',
      code: usageExampleCode,
      icon: FileText
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 p-4 md:p-8" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 mb-4">
            <Globe className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">
            نظام الترجمة i18n
          </h1>
          <p className="text-slate-600 dark:text-slate-300">
            توثيق كامل لنظام الترجمة متعدد اللغات - 15 لغة مدعومة
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'اللغات المدعومة', value: '15', color: 'from-blue-500 to-cyan-500' },
            { label: 'مفاتيح الترجمة', value: '500+', color: 'from-purple-500 to-pink-500' },
            { label: 'الملفات', value: '5', color: 'from-green-500 to-emerald-500' },
            { label: 'RTL Languages', value: '3', color: 'from-orange-500 to-red-500' }
          ].map((stat, i) => (
            <Card key={i} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-4 text-center">
                <div className={`text-2xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                  {stat.value}
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="bg-white/80 dark:bg-slate-800/80 p-1 rounded-xl">
            <TabsTrigger value="all">جميع الملفات</TabsTrigger>
            <TabsTrigger value="core">الملفات الأساسية</TabsTrigger>
            <TabsTrigger value="usage">طريقة الاستخدام</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {sections.map((section) => (
              <Card key={section.id} className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm border-0 shadow-lg overflow-hidden">
                <CardHeader 
                  className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  onClick={() => toggleSection(section.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                        <section.icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{section.title}</CardTitle>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{section.description}</p>
                        <code className="text-xs text-blue-600 dark:text-blue-400">{section.file}</code>
                      </div>
                    </div>
                    {expandedSections[section.id] ? 
                      <ChevronDown className="w-5 h-5 text-slate-400" /> : 
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    }
                  </div>
                </CardHeader>
                
                {expandedSections[section.id] && (
                  <CardContent className="pt-0">
                    <CodeBlock 
                      code={section.code} 
                      section={section.id}
                      title={section.file}
                    />
                  </CardContent>
                )}
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="core" className="space-y-4">
            {sections.filter(s => ['translations', 'context', 'hook'].includes(s.id)).map((section) => (
              <Card key={section.id} className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                      <section.icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{section.title}</CardTitle>
                      <code className="text-xs text-blue-600">{section.file}</code>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <CodeBlock code={section.code} section={section.id} title={section.file} />
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="usage">
            <Card className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  طريقة الاستخدام
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <CodeBlock 
                  code={usageExampleCode} 
                  section="usage-example"
                  title="Usage Examples"
                />
                
                <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4">
                  <h4 className="font-bold text-blue-800 dark:text-blue-300 mb-2">ملاحظات هامة:</h4>
                  <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1 list-disc list-inside">
                    <li>تأكد من تغليف التطبيق بـ <code>TranslationProvider</code></li>
                    <li>استخدم <code>isRTL</code> لضبط اتجاه المحتوى</li>
                    <li>اللغات RTL: العربية، الأردو، العبرية</li>
                    <li>يتم حفظ اللغة المختارة في localStorage</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Supported Languages */}
        <Card className="mt-8 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Languages className="w-5 h-5" />
              اللغات المدعومة (15 لغة)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
              {[
                { code: 'ar', name: 'العربية', flag: '🇸🇦', dir: 'RTL' },
                { code: 'en', name: 'English', flag: '🇬🇧', dir: 'LTR' },
                { code: 'fr', name: 'Français', flag: '🇫🇷', dir: 'LTR' },
                { code: 'es', name: 'Español', flag: '🇪🇸', dir: 'LTR' },
                { code: 'de', name: 'Deutsch', flag: '🇩🇪', dir: 'LTR' },
                { code: 'zh', name: '中文', flag: '🇨🇳', dir: 'LTR' },
                { code: 'hi', name: 'हिन्दी', flag: '🇮🇳', dir: 'LTR' },
                { code: 'ur', name: 'اردو', flag: '🇵🇰', dir: 'RTL' },
                { code: 'ru', name: 'Русский', flag: '🇷🇺', dir: 'LTR' },
                { code: 'tr', name: 'Türkçe', flag: '🇹🇷', dir: 'LTR' },
                { code: 'ja', name: '日本語', flag: '🇯🇵', dir: 'LTR' },
                { code: 'ko', name: '한국어', flag: '🇰🇷', dir: 'LTR' },
                { code: 'pt', name: 'Português', flag: '🇵🇹', dir: 'LTR' },
                { code: 'it', name: 'Italiano', flag: '🇮🇹', dir: 'LTR' },
                { code: 'ml', name: 'മലയാളം', flag: '🇮🇳', dir: 'LTR' }
              ].map((lang) => (
                <div 
                  key={lang.code}
                  className="flex items-center gap-2 p-2 rounded-lg bg-slate-100 dark:bg-slate-700"
                >
                  <span className="text-xl">{lang.flag}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{lang.name}</div>
                    <div className="text-xs text-slate-500">{lang.code} • {lang.dir}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}