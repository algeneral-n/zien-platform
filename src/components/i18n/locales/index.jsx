// Arabic Locales
import arCommon from './ar/common.json';
import arNavigation from './ar/navigation.json';
import arDashboard from './ar/dashboard.json';
import arInvoices from './ar/invoices.json';
import arQuotes from './ar/quotes.json';
import arContracts from './ar/contracts.json';
import arPayments from './ar/payments.json';
import arCompanies from './ar/companies.json';
import arCrm from './ar/crm.json';
import arHr from './ar/hr.json';
import arTasks from './ar/tasks.json';
import arChat from './ar/chat.json';
import arMaps from './ar/maps.json';
import arCarplay from './ar/carplay.json';
import arReports from './ar/reports.json';
import arSettings from './ar/settings.json';
import arRare from './ar/rare.json';
import arAdmin from './ar/admin.json';
import arAccounting from './ar/accounting.json';
import arProjects from './ar/projects.json';

// English Locales
import enCommon from './en/common.json';
import enNavigation from './en/navigation.json';
import enDashboard from './en/dashboard.json';
import enInvoices from './en/invoices.json';
import enSettings from './en/settings.json';

// Merge all Arabic translations
export const ar = {
  common: arCommon,
  navigation: arNavigation,
  dashboard: arDashboard,
  invoices: arInvoices,
  quotes: arQuotes,
  contracts: arContracts,
  payments: arPayments,
  companies: arCompanies,
  crm: arCrm,
  hr: arHr,
  tasks: arTasks,
  chat: arChat,
  maps: arMaps,
  carplay: arCarplay,
  reports: arReports,
  settings: arSettings,
  rare: arRare,
  admin: arAdmin,
  accounting: arAccounting,
  projects: arProjects
};

// Merge all English translations
export const en = {
  common: enCommon,
  navigation: enNavigation,
  dashboard: enDashboard,
  invoices: enInvoices,
  settings: enSettings,
  // Fallback to common for missing modules
  quotes: enCommon,
  contracts: enCommon,
  payments: enCommon,
  companies: enCommon,
  crm: enCommon,
  hr: enCommon,
  tasks: enCommon,
  chat: enCommon,
  maps: enCommon,
  carplay: enCommon,
  reports: enCommon,
  rare: enCommon,
  admin: enCommon,
  accounting: enCommon,
  projects: enCommon
};

// All locales
export const locales = {
  ar,
  en
};

// Supported languages config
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

export default locales;