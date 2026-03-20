import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, Layers, Cloud, Bus, Star, Clock, Phone, 
  Globe, DollarSign, X, Plus, Trash2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";

export default function EnhancedGoogleMap({ 
  onMapReady, 
  initialCenter = { lat: 25.2048, lng: 55.2708 },
  height = "600px"
}) {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [activeLayers, setActiveLayers] = useState({
    traffic: true,
    transit: false,
    weather: false
  });
  const [trafficLayerRef, setTrafficLayerRef] = useState(null);
  const [transitLayerRef, setTransitLayerRef] = useState(null);
  const [lastTrafficUpdate, setLastTrafficUpdate] = useState(null);
  const [userMarkers, setUserMarkers] = useState([]);
  const [isAddingMarker, setIsAddingMarker] = useState(false);
  const [map3D, setMap3D] = useState(false);

  useEffect(() => {
    loadMap();
  }, []);

  useEffect(() => {
    if (map) {
      map.setTilt(map3D ? 45 : 0);
    }
  }, [map3D, map]);

  const loadMap = async () => {
    try {
      if (window.google?.maps) {
        initMap();
        return;
      }

      const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
      if (existingScript) {
        existingScript.addEventListener('load', () => {
          setTimeout(initMap, 200);
        });
        return;
      }

      const response = await base44.functions.invoke('getGoogleMapsKey');
      const apiKey = response.data?.key;
      
      if (!apiKey) {
        toast.error('مفتاح الخريطة غير متوفر');
        return;
      }
      
      await loadGoogleMapsScript(apiKey);
      setTimeout(initMap, 200);
    } catch (error) {
      console.error('Map error:', error);
      toast.error('خطأ في تحميل الخريطة');
    }
  };

  const loadGoogleMapsScript = (apiKey) => {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&callback=Function.prototype`;
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  };

  const initMap = () => {
    if (!mapRef.current || !window.google?.maps) {
      console.error('Map ref or Google Maps not available');
      return;
    }

    try {
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: initialCenter,
        zoom: 14,
        gestureHandling: 'greedy',
        tilt: 0,
        zoomControl: true,
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
        mapTypeControlOptions: {
          mapTypeIds: ['roadmap', 'satellite', 'hybrid', 'terrain']
        },
        styles: [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "on" }]
          }
        ]
      });

    // Click to add marker
    mapInstance.addListener('click', (e) => {
      if (isAddingMarker) {
        addCustomMarker(e.latLng);
      }
    });

      setMap(mapInstance);
      
      // Create traffic layer
      const traffic = new window.google.maps.TrafficLayer();
      traffic.setMap(mapInstance);
      setTrafficLayerRef(traffic);
      setLastTrafficUpdate(new Date());
      
      // Auto-refresh every 15 seconds for real-time
      const trafficRefresh = setInterval(() => {
        traffic.setMap(null);
        setTimeout(() => {
          traffic.setMap(mapInstance);
          setLastTrafficUpdate(new Date());
        }, 100);
      }, 15000);
      
      // Cleanup
      window.addEventListener('beforeunload', () => clearInterval(trafficRefresh));

      if (onMapReady) onMapReady(mapInstance);

      toast.success('✅ الخريطة جاهزة مع الزحام المباشر');
      console.log('✅ Map initialized with live traffic');
    } catch (error) {
      console.error('Error initializing map:', error);
      toast.error('فشل في تهيئة الخريطة');
    }
  };

  const addCustomMarker = (location) => {
    if (!map) return;

    const marker = new window.google.maps.Marker({
      position: location,
      map: map,
      draggable: true,
      animation: window.google.maps.Animation.DROP
    });

    const newMarker = {
      id: Date.now(),
      marker: marker,
      position: { lat: location.lat(), lng: location.lng() }
    };

    setUserMarkers(prev => [...prev, newMarker]);
    setIsAddingMarker(false);
    toast.success('تم إضافة علامة مخصصة');
  };

  const removeMarker = (id) => {
    const markerToRemove = userMarkers.find(m => m.id === id);
    if (markerToRemove) {
      markerToRemove.marker.setMap(null);
      setUserMarkers(prev => prev.filter(m => m.id !== id));
      toast.success('تم حذف العلامة');
    }
  };

  const toggleLayer = (layer) => {
    if (!map) return;

    const newState = !activeLayers[layer];
    setActiveLayers(prev => ({ ...prev, [layer]: newState }));

    if (layer === 'traffic') {
      if (trafficLayerRef) {
        trafficLayerRef.setMap(newState ? map : null);
        if (newState) setLastTrafficUpdate(new Date());
      }
    } else if (layer === 'transit') {
      if (!transitLayerRef) {
        const transit = new window.google.maps.TransitLayer();
        setTransitLayerRef(transit);
        transit.setMap(newState ? map : null);
      } else {
        transitLayerRef.setMap(newState ? map : null);
      }
    }

    toast.success(newState ? `✅ تم تفعيل ${getLayerName(layer)}` : `❌ تم إلغاء ${getLayerName(layer)}`);
  };

  const getLayerName = (layer) => {
    const names = {
      traffic: 'الزحام المروري',
      transit: 'وسائل النقل العام',
      weather: 'الطقس'
    };
    return names[layer] || layer;
  };

  const searchNearbyPlaces = (type) => {
    if (!map) return;

    const service = new window.google.maps.places.PlacesService(map);
    const request = {
      location: map.getCenter(),
      radius: 2000,
      type: [type]
    };

    service.nearbySearch(request, (results, status) => {
      if (status === window.google.maps.places.PlacesServiceOK) {
        clearMarkers();
        results.slice(0, 10).forEach(place => {
          const marker = new window.google.maps.Marker({
            position: place.geometry.location,
            map: map,
            title: place.name,
            icon: {
              url: place.icon,
              scaledSize: new window.google.maps.Size(30, 30)
            }
          });

          marker.addListener('click', () => {
            getPlaceDetails(place.place_id);
          });

          setMarkers(prev => [...prev, marker]);
        });

        toast.success(`عثرنا على ${results.length} نتيجة`);
      }
    });
  };

  const getPlaceDetails = (placeId) => {
    if (!map) return;

    const service = new window.google.maps.places.PlacesService(map);
    service.getDetails({ placeId }, (place, status) => {
      if (status === window.google.maps.places.PlacesServiceOK) {
        setSelectedPlace(place);
      }
    });
  };

  const clearMarkers = () => {
    markers.forEach(marker => marker.setMap(null));
    setMarkers([]);
  };

  return (
    <div className="relative">
      {/* Map Container */}
      <div 
        ref={mapRef} 
        style={{ height }} 
        className="w-full rounded-xl overflow-hidden shadow-2xl border-4 border-cyan-200"
      />

      {/* Layer Controls */}
      <div className="absolute top-4 right-4 space-y-2 z-10">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/95 backdrop-blur-xl rounded-xl shadow-lg p-3 border-2 border-cyan-200"
        >
          <p className="text-xs font-bold text-gray-700 mb-2 flex items-center gap-1">
            <Layers className="w-3 h-3" />
            الطبقات
          </p>
          <div className="space-y-1">
            {/* Traffic Layer with Real-time Indicator */}
            <div className="relative">
              <Button
                size="sm"
                variant={activeLayers.traffic ? "default" : "outline"}
                onClick={() => toggleLayer('traffic')}
                className={`w-full justify-start text-xs relative ${activeLayers.traffic ? 'bg-red-500 hover:bg-red-600' : ''}`}
              >
                🚗 زحام مباشر
                {activeLayers.traffic && (
                  <motion.div
                    animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full border border-white"
                  ></motion.div>
                )}
              </Button>
              {activeLayers.traffic && lastTrafficUpdate && (
                <p className="text-[8px] text-gray-500 mt-0.5 text-center">
                  🔄 {lastTrafficUpdate.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </p>
              )}
            </div>
            <Button
              size="sm"
              variant={activeLayers.transit ? "default" : "outline"}
              onClick={() => toggleLayer('transit')}
              className={`w-full justify-start text-xs ${activeLayers.transit ? 'bg-blue-500' : ''}`}
            >
              <Bus className="w-3 h-3 ml-1" />
              مواصلات
            </Button>
          </div>
        </motion.div>

        {/* 3D Toggle */}
        <Button
          size="sm"
          variant={map3D ? "default" : "outline"}
          onClick={() => setMap3D(!map3D)}
          className={`w-full ${map3D ? 'bg-purple-500' : 'bg-white'}`}
        >
          {map3D ? '🏙️ 3D' : '🗺️ 2D'}
        </Button>

        {/* Add Marker */}
        <Button
          size="sm"
          variant={isAddingMarker ? "default" : "outline"}
          onClick={() => setIsAddingMarker(!isAddingMarker)}
          className={`w-full ${isAddingMarker ? 'bg-green-500' : 'bg-white'}`}
        >
          <Plus className="w-3 h-3 ml-1" />
          علامة
        </Button>
      </div>

      {/* Quick Search */}
      <div className="absolute bottom-4 right-4 z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/95 backdrop-blur-xl rounded-xl shadow-lg p-3 border-2 border-cyan-200"
        >
          <p className="text-xs font-bold text-gray-700 mb-2">بحث سريع</p>
          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" variant="outline" onClick={() => searchNearbyPlaces('restaurant')}>
              🍽️ مطاعم
            </Button>
            <Button size="sm" variant="outline" onClick={() => searchNearbyPlaces('cafe')}>
              ☕ مقاهي
            </Button>
            <Button size="sm" variant="outline" onClick={() => searchNearbyPlaces('hospital')}>
              🏥 مستشفيات
            </Button>
            <Button size="sm" variant="outline" onClick={() => searchNearbyPlaces('gas_station')}>
              ⛽ وقود
            </Button>
          </div>
        </motion.div>
      </div>

      {/* User Markers List */}
      {userMarkers.length > 0 && (
        <div className="absolute top-4 left-4 z-10">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/95 backdrop-blur-xl rounded-xl shadow-lg p-3 border-2 border-cyan-200 max-w-xs"
          >
            <p className="text-xs font-bold text-gray-700 mb-2">علاماتي ({userMarkers.length})</p>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {userMarkers.map((m, i) => (
                <div key={m.id} className="flex items-center gap-2 text-xs bg-gray-50 p-2 rounded">
                  <span className="flex-1">علامة {i + 1}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeMarker(m.id)}
                    className="h-6 w-6 p-0 text-red-500"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* Place Details Panel */}
      <AnimatePresence>
        {selectedPlace && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="absolute bottom-4 left-4 right-4 z-20"
          >
            <Card className="bg-white/95 backdrop-blur-xl border-2 border-cyan-200">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{selectedPlace.name}</h3>
                    <p className="text-xs text-gray-600">{selectedPlace.vicinity}</p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setSelectedPlace(null)}
                    className="h-8 w-8"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  {selectedPlace.rating && (
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="font-bold">{selectedPlace.rating}</span>
                      <span className="text-gray-500">({selectedPlace.user_ratings_total})</span>
                    </div>
                  )}

                  {selectedPlace.opening_hours && (
                    <Badge variant={selectedPlace.opening_hours.open_now ? "default" : "destructive"}>
                      <Clock className="w-3 h-3 ml-1" />
                      {selectedPlace.opening_hours.open_now ? 'مفتوح الآن' : 'مغلق'}
                    </Badge>
                  )}

                  {selectedPlace.formatted_phone_number && (
                    <div className="flex items-center gap-1 text-blue-600">
                      <Phone className="w-3 h-3" />
                      <span>{selectedPlace.formatted_phone_number}</span>
                    </div>
                  )}

                  {selectedPlace.website && (
                    <a 
                      href={selectedPlace.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-blue-600 hover:underline"
                    >
                      <Globe className="w-3 h-3" />
                      موقع
                    </a>
                  )}

                  {selectedPlace.price_level && (
                    <div className="flex items-center gap-1 text-green-600">
                      <DollarSign className="w-3 h-3" />
                      {'$'.repeat(selectedPlace.price_level)}
                    </div>
                  )}
                </div>

                {selectedPlace.types && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {selectedPlace.types.slice(0, 3).map(type => (
                      <Badge key={type} variant="outline" className="text-xs">
                        {type.replace(/_/g, ' ')}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}