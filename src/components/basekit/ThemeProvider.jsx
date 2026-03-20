import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useLanguage } from './hooks/useLanguage';

const ThemeContext = createContext({ theme: 'light', toggleTheme: () => {}, isRTL: false, setIsRTL: () => {} });

export default function BaseThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const { isRTL } = useLanguage();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const value = useMemo(() => ({
    theme,
    toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    isRTL,
    setIsRTL: () => {},
  }), [theme, isRTL]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useBaseTheme = () => useContext(ThemeContext);