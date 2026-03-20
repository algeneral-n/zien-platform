import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Navigation, Clock, MapPin, Gauge, AlertTriangle, 
  CheckCircle, Route, Pause, Play, Volume2
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../hooks/useLanguage";

export default function RealtimeTracking({ 
  map, 
  destination, 
  routeDetails,
  onArrival,
  onRouteUpdate 
}) {
  const { t, currentLang, isRTL } = useLanguage();
  const [isTracking, setIsTracking] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(null);
  const [eta, setEta] = useState(null);
  const [distanceRemaining, setDistanceRemaining] = useState(null);
  const [speed, setSpeed] = useState(0);
  const [progress, setProgress] = useState(0);
  const [instructions, setInstructions] = useState([]);
  const [currentInstruction, setCurrentInstruction] = useState(null);
  const [alerts, setAlerts] = useState([]);
  
  const watchIdRef = useRef(null);
  const positionMarkerRef = useRef(null);
  const directionsRendererRef = useRef(null);
  const totalDistanceRef = useRef(0);

  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, []);

  const startTracking = () => {
    if (!navigator.geolocation) {
      toast.error(isRTL ? "المتصفح لا يدعم GPS" : "Browser doesn't support GPS");
      return;
    }

    setIsTracking(true);
    
    // Store initial distance
    if (routeDetails?.distance) {
      totalDistanceRef.current = parseFloat(routeDetails.distance.replace(' km', ''));
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const pos = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        
        setCurrentPosition(pos);
        setSpeed(position.coords.speed ? Math.round(position.coords.speed * 3.6) : 0); // m/s to km/h
        
        updatePositionOnMap(pos);
        calculateRemainingDistance(pos);
        checkForAlerts(pos, position.coords.speed);
      },
      (error) => {
        console.error('GPS Error:', error);
        toast.error(isRTL ? "خطأ في تتبع الموقع" : "Location tracking error");
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000,
        timeout: 10000
      }
    );

    toast.success(isRTL ? "بدأ التتبع المباشر" : "Started live tracking");
  };

  const stopTracking = () => {
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
    
    if (positionMarkerRef.current) {
      positionMarkerRef.current.setMap(null);
    }
  };

  const updatePositionOnMap = (pos) => {
    if (!map) return;

    // Update or create position marker
    if (positionMarkerRef.current) {
      positionMarkerRef.current.setPosition(pos);
    } else {
      positionMarkerRef.current = new window.google.maps.Marker({
        position: pos,
        map,
        icon: {
          path: window.google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
          scale: 6,
          fillColor: "#4285F4",
          fillOpacity: 1,
          strokeColor: "white",
          strokeWeight: 2,
          rotation: 0
        },
        zIndex: 999
      });
    }

    // Center map on current position
    map.panTo(pos);
  };

  const calculateRemainingDistance = async (pos) => {
    if (!destination || !window.google?.maps) return;

    const directionsService = new window.google.maps.DirectionsService();
    
    directionsService.route(
      {
        origin: pos,
        destination: destination,
        travelMode: window.google.maps.TravelMode.DRIVING,
        drivingOptions: {
          departureTime: new Date(),
          trafficModel: 'bestguess'
        }
      },
      (result, status) => {
        if (status === 'OK' && result.routes[0]) {
          const leg = result.routes[0].legs[0];
          
          const distanceKm = leg.distance.value / 1000;
          const durationMin = Math.ceil(leg.duration_in_traffic?.value / 60 || leg.duration.value / 60);
          
          setDistanceRemaining(distanceKm.toFixed(1));
          setEta(durationMin);
          
          // Calculate progress
          if (totalDistanceRef.current > 0) {
            const prog = ((totalDistanceRef.current - distanceKm) / totalDistanceRef.current) * 100;
            setProgress(Math.min(Math.max(prog, 0), 100));
          }

          // Extract instructions
          if (leg.steps?.length > 0) {
            setInstructions(leg.steps.map(step => ({
              instruction: step.instructions.replace(/<[^>]*>/g, ''),
              distance: step.distance.text,
              duration: step.duration.text
            })));
            setCurrentInstruction(leg.steps[0]);
          }

          // Check if arrived
          if (distanceKm < 0.05) { // Less than 50 meters
            toast.success(isRTL ? "🎉 وصلت إلى وجهتك!" : "🎉 You've arrived!");
            if (onArrival) onArrival();
            stopTracking();
          }

          if (onRouteUpdate) {
            onRouteUpdate({
              distance: distanceKm,
              duration: durationMin,
              progress: prog
            });
          }
        }
      }
    );
  };

  const checkForAlerts = (pos, speedMs) => {
    const speedKmh = speedMs ? speedMs * 3.6 : 0;
    const newAlerts = [];

    // Speed alert
    if (speedKmh > 120) {
      newAlerts.push({
        type: 'speed',
        message: isRTL ? '⚠️ سرعة عالية!' : '⚠️ High speed!',
        severity: 'warning'
      });
    }

    // Traffic alert (would need traffic API)
    // Weather alert (would need weather API)

    setAlerts(newAlerts);
  };

  const speakInstruction = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = isRTL ? 'ar-SA' : 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  return (
    <Card className="border-2 border-green-200">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Navigation className="w-6 h-6 text-green-600" />
            {isRTL ? "التتبع المباشر" : "Live Tracking"}
          </CardTitle>
          <Button
            onClick={isTracking ? stopTracking : startTracking}
            variant={isTracking ? "destructive" : "default"}
            size="sm"
            className="gap-1"
          >
            {isTracking ? (
              <>
                <Pause className="w-4 h-4" />
                {isRTL ? "إيقاف" : "Stop"}
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                {isRTL ? "بدء التتبع" : "Start Tracking"}
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Progress Bar */}
        {isTracking && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">{isRTL ? "التقدم" : "Progress"}</span>
              <span className="font-bold">{progress.toFixed(0)}%</span>
            </div>
            <Progress value={progress} className="h-3" />
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          {/* Distance */}
          <motion.div
            animate={{ scale: isTracking ? [1, 1.02, 1] : 1 }}
            transition={{ duration: 2, repeat: isTracking ? Infinity : 0 }}
            className="p-3 bg-blue-50 rounded-xl text-center"
          >
            <MapPin className="w-6 h-6 text-blue-600 mx-auto mb-1" />
            <p className="text-2xl font-bold text-blue-700">
              {distanceRemaining || '--'}
            </p>
            <p className="text-xs text-blue-600">{isRTL ? "كم متبقية" : "km left"}</p>
          </motion.div>

          {/* ETA */}
          <motion.div
            animate={{ scale: isTracking ? [1, 1.02, 1] : 1 }}
            transition={{ duration: 2, repeat: isTracking ? Infinity : 0, delay: 0.3 }}
            className="p-3 bg-green-50 rounded-xl text-center"
          >
            <Clock className="w-6 h-6 text-green-600 mx-auto mb-1" />
            <p className="text-2xl font-bold text-green-700">
              {eta || '--'}
            </p>
            <p className="text-xs text-green-600">{isRTL ? "دقيقة" : "min"}</p>
          </motion.div>

          {/* Speed */}
          <motion.div
            animate={{ scale: isTracking ? [1, 1.02, 1] : 1 }}
            transition={{ duration: 2, repeat: isTracking ? Infinity : 0, delay: 0.6 }}
            className="p-3 bg-orange-50 rounded-xl text-center"
          >
            <Gauge className="w-6 h-6 text-orange-600 mx-auto mb-1" />
            <p className="text-2xl font-bold text-orange-700">
              {speed}
            </p>
            <p className="text-xs text-orange-600">{isRTL ? "كم/س" : "km/h"}</p>
          </motion.div>
        </div>

        {/* Current Instruction */}
        <AnimatePresence>
          {currentInstruction && isTracking && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl text-white"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className="font-bold text-lg mb-1">
                    {currentInstruction.instructions?.replace(/<[^>]*>/g, '') || 
                     (isRTL ? "استمر في الطريق" : "Continue on route")}
                  </p>
                  <div className="flex gap-3 text-sm text-blue-100">
                    <span>{currentInstruction.distance?.text}</span>
                    <span>•</span>
                    <span>{currentInstruction.duration?.text}</span>
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-white hover:bg-white/20"
                  onClick={() => speakInstruction(
                    currentInstruction.instructions?.replace(/<[^>]*>/g, '') || ''
                  )}
                >
                  <Volume2 className="w-5 h-5" />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Alerts */}
        <AnimatePresence>
          {alerts.map((alert, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className={`p-3 rounded-lg flex items-center gap-2 ${
                alert.severity === 'warning' ? 'bg-yellow-50 text-yellow-800' :
                alert.severity === 'danger' ? 'bg-red-50 text-red-800' :
                'bg-blue-50 text-blue-800'
              }`}
            >
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <span className="font-medium">{alert.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Upcoming Instructions */}
        {isTracking && instructions.length > 1 && (
          <div className="space-y-2">
            <h4 className="font-bold text-sm text-gray-700">
              {isRTL ? "التوجيهات القادمة" : "Upcoming Directions"}
            </h4>
            <div className="max-h-40 overflow-y-auto space-y-1">
              {instructions.slice(1, 4).map((inst, i) => (
                <div key={i} className="p-2 bg-gray-50 rounded text-sm flex justify-between">
                  <span className="truncate flex-1">{inst.instruction}</span>
                  <span className="text-gray-500 flex-shrink-0 mr-2">{inst.distance}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Status */}
        {!isTracking && !destination && (
          <div className="text-center py-4 text-gray-500">
            <Route className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>{isRTL ? "حدد وجهة للبدء في التتبع" : "Set a destination to start tracking"}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}