import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from "recharts";
import { TrendingUp, Users, Calendar, DollarSign, Award, Download, Filter, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export default function HRAnalyticsDashboard({ employees = [], attendance = [], salaries = [], reviews = [] }) {
  const [timeRange, setTimeRange] = useState("month");
  const [selectedDepartment, setSelectedDepartment] = useState("all");

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  // Demographics Data
  const demographicsData = useMemo(() => {
    const departments = {};
    const genders = { male: 0, female: 0 };
    const ageGroups = { '20-30': 0, '31-40': 0, '41-50': 0, '51+': 0 };

    employees.forEach(emp => {
      if (emp.department) {
        departments[emp.department] = (departments[emp.department] || 0) + 1;
      }
      if (emp.gender) genders[emp.gender]++;
      
      const age = emp.age || 30;
      if (age <= 30) ageGroups['20-30']++;
      else if (age <= 40) ageGroups['31-40']++;
      else if (age <= 50) ageGroups['41-50']++;
      else ageGroups['51+']++;
    });

    return {
      departments: Object.entries(departments).map(([name, value]) => ({ name, value })),
      genders: Object.entries(genders).map(([name, value]) => ({ name, value })),
      ageGroups: Object.entries(ageGroups).map(([name, value]) => ({ name, value }))
    };
  }, [employees]);

  // Performance Data
  const performanceData = useMemo(() => {
    const avgRatings = {};
    reviews.forEach(rev => {
      const empId = rev.employee_id;
      const emp = employees.find(e => e.id === empId);
      const dept = emp?.department || 'Other';
      
      if (!avgRatings[dept]) avgRatings[dept] = { sum: 0, count: 0 };
      avgRatings[dept].sum += rev.overall_rating || 0;
      avgRatings[dept].count++;
    });

    return Object.entries(avgRatings).map(([name, data]) => ({
      name,
      rating: (data.sum / data.count).toFixed(2)
    }));
  }, [reviews, employees]);

  // Attendance Trends
  const attendanceTrends = useMemo(() => {
    const monthlyData = {};
    attendance.forEach(att => {
      const month = new Date(att.date).toLocaleString('default', { month: 'short' });
      if (!monthlyData[month]) monthlyData[month] = { present: 0, absent: 0 };
      
      if (att.status === 'حاضر') monthlyData[month].present++;
      else monthlyData[month].absent++;
    });

    return Object.entries(monthlyData).map(([name, data]) => ({
      name,
      present: data.present,
      absent: data.absent,
      rate: ((data.present / (data.present + data.absent)) * 100).toFixed(1)
    }));
  }, [attendance]);

  // Salary Distribution
  const salaryDistribution = useMemo(() => {
    const ranges = { '0-5k': 0, '5k-10k': 0, '10k-15k': 0, '15k+': 0 };
    
    salaries.forEach(sal => {
      const amount = sal.net_salary || 0;
      if (amount < 5000) ranges['0-5k']++;
      else if (amount < 10000) ranges['5k-10k']++;
      else if (amount < 15000) ranges['10k-15k']++;
      else ranges['15k+']++;
    });

    return Object.entries(ranges).map(([name, value]) => ({ name, value }));
  }, [salaries]);

  // Export Report
  const exportReport = () => {
    const reportData = {
      demographics: demographicsData,
      performance: performanceData,
      attendance: attendanceTrends,
      salary: salaryDistribution,
      generatedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hr-analytics-${Date.now()}.json`;
    a.click();
    toast.success('تم تصدير التقرير بنجاح');
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">أسبوع</SelectItem>
                  <SelectItem value="month">شهر</SelectItem>
                  <SelectItem value="quarter">ربع سنوي</SelectItem>
                  <SelectItem value="year">سنة</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الأقسام</SelectItem>
                  {demographicsData.departments.map(dept => (
                    <SelectItem key={dept.name} value={dept.name}>{dept.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={exportReport}>
                <Download className="w-4 h-4 ml-2" />
                تصدير
              </Button>
              <Button variant="outline" size="sm">
                <RefreshCw className="w-4 h-4 ml-2" />
                تحديث
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Analytics Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="demographics">التركيبة</TabsTrigger>
          <TabsTrigger value="performance">الأداء</TabsTrigger>
          <TabsTrigger value="attendance">الحضور</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
                <CardContent className="p-6">
                  <Users className="w-8 h-8 mb-2 opacity-80" />
                  <p className="text-sm opacity-90">إجمالي الموظفين</p>
                  <p className="text-3xl font-bold">{employees.length}</p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
                <CardContent className="p-6">
                  <TrendingUp className="w-8 h-8 mb-2 opacity-80" />
                  <p className="text-sm opacity-90">معدل الحضور</p>
                  <p className="text-3xl font-bold">
                    {attendanceTrends[0]?.rate || 0}%
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
                <CardContent className="p-6">
                  <Award className="w-8 h-8 mb-2 opacity-80" />
                  <p className="text-sm opacity-90">متوسط الأداء</p>
                  <p className="text-3xl font-bold">
                    {performanceData.length > 0 
                      ? (performanceData.reduce((sum, p) => sum + parseFloat(p.rating), 0) / performanceData.length).toFixed(1)
                      : 'N/A'}
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
                <CardContent className="p-6">
                  <DollarSign className="w-8 h-8 mb-2 opacity-80" />
                  <p className="text-sm opacity-90">متوسط الراتب</p>
                  <p className="text-3xl font-bold">
                    {salaries.length > 0
                      ? `${(salaries.reduce((sum, s) => sum + (s.net_salary || 0), 0) / salaries.length / 1000).toFixed(1)}K`
                      : 'N/A'}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>اتجاهات الحضور الشهرية</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={attendanceTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="present" stroke="#10b981" name="حاضر" strokeWidth={2} />
                    <Line type="monotone" dataKey="absent" stroke="#ef4444" name="غائب" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>توزيع الرواتب</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={salaryDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {salaryDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Demographics Tab */}
        <TabsContent value="demographics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>التوزيع حسب القسم</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={demographicsData.departments}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>التوزيع العمري</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={demographicsData.ageGroups}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>تقييم الأداء حسب القسم</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 5]} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="rating" fill="#8b5cf6" name="متوسط التقييم" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>تحليل الحضور الشهري</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={attendanceTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="present" stroke="#10b981" strokeWidth={2} name="حاضر" />
                  <Line yAxisId="left" type="monotone" dataKey="absent" stroke="#ef4444" strokeWidth={2} name="غائب" />
                  <Line yAxisId="right" type="monotone" dataKey="rate" stroke="#3b82f6" strokeWidth={2} name="معدل الحضور %" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}