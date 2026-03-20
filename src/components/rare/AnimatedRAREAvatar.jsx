import React from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function AnimatedRAREAvatar({ isSpeaking = false, size = "lg" }) {
  const sizeMap = {
    sm: 'text-2xl',
    md: 'text-3xl',
    lg: 'text-4xl',
    xl: 'text-5xl',
    '2xl': 'text-6xl'
  };

  const textSize = sizeMap[size] || 'text-4xl';

  return (
    <div className="relative inline-block">
      {/* Removed Background Shield - Using Glow Only */}

      {/* Outer glow effects */}
      <AnimatePresence>
        {isSpeaking && (
          <>
            <motion.div
              initial={{ scale: 1, opacity: 0 }}
              animate={{ scale: [1, 1.3, 1], opacity: [0, 0.6, 0] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="absolute inset-0 blur-xl"
              style={{
                background: 'radial-gradient(circle, rgba(0,180,216,0.8) 0%, transparent 70%)'
              }}
            />
            <motion.div
              initial={{ scale: 1, opacity: 0 }}
              animate={{ scale: [1, 1.5, 1], opacity: [0, 0.4, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
              className="absolute inset-0 blur-2xl"
              style={{
                background: 'radial-gradient(circle, rgba(59,130,246,0.6) 0%, transparent 70%)'
              }}
            />
          </>
        )}
      </AnimatePresence>

      {/* RARE Text - Glowing */}
      <motion.div
        animate={isSpeaking ? {
          textShadow: [
            '0 0 10px rgba(0,180,216,0.8), 0 0 20px rgba(0,180,216,0.6), 0 0 30px rgba(0,180,216,0.4)',
            '0 0 20px rgba(0,180,216,1), 0 0 40px rgba(0,180,216,0.8), 0 0 60px rgba(0,180,216,0.6)',
            '0 0 10px rgba(0,180,216,0.8), 0 0 20px rgba(0,180,216,0.6), 0 0 30px rgba(0,180,216,0.4)'
          ],
          scale: [1, 1.05, 1]
        } : {
          textShadow: '0 0 10px rgba(0,180,216,0.8), 0 0 20px rgba(0,180,216,0.6)'
        }}
        transition={{ duration: 1, repeat: isSpeaking ? Infinity : 0 }}
        className={`${textSize} font-black relative z-10`}
        style={{
          background: isSpeaking 
            ? 'linear-gradient(135deg, #00B4D8 0%, #3B82F6 50%, #8B5CF6 100%)'
            : 'linear-gradient(135deg, #00B4D8 0%, #0077B6 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          filter: 'brightness(1.2)'
        }}
      >
        RARE
      </motion.div>

      {/* Speaking indicator */}
      {isSpeaking && (
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-green-500 text-white text-xs px-3 py-1 rounded-full shadow-lg"
        >
          🔊
        </motion.div>
      )}
    </div>
  );
}