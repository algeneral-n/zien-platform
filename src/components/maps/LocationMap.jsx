import React, { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin, Navigation, Search } from "lucide-react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix Leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function LocationMarker({ position, label }) {
  return position ? (
    <Marker position={position}>
      <Popup>{label}</Popup>
    </Marker>
  ) : null;
}

function ChangeView({ center, zoom }) {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}

export default function LocationMap({ 
  defaultCenter = [25.2048, 55.2708], // Dubai
  defaultZoom = 12,
  markers = [],
  onLocationSelect
}) {
  const [center, setCenter] = useState(defaultCenter);
  const [zoom, setZoom] = useState(defaultZoom);
  const [searchQuery, setSearchQuery] = useState("");
  const [userLocation, setUserLocation] = useState(null);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = [position.coords.latitude, position.coords.longitude];
          setUserLocation(location);
          setCenter(location);
          setZoom(15);
          if (onLocationSelect) {
            onLocationSelect(location);
          }
        },
        (error) => {
          console.error("Error getting location:", error);
          alert("تعذر الحصول على موقعك الحالي");
        }
      );
    } else {
      alert("المتصفح لا يدعم تحديد الموقع الجغرافي");
    }
  };

  const searchLocation = async () => {
    if (!searchQuery.trim()) return;

    try {
      // Using Nominatim for geocoding
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`
      );
      const data = await response.json();

      if (data && data.length > 0) {
        const location = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
        setCenter(location);
        setZoom(14);
        if (onLocationSelect) {
          onLocationSelect(location);
        }
      } else {
        alert("لم يتم العثور على الموقع");
      }
    } catch (error) {
      console.error("Error searching location:", error);
      alert("حدث خطأ في البحث");
    }
  };

  return (
    <Card className="overflow-hidden shadow-lg">
      <CardHeader className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white">
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          الخريطة التفاعلية
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {/* Search Bar */}
        <div className="p-4 bg-white border-b flex gap-2">
          <Input
            placeholder="ابحث عن موقع... (مثال: دبي مول، برج خليفة)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && searchLocation()}
            className="flex-1"
          />
          <Button onClick={searchLocation} size="icon">
            <Search className="w-4 h-4" />
          </Button>
          <Button onClick={getUserLocation} size="icon" variant="outline">
            <Navigation className="w-4 h-4" />
          </Button>
        </div>

        {/* Map */}
        <div className="h-[400px] sm:h-[500px] w-full">
          <MapContainer
            center={center}
            zoom={zoom}
            style={{ height: '100%', width: '100%' }}
          >
            <ChangeView center={center} zoom={zoom} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* User Location */}
            {userLocation && (
              <LocationMarker position={userLocation} label="موقعك الحالي" />
            )}

            {/* Custom Markers */}
            {markers.map((marker, idx) => (
              <LocationMarker
                key={idx}
                position={marker.position}
                label={marker.label}
              />
            ))}
          </MapContainer>
        </div>

        {/* Info */}
        <div className="p-4 bg-gray-50 text-sm text-gray-600">
          <p>📍 استخدم البحث أو الضغط على زر الموقع لتحديد موقعك الحالي</p>
          <p className="mt-1">🗺️ يمكنك التكبير والتصغير باستخدام الماوس أو الأزرار</p>
        </div>
      </CardContent>
    </Card>
  );
}