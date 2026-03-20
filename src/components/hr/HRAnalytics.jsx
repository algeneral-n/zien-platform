import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp, Users, DollarSign, Calendar } from "lucide-react";

export default function HRAnalytics({ companyId, employees, attendance, salaries }) {
  // Department distribution
  const deptData = {};
  employees.forEach(emp => {
    deptData[emp.department] = (deptData[emp.department] || 0) + 1;
  });
  
  const departmentChart = Object.keys(deptData).map(dept => ({
    name: dept,
    count: deptData[dept]
  }));

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

  // Salary trend (last 6 months)
  const salaryTrend = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - i));
    const month = date.toISOString().slice(0, 7);
    const monthSalaries = salaries.filter(s => s.month === month && s.status === "مدفوع");
    
    return {
      month: date.toLocaleDateString('ar-SA', { month: 'short' }),
      amount: monthSalaries.reduce((sum, s) => sum + (s.net_salary || 0), 0)
    };
  });

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-6">
            <Users className="w-10 h-10 text-blue-600 mb-3" />
            <p className="text-sm text-gray-600 mb-1">متوسط عمر الموظفين</p>
            <p className="text-3xl font-bold text-blue-600">
              {employees.length > 0 ? (
                Math.floor(
                  employees.reduce((sum, emp) => {
                    const years = (new Date() - new Date(emp.hire_date)) / (365 * 24 * 60 * 60 * 1000);
                    return sum + years;
                  }, 0) / employees.length
                )
              ) : 0} سنة
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-6">
            <DollarSign className="w-10 h-10 text-green-600 mb-3" />
            <p className="text-sm text-gray-600 mb-1">متوسط الراتب</p>
            <p className="text-3xl font-bold text-green-600">
              {employees.length > 0 
                ? Math.floor(employees.reduce((sum, e) => sum + (e.salary || 0), 0) / employees.length).toLocaleString()
                : 0} AED
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-6">
            <Calendar className="w-10 h-10 text-purple-600 mb-3" />
            <p className="text-sm text-gray-600 mb-1">معدل الحضور</p>
            <p className="text-3xl font-bold text-purple-600">
              {attendance.length > 0
                ? Math.floor((attendance.filter(a => a.status === "حاضر").length / attendance.length) * 100)
                : 0}%
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
          <CardContent className="p-6">
            <TrendingUp className="w-10 h-10 text-orange-600 mb-3" />
            <p className="text-sm text-gray-600 mb-1">معدل الدوران</p>
            <p className="text-3xl font-bold text-orange-600">2.5%</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>توزيع الموظفين حسب القسم</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={departmentChart}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {departmentChart.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>اتجاه الرواتب (6 أشهر)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salaryTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} name="إجمالي الرواتب" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}