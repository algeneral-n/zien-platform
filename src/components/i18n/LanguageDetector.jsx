/**
 * كاشف تلقائي للغة المستخدم
 */

/**
 * اكتشاف اللغة من المتصفح
 */
export const detectBrowserLanguage = () => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'ar';
  }
  const browserLang = navigator.language || navigator.userLanguage;
  const langCode = browserLang?.split('-')[0];
  
  const supportedLangs = ['ar', 'en', 'fr', 'es', 'de'];
  return supportedLangs.includes(langCode) ? langCode : 'en';
};

/**
 * اكتشاف اللغة من النص
 */
export const detectTextLanguage = (text) => {
  if (!text || text.trim().length === 0) return 'en';

  const patterns = {
    ar: /[\u0600-\u06FF]/,
    en: /^[A-Za-z\s.,!?]+$/,
    fr: /[àâäéèêëïîôùûüÿæœç]/i,
    es: /[áéíóúñü¿¡]/i,
    de: /[äöüß]/i
  };

  for (const [lang, pattern] of Object.entries(patterns)) {
    if (pattern.test(text)) {
      return lang;
    }
  }

  return 'en';
};

/**
 * تهيئة اللغة عند بدء التطبيق
 */
export const initializeLanguage = () => {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return 'ar';
  }
  
  let savedLang = localStorage.getItem('language');
  
  if (!savedLang) {
    savedLang = detectBrowserLanguage();
    localStorage.setItem('language', savedLang);
  }

  if (typeof document !== 'undefined') {
    const direction = ['ar', 'ur', 'he'].includes(savedLang) ? 'rtl' : 'ltr';
    document.documentElement.dir = direction;
    document.documentElement.lang = savedLang;
    document.body.dir = direction;
  }

  return savedLang;
};

/**
 * الحصول على اللغات المفضلة للمستخدم
 */
export const getUserPreferredLanguages = () => {
  if (typeof navigator === 'undefined') {
    return ['ar'];
  }
  return navigator.languages || [navigator.language || 'en'];
};