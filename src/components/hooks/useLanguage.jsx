import { useState, useEffect } from 'react';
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
};