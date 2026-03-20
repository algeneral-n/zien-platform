import React from 'react';
import { LanguageProvider } from './LanguageContext';

export default function TranslationProvider({ children }) {
  return (
    <LanguageProvider>
      {children}
    </LanguageProvider>
  );
}