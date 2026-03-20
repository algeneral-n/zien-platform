import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { 
  Wind, Lock, Unlock, ChevronUp, ChevronDown,
  Thermometer, Fan, ArrowUpDown, Power, DoorOpen
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";

export default function CarControlPanel({ onVoiceCommand, userEmail, language = 'ar' }) {
  const [vehicleStatus, setVehicleStatus] = useState(null);
  const [engineOn, setEngineOn] = useState(false);
  const [acTemp, setAcTemp] = useState(22);
  const [acOn, setAcOn] = useState(false);
  const [fanSpeed, setFanSpeed] = useState(2);
  const [windowsOpen, setWindowsOpen] = useState(false);
  const [doorsLocked, setDoorsLocked] = useState(true);

  useEffect(() => {
    if (userEmail) loadVehicleStatus();
  }, [userEmail]);

  const loadVehicleStatus = async () => {
    try {
      const statuses = await base44.entities.VehicleStatus.filter({ user_email: userEmail });
      if (statuses.length > 0) {
        const status = statuses[0];
        setVehicleStatus(status);
        setEngineOn(status.engine_status === 'running');
        setAcTemp(status.ac_temp || 22);
        setAcOn(status.ac_status === 'on');
        setFanSpeed(status.fan_speed || 2);
        setWindowsOpen(status.windows_status?.front_left === 'open');
        setDoorsLocked(status.doors_status?.front_left === 'locked');
      }
    } catch (error) {
      console.error("Error loading vehicle status:", error);
    }
  };

  const updateVehicleStatus = async (updates) => {
    if (!vehicleStatus) return;
    try {
      await base44.entities.VehicleStatus.update(vehicleStatus.id, updates);
      await loadVehicleStatus();
    } catch (error) {
      console.error("Error updating vehicle status:", error);
    }
  };

  const executeControl = (action, params) => {
    toast.success(`${language === 'ar' ? 'تم' : 'Done'} ${action}`);
    if (onVoiceCommand) {
      onVoiceCommand(action, params);
    }
  };

  const toggleEngine = async () => {
    const newStatus = !engineOn;
    setEngineOn(newStatus);
    await updateVehicleStatus({ engine_status: newStatus ? 'running' : 'stopped' });
    executeControl(newStatus ? (language === 'ar' ? 'تشغيل المحرك' : 'Start Engine') : (language === 'ar' ? 'إيقاف المحرك' : 'Stop Engine'));
  };

  return (
    <Card className="bg-gradient-to-br from-gray-900/90 to-slate-900/90 backdrop-blur-xl border-2 border-cyan-500/30">
      <CardContent className="p-4 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Wind className="w-5 h-5 text-cyan-400" />
          {language === 'ar' ? 'التحكم في السيارة' : 'Car Controls'}
        </h3>

        {/* Engine Control */}
        <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
          <Button
            onClick={toggleEngine}
            className={`w-full h-14 flex items-center justify-center gap-2 ${
              engineOn 
                ? 'bg-gradient-to-r from-green-600 to-emerald-600' 
                : 'bg-gradient-to-r from-red-600 to-orange-600'
            }`}
          >
            <Power className="w-6 h-6" />
            <span className="font-bold">
              {engineOn ? (language === 'ar' ? 'إيقاف المحرك' : 'Stop Engine') : (language === 'ar' ? 'تشغيل المحرك' : 'Start Engine')}
            </span>
          </Button>
        </div>

        {/* AC On/Off Toggle */}
        <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
          <Button
            onClick={async () => {
              const newStatus = !acOn;
              setAcOn(newStatus);
              await updateVehicleStatus({ ac_status: newStatus ? 'on' : 'off' });
              executeControl(newStatus ? (language === 'ar' ? 'تشغيل التكييف' : 'AC On') : (language === 'ar' ? 'إيقاف التكييف' : 'AC Off'));
            }}
            className={`w-full h-14 flex items-center justify-center gap-2 ${
              acOn 
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600' 
                : 'bg-gray-700 border border-gray-600'
            }`}
          >
            <Wind className="w-6 h-6" />
            <span className="font-bold">
              {acOn ? (language === 'ar' ? '❄️ التكييف مشتغل' : '❄️ AC On') : (language === 'ar' ? 'تشغيل التكييف' : 'Turn On AC')}
            </span>
          </Button>
        </div>

        {/* AC Temperature Control */}
        {acOn && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-white flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-cyan-400" />
                {language === 'ar' ? 'درجة حرارة التكييف' : 'AC Temperature'}
              </Label>
              <span className="text-2xl font-bold text-cyan-400">{acTemp}°C</span>
            </div>
          <div className="flex items-center gap-3">
            <Button
              size="icon"
              variant="outline"
              onClick={() => {
                const newTemp = Math.max(16, acTemp - 1);
                setAcTemp(newTemp);
                updateVehicleStatus({ ac_temp: newTemp });
                executeControl(language === 'ar' ? 'خفض درجة الحرارة' : 'Decrease Temp', { temp: newTemp });
              }}
              className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20"
            >
              <ChevronDown className="w-5 h-5" />
            </Button>
            <Slider
              value={[acTemp]}
              onValueChange={([value]) => {
                setAcTemp(value);
                updateVehicleStatus({ ac_temp: value });
                executeControl(language === 'ar' ? 'ضبط درجة الحرارة' : 'Set Temp', { temp: value });
              }}
              min={16}
              max={30}
              step={1}
              className="flex-1"
            />
            <Button
              size="icon"
              variant="outline"
              onClick={() => {
                const newTemp = Math.min(30, acTemp + 1);
                setAcTemp(newTemp);
                updateVehicleStatus({ ac_temp: newTemp });
                executeControl(language === 'ar' ? 'رفع درجة الحرارة' : 'Increase Temp', { temp: newTemp });
              }}
              className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20"
            >
              <ChevronUp className="w-5 h-5" />
            </Button>
          </div>
          </div>
        )}

        {/* Fan Speed */}
        {acOn && (
          <div className="space-y-2">
          <Label className="text-white flex items-center gap-2">
            <Fan className="w-4 h-4 text-cyan-400" />
            {language === 'ar' ? 'سرعة المروحة' : 'Fan Speed'}
          </Label>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map(speed => (
              <Button
                key={speed}
                onClick={() => {
                  setFanSpeed(speed);
                  executeControl(language === 'ar' ? 'ضبط سرعة المروحة' : 'Set Fan Speed', { speed });
                }}
                variant={fanSpeed === speed ? "default" : "outline"}
                className={fanSpeed === speed 
                  ? "bg-gradient-to-r from-cyan-600 to-blue-600" 
                  : "border-cyan-500/30 text-white hover:bg-cyan-500/20"
                }
              >
                {speed}
              </Button>
            ))}
          </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <Button
            onClick={async () => {
              setWindowsOpen(!windowsOpen);
              await updateVehicleStatus({
                windows_status: {
                  front_left: !windowsOpen ? 'open' : 'closed',
                  front_right: !windowsOpen ? 'open' : 'closed',
                  rear_left: !windowsOpen ? 'open' : 'closed',
                  rear_right: !windowsOpen ? 'open' : 'closed'
                }
              });
              executeControl(windowsOpen ? (language === 'ar' ? 'إغلاق النوافذ' : 'Close Windows') : (language === 'ar' ? 'فتح النوافذ' : 'Open Windows'));
            }}
            className={`h-16 flex-col gap-1 ${
              windowsOpen 
                ? 'bg-gradient-to-r from-green-600 to-emerald-600' 
                : 'bg-gray-800/50 border border-cyan-500/30'
            }`}
          >
            <ArrowUpDown className="w-5 h-5" />
            <span className="text-xs">{windowsOpen ? (language === 'ar' ? 'إغلاق النوافذ' : 'Close Windows') : (language === 'ar' ? 'فتح النوافذ' : 'Open Windows')}</span>
          </Button>

          <Button
            onClick={async () => {
              setDoorsLocked(!doorsLocked);
              await updateVehicleStatus({
                doors_status: {
                  front_left: !doorsLocked ? 'locked' : 'unlocked',
                  front_right: !doorsLocked ? 'locked' : 'unlocked',
                  rear_left: !doorsLocked ? 'locked' : 'unlocked',
                  rear_right: !doorsLocked ? 'locked' : 'unlocked'
                }
              });
              executeControl(doorsLocked ? (language === 'ar' ? 'فتح الأبواب' : 'Unlock Doors') : (language === 'ar' ? 'قفل الأبواب' : 'Lock Doors'));
            }}
            className={`h-16 flex-col gap-1 ${
              doorsLocked 
                ? 'bg-gradient-to-r from-red-600 to-orange-600' 
                : 'bg-gradient-to-r from-green-600 to-emerald-600'
            }`}
          >
            {doorsLocked ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
            <span className="text-xs">{doorsLocked ? (language === 'ar' ? 'فتح الأبواب' : 'Unlock') : (language === 'ar' ? 'قفل الأبواب' : 'Lock')}</span>
          </Button>
        </div>

        <p className="text-xs text-cyan-300 text-center pt-2">
          💡 {language === 'ar' ? 'استخدم الأوامر الصوتية: "شغل المحرك"، "افتح النوافذ"، "اقفل الأبواب"' : 'Voice commands: "Start engine", "Open windows", "Lock doors"'}
        </p>
      </CardContent>
    </Card>
  );
}