export const supportedLanguages = [
  { code: 'ar', name: 'العربية', flag: '🇸🇦', dir: 'rtl' },
  { code: 'en', name: 'English', flag: '🇬🇧', dir: 'ltr' }
];

const base = {
  // Groups
  accountingGroup: { ar: 'حسابات', en: 'Accounting' },
  employeesGroup: { ar: 'موظفين', en: 'Employees' },
  managementGroup: { ar: 'إدارة', en: 'Management' },
  moreGroup: { ar: 'المزيد', en: 'More' },

  // Apps
  dashboard: { ar: 'لوحة التحكم', en: 'Dashboard' },
  invoices: { ar: 'الفواتير', en: 'Invoices' },
  payments: { ar: 'المدفوعات', en: 'Payments' },
  crm: { ar: 'CRM', en: 'CRM' },
  projects: { ar: 'المشاريع', en: 'Projects' },
  tasks: { ar: 'المهام', en: 'Tasks' },
  reports: { ar: 'التقارير', en: 'Reports' },
  settings: { ar: 'الإعدادات', en: 'Settings' },
  chat: { ar: 'الدردشة', en: 'Chat' },
  about: { ar: 'من نحن', en: 'About' },
};

export const translations = {
  ar: Object.fromEntries(Object.entries(base).map(([k, v]) => [k, v.ar])),
  en: Object.fromEntries(Object.entries(base).map(([k, v]) => [k, v.en]))
};

export function getTranslation(key, lang = getCurrentLanguage()) {
  return translations[lang]?.[key] || translations.en[key] || key;
}

export function getCurrentLanguage() {
  if (typeof window === 'undefined') return 'en';
  return localStorage.getItem('language') || 'ar';
}

export function setLanguage(lang) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('language', lang);
  const dir = supportedLanguages.find(l => l.code === lang)?.dir || 'ltr';
  document.documentElement.dir = dir;
  document.documentElement.lang = lang;
  window.dispatchEvent(new Event('languageChanged'));
}