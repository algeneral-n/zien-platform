import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export default function ZienThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const [isRTL, setIsRTL] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('zien-theme') || 'light';
    setTheme(savedTheme);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);

    // Handle RTL changes
    const dir = isRTL ? 'rtl' : 'ltr';
    root.dir = dir;
    document.body.dir = dir;
  }, [theme, isRTL]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('zien-theme', newTheme);
    setTheme(newTheme);
  };

  const value = {
    theme,
    toggleTheme,
    isRTL,
    setIsRTL,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}