import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Globe, Check, Languages } from 'lucide-react';
import { useLanguage } from "../hooks/useLanguage";
import { supportedLanguages } from './translations';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function LanguageSwitcher({ variant = "default", size = "default", showLabel = false }) {
  const { currentLang: currentLanguage, changeLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const currentLang = supportedLanguages.find(l => l.code === currentLanguage);

  const handleLanguageChange = (langCode) => {
    changeLanguage(langCode);
    setIsOpen(false);
    
    const langName = supportedLanguages.find(l => l.code === langCode)?.name;
    toast.success(`${currentLanguage === 'ar' ? 'تم تغيير اللغة إلى' : 'Language changed to'} ${langName}`);
  };

  return (
    <div className="relative">
      <Button
        variant={variant}
        size={size}
        onClick={() => setIsOpen(!isOpen)}
        className="h-10 px-4 rounded-xl bg-gradient-to-b from-[#1a4a6e]/80 to-[#0d2847]/90 hover:from-[#1a4a6e] hover:to-[#143c5a] border-2 border-[#5bc0eb]/50 hover:border-[#5bc0eb]/70 backdrop-blur-sm flex items-center gap-2 transition-all shadow-[0_4px_15px_rgba(0,0,0,0.3),0_0_20px_rgba(91,192,235,0.1),inset_0_1px_0_rgba(255,255,255,0.1)]"
      >
        <Globe className="w-4 h-4 text-[#5bc0eb]" />
        <span className="text-xs font-bold text-white/90 whitespace-nowrap">
          {currentLang?.name}
        </span>
      </Button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute left-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden"
            >
              {supportedLanguages.map((lang) => (
                <motion.button
                  key={lang.code}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleLanguageChange(lang.code)}
                  className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all ${
                    currentLanguage === lang.code ? 'bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/30 dark:to-cyan-900/30 border-l-4 border-blue-500' : ''
                  }`}
                >
                  <span className="text-2xl">{lang.flag}</span>
                  <div className="flex-1 text-left">
                    <div className="font-medium text-sm text-gray-900 dark:text-white">
                      {lang.name}
                    </div>
                  </div>
                  {currentLanguage === lang.code && (
                    <Check className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  )}
                </motion.button>
              ))}
              
              <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <Languages className="w-3 h-3" />
                  <span>{currentLanguage === 'ar' ? 'كشف تلقائي للغة' : 'Auto language detection'}</span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}