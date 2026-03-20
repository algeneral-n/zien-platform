import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function GlassIcon({ 
  icon: Icon, 
  className = '', 
  size = 'default', // sm, default, lg, xl
  variant = 'primary', // primary, secondary, success, warning, danger
  animated = true,
  glow = true,
  ...props 
}) {
  const sizes = {
    sm: 'w-10 h-10',
    default: 'w-14 h-14',
    lg: 'w-20 h-20',
    xl: 'w-28 h-28',
  };

  const iconSizes = {
    sm: 'w-5 h-5',
    default: 'w-7 h-7',
    lg: 'w-10 h-10',
    xl: 'w-14 h-14',
  };

  const variants = {
    primary: {
      bg: 'from-cyan-500 to-blue-600',
      glow: 'shadow-cyan-500/50',
      icon: 'text-white',
    },
    secondary: {
      bg: 'from-indigo-500 to-purple-600',
      glow: 'shadow-indigo-500/50',
      icon: 'text-white',
    },
    success: {
      bg: 'from-emerald-500 to-green-600',
      glow: 'shadow-emerald-500/50',
      icon: 'text-white',
    },
    warning: {
      bg: 'from-amber-500 to-orange-600',
      glow: 'shadow-amber-500/50',
      icon: 'text-white',
    },
    danger: {
      bg: 'from-red-500 to-rose-600',
      glow: 'shadow-red-500/50',
      icon: 'text-white',
    },
  };

  const v = variants[variant];

  return (
    <motion.div
      whileHover={animated ? { scale: 1.1, rotate: 5 } : {}}
      transition={{ type: 'spring', stiffness: 300, damping: 15 }}
      className={cn(
        'relative flex items-center justify-center rounded-2xl',
        'bg-gradient-to-br',
        v.bg,
        glow && `shadow-xl ${v.glow}`,
        sizes[size],
        className
      )}
      {...props}
    >
      {/* Glass Overlay */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/30 via-transparent to-transparent" />
      
      {/* Icon */}
      <Icon className={cn(iconSizes[size], v.icon, 'relative z-10')} />
    </motion.div>
  );
}