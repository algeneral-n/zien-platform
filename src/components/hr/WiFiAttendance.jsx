import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wifi, Clock, MapPin, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function WiFiAttendance({ companyId, employeeId }) {
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [connectionInfo, setConnectionInfo] = useState(null);

  const { data: wifiLogs = [] } = useQuery({
    queryKey: ['wifi_logs', companyId, employeeId],
    queryFn: () => base44.entities.WiFiLog.filter({
      company_id: companyId,
      employee_id: employeeId
    }, '-connect_time', 10),
    enabled: !!companyId && !!employeeId
  });

  const createLogMutation = useMutation({
    mutationFn: async (logData) => {
      return await base44.entities.WiFiLog.create(logData);
    },
    onSuccess: () => {
      toast.success("تم تسجيل اتصال WiFi");
    }
  });

  useEffect(() => {
    // محاكاة اكتشاف اتصال WiFi
    const checkWiFiConnection = () => {
      if ('connection' in navigator) {
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (connection) {
          setConnectionStatus('connected');
          
          // تسجيل الاتصال
          const now = new Date();
          const logData = {
            company_id: companyId,
            employee_id: employeeId,
            wifi_name: "Company WiFi",
            connect_time: now.toISOString(),
            device_name: navigator.userAgent.split('(')[1]?.split(')')[0] || 'Unknown',
            location: {
              department: "Office",
              floor: "1",
              building: "Main"
            }
          };
          
          setConnectionInfo(logData);
          
          // إنشاء سجل حضور تلقائي
          base44.entities.Attendance.create({
            company_id: companyId,
            employee_id: employeeId,
            date: now.toISOString().split('T')[0],
            check_in: now.toTimeString().split(' ')[0],
            status: "حاضر",
            location: "مكتب - WiFi"
          }).then(() => {
            createLogMutation.mutate(logData);
          });
        }
      }
    };

    if (companyId && employeeId) {
      checkWiFiConnection();
    }
  }, [companyId, employeeId]);

  const todayLogs = wifiLogs.filter(log => {
    const today = new Date().toISOString().split('T')[0];
    return log.connect_time?.startsWith(today);
  });

  const totalMinutesToday = todayLogs.reduce((sum, log) => sum + (log.duration_minutes || 0), 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wifi className="w-5 h-5" />
          تتبع WiFi التلقائي
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${connectionStatus === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
            <div>
              <p className="font-semibold">حالة الاتصال</p>
              <p className="text-sm text-gray-600">
                {connectionStatus === 'connected' ? 'متصل بشبكة الشركة' : 'غير متصل'}
              </p>
            </div>
          </div>
          <Badge className={connectionStatus === 'connected' ? 'bg-green-600' : 'bg-gray-400'}>
            {connectionStatus === 'connected' ? 'نشط' : 'غير نشط'}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-purple-50 rounded-lg p-4">
            <Clock className="w-5 h-5 text-purple-600 mb-2" />
            <p className="text-sm text-gray-600">الوقت اليوم</p>
            <p className="text-2xl font-bold text-purple-600">{totalMinutesToday} دقيقة</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <MapPin className="w-5 h-5 text-green-600 mb-2" />
            <p className="text-sm text-gray-600">الاتصالات اليوم</p>
            <p className="text-2xl font-bold text-green-600">{todayLogs.length}</p>
          </div>
        </div>

        {connectionInfo && (
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-blue-600" />
              <p className="font-semibold text-blue-900">معلومات الاتصال الحالي</p>
            </div>
            <div className="space-y-1 text-sm text-blue-800">
              <p>الشبكة: {connectionInfo.wifi_name}</p>
              <p>الجهاز: {connectionInfo.device_name}</p>
              <p>الموقع: {connectionInfo.location?.department} - الطابق {connectionInfo.location?.floor}</p>
            </div>
          </div>
        )}

        <div className="border-t pt-4">
          <h4 className="font-semibold mb-3">سجل الاتصالات الأخيرة</h4>
          <div className="space-y-2">
            {todayLogs.slice(0, 5).map((log, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div className="flex items-center gap-2">
                  <Wifi className="w-4 h-4 text-blue-600" />
                  <span className="text-sm">{new Date(log.connect_time).toLocaleTimeString('ar-SA')}</span>
                </div>
                <span className="text-xs text-gray-600">{log.duration_minutes || 0} دقيقة</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}