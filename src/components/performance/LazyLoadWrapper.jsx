import React, { Suspense, lazy } from "react";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const LoadingFallback = ({ message = "جاري التحميل..." }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="flex flex-col items-center justify-center min-h-[400px]"
  >
    <Loader2 className="w-12 h-12 text-[#00B4D8] animate-spin mb-4" />
    <p className="text-gray-600 text-sm">{message}</p>
  </motion.div>
);

export function lazyLoad(importFunc, fallback) {
  const LazyComponent = lazy(importFunc);

  return function LazyLoadedComponent(props) {
    return (
      <Suspense fallback={fallback || <LoadingFallback />}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
}

export default function LazyLoadWrapper({ 
  children, 
  fallback, 
  minHeight = "400px" 
}) {
  return (
    <Suspense 
      fallback={
        fallback || (
          <div style={{ minHeight }}>
            <LoadingFallback />
          </div>
        )
      }
    >
      {children}
    </Suspense>
  );
}