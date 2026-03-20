// Polyfill: provide a global getTranslation for legacy code paths
import { getTranslation as _getTranslation, getCurrentLanguage } from './translations';

if (typeof window !== 'undefined' && typeof window.getTranslation !== 'function') {
  window.getTranslation = function(key, lang) {
    const language = lang || (typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'ar');
    try {
      return _getTranslation(key, language);
    } catch (e) {
      // Fallback: return key if translation lookup fails
      return key;
    }
  };
}