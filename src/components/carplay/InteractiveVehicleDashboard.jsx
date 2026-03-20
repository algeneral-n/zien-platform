import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Fuel, Gauge, Lock, Unlock, Wind, Thermometer, 
  Battery, AlertTriangle, CheckCircle, Car, DoorOpen,
  ArrowUpDown, Fan, Power, Volume2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";

export default function InteractiveVehicleDashboard({ userEmail, language = 'ar', onVoiceUpdate }) {
  const [vehicleStatus, setVehicleStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [animatingElement, setAnimatingElement] = useState(null);

  useEffect(() => {
    if (userEmail) loadVehicleStatus();
    
    // تحديث تلقائي كل 5 ثوان
    const interval = setInterval(loadVehicleStatus, 5000);
    return () => clearInterval(interval);
  }, [userEmail]);

  const loadVehicleStatus = async () => {
    try {
      const statuses = await base44.entities.VehicleStatus.filter({ user_email: userEmail });
      if (statuses.length > 0) {
        setVehicleStatus(statuses[0]);
      } else {
        // إنشاء حالة افتراضية
        const defaultStatus = await base44.entities.VehicleStatus.create({
          user_email: userEmail,
          vehicle_name: language === 'ar' ? 'سيارتي' : 'My Car',
          engine_status: 'stopped',
          ac_status: 'off',
          ac_temp: 22,
          fan_speed: 2,
          fuel_level: 75,
          current_speed: 0,
          windows_status: {
            front_left: 'closed',
            front_right: 'closed',
            rear_left: 'closed',
            rear_right: 'closed'
          },
          doors_status: {
            front_left: 'locked',
            front_right: 'locked',
            rear_left: 'locked',
            rear_right: 'locked'
          }
        });
        setVehicleStatus(defaultStatus);
      }
    } catch (error) {
      console.error("Error loading vehicle status:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (updates, voiceMessage) => {
    if (!vehicleStatus) return;
    
    try {
      await base44.entities.VehicleStatus.update(vehicleStatus.id, {
        ...updates,
        last_updated: new Date().toISOString()
      });
      await loadVehicleStatus();
      
      if (voiceMessage && onVoiceUpdate) {
        onVoiceUpdate(voiceMessage);
      }
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const animateControl = (elementId) => {
    setAnimatingElement(elementId);
    setTimeout(() => setAnimatingElement(null), 500);
  };

  const getSpeedColor = (speed) => {
    if (speed === 0) return 'text-gray-400';
    if (speed < 60) return 'text-green-400';
    if (speed < 100) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getFuelColor = (level) => {
    if (level > 50) return 'bg-green-500';
    if (level > 25) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  if (loading) {
    return (
      <Card className="bg-gradient-to-br from-gray-900/95 to-slate-900/95 border-cyan-500/30">
        <CardContent className="p-6 text-center">
          <div className="animate-pulse">
            <Car className="w-12 h-12 text-cyan-400 mx-auto mb-2" />
            <p className="text-gray-400">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const isEngineOn = vehicleStatus?.engine_status === 'running';
  const isAcOn = vehicleStatus?.ac_status === 'on';
  const areDoorsLocked = vehicleStatus?.doors_status?.front_left === 'locked';
  const areWindowsOpen = vehicleStatus?.windows_status?.front_left === 'open';

  return (
    <Card className="bg-gradient-to-br from-gray-900/95 to-slate-900/95 border-2 border-cyan-500/30 overflow-hidden">
      <CardContent className="p-0">
        {/* Header مع حالة المحرك */}
        <div className={`p-4 ${isEngineOn ? 'bg-gradient-to-r from-green-900/50 to-emerald-900/50' : 'bg-gradient-to-r from-gray-800/50 to-slate-800/50'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div
                animate={isEngineOn ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 1, repeat: isEngineOn ? Infinity : 0 }}
              >
                <Car className={`w-8 h-8 ${isEngineOn ? 'text-green-400' : 'text-gray-500'}`} />
              </motion.div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {vehicleStatus?.vehicle_name || (language === 'ar' ? 'سيارتي' : 'My Car')}
                </h3>
                <Badge className={isEngineOn ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}>
                  {isEngineOn ? (language === 'ar' ? '🟢 المحرك يعمل' : '🟢 Engine Running') : (language === 'ar' ? '⚫ المحرك متوقف' : '⚫ Engine Off')}
                </Badge>
              </div>
            </div>
            
            {/* زر تشغيل/إيقاف المحرك */}
            <motion.div whileTap={{ scale: 0.9 }}>
              <Button
                onClick={() => {
                  animateControl('engine');
                  const newStatus = !isEngineOn;
                  updateStatus(
                    { engine_status: newStatus ? 'running' : 'stopped' },
                    newStatus ? (language === 'ar' ? 'تم تشغيل المحرك' : 'Engine started') : (language === 'ar' ? 'تم إيقاف المحرك' : 'Engine stopped')
                  );
                }}
                className={`h-14 w-14 rounded-full ${isEngineOn ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
              >
                <Power className={`w-6 h-6 ${animatingElement === 'engine' ? 'animate-spin' : ''}`} />
              </Button>
            </motion.div>
          </div>
        </div>

        {/* لوحة العدادات الرئيسية */}
        <div className="p-4 grid grid-cols-3 gap-4">
          {/* السرعة */}
          <div className="text-center">
            <motion.div
              animate={{ scale: vehicleStatus?.current_speed > 0 ? [1, 1.05, 1] : 1 }}
              transition={{ duration: 0.5, repeat: vehicleStatus?.current_speed > 0 ? Infinity : 0 }}
              className="relative"
            >
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-gray-800 to-gray-900 border-4 border-cyan-500/50 flex items-center justify-center">
                <div className="text-center">
                  <span className={`text-2xl font-black ${getSpeedColor(vehicleStatus?.current_speed || 0)}`}>
                    {vehicleStatus?.current_speed || 0}
                  </span>
                  <p className="text-[10px] text-gray-400">km/h</p>
                </div>
              </div>
              <Gauge className="w-5 h-5 text-cyan-400 absolute -bottom-1 left-1/2 -translate-x-1/2" />
            </motion.div>
            <p className="text-xs text-gray-400 mt-2">{language === 'ar' ? 'السرعة' : 'Speed'}</p>
          </div>

          {/* الوقود */}
          <div className="text-center">
            <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-gray-800 to-gray-900 border-4 border-orange-500/50 flex items-center justify-center relative overflow-hidden">
              <motion.div
                className={`absolute bottom-0 left-0 right-0 ${getFuelColor(vehicleStatus?.fuel_level || 0)}`}
                initial={{ height: 0 }}
                animate={{ height: `${vehicleStatus?.fuel_level || 0}%` }}
                transition={{ duration: 1 }}
              />
              <div className="text-center relative z-10">
                <span className="text-2xl font-black text-white">{vehicleStatus?.fuel_level || 0}%</span>
              </div>
            </div>
            <div className="flex items-center justify-center gap-1 mt-2">
              <Fuel className="w-4 h-4 text-orange-400" />
              <p className="text-xs text-gray-400">{language === 'ar' ? 'الوقود' : 'Fuel'}</p>
            </div>
            {vehicleStatus?.fuel_level < 20 && (
              <Badge className="bg-red-500/20 text-red-400 mt-1 text-[10px]">
                <AlertTriangle className="w-3 h-3 mr-1" />
                {language === 'ar' ? 'منخفض!' : 'Low!'}
              </Badge>
            )}
          </div>

          {/* درجة الحرارة */}
          <div className="text-center">
            <motion.div
              animate={isAcOn ? { boxShadow: ['0 0 10px #0ff', '0 0 20px #0ff', '0 0 10px #0ff'] } : {}}
              transition={{ duration: 1, repeat: isAcOn ? Infinity : 0 }}
              className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-gray-800 to-gray-900 border-4 border-blue-500/50 flex items-center justify-center"
            >
              <div className="text-center">
                <span className={`text-2xl font-black ${isAcOn ? 'text-cyan-400' : 'text-gray-400'}`}>
                  {vehicleStatus?.ac_temp || 22}°
                </span>
              </div>
            </motion.div>
            <div className="flex items-center justify-center gap-1 mt-2">
              <Thermometer className="w-4 h-4 text-blue-400" />
              <p className="text-xs text-gray-400">{language === 'ar' ? 'التكييف' : 'AC'}</p>
            </div>
          </div>
        </div>

        {/* عرض السيارة التفاعلي */}
        <div className="p-4 bg-gray-800/30">
          <div className="relative w-full max-w-[280px] mx-auto">
            {/* صورة السيارة من الأعلى */}
            <svg viewBox="0 0 200 120" className="w-full">
              {/* هيكل السيارة */}
              <rect x="40" y="20" width="120" height="80" rx="20" fill="#1e293b" stroke="#0891b2" strokeWidth="2"/>
              
              {/* النوافذ */}
              <g>
                {/* أمام يسار */}
                <motion.rect 
                  x="50" y="30" width="35" height="25" rx="5" 
                  fill={vehicleStatus?.windows_status?.front_left === 'open' ? '#22d3ee' : '#334155'}
                  stroke="#0891b2" strokeWidth="1"
                  animate={vehicleStatus?.windows_status?.front_left === 'open' ? { opacity: [0.5, 1, 0.5] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                />
                {/* أمام يمين */}
                <motion.rect 
                  x="115" y="30" width="35" height="25" rx="5" 
                  fill={vehicleStatus?.windows_status?.front_right === 'open' ? '#22d3ee' : '#334155'}
                  stroke="#0891b2" strokeWidth="1"
                  animate={vehicleStatus?.windows_status?.front_right === 'open' ? { opacity: [0.5, 1, 0.5] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                />
                {/* خلف يسار */}
                <motion.rect 
                  x="50" y="65" width="35" height="25" rx="5" 
                  fill={vehicleStatus?.windows_status?.rear_left === 'open' ? '#22d3ee' : '#334155'}
                  stroke="#0891b2" strokeWidth="1"
                  animate={vehicleStatus?.windows_status?.rear_left === 'open' ? { opacity: [0.5, 1, 0.5] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                />
                {/* خلف يمين */}
                <motion.rect 
                  x="115" y="65" width="35" height="25" rx="5" 
                  fill={vehicleStatus?.windows_status?.rear_right === 'open' ? '#22d3ee' : '#334155'}
                  stroke="#0891b2" strokeWidth="1"
                  animate={vehicleStatus?.windows_status?.rear_right === 'open' ? { opacity: [0.5, 1, 0.5] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              </g>

              {/* أيقونات الأبواب */}
              <g>
                {/* باب أمام يسار */}
                <motion.circle 
                  cx="35" cy="42" r="8" 
                  fill={areDoorsLocked ? '#22c55e' : '#ef4444'}
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                {/* باب أمام يمين */}
                <motion.circle 
                  cx="165" cy="42" r="8" 
                  fill={areDoorsLocked ? '#22c55e' : '#ef4444'}
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                />
                {/* باب خلف يسار */}
                <motion.circle 
                  cx="35" cy="78" r="8" 
                  fill={areDoorsLocked ? '#22c55e' : '#ef4444'}
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                />
                {/* باب خلف يمين */}
                <motion.circle 
                  cx="165" cy="78" r="8" 
                  fill={areDoorsLocked ? '#22c55e' : '#ef4444'}
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1.5 }}
                />
              </g>

              {/* العجلات */}
              <circle cx="60" cy="15" r="10" fill="#374151" stroke="#6b7280" strokeWidth="2"/>
              <circle cx="140" cy="15" r="10" fill="#374151" stroke="#6b7280" strokeWidth="2"/>
              <circle cx="60" cy="105" r="10" fill="#374151" stroke="#6b7280" strokeWidth="2"/>
              <circle cx="140" cy="105" r="10" fill="#374151" stroke="#6b7280" strokeWidth="2"/>
            </svg>

            {/* مؤشر التكييف */}
            {isAcOn && (
              <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Wind className="w-8 h-8 text-cyan-400" />
              </motion.div>
            )}
          </div>

          {/* وسيلة إيضاح */}
          <div className="flex justify-center gap-4 mt-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-gray-400">{language === 'ar' ? 'مقفل' : 'Locked'}</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-gray-400">{language === 'ar' ? 'مفتوح' : 'Unlocked'}</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-cyan-400"></div>
              <span className="text-gray-400">{language === 'ar' ? 'نافذة مفتوحة' : 'Window Open'}</span>
            </div>
          </div>
        </div>

        {/* أزرار التحكم السريع */}
        <div className="p-4 grid grid-cols-4 gap-2">
          {/* التكييف */}
          <motion.div whileTap={{ scale: 0.9 }}>
            <Button
              onClick={() => {
                animateControl('ac');
                const newStatus = !isAcOn;
                updateStatus(
                  { ac_status: newStatus ? 'on' : 'off' },
                  newStatus ? (language === 'ar' ? 'تم تشغيل التكييف' : 'AC turned on') : (language === 'ar' ? 'تم إيقاف التكييف' : 'AC turned off')
                );
              }}
              className={`w-full h-16 flex-col gap-1 rounded-xl ${isAcOn ? 'bg-cyan-600 hover:bg-cyan-700' : 'bg-gray-700 hover:bg-gray-600'}`}
            >
              <Wind className={`w-5 h-5 ${animatingElement === 'ac' ? 'animate-spin' : ''}`} />
              <span className="text-[10px]">{language === 'ar' ? 'تكييف' : 'AC'}</span>
            </Button>
          </motion.div>

          {/* الأبواب */}
          <motion.div whileTap={{ scale: 0.9 }}>
            <Button
              onClick={() => {
                animateControl('doors');
                const newLocked = !areDoorsLocked;
                updateStatus(
                  {
                    doors_status: {
                      front_left: newLocked ? 'locked' : 'unlocked',
                      front_right: newLocked ? 'locked' : 'unlocked',
                      rear_left: newLocked ? 'locked' : 'unlocked',
                      rear_right: newLocked ? 'locked' : 'unlocked'
                    }
                  },
                  newLocked ? (language === 'ar' ? 'تم قفل الأبواب' : 'Doors locked') : (language === 'ar' ? 'تم فتح الأبواب' : 'Doors unlocked')
                );
              }}
              className={`w-full h-16 flex-col gap-1 rounded-xl ${areDoorsLocked ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
            >
              {areDoorsLocked ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
              <span className="text-[10px]">{areDoorsLocked ? (language === 'ar' ? 'فتح' : 'Unlock') : (language === 'ar' ? 'قفل' : 'Lock')}</span>
            </Button>
          </motion.div>

          {/* النوافذ */}
          <motion.div whileTap={{ scale: 0.9 }}>
            <Button
              onClick={() => {
                animateControl('windows');
                const newOpen = !areWindowsOpen;
                updateStatus(
                  {
                    windows_status: {
                      front_left: newOpen ? 'open' : 'closed',
                      front_right: newOpen ? 'open' : 'closed',
                      rear_left: newOpen ? 'open' : 'closed',
                      rear_right: newOpen ? 'open' : 'closed'
                    }
                  },
                  newOpen ? (language === 'ar' ? 'تم فتح النوافذ' : 'Windows opened') : (language === 'ar' ? 'تم إغلاق النوافذ' : 'Windows closed')
                );
              }}
              className={`w-full h-16 flex-col gap-1 rounded-xl ${areWindowsOpen ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-700 hover:bg-gray-600'}`}
            >
              <ArrowUpDown className="w-5 h-5" />
              <span className="text-[10px]">{areWindowsOpen ? (language === 'ar' ? 'إغلاق' : 'Close') : (language === 'ar' ? 'فتح' : 'Open')}</span>
            </Button>
          </motion.div>

          {/* المروحة */}
          <motion.div whileTap={{ scale: 0.9 }}>
            <Button
              onClick={() => {
                animateControl('fan');
                const newSpeed = ((vehicleStatus?.fan_speed || 1) % 4) + 1;
                updateStatus(
                  { fan_speed: newSpeed },
                  language === 'ar' ? `سرعة المروحة ${newSpeed}` : `Fan speed ${newSpeed}`
                );
              }}
              className="w-full h-16 flex-col gap-1 rounded-xl bg-purple-600 hover:bg-purple-700"
            >
              <motion.div animate={isAcOn ? { rotate: 360 } : {}} transition={{ duration: 1, repeat: isAcOn ? Infinity : 0, ease: 'linear' }}>
                <Fan className="w-5 h-5" />
              </motion.div>
              <span className="text-[10px]">{language === 'ar' ? `مروحة ${vehicleStatus?.fan_speed || 1}` : `Fan ${vehicleStatus?.fan_speed || 1}`}</span>
            </Button>
          </motion.div>
        </div>

        {/* شريط الحالة */}
        <div className="p-3 bg-gray-800/50 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-400" />
            <span className="text-gray-400">
              {language === 'ar' ? 'آخر تحديث: ' : 'Last update: '}
              {vehicleStatus?.last_updated ? new Date(vehicleStatus.last_updated).toLocaleTimeString() : '--:--'}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onVoiceUpdate && onVoiceUpdate(language === 'ar' ? 'جاري تحديث حالة السيارة' : 'Updating vehicle status')}
            className="h-6 text-xs text-cyan-400"
          >
            <Volume2 className="w-3 h-3 mr-1" />
            {language === 'ar' ? 'تحديث صوتي' : 'Voice Update'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}