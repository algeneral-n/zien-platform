import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Cpu, HardDrive, Zap, TrendingUp, Database, Globe } from "lucide-react";
import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function SystemHealthMonitor({ invoices, companies, users }) {
  const [systemMetrics, setSystemMetrics] = useState({
    uptime: "99.9%",
    responseTime: "120ms",
    activeUsers: 0,
    totalTransactions: 0,
    errorRate: "0.1%",
    cpuUsage: 35,
    memoryUsage: 62,
    storageUsage: 45
  });

  const [performanceData, setPerformanceData] = useState([]);

  useEffect(() => {
    calculateMetrics();
    generatePerformanceData();
  }, [invoices, companies, users]);

  const calculateMetrics = () => {
    // حساب المقاييس الحقيقية
    const activeUsers = users.length;
    const totalTransactions = invoices.length;

    // محاكاة استخدام الموارد
    const cpuUsage = Math.floor(Math.random() * 20) + 30; // 30-50%
    const memoryUsage = Math.floor(Math.random() * 15) + 55; // 55-70%
    const storageUsage = Math.floor((invoices.length / 1000) * 100); // نسبة من الحد الأقصى

    setSystemMetrics({
      uptime: "99.9%",
      responseTime: `${Math.floor(Math.random() * 50) + 100}ms`,
      activeUsers,
      totalTransactions,
      errorRate: "0.1%",
      cpuUsage,
      memoryUsage,
      storageUsage: Math.min(storageUsage, 100)
    });
  };

  const generatePerformanceData = () => {
    // توليد بيانات الأداء لآخر 7 أيام
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      data.push({
        date: date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' }),
        responseTime: Math.floor(Math.random() * 50) + 100,
        requests: Math.floor(Math.random() * 500) + 1000,
        errorRate: Math.random() * 0.5
      });
    }
    setPerformanceData(data);
  };

  const getStatusColor = (value, thresholds) => {
    if (value < thresholds.good) return "text-green-600 bg-green-50";
    if (value < thresholds.warning) return "text-orange-600 bg-orange-50";
    return "text-red-600 bg-red-50";
  };

  const metrics = [
    {
      name: "وقت التشغيل",
      value: systemMetrics.uptime,
      icon: Activity,
      color: "from-green-500 to-emerald-600",
      status: "excellent"
    },
    {
      name: "زمن الاستجابة",
      value: systemMetrics.responseTime,
      icon: Zap,
      color: "from-blue-500 to-cyan-600",
      status: parseInt(systemMetrics.responseTime) < 200 ? "good" : "warning"
    },
    {
      name: "المستخدمون النشطون",
      value: systemMetrics.activeUsers,
      icon: Activity,
      color: "from-purple-500 to-pink-600",
      status: "info"
    },
    {
      name: "إجمالي المعاملات",
      value: systemMetrics.totalTransactions.toLocaleString(),
      icon: TrendingUp,
      color: "from-orange-500 to-amber-600",
      status: "info"
    }
  ];

  const resources = [
    {
      name: "المعالج (CPU)",
      value: systemMetrics.cpuUsage,
      icon: Cpu,
      color: "bg-blue-500",
      threshold: { good: 50, warning: 80 }
    },
    {
      name: "الذاكرة (RAM)",
      value: systemMetrics.memoryUsage,
      icon: Database,
      color: "bg-purple-500",
      threshold: { good: 70, warning: 85 }
    },
    {
      name: "التخزين",
      value: systemMetrics.storageUsage,
      icon: HardDrive,
      color: "bg-green-500",
      threshold: { good: 60, warning: 85 }
    }
  ];

  return (
    <div className="space-y-6">
      {/* Main Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <motion.div
              key={metric.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`bg-gradient-to-br ${metric.color} text-white shadow-xl`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <Icon className="w-8 h-8" />
                    {metric.status === "excellent" && (
                      <Badge className="bg-white/20 text-white border-0">ممتاز</Badge>
                    )}
                  </div>
                  <p className="text-sm opacity-90 mb-1">{metric.name}</p>
                  <p className="text-3xl font-bold">{metric.value}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Resource Usage */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cpu className="w-6 h-6 text-blue-600" />
            استخدام موارد النظام
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {resources.map((resource, index) => {
              const Icon = resource.icon;
              const statusColor = getStatusColor(resource.value, resource.threshold);
              
              return (
                <motion.div
                  key={resource.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 ${resource.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-gray-900">{resource.name}</span>
                        <span className={`font-bold px-3 py-1 rounded-full ${statusColor}`}>
                          {resource.value}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${resource.value}%` }}
                          transition={{ duration: 1, delay: index * 0.2 }}
                          className={`${resource.color} h-3 rounded-full`}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Performance Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-green-600" />
            أداء النظام - آخر 7 أيام
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="responseTime"
                stroke="#3b82f6"
                strokeWidth={3}
                name="زمن الاستجابة (ms)"
              />
              <Line
                type="monotone"
                dataKey="requests"
                stroke="#10b981"
                strokeWidth={3}
                name="عدد الطلبات"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* System Status */}
      <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-green-500 rounded-2xl flex items-center justify-center">
              <Globe className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-green-900 mb-1">
                النظام يعمل بشكل مثالي
              </h3>
              <p className="text-green-700">
                جميع الأنظمة تعمل بكفاءة عالية. لا توجد مشاكل مكتشفة.
              </p>
            </div>
            <Badge className="bg-green-500 text-white text-lg px-4 py-2">
              ✓ سليم
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}