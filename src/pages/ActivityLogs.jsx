import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Activity, Users, TrendingUp, Shield, Download, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import ActivityFeed from "../components/activity/ActivityFeed";

export default function ActivityLogsPage() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    todayActivities: 0,
    activeUsers: 0,
    totalActions: 0,
    criticalActions: 0
  });

  useEffect(() => {
    loadUser();
    loadStats();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const loadStats = async () => {
    try {
      const allLogs = await base44.entities.ActivityLog.list('-created_date', 1000);
      
      const today = new Date().toDateString();
      const todayLogs = allLogs.filter(log => 
        new Date(log.created_date).toDateString() === today
      );

      const uniqueUsers = new Set(allLogs.map(log => log.user_email));

      const criticalActions = allLogs.filter(log => 
        ['delete', 'system_action', 'reject'].includes(log.action_type)
      );

      setStats({
        todayActivities: todayLogs.length,
        activeUsers: uniqueUsers.size,
        totalActions: allLogs.length,
        criticalActions: criticalActions.length
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const handleExport = async () => {
    try {
      const logs = await base44.entities.ActivityLog.list('-created_date', 5000);
      
      const csv = [
        ['التاريخ', 'المستخدم', 'الإجراء', 'الوصف', 'الحالة'].join(','),
        ...logs.map(log => [
          new Date(log.created_date).toLocaleString('ar-SA'),
          log.user_name,
          log.action_type,
          log.description,
          log.status
        ].join(','))
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `activity-logs-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
    } catch (error) {
      console.error("Error exporting logs:", error);
    }
  };

  const statCards = [
    {
      title: "نشاطات اليوم",
      value: stats.todayActivities,
      icon: Activity,
      color: "from-blue-500 to-cyan-600",
      textColor: "text-blue-600"
    },
    {
      title: "المستخدمون النشطون",
      value: stats.activeUsers,
      icon: Users,
      color: "from-green-500 to-emerald-600",
      textColor: "text-green-600"
    },
    {
      title: "إجمالي الإجراءات",
      value: stats.totalActions,
      icon: TrendingUp,
      color: "from-purple-500 to-pink-600",
      textColor: "text-purple-600"
    },
    {
      title: "إجراءات حرجة",
      value: stats.criticalActions,
      icon: Shield,
      color: "from-orange-500 to-red-600",
      textColor: "text-orange-600"
    }
  ];

  // Check if user is admin
  if (user && user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">غير مصرح</h3>
            <p className="text-gray-600">هذه الصفحة متاحة للمدراء فقط</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">سجل النشاطات</h1>
          <p className="text-gray-600 mt-1">تتبع جميع إجراءات المستخدمين في النظام</p>
        </div>
        <Button
          onClick={handleExport}
          className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700"
        >
          <Download className="w-5 h-5 ml-2" />
          تصدير CSV
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="bg-white border-blue-200 hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className={`text-3xl font-bold ${stat.textColor}`}>
                    {stat.value.toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Activity Feed */}
      <ActivityFeed limit={100} showFilters={true} />
    </div>
  );
}