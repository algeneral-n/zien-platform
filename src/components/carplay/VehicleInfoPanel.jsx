import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { 
  Fuel, Gauge, Thermometer, Battery, 
  AlertTriangle, CheckCircle, Wrench, Clock 
} from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function VehicleInfoPanel({ userEmail, language = 'ar' }) {
  const [vehicleStatus, setVehicleStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVehicleStatus();
    const interval = setInterval(loadVehicleStatus, 10000);
    return () => clearInterval(interval);
  }, [userEmail]);

  const loadVehicleStatus = async () => {
    try {
      const statuses = await base44.entities.VehicleStatus.filter({ user_email: userEmail });
      if (statuses.length > 0) {
        setVehicleStatus(statuses[0]);
      } else {
        const newStatus = await base44.entities.VehicleStatus.create({
          user_email: userEmail,
          fuel_level: 75,
          tire_pressure: { front_left: 32, front_right: 32, rear_left: 32, rear_right: 32 },
          engine_temp: 85,
          battery_voltage: 12.6,
          odometer: 45000,
          engine_status: "stopped",
          maintenance_alerts: []
        });
        setVehicleStatus(newStatus);
      }
    } catch (error) {
      console.error("Error loading vehicle status:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return null;
  if (!vehicleStatus) return null;

  const metrics = [
    {
      icon: Fuel,
      label: language === 'ar' ? 'الوقود' : 'Fuel',
      value: `${vehicleStatus.fuel_level}%`,
      status: vehicleStatus.fuel_level < 20 ? 'critical' : vehicleStatus.fuel_level < 40 ? 'warning' : 'good',
      color: vehicleStatus.fuel_level < 20 ? 'text-red-400' : vehicleStatus.fuel_level < 40 ? 'text-yellow-400' : 'text-green-400'
    },
    {
      icon: Gauge,
      label: language === 'ar' ? 'ضغط الإطارات' : 'Tire Pressure',
      value: `${Math.round((vehicleStatus.tire_pressure.front_left + vehicleStatus.tire_pressure.front_right) / 2)} PSI`,
      status: 'good',
      color: 'text-green-400'
    },
    {
      icon: Thermometer,
      label: language === 'ar' ? 'حرارة المحرك' : 'Engine Temp',
      value: `${vehicleStatus.engine_temp}°C`,
      status: vehicleStatus.engine_temp > 100 ? 'warning' : 'good',
      color: vehicleStatus.engine_temp > 100 ? 'text-yellow-400' : 'text-green-400'
    },
    {
      icon: Battery,
      label: language === 'ar' ? 'البطارية' : 'Battery',
      value: `${vehicleStatus.battery_voltage}V`,
      status: vehicleStatus.battery_voltage < 12 ? 'warning' : 'good',
      color: vehicleStatus.battery_voltage < 12 ? 'text-yellow-400' : 'text-green-400'
    }
  ];

  return (
    <Card className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 border-cyan-500/30">
      <CardContent className="p-4">
        <div className="grid grid-cols-2 gap-3">
          {metrics.map((metric, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="bg-gray-800/50 rounded-xl p-3 border border-gray-700"
            >
              <div className="flex items-center gap-2 mb-2">
                <metric.icon className={`w-5 h-5 ${metric.color}`} />
                <span className="text-xs text-gray-400">{metric.label}</span>
              </div>
              <div className="text-xl font-bold text-white">{metric.value}</div>
            </motion.div>
          ))}
        </div>

        {vehicleStatus.maintenance_alerts?.length > 0 && (
          <div className="mt-4 space-y-2">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Wrench className="w-4 h-4 text-orange-400" />
              {language === 'ar' ? 'تنبيهات الصيانة' : 'Maintenance Alerts'}
            </h4>
            {vehicleStatus.maintenance_alerts.map((alert, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg border ${
                  alert.severity === 'critical' ? 'bg-red-900/30 border-red-500' :
                  alert.severity === 'high' ? 'bg-orange-900/30 border-orange-500' :
                  'bg-yellow-900/30 border-yellow-500'
                }`}
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-orange-400 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-white text-sm font-bold">{alert.message}</p>
                    {alert.due_date && (
                      <div className="flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-400">{alert.due_date}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-3 text-center">
          <Badge variant="outline" className="text-xs text-gray-400">
            {language === 'ar' ? 'آخر تحديث' : 'Last Updated'}: {new Date().toLocaleTimeString()}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}