import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, TrendingDown, DollarSign, Calendar, 
  Download, Filter, BarChart3, PieChart, LineChart as LineChartIcon,
  Target, Users, Building2
} from "lucide-react";
import { 
  LineChart, Line, BarChart, Bar, PieChart as RechartsPie, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart 
} from "recharts";
import { motion } from "framer-motion";

export default function AdvancedAnalytics({ invoices, payments, expenses, companies }) {
  const [dateRange, setDateRange] = useState("thisMonth");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("all");
  const [chartType, setChartType] = useState("line");

  // Filter data by date range
  const getFilteredData = () => {
    let filtered = { invoices, payments, expenses };
    
    if (dateRange === "custom" && startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      filtered.invoices = invoices.filter(i => {
        const date = new Date(i.issue_date);
        return date >= start && date <= end;
      });
      
      filtered.payments = payments.filter(p => {
        const date = new Date(p.payment_date);
        return date >= start && date <= end;
      });
      
      filtered.expenses = expenses.filter(e => {
        const date = new Date(e.expense_date);
        return date >= start && date <= end;
      });
    } else if (dateRange !== "all") {
      const now = new Date();
      let startDate = new Date();
      
      switch(dateRange) {
        case "thisMonth":
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case "lastMonth":
          startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          const endDate = new Date(now.getFullYear(), now.getMonth(), 0);
          filtered.invoices = invoices.filter(i => new Date(i.issue_date) >= startDate && new Date(i.issue_date) <= endDate);
          filtered.payments = payments.filter(p => new Date(p.payment_date) >= startDate && new Date(p.payment_date) <= endDate);
          filtered.expenses = expenses.filter(e => new Date(e.expense_date) >= startDate && new Date(e.expense_date) <= endDate);
          return filtered;
        case "thisYear":
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
        case "lastYear":
          startDate = new Date(now.getFullYear() - 1, 0, 1);
          const yearEnd = new Date(now.getFullYear() - 1, 11, 31);
          filtered.invoices = invoices.filter(i => new Date(i.issue_date) >= startDate && new Date(i.issue_date) <= yearEnd);
          filtered.payments = payments.filter(p => new Date(p.payment_date) >= startDate && new Date(p.payment_date) <= yearEnd);
          filtered.expenses = expenses.filter(e => new Date(e.expense_date) >= startDate && new Date(e.expense_date) <= yearEnd);
          return filtered;
      }
      
      filtered.invoices = invoices.filter(i => new Date(i.issue_date) >= startDate);
      filtered.payments = payments.filter(p => new Date(p.payment_date) >= startDate);
      filtered.expenses = expenses.filter(e => new Date(e.expense_date) >= startDate);
    }
    
    if (selectedCompany !== "all") {
      filtered.invoices = filtered.invoices.filter(i => i.company_id === selectedCompany);
      filtered.payments = filtered.payments.filter(p => p.company_id === selectedCompany);
      filtered.expenses = filtered.expenses.filter(e => e.company_id === selectedCompany);
    }
    
    return filtered;
  };

  const filteredData = getFilteredData();

  // Calculate metrics
  const totalRevenue = filteredData.payments
    .filter(p => p.status === "مكتمل")
    .reduce((sum, p) => sum + (p.amount || 0), 0);
    
  const totalExpenses = filteredData.expenses
    .filter(e => e.status === "paid")
    .reduce((sum, e) => sum + (e.amount || 0), 0);
    
  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : 0;

  // Monthly data for charts
  const getMonthlyData = () => {
    const months = {};
    
    filteredData.payments.forEach(p => {
      if (p.status === "مكتمل" && p.payment_date) {
        const month = new Date(p.payment_date).toLocaleDateString('ar-SA', { month: 'short', year: '2-digit' });
        if (!months[month]) months[month] = { month, revenue: 0, expenses: 0, profit: 0 };
        months[month].revenue += p.amount || 0;
      }
    });
    
    filteredData.expenses.forEach(e => {
      if (e.status === "paid" && e.expense_date) {
        const month = new Date(e.expense_date).toLocaleDateString('ar-SA', { month: 'short', year: '2-digit' });
        if (!months[month]) months[month] = { month, revenue: 0, expenses: 0, profit: 0 };
        months[month].expenses += e.amount || 0;
      }
    });
    
    Object.keys(months).forEach(month => {
      months[month].profit = months[month].revenue - months[month].expenses;
    });
    
    return Object.values(months).slice(-6);
  };

  // Export data
  const exportData = (format) => {
    const data = {
      summary: {
        totalRevenue,
        totalExpenses,
        netProfit,
        profitMargin
      },
      invoices: filteredData.invoices,
      payments: filteredData.payments,
      expenses: filteredData.expenses
    };
    
    const dataStr = format === 'json' 
      ? JSON.stringify(data, null, 2)
      : `إجمالي الإيرادات: ${totalRevenue}\nإجمالي المصروفات: ${totalExpenses}\nصافي الربح: ${netProfit}\nهامش الربح: ${profitMargin}%`;
    
    const blob = new Blob([dataStr], { type: format === 'json' ? 'application/json' : 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `تقرير_مالي_${new Date().toISOString().split('T')[0]}.${format === 'json' ? 'json' : 'txt'}`;
    a.click();
  };

  const monthlyData = getMonthlyData();
  const COLORS = ['#0077B6', '#00B4D8', '#0096C7', '#48CAE4', '#90E0EF'];

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="border-[#00B4D8]/20">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <Label>نطاق التاريخ</Label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">الكل</SelectItem>
                  <SelectItem value="thisMonth">هذا الشهر</SelectItem>
                  <SelectItem value="lastMonth">الشهر الماضي</SelectItem>
                  <SelectItem value="thisYear">هذه السنة</SelectItem>
                  <SelectItem value="lastYear">السنة الماضية</SelectItem>
                  <SelectItem value="custom">نطاق مخصص</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {dateRange === "custom" && (
              <>
                <div className="flex-1 min-w-[150px]">
                  <Label>من تاريخ</Label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div className="flex-1 min-w-[150px]">
                  <Label>إلى تاريخ</Label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </>
            )}
            
            <div className="flex-1 min-w-[200px]">
              <Label>الشركة</Label>
              <Select value={selectedCompany} onValueChange={setSelectedCompany}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الشركات</SelectItem>
                  {companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => exportData('json')}
                title="تصدير JSON"
              >
                <Download className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => exportData('txt')}
                title="تصدير نص"
              >
                <Download className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">إجمالي الإيرادات</p>
                  <p className="text-3xl font-bold text-green-600">
                    {totalRevenue.toLocaleString()}
                  </p>
                </div>
                <DollarSign className="w-12 h-12 text-green-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-red-50 to-rose-50 border-red-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">إجمالي المصروفات</p>
                  <p className="text-3xl font-bold text-red-600">
                    {totalExpenses.toLocaleString()}
                  </p>
                </div>
                <TrendingDown className="w-12 h-12 text-red-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className={`bg-gradient-to-br ${netProfit >= 0 ? 'from-cyan-50 to-blue-50 border-cyan-200' : 'from-orange-50 to-red-50 border-orange-200'}`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">صافي الربح</p>
                  <p className={`text-3xl font-bold ${netProfit >= 0 ? 'text-cyan-600' : 'text-orange-600'}`}>
                    {netProfit.toLocaleString()}
                  </p>
                </div>
                {netProfit >= 0 ? (
                  <TrendingUp className="w-12 h-12 text-cyan-600 opacity-20" />
                ) : (
                  <TrendingDown className="w-12 h-12 text-orange-600 opacity-20" />
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">هامش الربح</p>
                  <p className="text-3xl font-bold text-purple-600">
                    {profitMargin}%
                  </p>
                </div>
                <Target className="w-12 h-12 text-purple-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts */}
      <Card className="border-[#00B4D8]/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>التحليل الزمني</CardTitle>
            <div className="flex gap-2">
              <Button
                variant={chartType === "line" ? "default" : "outline"}
                size="sm"
                onClick={() => setChartType("line")}
              >
                <LineChartIcon className="w-4 h-4" />
              </Button>
              <Button
                variant={chartType === "bar" ? "default" : "outline"}
                size="sm"
                onClick={() => setChartType("bar")}
              >
                <BarChart3 className="w-4 h-4" />
              </Button>
              <Button
                variant={chartType === "area" ? "default" : "outline"}
                size="sm"
                onClick={() => setChartType("area")}
              >
                <PieChart className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            {chartType === "line" ? (
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} name="الإيرادات" />
                <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={3} name="المصروفات" />
                <Line type="monotone" dataKey="profit" stroke="#0077B6" strokeWidth={3} name="الربح" />
              </LineChart>
            ) : chartType === "bar" ? (
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="revenue" fill="#10b981" name="الإيرادات" radius={[8, 8, 0, 0]} />
                <Bar dataKey="expenses" fill="#ef4444" name="المصروفات" radius={[8, 8, 0, 0]} />
              </BarChart>
            ) : (
              <AreaChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" fill="#10b981" fillOpacity={0.3} name="الإيرادات" />
                <Area type="monotone" dataKey="expenses" stroke="#ef4444" fill="#ef4444" fillOpacity={0.3} name="المصروفات" />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}