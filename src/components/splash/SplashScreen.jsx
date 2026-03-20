import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Shield } from "lucide-react";

export default function SplashScreen({ onComplete }) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
      if (onComplete) onComplete();
    }, 2500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (!show) return null;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[9999] bg-gradient-to-br from-[#ecf7ff] via-[#f3fbff] to-[#e9f6ff] flex flex-col items-center justify-center"
    >
      <motion.div
        animate={{
          y: [0, -14, 0]
        }}
        transition={{
          duration: 3.2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="w-52 h-52 flex items-center justify-center"
      >
        <div className="w-full h-full bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-3xl shadow-2xl flex items-center justify-center">
          <Shield className="w-24 h-24 text-white" strokeWidth={2.5} />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.8 }}
        transition={{ delay: 0.5 }}
        className="absolute bottom-10 text-[#0a4c78] text-lg font-semibold"
      >
        Powered by RARE AI
      </motion.div>
    </motion.div>
  );
}