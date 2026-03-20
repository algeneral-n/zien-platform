import React, { useMemo, useState } from 'react';
import BaseThemeProvider, { useBaseTheme } from './ThemeProvider';
import { useLanguage } from './hooks/useLanguage';
import LanguageSwitcher from './LanguageSwitcher';
import AppLibraryViewLite from './AppLibraryViewLite';
import MobileBottomNavLite from './MobileBottomNavLite';
import { Button } from '@/components/ui/button';
import { Menu, Moon, Sun } from 'lucide-react';
import { getAllApps } from './MenuConfig';

function Header({ onToggleApps }) {
  const { t, isRTL } = useLanguage();
  const { theme, toggleTheme } = useBaseTheme();

  return (
    <header className="fixed top-0 left-0 right-0 z-[100] bg-white/90 dark:bg-gray-900/80 backdrop-blur border-b">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={onToggleApps} className="gap-2">
          <Menu className="w-4 h-4" />
          <span className="text-xs font-semibold">{isRTL ? 'القائمة' : 'Menu'}</span>
        </Button>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </header>
  );
}

export default function LayoutLite({ children, currentPageName }) {
  const { t, isRTL } = useLanguage();
  const [appsOpen, setAppsOpen] = useState(false);

  const apps = useMemo(() => getAllApps({ t, isRTL }), [t, isRTL]);

  return (
    <BaseThemeProvider>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 pb-16 md:pb-0">
        <Header onToggleApps={() => setAppsOpen(true)} />
        <main className="pt-14 px-2 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
        <div className="md:hidden">
          <MobileBottomNavLite currentPage={currentPageName} />
        </div>
      </div>

      {appsOpen && (
        <AppLibraryViewLite apps={apps} onClose={() => setAppsOpen(false)} />
      )}
    </BaseThemeProvider>
  );
}