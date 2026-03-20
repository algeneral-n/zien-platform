import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, Shield, TrendingDown, Activity, Zap, Filter, Archive } from "lucide-react";
import { motion } from "framer-motion";

export default function NotificationCenter({ alerts = [] }) {
  const [activeTab, setActiveTab] = useState("all");
  const [showArchived, setShowArchived] = useState(false);

  const filterAlerts = (type) => {
    if (type === "all") return alerts;
    return alerts.filter(alert => alert.type === type);
  };

  const categoryCounts = {
    all: alerts.length,
    security: alerts.filter(a => a.type === 'security').length,
    financial: alerts.filter(a => a.type === 'financial').length,
    performance: alerts.filter(a => a.type === 'performance').length,
    system: alerts.filter(a => a.type === 'system').length
  };

  const criticalCount = alerts.filter(a => a.severity === 'critical').length;
  const highCount = alerts.filter(a => a.severity === 'high').length;

  return (
    <Card className="bg-white/80 backdrop-blur-xl border-orange-100 shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-6 h-6 text-orange-600" />
            مركز الإشعارات
          </CardTitle>
          <div className="flex items-center gap-2">
            {criticalCount > 0 && (
              <Badge className="bg-red-600 text-white">
                {criticalCount} حرج
              </Badge>
            )}
            {highCount > 0 && (
              <Badge className="bg-orange-600 text-white">
                {highCount} عالي
              </Badge>
            )}
            <Button variant="outline" size="sm" onClick={() => setShowArchived(!showArchived)}>
              <Archive className="w-4 h-4 ml-1" />
              {showArchived ? 'إخفاء المؤرشف' : 'عرض المؤرشف'}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-5 w-full mb-6">
            <TabsTrigger value="all">
              الكل ({categoryCounts.all})
            </TabsTrigger>
            <TabsTrigger value="security">
              <Shield className="w-4 h-4 ml-1" />
              أمان ({categoryCounts.security})
            </TabsTrigger>
            <TabsTrigger value="financial">
              <TrendingDown className="w-4 h-4 ml-1" />
              مالي ({categoryCounts.financial})
            </TabsTrigger>
            <TabsTrigger value="performance">
              <Activity className="w-4 h-4 ml-1" />
              أداء ({categoryCounts.performance})
            </TabsTrigger>
            <TabsTrigger value="system">
              <Zap className="w-4 h-4 ml-1" />
              نظام ({categoryCounts.system})
            </TabsTrigger>
          </TabsList>

          {['all', 'security', 'financial', 'performance', 'system'].map(tabValue => (
            <TabsContent key={tabValue} value={tabValue}>
              <div className="space-y-3">
                {filterAlerts(tabValue).length === 0 ? (
                  <div className="text-center py-10 text-gray-500">
                    <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>لا توجد إشعارات في هذه الفئة</p>
                  </div>
                ) : (
                  filterAlerts(tabValue).map((alert, index) => (
                    <motion.div
                      key={alert.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-4 bg-gradient-to-r from-gray-50 to-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 mb-1">{alert.title}</h4>
                          <p className="text-sm text-gray-600 mb-2">{alert.description}</p>
                          <div className="flex items-center gap-2">
                            <Badge className={
                              alert.severity === 'critical' ? 'bg-red-100 text-red-700' :
                              alert.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                              'bg-blue-100 text-blue-700'
                            }>
                              {alert.severity}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              {new Date(alert.createdAt).toLocaleTimeString('ar-SA')}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}