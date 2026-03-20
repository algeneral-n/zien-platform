import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Shield, Eye, CheckCircle, XCircle, Clock, AlertOctagon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function SecurityAlerts({ companyId }) {
  const [filter, setFilter] = useState("all");
  const queryClient = useQueryClient();

  const { data: alerts = [] } = useQuery({
    queryKey: ['security_alerts', companyId, filter],
    queryFn: async () => {
      const query = { company_id: companyId };
      if (filter !== 'all') {
        query.severity = filter;
      }
      return base44.entities.RARELog.filter(query, '-created_date', 100);
    },
    refetchInterval: 5000 // Refresh every 5 seconds
  });

  const acknowledgeMutation = useMutation({
    mutationFn: (alertId) => 
      base44.entities.RARELog.update(alertId, { 
        status: 'acknowledged',
        acknowledged_at: new Date().toISOString()
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(['security_alerts']);
      toast.success("تم الإقرار بالتنبيه");
    }
  });

  const resolveMutation = useMutation({
    mutationFn: (alertId) => 
      base44.entities.RARELog.update(alertId, { 
        status: 'resolved',
        resolved_at: new Date().toISOString()
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(['security_alerts']);
      toast.success("تم حل التنبيه");
    }
  });

  const severityConfig = {
    critical: { 
      color: 'bg-red-100 text-red-700 border-red-300', 
      icon: AlertOctagon,
      label: 'حرج'
    },
    high: { 
      color: 'bg-orange-100 text-orange-700 border-orange-300', 
      icon: AlertTriangle,
      label: 'مرتفع'
    },
    medium: { 
      color: 'bg-yellow-100 text-yellow-700 border-yellow-300', 
      icon: AlertTriangle,
      label: 'متوسط'
    },
    low: { 
      color: 'bg-blue-100 text-blue-700 border-blue-300', 
      icon: Shield,
      label: 'منخفض'
    }
  };

  const suspiciousPatterns = [
    "محاولات دخول متكررة فاشلة",
    "تغييرات غير مصرح بها في الصلاحيات",
    "نشاط غير طبيعي في ساعات متأخرة",
    "محاولة الوصول إلى بيانات حساسة",
    "تصدير كميات كبيرة من البيانات"
  ];

  const criticalEvents = alerts.filter(a => a.severity === 'critical' && a.status === 'pending');
  const unacknowledged = alerts.filter(a => a.status === 'pending');

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-red-50 to-orange-50 border-red-200">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-red-600" />
              التنبيهات الأمنية المتقدمة
            </div>
            {criticalEvents.length > 0 && (
              <Badge className="bg-red-600 text-white animate-pulse">
                {criticalEvents.length} تنبيه حرج!
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="bg-red-100 border-red-300">
              <CardContent className="p-4 text-center">
                <AlertOctagon className="w-8 h-8 text-red-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-red-700">{criticalEvents.length}</p>
                <p className="text-sm text-red-600">تنبيهات حرجة</p>
              </CardContent>
            </Card>
            <Card className="bg-orange-100 border-orange-300">
              <CardContent className="p-4 text-center">
                <AlertTriangle className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-orange-700">{unacknowledged.length}</p>
                <p className="text-sm text-orange-600">غير مُقرّ بها</p>
              </CardContent>
            </Card>
            <Card className="bg-green-100 border-green-300">
              <CardContent className="p-4 text-center">
                <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-green-700">
                  {alerts.filter(a => a.status === 'resolved').length}
                </p>
                <p className="text-sm text-green-600">محلولة</p>
              </CardContent>
            </Card>
            <Card className="bg-blue-100 border-blue-300">
              <CardContent className="p-4 text-center">
                <Eye className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-blue-700">{alerts.length}</p>
                <p className="text-sm text-blue-600">إجمالي التنبيهات</p>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex gap-2 mb-6">
            {['all', 'critical', 'high', 'medium', 'low'].map(severity => (
              <Button
                key={severity}
                onClick={() => setFilter(severity)}
                variant={filter === severity ? "default" : "outline"}
                size="sm"
                className={filter === severity ? "bg-red-600" : ""}
              >
                {severity === 'all' ? 'الكل' : severityConfig[severity]?.label}
              </Button>
            ))}
          </div>

          {/* Suspicious Patterns */}
          <Card className="mb-6 bg-yellow-50 border-yellow-300">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                أنماط مشبوهة تُراقب
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {suspiciousPatterns.map((pattern, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 rounded-full bg-yellow-600" />
                    <span>{pattern}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      {/* Alerts List */}
      <div className="space-y-3">
        <AnimatePresence>
          {alerts.map((alert, index) => {
            const config = severityConfig[alert.severity || 'medium'];
            const Icon = config.icon;
            
            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={`${config.color} border-2`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <Icon className="w-6 h-6 mt-1 flex-shrink-0" />
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-bold text-lg">{alert.event_type || 'نشاط مشبوه'}</h4>
                            <p className="text-sm opacity-90">{alert.description || 'تم اكتشاف نشاط غير طبيعي'}</p>
                          </div>
                          <Badge variant="outline">
                            <Clock className="w-3 h-3 mr-1" />
                            {new Date(alert.created_date).toLocaleTimeString('ar-SA')}
                          </Badge>
                        </div>
                        
                        {alert.metadata && (
                          <div className="bg-white/50 rounded p-2 text-xs mb-3">
                            <pre className="whitespace-pre-wrap">
                              {JSON.stringify(alert.metadata, null, 2)}
                            </pre>
                          </div>
                        )}

                        <div className="flex gap-2">
                          {alert.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => acknowledgeMutation.mutate(alert.id)}
                                variant="outline"
                                className="bg-white"
                              >
                                <Eye className="w-4 h-4 ml-1" />
                                إقرار
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => resolveMutation.mutate(alert.id)}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                <CheckCircle className="w-4 h-4 ml-1" />
                                حل
                              </Button>
                            </>
                          )}
                          {alert.status === 'acknowledged' && (
                            <Button
                              size="sm"
                              onClick={() => resolveMutation.mutate(alert.id)}
                              className="bg-green-600 hover:bg-green-700 text-white"
                            >
                              <CheckCircle className="w-4 h-4 ml-1" />
                              حل
                            </Button>
                          )}
                          {alert.status === 'resolved' && (
                            <Badge className="bg-green-100 text-green-700">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              تم الحل
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {alerts.length === 0 && (
          <Card className="border-2 border-dashed border-green-300 bg-green-50">
            <CardContent className="py-20 text-center">
              <Shield className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-green-900 mb-2">
                ✅ لا توجد تنبيهات أمنية
              </h3>
              <p className="text-green-700">النظام آمن ويعمل بشكل طبيعي</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}