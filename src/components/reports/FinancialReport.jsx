import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, DollarSign, AlertCircle, Calendar } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import ExportButton from "./ExportButton";
import { motion } from "framer-motion";

export default function FinancialReport({ companies, invoices, payments, expenses }) {
  const [selectedCompany, setSelectedCompany] = useState("");
  const [dateFrom, setDateFrom] = useState(new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString().split('T')[0]);
  const [dateTo, setDateTo] = useState(new Date().toISOString().split('T')[0]);
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    generateReport();
  }, [selectedCompany, dateFrom, dateTo, invoices, payments]);

  const generateReport = () => {
    // Filter data based on parameters
    let filteredInvoices = invoices.filter(inv => {
      const invoiceDate = new Date(inv.issue_date);
      const matchesCompany = !selectedCompany || inv.company_id === selectedCompany;
      const matchesDate = invoiceDate >= new Date(dateFrom) && invoiceDate <= new Date(dateTo);
      return matchesCompany && matchesDate;
    });

    let filteredPayments = payments.filter(pay => {
      const paymentDate = new Date(pay.payment_date);
      const matchesCompany = !selectedCompany || pay.company_id === selectedCompany;
      const matchesDate = paymentDate >= new Date(dateFrom) && paymentDate <= new Date(dateTo);
      return matchesCompany && matchesDate && pay.status === "مكتمل";
    });

    let filteredExpenses = (expenses || []).filter(exp => {
      const expenseDate = new Date(exp.expense_date);
      const matchesCompany = !selectedCompany || exp.company_id === selectedCompany;
      const matchesDate = expenseDate >= new Date(dateFrom) && expenseDate <= new Date(dateTo);
      return matchesCompany && matchesDate && exp.status === "paid";
    });

    // Calculate totals
    const totalRevenue = filteredPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const totalProfit = totalRevenue - totalExpenses;
    const profitMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0;
    
    const totalInvoiced = filteredInvoices.reduce((sum, i) => sum + (i.total_amount || 0), 0);
    const paidInvoices = filteredInvoices.filter(i => i.status === "مدفوعة");
    const pendingInvoices = filteredInvoices.filter(i => i.status === "معلقة");
    const overdueInvoices = filteredInvoices.filter(i => i.status === "متأخرة");

    const totalPaid = paidInvoices.reduce((sum, i) => sum + (i.total_amount || 0), 0);
    const totalPending = pendingInvoices.reduce((sum, i) => sum + (i.total_amount || 0), 0);
    const totalOverdue = overdueInvoices.reduce((sum, i) => sum + (i.total_amount || 0), 0);

    // Monthly breakdown
    const monthlyData = {};
    filteredInvoices.forEach(inv => {
      const month = new Date(inv.issue_date).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short' });
      if (!monthlyData[month]) {
        monthlyData[month] = { month, invoiced: 0, paid: 0, expenses: 0 };
      }
      monthlyData[month].invoiced += inv.total_amount || 0;
      if (inv.status === "مدفوعة") {
        monthlyData[month].paid += inv.total_amount || 0;
      }
    });

    filteredExpenses.forEach(exp => {
      const month = new Date(exp.expense_date).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short' });
      if (!monthlyData[month]) {
        monthlyData[month] = { month, invoiced: 0, paid: 0, expenses: 0 };
      }
      monthlyData[month].expenses += exp.amount || 0;
    });

    const monthlyChartData = Object.values(monthlyData).sort((a, b) => 
      new Date(a.month) - new Date(b.month)
    );

    // Status breakdown
    const statusData = [
      { name: "مدفوعة", value: paidInvoices.length, amount: totalPaid, color: "#10b981" },
      { name: "معلقة", value: pendingInvoices.length, amount: totalPending, color: "#f59e0b" },
      { name: "متأخرة", value: overdueInvoices.length, amount: totalOverdue, color: "#ef4444" }
    ];

    // Expense by category
    const expenseByCategory = {};
    filteredExpenses.forEach(exp => {
      const category = exp.category || "other";
      if (!expenseByCategory[category]) {
        expenseByCategory[category] = 0;
      }
      expenseByCategory[category] += exp.amount || 0;
    });

    const expenseCategoryData = Object.entries(expenseByCategory).map(([category, amount]) => ({
      category: category === "salaries" ? "الرواتب" :
                category === "rent" ? "الإيجار" :
                category === "utilities" ? "المرافق" :
                category === "marketing" ? "التسويق" :
                category === "software" ? "البرمجيات" :
                category === "supplies" ? "المستلزمات" :
                category === "travel" ? "السفر" : "أخرى",
      amount
    }));

    // Currency breakdown
    const currencyData = {};
    filteredInvoices.forEach(inv => {
      const curr = inv.currency || "AED";
      if (!currencyData[curr]) {
        currencyData[curr] = 0;
      }
      currencyData[curr] += inv.total_amount || 0;
    });

    setReportData({
      summary: {
        totalRevenue,
        totalExpenses,
        totalProfit,
        profitMargin,
        totalInvoiced,
        totalPaid,
        totalPending,
        totalOverdue,
        invoiceCount: filteredInvoices.length,
        expenseCount: filteredExpenses.length,
        paidCount: paidInvoices.length,
        pendingCount: pendingInvoices.length,
        overdueCount: overdueInvoices.length
      },
      monthlyData: monthlyChartData,
      statusData,
      currencyData,
      expenseCategoryData,
      exportData: {
        invoices: filteredInvoices.map(inv => ({
          "رقم الفاتورة": inv.invoice_number,
          "اسم العميل": inv.client_name,
          "المبلغ": inv.total_amount,
          "العملة": inv.currency,
          "الحالة": inv.status,
          "تاريخ الإصدار": inv.issue_date,
          "تاريخ الاستحقاق": inv.due_date || "-"
        })),
        expenses: filteredExpenses.map(exp => ({
          "التصنيف": exp.category,
          "الوصف": exp.description,
          "المبلغ": exp.amount,
          "العملة": exp.currency,
          "التاريخ": exp.expense_date,
          "المورد": exp.vendor_name || "-",
          "طريقة الدفع": exp.payment_method
        })),
        summary: [{
          "إجمالي الإيرادات": totalRevenue,
          "إجمالي المصروفات": totalExpenses,
          "صافي الربح": totalProfit,
          "هامش الربح %": profitMargin,
          "الفواتير المدفوعة": totalPaid,
          "الفواتير المعلقة": totalPending,
          "الفواتير المتأخرة": totalOverdue
        }]
      }
    });
  };

  if (!reportData) {
    return <div className="text-center py-10">جاري تحميل التقرير...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="bg-white/80 backdrop-blur-xl border-blue-100 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            معايير التقرير
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label>الشركة</Label>
              <Select value={selectedCompany} onValueChange={setSelectedCompany}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="جميع الشركات" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>جميع الشركات</SelectItem>
                  {companies.map(company => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>من تاريخ</Label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label>إلى تاريخ</Label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="mt-1"
              />
            </div>
            <div className="flex items-end">
              <ExportButton
                data={reportData.exportData}
                filename="financial_report"
                reportTitle="التقرير المالي"
                showExcel={true}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="w-8 h-8" />
                <TrendingUp className="w-6 h-6" />
              </div>
              <p className="text-sm opacity-90 mb-1">إجمالي الإيرادات</p>
              <p className="text-3xl font-bold">{reportData.summary.totalRevenue.toLocaleString()}</p>
              <p className="text-xs opacity-75 mt-2">{reportData.summary.paidCount} فاتورة مدفوعة</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card className="bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="w-8 h-8" />
                <TrendingDown className="w-6 h-6" />
              </div>
              <p className="text-sm opacity-90 mb-1">إجمالي المصروفات</p>
              <p className="text-3xl font-bold">{reportData.summary.totalExpenses.toLocaleString()}</p>
              <p className="text-xs opacity-75 mt-2">{reportData.summary.expenseCount} مصروف</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className={`bg-gradient-to-br ${reportData.summary.totalProfit >= 0 ? 'from-cyan-500 to-blue-600' : 'from-orange-500 to-red-600'} text-white shadow-xl`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="w-8 h-8" />
                {reportData.summary.totalProfit >= 0 ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
              </div>
              <p className="text-sm opacity-90 mb-1">صافي الربح/الخسارة</p>
              <p className="text-3xl font-bold">{reportData.summary.totalProfit.toLocaleString()}</p>
              <p className="text-xs opacity-75 mt-2">هامش الربح: {reportData.summary.profitMargin}%</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <AlertCircle className="w-8 h-8" />
                <TrendingDown className="w-6 h-6" />
              </div>
              <p className="text-sm opacity-90 mb-1">الفواتير المعلقة</p>
              <p className="text-3xl font-bold">{reportData.summary.totalPending.toLocaleString()}</p>
              <p className="text-xs opacity-75 mt-2">{reportData.summary.pendingCount} فاتورة</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <AlertCircle className="w-8 h-8" />
                <TrendingDown className="w-6 h-6" />
              </div>
              <p className="text-sm opacity-90 mb-1">الفواتير المتأخرة</p>
              <p className="text-3xl font-bold">{reportData.summary.totalOverdue.toLocaleString()}</p>
              <p className="text-xs opacity-75 mt-2">{reportData.summary.overdueCount} فاتورة</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <Card className="bg-white/80 backdrop-blur-xl border-blue-100 shadow-xl">
          <CardHeader>
            <CardTitle>الإيرادات والمصروفات الشهرية</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={reportData.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="paid" fill="#10b981" name="الإيرادات" radius={[8, 8, 0, 0]} />
                <Bar dataKey="expenses" fill="#ef4444" name="المصروفات" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Expense by Category */}
        <Card className="bg-white/80 backdrop-blur-xl border-blue-100 shadow-xl">
          <CardHeader>
            <CardTitle>المصروفات حسب التصنيف</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={reportData.expenseCategoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="amount"
                >
                  {reportData.expenseCategoryData.map((entry, index) => {
                    const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4'];
                    return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                  })}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Currency Breakdown */}
      <Card className="bg-white/80 backdrop-blur-xl border-blue-100 shadow-xl">
        <CardHeader>
          <CardTitle>التوزيع حسب العملة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(reportData.currencyData).map(([currency, amount]) => (
              <div key={currency} className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200">
                <p className="text-sm text-gray-600 mb-1">{currency}</p>
                <p className="text-2xl font-bold text-blue-600">{amount.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}