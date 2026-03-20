import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Globe, Check } from "lucide-react";
import { supportedLanguages, getCurrentLanguage, setLanguage } from "../utils/translations";
import { motion } from "framer-motion";

export default function LanguageSwitcher({ variant = "ghost" }) {
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());

  const handleLanguageChange = (langCode) => {
    setLanguage(langCode);
    setCurrentLanguage(langCode);
    window.dispatchEvent(new Event('languageChanged'));
    window.location.reload(); // Reload to apply translations
  };

  const currentLang = supportedLanguages.find(l => l.code === currentLanguage);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size="sm" className="gap-2">
          <Globe className="w-4 h-4" />
          <span className="hidden md:inline">{currentLang?.flag} {currentLang?.name}</span>
          <span className="md:hidden">{currentLang?.flag}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 max-h-96 overflow-y-auto">
        <div className="p-2 border-b">
          <p className="text-xs font-bold text-gray-500">
            {currentLanguage === 'ar' ? 'اختر اللغة' : 'Select Language'}
          </p>
        </div>
        {supportedLanguages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => handleLanguageChange(lang.code)}
            className={`cursor-pointer ${currentLanguage === lang.code ? 'bg-cyan-50' : ''}`}
          >
            <span className="ml-2 text-lg">{lang.flag}</span>
            <span className="flex-1">{lang.name}</span>
            {currentLanguage === lang.code && (
              <Check className="w-4 h-4 text-cyan-600" />
            )}
          </DropdownMenuItem>
        ))}
        
        <div className="p-2 border-t mt-2">
          <p className="text-xs text-gray-500 text-center">
            {currentLanguage === 'ar' ? '🤖 مدعوم بالترجمة الآلية عبر RARE AI' : '🤖 Powered by RARE AI Auto-Translation'}
          </p>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}