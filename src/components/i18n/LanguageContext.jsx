import React, { createContext, useContext, useState, useEffect } from 'react';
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
      translation = translation.replace(`{${paramKey}}`, params[paramKey]);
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
};