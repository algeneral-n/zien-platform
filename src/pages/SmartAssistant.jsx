import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Mail, BarChart3, Search, Settings, 
  MessageSquare, FileText, Calendar, Bell,
  Zap, Brain, Sparkles
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { createPageUrl } from "../utils";
import { useNavigate } from "react-router-dom";

export default function SmartAssistant() {
  const navigate = useNavigate();
  const [isTalking, setIsTalking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
    // Simulate talking
    const talkInterval = setInterval(() => {
      setIsTalking(true);
      setTimeout(() => setIsTalking(false), 2000);
    }, 5000);

    // Generate neon notifications
    const notifInterval = setInterval(() => {
      const newNotif = {
        id: Date.now(),
        icon: ['✨', '💡', '🔔', '⚡'][Math.floor(Math.random() * 4)],
        x: Math.random() * 200 - 100,
        y: Math.random() * 200 - 100
      };
      setNotifications(prev => [...prev, newNotif]);
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== newNotif.id));
      }, 3000);
    }, 2000);

    return () => {
      clearInterval(talkInterval);
      clearInterval(notifInterval);
    };
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const services = [
    { 
      id: 'mail', 
      icon: Mail, 
      label: 'البريد', 
      color: 'from-blue-500 to-cyan-500',
      page: 'EmailMarketing'
    },
    { 
      id: 'analytics', 
      icon: BarChart3, 
      label: 'التحليلات', 
      color: 'from-purple-500 to-pink-500',
      page: 'Reports'
    },
    { 
      id: 'search', 
      icon: Search, 
      label: 'بحث', 
      color: 'from-green-500 to-emerald-500',
      page: 'Dashboard'
    },
    { 
      id: 'settings', 
      icon: Settings, 
      label: 'الإعدادات', 
      color: 'from-orange-500 to-red-500',
      page: 'Settings'
    },
    { 
      id: 'chat', 
      icon: MessageSquare, 
      label: 'محادثة', 
      color: 'from-cyan-500 to-blue-500',
      page: 'Chat'
    },
    { 
      id: 'docs', 
      icon: FileText, 
      label: 'مستندات', 
      color: 'from-pink-500 to-rose-500',
      page: 'Contracts'
    },
    { 
      id: 'calendar', 
      icon: Calendar, 
      label: 'تقويم', 
      color: 'from-indigo-500 to-purple-500',
      page: 'Dashboard'
    },
    { 
      id: 'notifications', 
      icon: Bell, 
      label: 'إشعارات', 
      color: 'from-yellow-500 to-orange-500',
      page: 'Dashboard'
    }
  ];

  const handleServiceClick = (service) => {
    setSelectedService(service.id);
    toast.success(`فتح ${service.label}`);
    setTimeout(() => {
      navigate(createPageUrl(service.page));
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#03045E] via-[#0077B6] to-[#00B4D8] relative overflow-hidden flex items-center justify-center">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-cyan-400/30 rounded-full"
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: Math.random() * window.innerHeight 
            }}
            animate={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              repeatType: "reverse"
            }}
          />
        ))}
      </div>

      {/* Main Assistant Container */}
      <div className="relative z-10">
        {/* Neon Notifications */}
        <AnimatePresence>
          {notifications.map((notif) => (
            <motion.div
              key={notif.id}
              initial={{ 
                opacity: 0, 
                scale: 0,
                x: 0,
                y: 0
              }}
              animate={{ 
                opacity: [0, 1, 1, 0], 
                scale: [0, 1.2, 1, 0.8],
                x: notif.x,
                y: notif.y
              }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ duration: 3 }}
              className="absolute text-4xl pointer-events-none z-50"
              style={{
                left: '50%',
                top: '50%',
                filter: 'drop-shadow(0 0 20px rgba(0, 180, 216, 0.8))'
              }}
            >
              {notif.icon}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Assistant Character */}
        <motion.div 
          className="relative"
          animate={{
            y: [0, -10, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          {/* Glow Effect */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-cyan-400/30 to-blue-600/30 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0.8, 0.5]
            }}
            transition={{
              duration: 2,
              repeat: Infinity
            }}
          />

          {/* Main Circle */}
          <motion.div 
            className="relative w-64 h-64 bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-2xl"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            {/* Brain Icon */}
            <motion.div
              animate={{
                rotate: [0, 5, -5, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity
              }}
            >
              <Brain className="w-32 h-32 text-white" />
            </motion.div>

            {/* Sparkles */}
            <motion.div
              className="absolute top-10 right-10"
              animate={{
                scale: [1, 1.3, 1],
                rotate: [0, 180, 360]
              }}
              transition={{
                duration: 2,
                repeat: Infinity
              }}
            >
              <Sparkles className="w-8 h-8 text-yellow-300" />
            </motion.div>

            {/* Eyes */}
            <div className="absolute top-20 flex gap-8">
              <motion.div
                className="w-6 h-6 bg-white rounded-full"
                animate={{
                  scaleY: [1, 0.1, 1]
                }}
                transition={{
                  duration: 0.2,
                  repeat: Infinity,
                  repeatDelay: 4
                }}
              />
              <motion.div
                className="w-6 h-6 bg-white rounded-full"
                animate={{
                  scaleY: [1, 0.1, 1]
                }}
                transition={{
                  duration: 0.2,
                  repeat: Infinity,
                  repeatDelay: 4
                }}
              />
            </div>

            {/* Mouth */}
            <motion.div
              className="absolute bottom-20 w-16 bg-white rounded-full"
              animate={{
                height: isTalking ? ["10px", "30px", "10px"] : "10px"
              }}
              transition={{
                duration: 0.3,
                repeat: isTalking ? Infinity : 0
              }}
            />

            {/* Listening Indicator */}
            <AnimatePresence>
              {isListening && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  className="absolute -top-4 -right-4 bg-red-500 rounded-full w-8 h-8 flex items-center justify-center"
                >
                  <Zap className="w-5 h-5 text-white" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Assistant Name */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-8"
        >
          <h1 className="text-4xl font-bold text-white mb-2">RARE AI</h1>
          <p className="text-cyan-200 text-lg">مساعدك الذكي الشخصي</p>
        </motion.div>

        {/* Circular Menu */}
        <div className="relative mt-16 w-[500px] h-[500px] mx-auto">
          {services.map((service, index) => {
            const angle = (index / services.length) * 2 * Math.PI - Math.PI / 2;
            const radius = 200;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            const Icon = service.icon;

            return (
              <motion.div
                key={service.id}
                className="absolute"
                style={{
                  left: '50%',
                  top: '50%',
                  transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 * index }}
                whileHover={{ scale: 1.2 }}
              >
                <motion.button
                  onClick={() => handleServiceClick(service)}
                  className={`relative w-20 h-20 rounded-full bg-gradient-to-br ${service.color} shadow-2xl flex items-center justify-center cursor-pointer group`}
                  whileTap={{ scale: 0.9 }}
                  animate={{
                    boxShadow: selectedService === service.id 
                      ? ['0 0 20px rgba(0,180,216,0.5)', '0 0 40px rgba(0,180,216,0.8)', '0 0 20px rgba(0,180,216,0.5)']
                      : '0 10px 30px rgba(0,0,0,0.3)'
                  }}
                  transition={{
                    boxShadow: { duration: 1, repeat: Infinity }
                  }}
                >
                  <Icon className="w-10 h-10 text-white" />
                  
                  {/* Label on Hover */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    whileHover={{ opacity: 1, scale: 1 }}
                    className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-gray-800 whitespace-nowrap shadow-lg"
                  >
                    {service.label}
                  </motion.div>
                </motion.button>
              </motion.div>
            );
          })}
        </div>

        {/* Quick Actions Bar */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="fixed bottom-8 left-1/2 transform -translate-x-1/2"
        >
          <Card className="bg-white/10 backdrop-blur-xl border-cyan-400/30 px-6 py-4 flex gap-4">
            <Button
              onClick={() => setIsListening(!isListening)}
              className={`bg-gradient-to-r ${isListening ? 'from-red-500 to-pink-600' : 'from-cyan-500 to-blue-600'} text-white`}
            >
              <Zap className="w-4 h-4 ml-2" />
              {isListening ? 'إيقاف الاستماع' : 'تفعيل الصوت'}
            </Button>
            <Button
              onClick={() => navigate(createPageUrl('Dashboard'))}
              variant="outline"
              className="border-cyan-400 text-white hover:bg-cyan-500/20"
            >
              الرئيسية
            </Button>
          </Card>
        </motion.div>
      </div>

      {/* Floating Particles */}
      {[...Array(30)].map((_, i) => (
        <motion.div
          key={`particle-${i}`}
          className="absolute w-1 h-1 bg-cyan-400 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [-20, 20],
            x: [-10, 10],
            opacity: [0.2, 0.8, 0.2]
          }}
          transition={{
            duration: Math.random() * 3 + 2,
            repeat: Infinity,
            repeatType: "reverse",
            delay: Math.random() * 2
          }}
        />
      ))}
    </div>
  );
}