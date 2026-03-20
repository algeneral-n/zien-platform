import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  MapPin, Users, Car, Truck, User, Phone, Navigation,
  Battery, Clock, Target, RefreshCw, Search, Filter,
  AlertTriangle, CheckCircle, Circle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function EmployeeTrackingMap({ companyId, language = 'ar' }) {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [markers, setMarkers] = useState({});
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [filterRole, setFilterRole] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLive, setIsLive] = useState(true);

  const isRTL = language === 'ar';

  // جلب بيانات الموظفين المتتبعين
  const { data: employees = [], isLoading, refetch } = useQuery({
    queryKey: ['employee-tracking', companyId],
    queryFn: async () => {
      if (!companyId) return [];
      return await base44.entities.EmployeeTracking.filter({ company_id: companyId });
    },
    refetchInterval: isLive ? 10000 : false, // تحديث كل 10 ثواني
  });

  // تهيئة الخريطة
  useEffect(() => {
    if (!mapRef.current || !window.google?.maps) return;

    const mapInstance = new window.google.maps.Map(mapRef.current, {
      center: { lat: 25.2048, lng: 55.2708 }, // دبي كمركز افتراضي
      zoom: 12,
      styles: [
        { featureType: 'poi', stylers: [{ visibility: 'simplified' }] },
      ],
    });

    setMap(mapInstance);
  }, []);

  // تحديث العلامات على الخريطة
  useEffect(() => {
    if (!map || !employees.length) return;

    // مسح العلامات القديمة
    Object.values(markers).forEach(marker => marker.setMap(null));

    const newMarkers = {};
    const bounds = new window.google.maps.LatLngBounds();

    employees.forEach(emp => {
      if (!emp.current_location?.lat) return;

      const position = {
        lat: emp.current_location.lat,
        lng: emp.current_location.lng,
      };

      // أيقونة حسب الحالة
      const iconUrl = emp.status === 'online' || emp.status === 'on_duty'
        ? 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'
        : emp.status === 'break'
        ? 'http://maps.google.com/mapfiles/ms/icons/yellow-dot.png'
        : 'http://maps.google.com/mapfiles/ms/icons/red-dot.png';

      const marker = new window.google.maps.Marker({
        position,
        map,
        title: emp.employee_name,
        icon: iconUrl,
        animation: emp.status === 'on_duty' ? window.google.maps.Animation.BOUNCE : null,
      });

      marker.addListener('click', () => setSelectedEmployee(emp));

      newMarkers[emp.id] = marker;
      bounds.extend(position);
    });

    setMarkers(newMarkers);
    if (Object.keys(newMarkers).length > 0) {
      map.fitBounds(bounds);
    }
  }, [map, employees]);

  // تصفية الموظفين
  const filteredEmployees = employees.filter(emp => {
    const matchesRole = filterRole === 'all' || emp.employee_role === filterRole;
    const matchesSearch = emp.employee_name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesRole && matchesSearch;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'on_duty': return 'bg-blue-500';
      case 'break': return 'bg-yellow-500';
      case 'offline': return 'bg-gray-500';
      default: return 'bg-gray-400';
    }
  };

  const getStatusText = (status) => {
    const texts = {
      ar: {
        online: 'متصل',
        on_duty: 'في مهمة',
        break: 'استراحة',
        offline: 'غير متصل',
        unavailable: 'غير متاح',
      },
      en: {
        online: 'Online',
        on_duty: 'On Duty',
        break: 'On Break',
        offline: 'Offline',
        unavailable: 'Unavailable',
      },
    };
    return texts[language]?.[status] || status;
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'driver': return Car;
      case 'delivery': return Truck;
      case 'sales_rep': return User;
      default: return User;
    }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* الخريطة */}
      <div className="flex-1 relative">
        <Card className="h-[500px] lg:h-full overflow-hidden zien-card">
          <CardHeader className="absolute top-0 left-0 right-0 z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-cyan-500" />
                {language === 'ar' ? 'تتبع الموظفين' : 'Employee Tracking'}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge className={isLive ? 'bg-green-500' : 'bg-gray-500'}>
                  {isLive ? '🔴 مباشر' : 'متوقف'}
                </Badge>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsLive(!isLive)}
                >
                  {isLive ? 'إيقاف' : 'تشغيل'}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => refetch()}>
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <div ref={mapRef} className="w-full h-full" />
        </Card>
      </div>

      {/* قائمة الموظفين */}
      <Card className="w-full lg:w-80 zien-card">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between mb-2">
            <CardTitle className="text-base">
              {language === 'ar' ? 'الموظفين' : 'Employees'} ({filteredEmployees.length})
            </CardTitle>
          </div>
          <div className="space-y-2">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder={language === 'ar' ? 'بحث...' : 'Search...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="w-full p-2 rounded-lg border bg-white dark:bg-gray-800"
            >
              <option value="all">{language === 'ar' ? 'جميع الأدوار' : 'All Roles'}</option>
              <option value="driver">{language === 'ar' ? 'سائق' : 'Driver'}</option>
              <option value="sales_rep">{language === 'ar' ? 'مندوب مبيعات' : 'Sales Rep'}</option>
              <option value="delivery">{language === 'ar' ? 'توصيل' : 'Delivery'}</option>
              <option value="field_agent">{language === 'ar' ? 'وكيل ميداني' : 'Field Agent'}</option>
            </select>
          </div>
        </CardHeader>
        <CardContent className="max-h-[400px] overflow-y-auto space-y-2">
          {isLoading ? (
            <div className="text-center py-4 text-gray-500">
              {language === 'ar' ? 'جاري التحميل...' : 'Loading...'}
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              {language === 'ar' ? 'لا يوجد موظفين' : 'No employees found'}
            </div>
          ) : (
            filteredEmployees.map(emp => {
              const RoleIcon = getRoleIcon(emp.employee_role);
              return (
                <motion.div
                  key={emp.id}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => {
                    setSelectedEmployee(emp);
                    if (map && emp.current_location) {
                      map.panTo({ lat: emp.current_location.lat, lng: emp.current_location.lng });
                      map.setZoom(15);
                    }
                  }}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedEmployee?.id === emp.id
                      ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-900/30'
                      : 'border-gray-200 dark:border-gray-700 hover:border-cyan-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusColor(emp.status)}`}>
                      <RoleIcon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm truncate">{emp.employee_name}</div>
                      <div className="text-xs text-gray-500 flex items-center gap-1">
                        <Circle className={`w-2 h-2 ${getStatusColor(emp.status)}`} />
                        {getStatusText(emp.status)}
                      </div>
                    </div>
                    {emp.speed_kmh > 0 && (
                      <Badge variant="outline" className="text-xs">
                        {emp.speed_kmh} km/h
                      </Badge>
                    )}
                  </div>
                  {emp.current_task && (
                    <div className="mt-2 text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 p-2 rounded">
                      📋 {emp.current_task}
                    </div>
                  )}
                  {emp.battery_level && emp.battery_level < 20 && (
                    <div className="mt-1 text-xs text-red-500 flex items-center gap-1">
                      <Battery className="w-3 h-3" />
                      {language === 'ar' ? 'بطارية منخفضة' : 'Low battery'}: {emp.battery_level}%
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* تفاصيل الموظف المحدد */}
      <AnimatePresence>
        {selectedEmployee && (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="fixed bottom-4 right-4 left-4 lg:left-auto lg:w-80 z-50"
          >
            <Card className="zien-card shadow-2xl">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold">{selectedEmployee.employee_name}</h3>
                  <Button size="sm" variant="ghost" onClick={() => setSelectedEmployee(null)}>✕</Button>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-cyan-500" />
                    <span className="text-gray-600 dark:text-gray-400">
                      {selectedEmployee.current_location?.address || 'Unknown location'}
                    </span>
                  </div>
                  {selectedEmployee.destination && (
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-green-500" />
                      <span>{selectedEmployee.destination.address}</span>
                      {selectedEmployee.destination.eta && (
                        <Badge variant="outline">ETA: {selectedEmployee.destination.eta}</Badge>
                      )}
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-500">
                      {language === 'ar' ? 'آخر تحديث:' : 'Last update:'} {' '}
                      {selectedEmployee.last_updated 
                        ? new Date(selectedEmployee.last_updated).toLocaleTimeString()
                        : '-'}
                    </span>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Button size="sm" className="flex-1 bg-green-500 hover:bg-green-600">
                      <Phone className="w-4 h-4 ml-1" />
                      {language === 'ar' ? 'اتصال' : 'Call'}
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <Navigation className="w-4 h-4 ml-1" />
                      {language === 'ar' ? 'توجيه' : 'Navigate'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}