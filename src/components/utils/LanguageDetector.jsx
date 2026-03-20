import { base44 } from "@/api/base44Client";

/**
 * Detect language from text using RARE AI
 */
export const detectLanguage = async (text) => {
  if (!text || text.trim().length < 3) return 'ar';
  
  try {
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Detect the language of this text and return ONLY the language code (ar, en, fr, es, de, zh, hi, ur, ru, tr, ja, ko, pt, it).
      Text: "${text}"
      
      Return only the 2-letter code, nothing else.`,
      response_json_schema: null
    });

    const langCode = result.trim().toLowerCase();
    
    // Validate the detected language
    const validLangs = ['ar', 'en', 'fr', 'es', 'de', 'zh', 'hi', 'ur', 'ru', 'tr', 'ja', 'ko', 'pt', 'it'];
    if (validLangs.includes(langCode)) {
      return langCode;
    }
    
    return 'ar'; // Default fallback
  } catch (error) {
    console.error('Language detection error:', error);
    return 'ar';
  }
};

/**
 * Get language name from code
 */
export const getLanguageName = (code) => {
  const names = {
    ar: 'Arabic',
    en: 'English',
    fr: 'French',
    es: 'Spanish',
    de: 'German',
    zh: 'Chinese',
    hi: 'Hindi',
    ur: 'Urdu',
    ru: 'Russian',
    tr: 'Turkish',
    ja: 'Japanese',
    ko: 'Korean',
    pt: 'Portuguese',
    it: 'Italian'
  };
  return names[code] || 'Arabic';
};