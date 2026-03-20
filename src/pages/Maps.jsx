import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  MapPin, Navigation, Search, Bookmark, Share2, 
  Loader2, Star, Clock, Map as MapIcon, Trash2, Home, Briefcase, Route
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "../components/hooks/useLanguage";
import SaveLocationDialog from "../components/maps/SaveLocationDialog";
import SavedRoutesPanel from "../components/maps/SavedRoutesPanel";
import CalendarEventsPanel from "../components/maps/CalendarEventsPanel";
import PlacesSearch from "../components/maps/PlacesSearch";
import RealtimeTracking from "../components/maps/RealtimeTracking"; 

export default function Maps() {
  // استخدام أدوات الترجمة
  const { t, currentLang, isRTL } = useLanguage();
  
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  
  // استخدام Refs للحفاظ على الكائنات دون إعادة إنشائها
  const trafficLayerRef = useRef(null);
  const transitLayerRef = useRef(null);
  const directionsRendererRef = useRef(null);
  
  const [currentLocation, setCurrentLocation] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [destination, setDestination] = useState("");
  const [loading, setLoading] = useState(true);
  const [routeDetails, setRouteDetails] = useState(null);
  const [savedLocations, setSavedLocations] = useState([]);
  const [activeLayers, setActiveLayers] = useState({ traffic: false, transit: false });
  const [userMarkers, setUserMarkers] = useState([]);
  const [saveLocationDialogOpen, setSaveLocationDialogOpen] = useState(false);
  const [locationToSave, setLocationToSave] = useState(null);
  const [waypoints, setWaypoints] = useState([]);
  const [routePreferences, setRoutePreferences] = useState({
    avoidHighways: false,
    avoidTolls: false,
    avoidTraffic: true,
    preferScenic: false
  });
  const [estimatedTollCost, setEstimatedTollCost] = useState(0);

  useEffect(() => {
    loadGoogleMaps();
    loadSavedLocations();
    
    // تنظيف الذاكرة عند مغادرة الصفحة
    return () => {
      if (trafficLayerRef.current) trafficLayerRef.current.setMap(null);
      if (transitLayerRef.current) transitLayerRef.current.setMap(null);
      if (directionsRendererRef.current) directionsRendererRef.current.setMap(null);
      userMarkers.forEach(m => m.marker.setMap(null));
      
      // تنظيف الدالة العالمية
      delete window.initGoogleMapsCallback;
    };
  }, []);

  // التحكم في الطبقات (Layers Logic)
  useEffect(() => {
    if (!map) return;

    // طبقة الزحام
    if (activeLayers.traffic) {
      if (!trafficLayerRef.current) trafficLayerRef.current = new window.google.maps.TrafficLayer();
      trafficLayerRef.current.setMap(map);
    } else {
      trafficLayerRef.current?.setMap(null);
    }

    // طبقة المواصلات
    if (activeLayers.transit) {
      if (!transitLayerRef.current) transitLayerRef.current = new window.google.maps.TransitLayer();
      transitLayerRef.current.setMap(map);
    } else {
      transitLayerRef.current?.setMap(null);
    }
  }, [activeLayers, map]);

  const loadSavedLocations = async () => {
    try {
      const user = await base44.auth.me();
      if (user) {
        const locations = await base44.entities.SavedLocation.filter(
          { user_email: user.email },
          '-created_date'
        );
        setSavedLocations(locations);
      }
    } catch (error) {
      console.error('Error loading locations:', error);
    }
  };

  const loadGoogleMaps = async () => {
    try {
      // 1. فحص إذا كانت الخريطة محملة بالفعل
      if (window.google?.maps) {
        initMap();
        return;
      }

      // 2. فحص إذا كان السكربت موجوداً (لتجنب التكرار)
      const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
      if (existingScript) {
        // انتظار اكتمال التحميل السابق
        const checkInterval = setInterval(() => {
            if (window.google?.maps) {
                clearInterval(checkInterval);
                initMap();
            }
        }, 100);
        return;
      }

      // 3. جلب المفتاح من Base44
      const response = await base44.functions.invoke('getGoogleMapsKey');
      const apiKey = response.data?.key || response.key; // معالجة احتمالين لهيكلة البيانات
      
      if (!apiKey) {
        toast.error(t('mapError') || 'API Key Missing');
        setLoading(false);
        return;
      }

      // 4. إنشاء دالة استدعاء (Callback) لضمان الجاهزية
      window.initGoogleMapsCallback = () => {
          initMap();
      };

      const script = document.createElement('script');
      // إضافة &callback=initGoogleMapsCallback و loading=async
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry&loading=async&callback=initGoogleMapsCallback`;
      script.async = true;
      script.defer = true;
      
      script.onerror = () => {
        toast.error(t('mapFailed') || 'Failed to load script');
        setLoading(false);
      };
      
      document.head.appendChild(script);

    } catch (error) {
      console.error('Load Maps Error:', error);
      toast.error(t('mapError') || 'Connection Error');
      setLoading(false);
    }
  };

  const initMap = () => {
    // محاولة إعادة الاستدعاء إذا لم يكن العنصر جاهزاً في الـ DOM
    if (!mapRef.current) {
      setTimeout(initMap, 100);
      return;
    }

    // إذا كانت الخريطة موجودة بالفعل، لا تقم بتهيئتها مرة أخرى
    if (map) {
        setLoading(false);
        return;
    }

    if (!window.google?.maps) return;

    try {
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: { lat: 25.2048, lng: 55.2708 }, // دبي كافتراضي
        zoom: 14,
        gestureHandling: 'greedy',
        mapTypeControl: false,
        fullscreenControl: false,
        streetViewControl: false,
        styles: [
          {
            featureType: "water",
            elementType: "geometry",
            stylers: [{ color: "#00B4D8" }]
          }
        ]
      });

      mapInstance.addListener('click', (e) => {
        const marker = new window.google.maps.Marker({
          position: e.latLng,
          map: mapInstance,
          animation: window.google.maps.Animation.DROP
        });
        setUserMarkers(prev => [...prev, { id: Date.now(), marker }]);
      });

      setMap(mapInstance);
      detectLocation(mapInstance);
      setLoading(false); // ✅ إيقاف التحميل بنجاح

    } catch (error) {
      console.error('Init Map Error:', error);
      setLoading(false);
    }
  };

  const detectLocation = (mapInstance) => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const pos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };

          setCurrentLocation(pos);
          mapInstance.setCenter(pos);

          new window.google.maps.Marker({
            position: pos,
            map: mapInstance,
            title: t('myLocation'), // استخدام الترجمة
            icon: {
              path: window.google.maps.SymbolPath.CIRCLE,
              scale: 10,
              fillColor: "#4285F4",
              fillOpacity: 1,
              strokeColor: "white",
              strokeWeight: 2
            }
          });
        },
        () => toast.error(t('locationFailed'))
      );
    }
  };

  const searchLocation = () => {
    if (!searchQuery || !map) return;

    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address: searchQuery }, (results, status) => {
      if (status === 'OK' && results[0]) {
        map.setCenter(results[0].geometry.location);
        map.setZoom(15);
        new window.google.maps.Marker({
          map: map,
          position: results[0].geometry.location,
          title: searchQuery
        });
      } else {
        toast.error(t('noLocationFound') || 'Location not found');
      }
    });
  };

  const navigateTo = () => {
    if (!currentLocation || !destination || !map) {
      toast.error(t('setDestAndLoc') || 'Please set destination');
      return;
    }

    // تنظيف المسار القديم
    directionsRendererRef.current?.setMap(null);

    const directionsService = new window.google.maps.DirectionsService();
    directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
      map: map,
      suppressMarkers: false
    });

    // إعداد نقاط التوقف
    const waypointsFormatted = waypoints.map(wp => ({
      location: { lat: wp.lat, lng: wp.lng },
      stopover: true
    }));

    // إعداد خيارات التجنب
    const avoidOptions = [];
    if (routePreferences.avoidHighways) avoidOptions.push(window.google.maps.DirectionsAvoidOption.HIGHWAYS);
    if (routePreferences.avoidTolls) avoidOptions.push(window.google.maps.DirectionsAvoidOption.TOLLS);
    if (routePreferences.avoidTraffic) avoidOptions.push(window.google.maps.DirectionsAvoidOption.FERRIES);

    directionsService.route(
      {
        origin: currentLocation,
        destination: destination,
        waypoints: waypointsFormatted,
        optimizeWaypoints: true,
        travelMode: window.google.maps.TravelMode.DRIVING,
        avoidHighways: routePreferences.avoidHighways,
        avoidTolls: routePreferences.avoidTolls,
        drivingOptions: {
          departureTime: new Date(),
          trafficModel: 'bestguess'
        }
      },
      (result, status) => {
        if (status === 'OK') {
          directionsRendererRef.current.setDirections(result);
          const route = result.routes[0];
          let totalDistance = 0;
          let totalDuration = 0;
          
          route.legs.forEach(leg => {
            totalDistance += leg.distance.value;
            totalDuration += leg.duration.value;
          });

          // تقدير تكلفة الرسوم (تقريبي - 5 درهم لكل 50 كم على الطرق السريعة)
          let tollEstimate = 0;
          if (!routePreferences.avoidTolls) {
            tollEstimate = Math.ceil(totalDistance / 50000) * 5;
          }
          setEstimatedTollCost(tollEstimate);

          setRouteDetails({
            distance: (totalDistance / 1000).toFixed(1) + ' km',
            duration: Math.ceil(totalDuration / 60) + ' دقيقة',
            tollCost: tollEstimate
          });
          toast.success(t('routeCalculated'));
        } else {
          toast.error(t('routeFailed'));
        }
      }
    );
  };

  const saveCurrentLocation = async () => {
    if (!currentLocation) {
      toast.error(t('noLocation'));
      return;
    }
    
    setLocationToSave({
      latitude: currentLocation.lat,
      longitude: currentLocation.lng,
      address: searchQuery || t('unknownLocation')
    });
    setSaveLocationDialogOpen(true);
  };

  const handleSaveLocation = async (locationData) => {
    try {
      const user = await base44.auth.me();
      await base44.entities.SavedLocation.create({
        user_email: user.email,
        ...locationData
      });
      loadSavedLocations();
      toast.success(t('locationSaved'));
    } catch (error) {
      console.error('Error saving location:', error);
      toast.error(t('saveFailed'));
    }
  };

  const saveCurrentRoute = async () => {
    if (!currentLocation || !destination || !routeDetails) {
      toast.error(isRTL ? "يرجى تحديد مسار أولاً" : "Please calculate a route first");
      return;
    }

    try {
      const user = await base44.auth.me();
      const routeName = window.prompt(
        isRTL ? "أدخل اسم المسار (مثل: من البيت للعمل):" : "Enter route name (e.g., Home to Work):"
      );
      
      if (!routeName) return;

      await base44.entities.SavedRoute.create({
        user_email: user.email,
        route_name: routeName,
        origin: {
          address: searchQuery || t('myLocation'),
          latitude: currentLocation.lat,
          longitude: currentLocation.lng
        },
        destination: {
          address: destination,
          latitude: 0,
          longitude: 0
        },
        waypoints: waypoints,
        estimated_toll_cost: estimatedTollCost,
        route_preferences: {
          avoid_highways: routePreferences.avoidHighways,
          avoid_tolls: routePreferences.avoidTolls,
          avoid_traffic: routePreferences.avoidTraffic
        }
      });

      toast.success(isRTL ? "تم حفظ المسار بنجاح!" : "Route saved successfully!");
    } catch (error) {
      console.error('Error saving route:', error);
      toast.error(isRTL ? "فشل حفظ المسار" : "Failed to save route");
    }
  };

  const handleRouteSelect = (route) => {
    if (route.origin && route.destination) {
      setCurrentLocation({ 
        lat: route.origin.latitude, 
        lng: route.origin.longitude 
      });
      setDestination(route.destination.address);
      setSearchQuery(route.origin.address);
      
      setTimeout(() => {
        navigateTo();
      }, 500);
    }
  };

  const handleNavigateToEvent = (event, location) => {
    setDestination(location);
    setSearchQuery(event.summary);
    toast.success(isRTL ? `تم تحديد الوجهة: ${event.summary}` : `Destination set: ${event.summary}`);
    
    setTimeout(() => {
      navigateTo();
    }, 500);
  };

  const shareLocation = () => {
    if (!currentLocation) {
        toast.error(t('noLocation'));
        return;
    }

    // ✅ تصحيح: استخدام رابط جوجل الرسمي
    const url = `https://www.google.com/maps?q=${currentLocation.lat},${currentLocation.lng}`;
    
    if (navigator.share) {
      navigator.share({
        title: t('myLocation'),
        url: url
      });
    } else {
      navigator.clipboard.writeText(url);
      toast.success(t('linkCopied'));
    }
  };

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl">
              <MapIcon className="w-8 h-8" />
              {t('maps')} {/* استخدام الترجمة */}
            </CardTitle>
            <p className="text-cyan-100">{t('smartPlatform')}</p>
          </CardHeader>
        </Card>
      </motion.div>

      {/* Search and Navigation */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Card>
          <CardContent className="p-6 space-y-4">
            {/* Search Input */}
            <div className="flex gap-2">
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('search') + "..."}
                onKeyPress={(e) => e.key === 'Enter' && searchLocation()}
                className="text-base min-h-[48px]"
              />
              <Button onClick={searchLocation} className="bg-[#00B4D8] min-h-[48px] px-6">
                <Search className={`w-5 h-5 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {t('search')}
              </Button>
            </div>

            {/* Navigation Input */}
            <div className="flex gap-2">
              <Input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder={t('destination') + "..."}
                onKeyPress={(e) => e.key === 'Enter' && navigateTo()}
                className="text-base min-h-[48px]"
              />
              <Button onClick={navigateTo} className="bg-[#0077B6] min-h-[48px] px-6">
                <Navigation className={`w-5 h-5 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {t('go')}
              </Button>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={saveCurrentLocation} className="text-[#00B4D8] border-[#00B4D8] border-2 min-h-[52px]">
                <Bookmark className={`w-6 h-6 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                <span className="text-sm md:text-base font-bold">{t('saveLocation')}</span>
              </Button>
              <Button variant="outline" onClick={shareLocation} className="text-[#00B4D8] border-[#00B4D8] border-2 min-h-[52px]">
                <Share2 className={`w-6 h-6 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                <span className="text-sm md:text-base font-bold">{t('share')}</span>
              </Button>
              {routeDetails && (
                <Button variant="outline" onClick={saveCurrentRoute} className="col-span-2 text-green-600 border-green-600 border-2 min-h-[52px]">
                  <Route className={`w-6 h-6 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                  <span className="text-sm md:text-base font-bold">{isRTL ? "حفظ المسار" : "Save Route"}</span>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Map Container */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Card className="overflow-hidden relative">
          <CardContent className="p-0">
            {loading ? (
              <div className="h-[600px] flex items-center justify-center bg-cyan-50">
                <Loader2 className="w-16 h-16 text-[#00B4D8] animate-spin" />
              </div>
            ) : (
              <div ref={mapRef} className="w-full h-[600px]" />
            )}
            
            {/* Layer Controls with Translation */}
            {!loading && (
              <div className={`absolute top-4 ${isRTL ? 'left-4' : 'right-4'} bg-white/90 p-2 rounded shadow flex flex-col gap-2`}>
                 <Button 
                   size="sm" 
                   variant={activeLayers.traffic ? "default" : "outline"}
                   onClick={() => setActiveLayers(p => ({...p, traffic: !p.traffic}))}
                 >
                   🚗 {t('liveTraffic') || 'Traffic'}
                 </Button>
                 <Button 
                   size="sm" 
                   variant={activeLayers.transit ? "default" : "outline"}
                   onClick={() => setActiveLayers(p => ({...p, transit: !p.transit}))}
                 >
                   🚌 {t('publicTransport') || 'Transit'}
                 </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
      
      {/* Route Details */}
      {routeDetails && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-2 border-green-300 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
            <CardContent className="p-4 md:p-6">
              <div className="grid grid-cols-3 gap-4 md:gap-6 text-center">
                <div className="bg-white/80 dark:bg-gray-800/80 rounded-xl p-4 md:p-5 shadow-md">
                  <Clock className="w-10 h-10 md:w-12 md:h-12 text-green-600 mx-auto mb-3" />
                  <p className="text-2xl md:text-3xl font-bold text-green-700 dark:text-green-400 mb-1">{routeDetails.duration}</p>
                  <p className="text-sm md:text-base text-green-600 dark:text-green-500 font-semibold">{t('duration')}</p>
                </div>
                <div className="bg-white/80 dark:bg-gray-800/80 rounded-xl p-4 md:p-5 shadow-md">
                  <Navigation className="w-10 h-10 md:w-12 md:h-12 text-blue-600 mx-auto mb-3" />
                  <p className="text-2xl md:text-3xl font-bold text-blue-700 dark:text-blue-400 mb-1">{routeDetails.distance}</p>
                  <p className="text-sm md:text-base text-blue-600 dark:text-blue-500 font-semibold">{t('distance')}</p>
                </div>
                <div className="bg-white/80 dark:bg-gray-800/80 rounded-xl p-4 md:p-5 shadow-md">
                  <span className="text-3xl md:text-4xl mb-2">💰</span>
                  <p className="text-2xl md:text-3xl font-bold text-orange-700 dark:text-orange-400 mb-1">{routeDetails.tollCost || 0} {isRTL ? 'درهم' : 'AED'}</p>
                  <p className="text-sm md:text-base text-orange-600 dark:text-orange-500 font-semibold">{isRTL ? 'رسوم متوقعة' : 'Est. Tolls'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Places Search */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <PlacesSearch 
          map={map} 
          currentLocation={currentLocation}
          onPlaceSelect={(place) => {
            setDestination(place.formatted_address || place.name);
            toast.success(isRTL ? `تم اختيار: ${place.name}` : `Selected: ${place.name}`);
          }}
        />
      </motion.div>

      {/* Realtime Tracking */}
      {destination && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <RealtimeTracking
            map={map}
            destination={destination}
            routeDetails={routeDetails}
            onArrival={() => {
              toast.success(isRTL ? "🎉 وصلت إلى وجهتك!" : "🎉 You've arrived!");
              setDestination("");
              setRouteDetails(null);
            }}
            onRouteUpdate={(update) => {
              setRouteDetails(prev => ({
                ...prev,
                distance: update.distance.toFixed(1) + ' km',
                duration: update.duration + ' دقيقة'
              }));
            }}
          />
        </motion.div>
      )}

      {/* Calendar Events Integration */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <CalendarEventsPanel onNavigateToEvent={handleNavigateToEvent} />
      </motion.div>

      {/* Saved Routes */}
      <SavedRoutesPanel onRouteSelect={handleRouteSelect} />

      {/* Saved Locations */}
      {savedLocations.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card>
            <CardHeader className="p-4 md:p-6">
              <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                <Star className="w-7 h-7 md:w-8 md:h-8 text-yellow-500" />
                {t('savedLocations')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 md:p-6 pt-0">
              <div className="space-y-2 md:space-y-3">
                {savedLocations.map((loc, i) => {
                  const categoryIcons = {
                    home: { icon: Home, color: "#4CAF50" },
                    work: { icon: Briefcase, color: "#2196F3" },
                    favorite: { icon: Star, color: "#FFD700" },
                    other: { icon: MapPin, color: "#00B4D8" }
                  };
                  const IconData = categoryIcons[loc.category] || categoryIcons.other;
                  const LocationIcon = IconData.icon;
                  
                  return (
                    <motion.button
                      key={loc.id}
                      initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => {
                        if (map) {
                          map.setCenter({ lat: loc.latitude, lng: loc.longitude });
                          map.setZoom(16);
                          toast.success(t('movedTo') + ' ' + loc.label);
                        }
                      }}
                      className={`w-full p-4 md:p-5 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-800 dark:to-blue-900/20 rounded-xl hover:from-blue-100 hover:to-cyan-100 dark:hover:from-blue-800/30 dark:hover:to-cyan-800/30 transition-all shadow-md hover:shadow-lg border-2 border-transparent hover:border-[#00B4D8] ${isRTL ? 'text-right' : 'text-left'} flex items-center gap-3 md:gap-4`}
                    >
                      <div 
                        className="w-12 h-12 md:w-14 md:h-14 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0"
                        style={{ background: `linear-gradient(to bottom right, ${loc.color || IconData.color}, ${loc.color || IconData.color}dd)` }}
                      >
                        <LocationIcon className="w-6 h-6 md:w-7 md:h-7 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-base md:text-lg text-gray-900 dark:text-white truncate">{loc.label}</p>
                        {loc.description && (
                          <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 truncate">{loc.description}</p>
                        )}
                        <p className="text-xs md:text-sm text-gray-600 dark:text-gray-500 truncate">{loc.address}</p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Save Location Dialog */}
      <SaveLocationDialog
        isOpen={saveLocationDialogOpen}
        onClose={() => setSaveLocationDialogOpen(false)}
        onSave={handleSaveLocation}
        location={locationToSave}
        defaultLabel={searchQuery}
      />
    </div>
  );
}