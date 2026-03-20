import React, { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Search, MapPin, Star, Navigation, Phone, Clock, 
  Utensils, Building2, ShoppingBag, Coffee, Fuel, Hospital, 
  GraduationCap, Landmark, Car, Loader2
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../hooks/useLanguage";

const PLACE_CATEGORIES = [
  { id: 'restaurant', name: 'مطاعم', nameEn: 'Restaurants', icon: Utensils, color: 'bg-orange-500' },
  { id: 'bank', name: 'بنوك', nameEn: 'Banks', icon: Landmark, color: 'bg-blue-500' },
  { id: 'shopping_mall', name: 'مولات', nameEn: 'Malls', icon: ShoppingBag, color: 'bg-pink-500' },
  { id: 'cafe', name: 'كافيهات', nameEn: 'Cafes', icon: Coffee, color: 'bg-amber-600' },
  { id: 'gas_station', name: 'محطات وقود', nameEn: 'Gas Stations', icon: Fuel, color: 'bg-green-500' },
  { id: 'hospital', name: 'مستشفيات', nameEn: 'Hospitals', icon: Hospital, color: 'bg-red-500' },
  { id: 'school', name: 'مدارس', nameEn: 'Schools', icon: GraduationCap, color: 'bg-purple-500' },
  { id: 'parking', name: 'مواقف', nameEn: 'Parking', icon: Car, color: 'bg-gray-500' },
  { id: 'atm', name: 'صراف آلي', nameEn: 'ATM', icon: Building2, color: 'bg-cyan-500' },
];

export default function PlacesSearch({ map, currentLocation, onPlaceSelect }) {
  const { t, currentLang, isRTL } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [placesService, setPlacesService] = useState(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (map && window.google?.maps?.places) {
      setPlacesService(new window.google.maps.places.PlacesService(map));
    }
  }, [map]);

  const clearMarkers = () => {
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];
  };

  const searchPlaces = async (query, type = null) => {
    if (!placesService || !currentLocation) {
      toast.error(isRTL ? "يرجى تحديد موقعك أولاً" : "Please enable location first");
      return;
    }

    setLoading(true);
    clearMarkers();

    const request = {
      location: new window.google.maps.LatLng(currentLocation.lat, currentLocation.lng),
      radius: 5000, // 5km
      ...(type ? { type } : { keyword: query })
    };

    placesService.nearbySearch(request, (results, status) => {
      setLoading(false);
      
      if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
        setPlaces(results.slice(0, 15));
        
        // Add markers
        results.forEach((place, index) => {
          const marker = new window.google.maps.Marker({
            map,
            position: place.geometry.location,
            title: place.name,
            animation: window.google.maps.Animation.DROP,
            icon: {
              url: place.icon,
              scaledSize: new window.google.maps.Size(30, 30)
            }
          });

          // Info window
          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div style="padding: 10px; direction: ${isRTL ? 'rtl' : 'ltr'}">
                <h3 style="font-weight: bold; margin-bottom: 5px;">${place.name}</h3>
                <p style="font-size: 12px; color: #666;">${place.vicinity || ''}</p>
                ${place.rating ? `<p style="font-size: 12px;">⭐ ${place.rating} (${place.user_ratings_total || 0})</p>` : ''}
              </div>
            `
          });

          marker.addListener('click', () => {
            infoWindow.open(map, marker);
          });

          markersRef.current.push(marker);
        });

        // Fit bounds
        if (results.length > 0) {
          const bounds = new window.google.maps.LatLngBounds();
          results.forEach(place => bounds.extend(place.geometry.location));
          bounds.extend(new window.google.maps.LatLng(currentLocation.lat, currentLocation.lng));
          map.fitBounds(bounds);
        }

        toast.success(isRTL ? `تم العثور على ${results.length} نتيجة` : `Found ${results.length} results`);
      } else {
        setPlaces([]);
        toast.error(isRTL ? "لم يتم العثور على نتائج" : "No results found");
      }
    });
  };

  const handleCategoryClick = (category) => {
    setSelectedCategory(category.id);
    searchPlaces(null, category.id);
  };

  const getPlaceDetails = (placeId) => {
    if (!placesService) return;

    placesService.getDetails(
      { placeId, fields: ['name', 'formatted_address', 'formatted_phone_number', 'opening_hours', 'website', 'rating', 'reviews'] },
      (place, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK) {
          if (onPlaceSelect) onPlaceSelect(place);
        }
      }
    );
  };

  const navigateToPlace = (place) => {
    const lat = place.geometry.location.lat();
    const lng = place.geometry.location.lng();
    
    // Open in Google Maps
    const url = `https://www.google.com/maps/dir/?api=1&origin=${currentLocation.lat},${currentLocation.lng}&destination=${lat},${lng}`;
    window.open(url, '_blank');
  };

  return (
    <Card className="border-2 border-blue-200">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Search className="w-6 h-6 text-blue-600" />
          {isRTL ? "البحث عن أماكن" : "Search Places"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search Input */}
        <div className="flex gap-2">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isRTL ? "ابحث عن مكان..." : "Search for a place..."}
            onKeyPress={(e) => e.key === 'Enter' && searchPlaces(searchQuery)}
            className="flex-1"
          />
          <Button 
            onClick={() => searchPlaces(searchQuery)}
            disabled={loading || !searchQuery.trim()}
            className="bg-blue-600"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          </Button>
        </div>

        {/* Category Buttons */}
        <div className="flex flex-wrap gap-2">
          {PLACE_CATEGORIES.map(cat => {
            const Icon = cat.icon;
            return (
              <Button
                key={cat.id}
                variant={selectedCategory === cat.id ? "default" : "outline"}
                size="sm"
                onClick={() => handleCategoryClick(cat)}
                className={`gap-1 ${selectedCategory === cat.id ? cat.color : ''}`}
                disabled={loading}
              >
                <Icon className="w-4 h-4" />
                {isRTL ? cat.name : cat.nameEn}
              </Button>
            );
          })}
        </div>

        {/* Results */}
        <AnimatePresence>
          {places.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="max-h-80 overflow-y-auto space-y-2"
            >
              {places.map((place, i) => (
                <motion.div
                  key={place.place_id}
                  initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-3 bg-gradient-to-br from-gray-50 to-blue-50 rounded-lg border hover:border-blue-300 cursor-pointer transition-all"
                  onClick={() => {
                    map.setCenter(place.geometry.location);
                    map.setZoom(17);
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 truncate">{place.name}</h4>
                      <p className="text-sm text-gray-600 truncate">{place.vicinity}</p>
                      
                      <div className="flex items-center gap-2 mt-1">
                        {place.rating && (
                          <Badge variant="secondary" className="gap-1">
                            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                            {place.rating}
                          </Badge>
                        )}
                        {place.opening_hours?.open_now !== undefined && (
                          <Badge variant={place.opening_hours.open_now ? "default" : "destructive"} className="gap-1">
                            <Clock className="w-3 h-3" />
                            {place.opening_hours.open_now 
                              ? (isRTL ? 'مفتوح' : 'Open') 
                              : (isRTL ? 'مغلق' : 'Closed')}
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigateToPlace(place);
                      }}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Navigation className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}