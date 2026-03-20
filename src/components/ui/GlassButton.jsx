import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function GlassButton({ 
  children, 
  className = '', 
  variant = 'primary', // primary, secondary, ghost, danger
  size = 'default', // sm, default, lg
  icon,
  ...props 
}) {
  const variants = {
    primary: 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/30',
    secondary: 'bg-white/80 dark:bg-blue-900/50 hover:bg-white dark:hover:bg-blue-800/60 text-blue-900 dark:text-white border border-blue-200 dark:border-cyan-500/30',
    ghost: 'bg-transparent hover:bg-white/50 dark:hover:bg-blue-900/30 text-blue-900 dark:text-white',
    danger: 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-400 hover:to-rose-500 text-white shadow-lg shadow-red-500/30',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm rounded-xl',
    default: 'px-5 py-2.5 text-base rounded-2xl',
    lg: 'px-8 py-4 text-lg rounded-3xl',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className={cn(
        'relative overflow-hidden font-bold',
        'backdrop-blur-sm',
        'transition-all duration-300',
        'flex items-center justify-center gap-2',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {/* Shine Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 -translate-x-full hover:translate-x-full transition-transform duration-700" />
      
      {icon && <span className="w-5 h-5">{icon}</span>}
      {children}
    </motion.button>
  );
}