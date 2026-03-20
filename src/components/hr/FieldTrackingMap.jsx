import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Navigation, Car, Clock, User } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function FieldTrackingMap({ companyId }) {
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const { data: fieldTracking = [] } = useQuery({
    queryKey: ['field_tracking', companyId],
    queryFn: () => base44.entities.FieldTracking.filter({ company_id: companyId }, '-timestamp', 100),
    enabled: !!companyId,
    refetchInterval: 30000 // تحديث كل 30 ثانية
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees', companyId],
    queryFn: () => base44.entities.Employee.filter({ 
      company_id: companyId,
      department: 'مبيعات'
    }),
    enabled: !!companyId
  });

  // تجميع المواقع حسب الموظف
  const employeeLocations = fieldTracking.reduce((acc, track) => {
    if (!acc[track.employee_id]) {
      acc[track.employee_id] = [];
    }
    acc[track.employee_id].push(track);
    return acc;
  }, {});

  // الحصول على آخر موقع لكل موظف
  const latestLocations = Object.keys(employeeLocations).map(empId => {
    const locations = employeeLocations[empId];
    return locations[0]; // أول موقع (الأحدث)
  });

  const trackLocationMutation = useMutation({
    mutationFn: async ({ employeeId, location }) => {
      return await base44.entities.FieldTracking.create({
        company_id: companyId,
        employee_id: employeeId,
        location: location,
        timestamp: new Date().toISOString(),
        status: "moving"
      });
    }
  });

  useEffect(() => {
    // طلب تتبع الموقع للمندوب الحالي
    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          // يمكن هنا إرسال الموقع للسيرفر
          console.log('Current position:', position.coords);
        },
        (error) => console.error('Geolocation error:', error),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );

      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  const center = latestLocations.length > 0 && latestLocations[0].location
    ? [latestLocations[0].location.latitude, latestLocations[0].location.longitude]
    : [25.2048, 55.2708]; // Dubai default

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Navigation className="w-5 h-5" />
            تتبع المناديب والسيارات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            {latestLocations.map(track => {
              const statusColors = {
                moving: "bg-green-100 text-green-800",
                stopped: "bg-red-100 text-red-800",
                idle: "bg-yellow-100 text-yellow-800",
                on_visit: "bg-blue-100 text-blue-800"
              };

              return (
                <Card key={track.id} className="hover:shadow-lg transition-all cursor-pointer"
                  onClick={() => setSelectedEmployee(track.employee_id)}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <User className="w-4 h-4 text-gray-600" />
                      <span className="font-semibold text-sm">{track.employee_name}</span>
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-1 text-gray-600">
                        <Car className="w-3 h-3" />
                        <span>{track.vehicle_number || '-'}</span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-600">
                        <MapPin className="w-3 h-3" />
                        <span className="truncate">{track.location?.address || 'غير معروف'}</span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-600">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(track.timestamp).toLocaleTimeString('ar-SA')}</span>
                      </div>
                      <Badge className={statusColors[track.status] || "bg-gray-100"}>
                        {track.status === 'moving' ? 'يتحرك' :
                         track.status === 'stopped' ? 'متوقف' :
                         track.status === 'idle' ? 'خامل' :
                         track.status === 'on_visit' ? 'في زيارة' : track.status}
                      </Badge>
                      {track.speed && (
                        <p className="text-gray-600">السرعة: {track.speed} كم/س</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="h-[500px] rounded-lg overflow-hidden border">
            <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap contributors'
              />
              {latestLocations.map(track => {
                if (!track.location) return null;
                
                return (
                  <Marker
                    key={track.id}
                    position={[track.location.latitude, track.location.longitude]}
                  >
                    <Popup>
                      <div className="p-2">
                        <p className="font-bold">{track.employee_name}</p>
                        <p className="text-sm">{track.location.address}</p>
                        <p className="text-xs text-gray-600">
                          {new Date(track.timestamp).toLocaleString('ar-SA')}
                        </p>
                        {track.visit_client_name && (
                          <p className="text-sm text-blue-600 mt-1">
                            زيارة: {track.visit_client_name}
                          </p>
                        )}
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}