import React from 'react';
import { motion } from 'framer-motion';

/**
 * 📱 Enhanced Mobile UI Components
 * مكونات محسّنة لتجربة موبايل أفضل
 */

/**
 * زر موبايل محسّن - أكبر وأسهل للضغط
 */
export function MobileButton({ children, onClick, variant = 'default', disabled = false, className = '' }) {
  const variants = {
    default: 'bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white',
    outline: 'border-2 border-[#00B4D8] text-[#00B4D8] bg-white',
    danger: 'bg-gradient-to-r from-red-500 to-red-600 text-white',
    success: 'bg-gradient-to-r from-green-500 to-green-600 text-white'
  };

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      disabled={disabled}
      className={`
        ${variants[variant]}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'active:scale-95'}
        min-h-[48px] px-6 rounded-xl font-bold text-base
        shadow-lg hover:shadow-xl transition-all
        flex items-center justify-center gap-2
        ${className}
      `}
    >
      {children}
    </motion.button>
  );
}

/**
 * بطاقة موبايل محسّنة - أكبر وأوضح
 */
export function MobileCard({ children, title, icon: Icon, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`
        bg-white dark:bg-gray-800 rounded-2xl shadow-xl border-2 border-gray-100 dark:border-gray-700
        p-5 ${className}
      `}
    >
      {title && (
        <div className="flex items-center gap-3 mb-4 pb-3 border-b-2 border-gray-100 dark:border-gray-700">
          {Icon && <Icon className="w-7 h-7 text-[#00B4D8]" />}
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h3>
        </div>
      )}
      {children}
    </motion.div>
  );
}

/**
 * حقل إدخال موبايل محسّن - أكبر وأسهل للاستخدام
 */
export function MobileInput({ 
  value, 
  onChange, 
  placeholder, 
  type = 'text',
  disabled = false,
  icon: Icon,
  className = ''
}) {
  return (
    <div className="relative">
      {Icon && (
        <Icon className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`
          w-full min-h-[52px] px-4 ${Icon ? 'pr-12' : ''} rounded-xl
          bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600
          text-base font-medium text-gray-900 dark:text-white
          placeholder-gray-400 dark:placeholder-gray-500
          focus:outline-none focus:ring-2 focus:ring-[#00B4D8] focus:border-[#00B4D8]
          transition-all
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${className}
        `}
      />
    </div>
  );
}

/**
 * شارة موبايل محسّنة - أكبر وأوضح
 */
export function MobileBadge({ children, variant = 'default', className = '' }) {
  const variants = {
    default: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    success: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    danger: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
  };

  return (
    <span className={`
      ${variants[variant]}
      inline-flex items-center gap-1.5
      px-3 py-1.5 rounded-lg
      text-sm font-bold
      ${className}
    `}>
      {children}
    </span>
  );
}

/**
 * أيقونة موبايل محسّنة - حجم مناسب للمس
 */
export function MobileIcon({ icon: Icon, className = '', size = 'md' }) {
  const sizes = {
    sm: 'w-5 h-5',
    md: 'w-7 h-7',
    lg: 'w-9 h-9',
    xl: 'w-12 h-12'
  };

  return (
    <Icon className={`${sizes[size]} ${className}`} />
  );
}

/**
 * قائمة موبايل محسّنة - عناصر أكبر
 */
export function MobileList({ items, onItemClick, renderItem }) {
  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <motion.button
          key={index}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.05 }}
          onClick={() => onItemClick(item)}
          className="w-full p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md
                     border-2 border-gray-100 dark:border-gray-700
                     hover:border-[#00B4D8] hover:shadow-lg
                     transition-all text-right"
        >
          {renderItem ? renderItem(item) : (
            <div className="text-base font-medium text-gray-900 dark:text-white">
              {item.toString()}
            </div>
          )}
        </motion.button>
      ))}
    </div>
  );
}

export default {
  MobileButton,
  MobileCard,
  MobileInput,
  MobileBadge,
  MobileIcon,
  MobileList
};