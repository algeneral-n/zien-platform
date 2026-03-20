import React, { Suspense, lazy } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

// Lazy loading wrapper for heavy components
export const LazyComponent = ({ component: Component, fallback, ...props }) => {
  const LazyLoadedComponent = lazy(() => Promise.resolve({ default: Component }));
  
  return (
    <Suspense fallback={fallback || <ComponentLoader />}>
      <LazyLoadedComponent {...props} />
    </Suspense>
  );
};

// Optimized image component with lazy loading
export const OptimizedImage = ({ src, alt, className, placeholder }) => {
  const [loaded, setLoaded] = React.useState(false);
  const [error, setError] = React.useState(false);

  return (
    <div className={`relative ${className}`}>
      {!loaded && !error && (
        <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 animate-pulse rounded" />
      )}
      {!error ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={`${className} transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
        />
      ) : (
        <div className={`${className} bg-gray-200 flex items-center justify-center text-gray-400 text-xs`}>
          {alt || 'Image'}
        </div>
      )}
    </div>
  );
};

// Component loader
export const ComponentLoader = () => (
  <div className="flex items-center justify-center py-12">
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
    >
      <Loader2 className="w-8 h-8 text-blue-600" />
    </motion.div>
  </div>
);

// Virtualized list for large data sets
export const VirtualizedList = ({ items, renderItem, height = 500 }) => {
  const [visibleRange, setVisibleRange] = React.useState({ start: 0, end: 20 });
  const containerRef = React.useRef(null);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const scrollTop = containerRef.current.scrollTop;
    const itemHeight = 80; // approximate
    const start = Math.floor(scrollTop / itemHeight);
    const end = start + 20;
    setVisibleRange({ start, end });
  };

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      style={{ height, overflowY: 'auto' }}
      className="space-y-2"
    >
      {items.slice(visibleRange.start, visibleRange.end).map((item, index) => (
        <div key={index}>
          {renderItem(item, visibleRange.start + index)}
        </div>
      ))}
    </div>
  );
};

// Debounce hook for search/input
export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = React.useState(value);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

// Cache manager for API calls
const cache = new Map();

export const useCachedData = (key, fetcher, ttl = 300000) => {
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const cached = cache.get(key);
    const now = Date.now();

    if (cached && now - cached.timestamp < ttl) {
      setData(cached.data);
      setLoading(false);
      return;
    }

    fetcher().then((result) => {
      cache.set(key, { data: result, timestamp: now });
      setData(result);
      setLoading(false);
    });
  }, [key]);

  return { data, loading };
};