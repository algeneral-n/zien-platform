import React from "react";
import AIContentGenerator from "../components/ai/AIContentGenerator";
import { motion } from "framer-motion";
import { useLanguage } from "../components/hooks/useLanguage";

export default function ContentStudio() {
  const { isRTL } = useLanguage();
  
  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <AIContentGenerator />
      </motion.div>
    </div>
  );
}