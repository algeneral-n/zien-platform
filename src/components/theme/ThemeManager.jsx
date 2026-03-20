import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sun, Moon, Palette } from "lucide-react";
import { motion } from "framer-motion";

export default function ThemeManager() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const applyTheme = (selectedTheme) => {
    const root = document.documentElement;
    const body = document.body;

    // Remove all theme classes
    root.classList.remove('dark', '3d-mode');
    body.classList.remove('dark', '3d-mode');

    if (selectedTheme === 'dark') {
      root.classList.add('dark');
      body.classList.add('dark');
      body.style.backgroundColor = '#0f172a';
      body.style.color = '#f1f5f9';
    } else if (selectedTheme === '3d') {
      root.classList.add('3d-mode');
      body.classList.add('3d-mode');
      body.style.backgroundColor = '#1e1b4b';
      body.style.color = '#e0e7ff';
    } else {
      body.style.backgroundColor = '#ffffff';
      body.style.color = '#1f2937';
    }

    localStorage.setItem('theme', selectedTheme);
    setTheme(selectedTheme);
  };

  const getThemeIcon = () => {
    if (theme === 'dark') return <Moon className="w-4 h-4" />;
    if (theme === '3d') return <Palette className="w-4 h-4" />;
    return <Sun className="w-4 h-4" />;
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setMenuOpen(!menuOpen)}
        className="h-8 px-2 hover:bg-blue-50 dark:hover:bg-gray-700 border border-blue-400 dark:border-gray-600 rounded-lg"
      >
        {getThemeIcon()}
      </Button>

      {menuOpen && (
        <>
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setMenuOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-10 left-0 bg-white dark:bg-gray-800 border-2 border-blue-400 rounded-lg shadow-xl p-2 space-y-1 z-20 min-w-[140px]"
          >
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                applyTheme('light');
                setMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2 p-2 rounded-md transition-all ${
                theme === 'light'
                  ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Sun className="w-4 h-4" />
              <span className="text-sm font-bold">Light</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                applyTheme('dark');
                setMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2 p-2 rounded-md transition-all ${
                theme === 'dark'
                  ? 'bg-gradient-to-br from-slate-700 to-slate-900 text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Moon className="w-4 h-4" />
              <span className="text-sm font-bold">Dark</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                applyTheme('3d');
                setMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2 p-2 rounded-md transition-all ${
                theme === '3d'
                  ? 'bg-gradient-to-br from-purple-600 to-indigo-900 text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Palette className="w-4 h-4" />
              <span className="text-sm font-bold">3D Mode</span>
            </motion.button>
          </motion.div>
        </>
      )}
    </div>
  );
}