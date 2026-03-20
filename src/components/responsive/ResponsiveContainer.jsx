import React from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';

/**
 * حاوية متجاوبة متقدمة - تضمن تجربة سلسة على جميع الأجهزة
 */
export default function ResponsiveContainer({ 
  children, 
  className = '',
  mobilePadding = 'p-4',
  tabletPadding = 'md:p-6',
  desktopPadding = 'lg:p-8'
}) {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const isTablet = useMediaQuery('(min-width: 769px) and (max-width: 1024px)');
  const isDesktop = useMediaQuery('(min-width: 1025px)');

  return (
    <div 
      className={`
        ${mobilePadding} 
        ${tabletPadding} 
        ${desktopPadding}
        transition-all duration-300
        ${className}
      `}
      data-device={isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop'}
    >
      {children}
    </div>
  );
}

/**
 * شبكة متجاوبة ذكية
 */
export function ResponsiveGrid({ 
  children, 
  cols = { mobile: 1, tablet: 2, desktop: 3 },
  gap = 'gap-4',
  className = ''
}) {
  return (
    <div 
      className={`
        grid 
        grid-cols-${cols.mobile} 
        md:grid-cols-${cols.tablet} 
        lg:grid-cols-${cols.desktop}
        ${gap}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

/**
 * مكدس متجاوب - يتحول من صف إلى عمود حسب الشاشة
 */
export function ResponsiveStack({ 
  children, 
  direction = { mobile: 'col', tablet: 'row', desktop: 'row' },
  gap = 'gap-4',
  className = ''
}) {
  return (
    <div 
      className={`
        flex 
        flex-${direction.mobile}
        md:flex-${direction.tablet}
        lg:flex-${direction.desktop}
        ${gap}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

/**
 * نص متجاوب - يتكيف حجمه حسب الشاشة
 */
export function ResponsiveText({ 
  children, 
  size = { mobile: 'text-sm', tablet: 'text-base', desktop: 'text-lg' },
  className = ''
}) {
  return (
    <span 
      className={`
        ${size.mobile} 
        md:${size.tablet} 
        lg:${size.desktop}
        ${className}
      `}
    >
      {children}
    </span>
  );
}