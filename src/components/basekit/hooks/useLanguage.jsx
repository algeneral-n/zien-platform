import { useEffect, useState } from 'react';
import { getTranslation, setLanguage, getCurrentLanguage, supportedLanguages } from '../i18n/translations';

export const useLanguage = () => {
  const [lang, setLang] = useState(getCurrentLanguage());

  useEffect(() => {
    const handler = () => setLang(getCurrentLanguage());
    window.addEventListener('languageChanged', handler);
    return () => window.removeEventListener('languageChanged', handler);
  }, []);

  return {
    t: (key) => getTranslation(key, lang),
    changeLanguage: setLanguage,
    currentLang: lang,
    isRTL: ['ar', 'ur'].includes(lang),
    supportedLanguages,
  };
};