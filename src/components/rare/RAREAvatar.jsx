import React from "react";
import { motion } from "framer-motion";

export default function RAREAvatar({ size = "md", animated = true }) {
  const sizeClasses = {
    sm: "w-16 h-16",
    md: "w-24 h-24",
    lg: "w-32 h-32",
    xl: "w-48 h-48"
  };

  return (
    <div className={`${sizeClasses[size]} relative`}>
      {/* Crystalline Glow Layers */}
      {animated && (
        <>
          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.4, 0.7, 0.4]
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute inset-0 bg-gradient-to-br from-cyan-300 via-blue-400 to-cyan-500 rounded-full blur-2xl"
          />
          <motion.div
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.3, 0.5, 0.3],
              rotate: [0, 180, 360]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute inset-0 bg-gradient-to-tr from-blue-200 via-cyan-300 to-white rounded-full blur-xl"
          />
        </>
      )}
      
      {/* AI Robot Head with Circuit Pattern */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-800 via-slate-700 to-slate-900 rounded-full border-4 border-cyan-400 shadow-2xl overflow-hidden">
        {/* Circuit Board Pattern */}
        <div className="absolute inset-0 opacity-30">
          <svg className="w-full h-full" viewBox="0 0 100 100">
            <line x1="50" y1="0" x2="50" y2="100" stroke="cyan" strokeWidth="0.5" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="cyan" strokeWidth="0.5" />
            <circle cx="30" cy="30" r="3" fill="cyan" opacity="0.6" />
            <circle cx="70" cy="30" r="3" fill="cyan" opacity="0.6" />
            <circle cx="50" cy="70" r="3" fill="cyan" opacity="0.6" />
            {animated && (
              <>
                <animate attributeName="opacity" values="0.3;0.8;0.3" dur="2s" repeatCount="indefinite" />
              </>
            )}
          </svg>
        </div>
        
        {/* Robot Head Shape */}
        <div className="absolute inset-2 bg-gradient-to-b from-slate-600 to-slate-800 rounded-full">
          {/* Glowing Eyes */}
          <div className="absolute top-1/3 left-1/4 w-3 h-3 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/50">
            {animated && (
              <motion.div
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-full h-full bg-cyan-300 rounded-full blur-sm"
              />
            )}
          </div>
          <div className="absolute top-1/3 right-1/4 w-3 h-3 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/50">
            {animated && (
              <motion.div
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.1 }}
                className="w-full h-full bg-cyan-300 rounded-full blur-sm"
              />
            )}
          </div>
          
          {/* Crystalline Energy Beams */}
          {animated && (
            <>
              <motion.div
                animate={{
                  opacity: [0, 1, 0],
                  scaleY: [0, 1, 0]
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  repeatDelay: 0.5
                }}
                className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-full bg-gradient-to-b from-cyan-400 via-blue-300 to-transparent"
              />
              <motion.div
                animate={{
                  opacity: [0, 1, 0],
                  scaleX: [0, 1, 0]
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  repeatDelay: 0.5,
                  delay: 0.3
                }}
                className="absolute top-1/2 left-0 -translate-y-1/2 w-full h-1 bg-gradient-to-r from-cyan-400 via-blue-300 to-transparent"
              />
            </>
          )}
          
          {/* Central AI Symbol */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center">
            <motion.div
              animate={animated ? { rotate: 360 } : {}}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="text-cyan-400 font-bold text-sm"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" />
                <path d="M12 22V12" />
                <path d="M2 7l10 5" />
                <path d="M22 7l-10 5" />
              </svg>
            </motion.div>
          </div>
        </div>
      </div>
      
      {/* Floating Light Particles */}
      {animated && (
        <>
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                y: [0, -20, 0],
                x: [0, Math.sin(i) * 10, 0],
                opacity: [0, 1, 0]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                delay: i * 0.4
              }}
              className="absolute w-1 h-1 bg-cyan-300 rounded-full shadow-lg shadow-cyan-400/50"
              style={{
                top: `${20 + i * 10}%`,
                left: `${10 + i * 15}%`
              }}
            />
          ))}
        </>
      )}
    </div>
  );
}