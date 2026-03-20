import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Navigation, Clock, AlertTriangle, TrendingUp, 
  MapPin, Route, Zap, Volume2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import VoiceToVoiceEngine from '../voice/VoiceToVoiceEngine';

export default function TrafficAwareNavigation({ 
  origin, 
  destination, 
  language = 'ar',
  onRouteSelect,
  map,
  onVoiceCommand,
  onIncident
}) {
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [activeNavigation, setActiveNavigation] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);

  useEffect(() => {
    // Ensure traffic layer is active and refreshing
    if (map && window.google?.maps) {
      const traffic = new window.google.maps.TrafficLayer();
      traffic.setMap(map);
      
      // Refresh every 15 seconds for real-time
      const interval = setInterval(() => {
        traffic.setMap(null);
        setTimeout(() => traffic.setMap(map), 100);
      }, 15000);
      
      return () => clearInterval(interval);
    }
  }, [map]);

  useEffect(() => {
    if (origin && destination) {
      analyzeRoutes();
    }
  }, [origin, destination]);

  const analyzeRoutes = async () => {
    setLoading(true);
    setAnalyzing(true);

    try {
      // Get multiple route options with traffic
      const directionsService = new window.google.maps.DirectionsService();
      
      const routePromises = [
        // Best route
        directionsService.route({
          origin: origin,
          destination: destination,
          travelMode: window.google.maps.TravelMode.DRIVING,
          drivingOptions: {
            departureTime: new Date(),
            trafficModel: 'bestguess'
          },
          provideRouteAlternatives: true
        }),
        // Avoid highways
        directionsService.route({
          origin: origin,
          destination: destination,
          travelMode: window.google.maps.TravelMode.DRIVING,
          avoidHighways: true,
          drivingOptions: {
            departureTime: new Date(),
            trafficModel: 'bestguess'
          }
        }),
        // Avoid tolls
        directionsService.route({
          origin: origin,
          destination: destination,
          travelMode: window.google.maps.TravelMode.DRIVING,
          avoidTolls: true,
          drivingOptions: {
            departureTime: new Date(),
            trafficModel: 'bestguess'
          }
        })
      ];

      const results = await Promise.allSettled(routePromises);
      const allRoutes = [];

      results.forEach((result, idx) => {
        if (result.status === 'fulfilled' && result.value.status === 'OK') {
          result.value.routes.forEach((route, routeIdx) => {
            const leg = route.legs[0];
            allRoutes.push({
              id: `${idx}-${routeIdx}`,
              route: route,
              distance: leg.distance.text,
              distanceValue: leg.distance.value,
              duration: leg.duration.text,
              durationValue: leg.duration.value,
              durationInTraffic: leg.duration_in_traffic?.text || leg.duration.text,
              durationInTrafficValue: leg.duration_in_traffic?.value || leg.duration.value,
              trafficDelay: (leg.duration_in_traffic?.value || leg.duration.value) - leg.duration.value,
              summary: route.summary,
              type: idx === 0 ? 'recommended' : idx === 1 ? 'no_highways' : 'no_tolls',
              warnings: route.warnings
            });
          });
        }
      });

      // Sort by duration in traffic
      allRoutes.sort((a, b) => a.durationInTrafficValue - b.durationInTrafficValue);

      // Analyze with AI for smart recommendations
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: language === 'ar' 
          ? `حلل هذه المسارات واقترح الأفضل:
${JSON.stringify(allRoutes.map(r => ({
  type: r.type,
  distance: r.distance,
  duration: r.duration,
  trafficDelay: Math.round(r.trafficDelay / 60),
  summary: r.summary
})))}

اقترح المسار الأفضل وأوقات المغادرة المثلى.`
          : `Analyze these routes and recommend the best:
${JSON.stringify(allRoutes.map(r => ({
  type: r.type,
  distance: r.distance,
  duration: r.duration,
  trafficDelay: Math.round(r.trafficDelay / 60),
  summary: r.summary
})))}

Suggest best route and optimal departure times.`,
        response_json_schema: {
          type: "object",
          properties: {
            recommended_route_index: { type: "number" },
            reason: { type: "string" },
            optimal_departure_times: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  time: { type: "string" },
                  reason: { type: "string" },
                  estimated_duration: { type: "string" }
                }
              }
            }
          }
        }
      });

      allRoutes[analysis.recommended_route_index].aiRecommended = true;
      allRoutes[analysis.recommended_route_index].aiReason = analysis.reason;
      allRoutes.forEach(r => r.optimalTimes = analysis.optimal_departure_times);

      setRoutes(allRoutes);
      const recommended = allRoutes[analysis.recommended_route_index];
      setSelectedRoute(recommended);

      // Raise incident from route warnings (if any)
      if (recommended?.warnings && recommended.warnings.length && onIncident) {
        const msg = language === 'ar'
          ? `تحذير على المسار: ${recommended.warnings[0]}`
          : `Route warning: ${recommended.warnings[0]}`;
        onIncident({
          type: 'incident',
          title: language === 'ar' ? 'تنبيه طريق' : 'Route Warning',
          message: msg,
          severity: 'high',
          actionData: { destination },
          timestamp: new Date()
        });
      }
      
      toast.success(language === 'ar' 
        ? `وجدت ${allRoutes.length} مسارات`
        : `Found ${allRoutes.length} routes`);

    } catch (error) {
      console.error('Route analysis error:', error);
      toast.error(language === 'ar' ? 'فشل تحليل المسارات' : 'Route analysis failed');
    } finally {
      setLoading(false);
      setAnalyzing(false);
    }
  };

  const startNavigation = async (route) => {
    setActiveNavigation({
      route: route.route,
      steps: route.route.legs[0].steps,
      currentStepIndex: 0
    });

    // Display route on map
    const directionsRenderer = new window.google.maps.DirectionsRenderer({
      map: map,
      directions: { routes: [route.route] },
      routeIndex: 0
    });

    // Start voice guidance
    await provideVoiceGuidance(route.route.legs[0].steps[0], 0);

    // Monitor for traffic changes and reroute if needed
    startTrafficMonitoring(route);

    if (onRouteSelect) onRouteSelect(route);
  };

  const provideVoiceGuidance = async (step, stepIndex) => {
    const instruction = step.instructions.replace(/<[^>]*>/g, '');
    const distance = step.distance.text;
    
    const guidance = language === 'ar'
      ? `الخطوة ${stepIndex + 1}: ${instruction}. المسافة ${distance}`
      : `Step ${stepIndex + 1}: ${instruction}. Distance ${distance}`;

    await VoiceToVoiceEngine.speak(guidance, language);
  };

  const startTrafficMonitoring = (route) => {
    const monitorInterval = setInterval(async () => {
      if (!activeNavigation) {
        clearInterval(monitorInterval);
        return;
      }

      // Check for significant traffic changes
      const trafficUpdate = await checkTrafficUpdates(route);
      
      if (trafficUpdate.shouldReroute) {
        const message = language === 'ar'
          ? `اكتشفت زحام. هل تريد مسار بديل؟`
          : `Traffic detected. Alternative route?`;
        
        await VoiceToVoiceEngine.speak(message, language);
        toast.info(message, {
          action: {
            label: language === 'ar' ? 'نعم' : 'Yes',
            onClick: () => analyzeRoutes()
          }
        });
        // Notify parent about incident
        if (onIncident) {
          onIncident({
            type: 'traffic',
            title: language === 'ar' ? 'تنبيه مرور' : 'Traffic Alert',
            message: language === 'ar' ? `ازدحام مفاجئ (+${trafficUpdate.increase}%)` : `Sudden congestion (+${trafficUpdate.increase}%)`,
            severity: 'high',
            actionData: { destination },
            timestamp: new Date()
          });
        }
      }
    }, 120000); // Check every 2 minutes
  };

  const checkTrafficUpdates = async (route) => {
    try {
      const directionsService = new window.google.maps.DirectionsService();
      const result = await directionsService.route({
        origin: route.route.legs[0].start_location,
        destination: route.route.legs[0].end_location,
        travelMode: window.google.maps.TravelMode.DRIVING,
        drivingOptions: {
          departureTime: new Date(),
          trafficModel: 'bestguess'
        }
      });

      const newDuration = result.routes[0].legs[0].duration_in_traffic?.value || 
                          result.routes[0].legs[0].duration.value;
      const originalDuration = route.durationInTrafficValue;
      const increase = ((newDuration - originalDuration) / originalDuration) * 100;

      return {
        shouldReroute: increase > 20, // Reroute if 20%+ increase
        newDuration: Math.round(newDuration / 60),
        increase: Math.round(increase)
      };
    } catch (error) {
      return { shouldReroute: false };
    }
  };

  const getTrafficColor = (delay) => {
    if (delay < 300) return 'text-green-600';
    if (delay < 900) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getTrafficBadge = (delay) => {
    if (delay < 300) return { label: language === 'ar' ? 'سريع' : 'Fast', color: 'bg-green-100 text-green-800' };
    if (delay < 900) return { label: language === 'ar' ? 'متوسط' : 'Moderate', color: 'bg-yellow-100 text-yellow-800' };
    return { label: language === 'ar' ? 'زحام' : 'Heavy', color: 'bg-red-100 text-red-800' };
  };

  const searchNearbyPlaces = async (placeType) => {
    if (!origin) {
      toast.error(language === 'ar' ? 'لم يتم تحديد موقعك' : 'Location not set');
      return;
    }

    try {
      const service = new window.google.maps.places.PlacesService(map);
      const request = {
        location: origin,
        radius: 5000,
        type: placeType
      };

      service.nearbySearch(request, (results, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
          const places = results.slice(0, 5).map(place => ({
            name: place.name,
            vicinity: place.vicinity,
            rating: place.rating,
            location: place.geometry.location
          }));
          
          setNearbyPlaces(places);
          toast.success(`${language === 'ar' ? 'تم العثور على' : 'Found'} ${places.length} ${language === 'ar' ? 'أماكن' : 'places'}`);
        }
      });
    } catch (error) {
      console.error('Places search error:', error);
    }
  };

  // Expose searchNearbyPlaces to parent via onVoiceCommand
  useEffect(() => {
    if (onVoiceCommand) {
      window.carPlaySearchNearby = searchNearbyPlaces;
    }
  }, [origin, onVoiceCommand]);

  return (
    <div className="space-y-4">
      {/* Analysis Status */}
      {analyzing && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 border border-blue-200 rounded-xl p-4"
        >
          <div className="flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-blue-600 animate-pulse" />
            <div>
              <p className="font-bold text-blue-900">
                {language === 'ar' ? 'تحليل المسارات...' : 'Analyzing routes...'}
              </p>
              <p className="text-sm text-blue-700">
                {language === 'ar' 
                  ? 'جاري فحص الزحام واقتراح أفضل المسارات'
                  : 'Checking traffic and suggesting best routes'}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Routes List */}
      <AnimatePresence>
        {routes.map((route, idx) => {
          const trafficBadge = getTrafficBadge(route.trafficDelay);
          
          return (
            <motion.div
              key={route.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className={`p-4 cursor-pointer transition-all ${
                selectedRoute?.id === route.id 
                  ? 'border-2 border-cyan-500 bg-cyan-50/50' 
                  : 'hover:border-gray-300'
              } ${route.aiRecommended ? 'ring-2 ring-purple-400' : ''}`}
              onClick={() => setSelectedRoute(route)}
              >
                <div className="space-y-3">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Route className="w-5 h-5 text-gray-600" />
                      <h4 className="font-bold text-gray-900">{route.summary}</h4>
                      {route.aiRecommended && (
                        <Badge className="bg-purple-600 text-white">
                          <Zap className="w-3 h-3 ml-1" />
                          {language === 'ar' ? 'مُقترح' : 'Recommended'}
                        </Badge>
                      )}
                    </div>
                    <Badge className={trafficBadge.color}>
                      {trafficBadge.label}
                    </Badge>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-gray-900">
                        {route.distance}
                      </div>
                      <div className="text-xs text-gray-600">
                        {language === 'ar' ? 'المسافة' : 'Distance'}
                      </div>
                    </div>
                    <div>
                      <div className={`text-2xl font-bold ${getTrafficColor(route.trafficDelay)}`}>
                        {route.durationInTraffic}
                      </div>
                      <div className="text-xs text-gray-600">
                        {language === 'ar' ? 'مع الزحام' : 'With Traffic'}
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-600">
                        {route.duration}
                      </div>
                      <div className="text-xs text-gray-600">
                        {language === 'ar' ? 'بدون زحام' : 'Normal'}
                      </div>
                    </div>
                  </div>

                  {/* ETA Display */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                   <p className="text-sm font-bold text-blue-900">
                     ⏱️ {language === 'ar' ? 'الوصول المتوقع:' : 'ETA:'} {new Date(Date.now() + route.durationInTrafficValue * 1000).toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                   </p>
                  </div>

                  {/* Traffic Delay Warning */}
                  {route.trafficDelay > 300 && (
                   <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 animate-pulse">
                     <div className="flex items-center gap-2">
                       <AlertTriangle className="w-4 h-4 text-orange-600" />
                       <p className="text-sm font-bold text-orange-800">
                         🚦 {language === 'ar' 
                           ? `تأخير ${Math.round(route.trafficDelay / 60)} دقيقة بسبب الزحام`
                           : `${Math.round(route.trafficDelay / 60)} min delay due to traffic`}
                       </p>
                     </div>
                   </div>
                  )}

                  {/* AI Reason */}
                  {route.aiRecommended && route.aiReason && (
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                      <p className="text-sm text-purple-800">
                        💡 {route.aiReason}
                      </p>
                    </div>
                  )}

                  {/* Optimal Departure Times */}
                  {selectedRoute?.id === route.id && route.optimalTimes && (
                    <div className="bg-blue-50 rounded-lg p-3">
                      <p className="text-sm font-bold text-blue-900 mb-2">
                        {language === 'ar' ? 'أوقات المغادرة المثلى:' : 'Optimal Departure Times:'}
                      </p>
                      <div className="space-y-1">
                        {route.optimalTimes.map((time, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-blue-800">
                            <Clock className="w-3 h-3" />
                            <span className="font-semibold">{time.time}</span>
                            <span>- {time.reason}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Button */}
                  {selectedRoute?.id === route.id && (
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        startNavigation(route);
                      }}
                      className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                    >
                      <Navigation className="w-4 h-4 ml-2" />
                      {language === 'ar' ? 'ابدأ الملاحة' : 'Start Navigation'}
                      <Volume2 className="w-4 h-4 mr-2" />
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Active Navigation Panel */}
      {activeNavigation && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed bottom-20 left-4 right-4 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-2xl p-4 shadow-2xl text-white z-50"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold flex items-center gap-2">
              <Navigation className="w-5 h-5" />
              {language === 'ar' ? 'ملاحة نشطة' : 'Active Navigation'}
            </h3>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setActiveNavigation(null)}
              className="text-white hover:bg-white/20"
            >
              {language === 'ar' ? 'إيقاف' : 'Stop'}
            </Button>
          </div>
          <div className="bg-white/20 backdrop-blur-xl rounded-lg p-3">
            <p className="text-sm mb-2">
              {language === 'ar' ? 'الخطوة التالية:' : 'Next step:'}
            </p>
            <p className="font-bold">
              {activeNavigation.steps[currentStep]?.instructions.replace(/<[^>]*>/g, '')}
            </p>
            <p className="text-xs mt-2 opacity-90">
              {activeNavigation.steps[currentStep]?.distance.text}
            </p>
          </div>
        </motion.div>
      )}

      {/* Nearby Places Panel */}
      {nearbyPlaces.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-24 left-4 right-4 bg-white rounded-2xl shadow-2xl border-2 border-purple-400 z-50 max-h-80 overflow-y-auto"
        >
          <div className="p-4 border-b bg-gradient-to-r from-purple-600 to-pink-600">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white">
                {language === 'ar' ? 'الأماكن القريبة' : 'Nearby Places'}
              </h3>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setNearbyPlaces([])}
                className="text-white hover:bg-white/20"
              >
                ✕
              </Button>
            </div>
          </div>
          <div className="p-3 space-y-2">
            {nearbyPlaces.map((place, idx) => (
              <button
                key={idx}
                onClick={() => {
                  if (onVoiceCommand) {
                    onVoiceCommand('navigate', { destination: place.name });
                  }
                  setNearbyPlaces([]);
                }}
                className="w-full flex items-center gap-3 p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-all text-right"
              >
                <MapPin className="w-5 h-5 text-purple-600 flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-bold text-gray-900">{place.name}</p>
                  <p className="text-xs text-gray-600">{place.vicinity}</p>
                  {place.rating && (
                    <p className="text-xs text-yellow-600">⭐ {place.rating}</p>
                  )}
                </div>
                <Navigation className="w-4 h-4 text-purple-600" />
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}