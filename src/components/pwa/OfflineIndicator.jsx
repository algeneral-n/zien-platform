import React, { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Wifi, WifiOff, CloudOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowNotification(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <>
      {/* Persistent indicator in header */}
      {!isOnline && (
        <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-300">
          <WifiOff className="w-3 h-3 ml-1" />
          وضع عدم الاتصال
        </Badge>
      )}

      {/* Toast notification */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50"
          >
            <div
              className={`px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 ${
                isOnline
                  ? 'bg-green-500 text-white'
                  : 'bg-orange-500 text-white'
              }`}
            >
              {isOnline ? (
                <>
                  <Wifi className="w-5 h-5" />
                  <span className="font-semibold">تم الاتصال بالإنترنت</span>
                </>
              ) : (
                <>
                  <CloudOff className="w-5 h-5" />
                  <span className="font-semibold">لا يوجد اتصال - يعمل بدون إنترنت</span>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}