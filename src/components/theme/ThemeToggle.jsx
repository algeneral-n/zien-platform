import React from 'react';
import { Sun, Moon, Box } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useZienTheme } from './ZienThemeProvider';
import { motion } from 'framer-motion';

export default function ThemeToggle({ showLabel = false, size = 'default' }) {
  const { theme, toggleTheme, is3D, toggle3D } = useZienTheme();

  return (
    <div className="flex items-center gap-2">
      {/* Light/Dark Toggle */}
      <Button
        variant="ghost"
        size={size}
        onClick={toggleTheme}
        className="relative overflow-hidden rounded-xl zien-glass-button"
      >
        <motion.div
          initial={false}
          animate={{ rotate: theme === 'dark' ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          {theme === 'dark' ? (
            <Moon className="w-5 h-5 text-cyan-400" />
          ) : (
            <Sun className="w-5 h-5 text-yellow-500" />
          )}
        </motion.div>
        {showLabel && (
          <span className="mr-2 text-sm font-medium">
            {theme === 'dark' ? 'داكن' : 'فاتح'}
          </span>
        )}
      </Button>

      {/* 3D Toggle */}
      <Button
        variant="ghost"
        size={size}
        onClick={toggle3D}
        className={`relative overflow-hidden rounded-xl zien-glass-button ${is3D ? 'bg-cyan-500/20 border-cyan-400' : ''}`}
      >
        <Box className={`w-5 h-5 ${is3D ? 'text-cyan-400' : 'text-gray-400'}`} />
        {showLabel && (
          <span className="mr-2 text-sm font-medium">3D</span>
        )}
      </Button>
    </div>
  );
}