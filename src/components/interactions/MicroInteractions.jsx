import React from 'react';
import { motion } from 'framer-motion';
import { triggerHaptic } from '../utils/hapticFeedback';

/**
 * زر مع micro-interactions و haptic feedback
 */
export function InteractiveButton({ 
  children, 
  onClick, 
  hapticType = 'light',
  className = '',
  ...props 
}) {
  const handleClick = (e) => {
    triggerHaptic(hapticType);
    if (onClick) onClick(e);
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      onClick={handleClick}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}

/**
 * بطاقة مع حركة عند التمرير
 */
export function InteractiveCard({ 
  children, 
  onClick,
  hapticType = 'light',
  className = '',
  elevation = true
}) {
  const handleClick = (e) => {
    if (onClick) {
      triggerHaptic(hapticType);
      onClick(e);
    }
  };

  return (
    <motion.div
      whileHover={elevation ? { 
        y: -8, 
        boxShadow: '0 20px 40px rgba(0,0,0,0.15)' 
      } : {}}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onClick={handleClick}
      className={`cursor-pointer ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Toggle مع حركة سلسة
 */
export function InteractiveToggle({ 
  checked, 
  onChange, 
  label,
  hapticType = 'medium'
}) {
  const handleToggle = () => {
    triggerHaptic(hapticType);
    onChange(!checked);
  };

  return (
    <div className="flex items-center gap-3">
      <motion.button
        onClick={handleToggle}
        className={`
          relative w-14 h-8 rounded-full transition-colors
          ${checked ? 'bg-blue-600' : 'bg-gray-300'}
        `}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          className="absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-md"
          animate={{ x: checked ? 24 : 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </motion.button>
      {label && <span className="text-sm font-medium">{label}</span>}
    </div>
  );
}

/**
 * Input مع feedback بصري
 */
export function InteractiveInput({ 
  value, 
  onChange, 
  placeholder,
  type = 'text',
  className = ''
}) {
  const [isFocused, setIsFocused] = React.useState(false);

  return (
    <motion.div
      animate={isFocused ? { scale: 1.02 } : { scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      <input
        type={type}
        value={value}
        onChange={(e) => {
          triggerHaptic('light');
          onChange(e);
        }}
        onFocus={() => {
          setIsFocused(true);
          triggerHaptic('light');
        }}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        className={`
          ${className}
          transition-all duration-200
          ${isFocused ? 'ring-2 ring-blue-500 border-blue-500' : 'border-gray-300'}
        `}
      />
    </motion.div>
  );
}

/**
 * قائمة مع حركة عند الظهور
 */
export function AnimatedList({ children, staggerDelay = 0.1 }) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        visible: {
          transition: {
            staggerChildren: staggerDelay
          }
        }
      }}
    >
      {React.Children.map(children, (child, index) => (
        <motion.div
          key={index}
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0 }
          }}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}

/**
 * شريط تقدم مع حركة
 */
export function AnimatedProgress({ value, max = 100, color = 'bg-blue-600' }) {
  const percentage = (value / max) * 100;

  return (
    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
      <motion.div
        className={`h-full ${color}`}
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      />
    </div>
  );
}

/**
 * Badge مع حركة نبض
 */
export function PulsingBadge({ children, color = 'bg-red-500', className = '' }) {
  return (
    <motion.div
      className={`${color} ${className}`}
      animate={{ scale: [1, 1.1, 1] }}
      transition={{ repeat: Infinity, duration: 2 }}
    >
      {children}
    </motion.div>
  );
}