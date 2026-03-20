import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Check, Globe } from 'lucide-react';
import { useLanguage } from './hooks/useLanguage';

export default function LanguageSwitcher({ variant = 'ghost', size = 'sm' }) {
  const { currentLang, changeLanguage, supportedLanguages } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <Button variant={variant} size={size} onClick={() => setOpen((v) => !v)} className="gap-2">
        <Globe className="w-4 h-4" />
        <span className="hidden md:inline text-xs">
          {supportedLanguages.find(l => l.code === currentLang)?.name}
        </span>
      </Button>
      {open && (
        <div className="absolute left-0 mt-2 w-40 bg-white dark:bg-gray-800 border rounded-md shadow-lg z-50">
          {supportedLanguages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => { changeLanguage(lang.code); setOpen(false); }}
              className={`w-full px-3 py-2 text-left text-sm flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 ${currentLang === lang.code ? 'bg-gray-50 dark:bg-gray-700' : ''}`}
            >
              <span className="text-lg">{lang.flag}</span>
              <span className="flex-1">{lang.name}</span>
              {currentLang === lang.code && <Check className="w-4 h-4 text-blue-600" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}