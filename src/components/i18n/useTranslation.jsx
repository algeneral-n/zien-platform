import React, { useState, useCallback } from 'react';
import { locales, supportedLanguages } from './locales';

// Get nested value from object using dot notation
const getNestedValue = (obj, path) => {
  if (!path) return obj;
  const keys = path.split('.');
  let result = obj;
  for (const key of keys) {
    if (result && typeof result === 'object' && key in result) {
      result = result[key];
    } else {
      return undefined;
    }
  }
  return result;
};

// Get current language from localStorage
export const getCurrentLanguage = () => {
  if (typeof window === 'undefined') return 'ar';
  return localStorage.getItem('language') || 'ar';
};

// Set language
export const setLanguage = (lang) => {
  localStorage.setItem('language', lang);
  
  const langConfig = supportedLanguages.find(l => l.code === lang);
  const dir = langConfig?.dir || 'ltr';
  
  document.documentElement.dir = dir;
  document.documentElement.lang = lang;
  document.body.dir = dir;
  document.body.style.direction = dir;
  
  window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang, dir } }));
};

// Main hook
export const useTranslation = (namespace = 'common') => {
  const [lang, setLang] = useState(getCurrentLanguage());
  
  React.useEffect(() => {
    const handleLanguageChange = (e) => {
      setLang(e.detail?.lang || getCurrentLanguage());
    };
    
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);
  
  // Translation function
  const t = useCallback((key, params = {}) => {
    // Get the locale data
    const localeData = locales[lang] || locales['en'];
    
    // Try to find translation in namespace first
    let translation;
    
    if (key.includes(':')) {
      // Format: "namespace:key.path"
      const [ns, path] = key.split(':');
      const nsData = localeData[ns] || locales['en'][ns];
      translation = getNestedValue(nsData, path);
    } else if (key.includes('.')) {
      // Format: "key.path" - search in current namespace
      const nsData = localeData[namespace] || locales['en'][namespace];
      translation = getNestedValue(nsData, key);
      
      // Fallback to common
      if (!translation) {
        translation = getNestedValue(localeData.common, key);
      }
    } else {
      // Simple key - search in namespace then common
      const nsData = localeData[namespace] || {};
      translation = nsData[key] || localeData.common?.[key];
    }
    
    // Final fallback to English
    if (!translation && lang !== 'en') {
      const enLocale = locales['en'];
      const enNsData = enLocale[namespace] || {};
      translation = getNestedValue(enNsData, key) || getNestedValue(enLocale.common, key);
    }
    
    // Return key if no translation found
    if (!translation) return key;
    
    // Replace params
    if (typeof translation === 'string' && Object.keys(params).length > 0) {
      Object.entries(params).forEach(([paramKey, value]) => {
        translation = translation.replace(new RegExp(`{${paramKey}}`, 'g'), value);
      });
    }
    
    return translation;
  }, [lang, namespace]);
  
  // Get language config
  const langConfig = supportedLanguages.find(l => l.code === lang) || supportedLanguages[0];
  
  return {
    t,
    lang,
    currentLang: lang,
    isRTL: langConfig.dir === 'rtl',
    dir: langConfig.dir,
    changeLanguage: setLanguage,
    supportedLanguages
  };
};

// Simplified hook for components (backward compatible)
export const useLanguage = () => {
  const { t, lang, isRTL, changeLanguage } = useTranslation('common');
  
  return {
    t,
    currentLang: lang,
    isRTL,
    changeLanguage,
    supportedLanguages
  };
};

export { supportedLanguages };
export default useTranslation;