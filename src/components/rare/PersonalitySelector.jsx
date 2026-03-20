import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Briefcase, Heart, Sparkles, Shield, Zap, Users } from "lucide-react";

const personalities = {
  ar: [
    { 
      id: 'professional', 
      icon: Briefcase, 
      title: 'محترف', 
      desc: 'رسمي ودقيق',
      traits: 'يستخدم لغة رسمية، يركز على الحقائق، يقدم ردود منظمة ومختصرة',
      color: 'from-blue-600 to-indigo-600'
    },
    { 
      id: 'friendly', 
      icon: Heart, 
      title: 'ودود', 
      desc: 'دافئ ومساعد',
      traits: 'يستخدم لغة ودية، يظهر تعاطف، يشجع ويدعم',
      color: 'from-pink-500 to-rose-500'
    },
    { 
      id: 'witty', 
      icon: Sparkles, 
      title: 'روح دعابة', 
      desc: 'ذكي ومرح',
      traits: 'يستخدم الفكاهة المناسبة، خفيف الظل، يجعل المحادثة ممتعة',
      color: 'from-purple-500 to-pink-500'
    },
    { 
      id: 'mentor', 
      icon: Users, 
      title: 'معلم', 
      desc: 'يشرح ويعلم',
      traits: 'يشرح بالتفصيل، يستخدم أمثلة، يتأكد من الفهم',
      color: 'from-green-500 to-emerald-500'
    },
    { 
      id: 'concise', 
      icon: Zap, 
      title: 'مختصر', 
      desc: 'مباشر وسريع',
      traits: 'ردود قصيرة ومركزة، مباشر للنقطة، بدون تفاصيل زائدة',
      color: 'from-orange-500 to-red-500'
    },
    { 
      id: 'strategic', 
      icon: Shield, 
      title: 'استراتيجي', 
      desc: 'تحليلي وعميق',
      traits: 'يحلل بعمق، يقدم رؤى استراتيجية، يفكر في المدى البعيد',
      color: 'from-cyan-500 to-blue-500'
    }
  ],
  en: [
    { 
      id: 'professional', 
      icon: Briefcase, 
      title: 'Professional', 
      desc: 'Formal and precise',
      traits: 'Uses formal language, focuses on facts, provides structured concise responses',
      color: 'from-blue-600 to-indigo-600'
    },
    { 
      id: 'friendly', 
      icon: Heart, 
      title: 'Friendly', 
      desc: 'Warm and helpful',
      traits: 'Uses friendly language, shows empathy, encourages and supports',
      color: 'from-pink-500 to-rose-500'
    },
    { 
      id: 'witty', 
      icon: Sparkles, 
      title: 'Witty', 
      desc: 'Smart and fun',
      traits: 'Uses appropriate humor, light-hearted, makes conversation enjoyable',
      color: 'from-purple-500 to-pink-500'
    },
    { 
      id: 'mentor', 
      icon: Users, 
      title: 'Mentor', 
      desc: 'Explains and teaches',
      traits: 'Explains in detail, uses examples, ensures understanding',
      color: 'from-green-500 to-emerald-500'
    },
    { 
      id: 'concise', 
      icon: Zap, 
      title: 'Concise', 
      desc: 'Direct and fast',
      traits: 'Short focused responses, straight to the point, no extra details',
      color: 'from-orange-500 to-red-500'
    },
    { 
      id: 'strategic', 
      icon: Shield, 
      title: 'Strategic', 
      desc: 'Analytical and deep',
      traits: 'Analyzes deeply, provides strategic insights, thinks long-term',
      color: 'from-cyan-500 to-blue-500'
    }
  ]
};

export default function PersonalitySelector({ currentPersonality, onSelect, language = 'ar', onClose }) {
  const options = personalities[language] || personalities['ar'];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-md z-[80] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl border-2 border-cyan-400 shadow-2xl max-w-4xl w-full max-h-[85vh] overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
          {language === 'ar' ? 'اختر شخصية RARE' : 'Choose RARE Personality'}
        </h2>
        <p className="text-gray-400 text-sm mb-6">
          {language === 'ar' 
            ? 'اختر كيف تريد أن يتفاعل RARE معك'
            : 'Choose how you want RARE to interact with you'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {options.map((personality) => {
            const Icon = personality.icon;
            const isSelected = currentPersonality === personality.id;

            return (
              <motion.button
                key={personality.id}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  onSelect(personality.id);
                  onClose();
                }}
                className={`p-4 rounded-2xl border-2 transition-all text-left ${
                  isSelected
                    ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-cyan-400'
                    : 'bg-gray-800 border-gray-700 hover:border-cyan-400/50'
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${personality.color} flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-white">{personality.title}</h3>
                    <p className="text-xs text-gray-400">{personality.desc}</p>
                  </div>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">{personality.traits}</p>
                {isSelected && (
                  <div className="mt-3 flex items-center gap-2 text-cyan-400 text-xs font-bold">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                    {language === 'ar' ? 'محدد حالياً' : 'Currently selected'}
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}