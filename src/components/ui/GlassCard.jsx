import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function GlassCard({ 
  children, 
  className = '', 
  hover3D = true,
  glow = false,
  variant = 'default', // default, accent, success, warning
  ...props 
}) {
  const variants = {
    default: 'from-white/90 via-sky-50/80 to-blue-50/70 dark:from-blue-900/40 dark:via-indigo-900/50 dark:to-cyan-900/40',
    accent: 'from-cyan-50/90 via-blue-50/80 to-indigo-50/70 dark:from-cyan-900/50 dark:via-blue-900/60 dark:to-indigo-900/50',
    success: 'from-emerald-50/90 via-green-50/80 to-teal-50/70 dark:from-emerald-900/40 dark:via-green-900/50 dark:to-teal-900/40',
    warning: 'from-amber-50/90 via-orange-50/80 to-yellow-50/70 dark:from-amber-900/40 dark:via-orange-900/50 dark:to-yellow-900/40',
  };

  return (
    <motion.div
      whileHover={hover3D ? { 
        y: -5, 
        scale: 1.02,
        rotateX: 2,
        rotateY: -2,
      } : {}}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={cn(
        'relative overflow-hidden rounded-3xl',
        'bg-gradient-to-br',
        variants[variant],
        'backdrop-blur-xl',
        'border border-white/50 dark:border-cyan-500/30',
        'shadow-xl shadow-blue-500/10 dark:shadow-cyan-500/20',
        glow && 'before:absolute before:inset-0 before:bg-gradient-to-r before:from-cyan-400/20 before:to-blue-400/20 before:blur-xl before:-z-10',
        'transition-all duration-300',
        className
      )}
      style={{
        transformStyle: 'preserve-3d',
      }}
      {...props}
    >
      {/* Glass Shine Effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-transparent pointer-events-none" />
      
      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>

      {/* Bottom Glow for Dark Mode */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent dark:opacity-100 opacity-0" />
    </motion.div>
  );
}