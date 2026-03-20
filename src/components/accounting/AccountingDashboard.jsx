import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, TrendingDown, DollarSign, CreditCard, 
  FileText, AlertCircle, Calculator, PieChart 
} from "lucide-react";
import { 
  BarChart, Bar, LineChart, Line, PieChart as RechartsPie, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from "recharts";
import { motion } from "framer-motion";

export default function AccountingDashboard({ 
  invoices, 
  payments, 
  expenses,
  selectedCompany 
}) {
  const [period, setPeriod] = useState("monthly");

  // Calculate accounting metrics
  const calculateMetrics = () => {
    const revenue = payments
      .filter(p => p.status === "مكتمل" && p.company_id === selectedCompany)
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    const totalExpenses = expenses
      .filter(e => e.status === "paid" && e.company_id === selectedCompany)
      .reduce((sum, e) => sum + (e.amount || 0), 0);

    const accountsReceivable = invoices
      .filter(i => i.company_id === selectedCompany && (i.status === "معلقة" || i.status === "متأخرة"))
      .reduce((sum, i) => sum + (i.total_amount || 0), 0);

    const accountsPayable = expenses
      .filter(e => e.status === "pending" && e.company_id === selectedCompany)
      .reduce((sum, e) => sum + (e.amount || 0), 0);

    const netIncome = revenue - totalExpenses;
    const profitMargin = revenue > 0 ? ((netIncome / revenue) * 100).toFixed(1) : 0;

    return {
      revenue,
      totalExpenses,
      netIncome,
      profitMargin,
      accountsReceivable,
      accountsPayable,
      cashFlow: revenue - totalExpenses + accountsReceivable - accountsPayable
    };
  };

  const metrics = calculateMetrics();

  // Expense by category
  const expensesByCategory = {};
  expenses
    .filter(e => e.company_id === selectedCompany && e.status === "paid")
    .forEach(exp => {
      const cat = exp.category || "other";
      expensesByCategory[cat] = (expensesByCategory[cat] || 0) + (exp.amount || 0);
    });

  const categoryData = Object.entries(expensesByCategory).map(([cat, amount]) => ({
    name: cat === "salaries" ? "الرواتب" :
          cat === "rent" ? "الإيجار" :
          cat === "utilities" ? "المرافق" :
          cat === "marketing" ? "التسويق" :
          cat === "software" ? "البرمجيات" :
          cat === "supplies" ? "المستلزمات" :
          cat === "travel" ? "السفر" : "أخرى",
    value: amount
  }));

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">إجمالي الإيرادات</p>
              <p className="text-3xl font-bold">{metrics.revenue.toLocaleString()}</p>
              <p className="text-xs opacity-75 mt-2">AED</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <TrendingDown className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">إجمالي المصروفات</p>
              <p className="text-3xl font-bold">{metrics.totalExpenses.toLocaleString()}</p>
              <p className="text-xs opacity-75 mt-2">AED</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className={`bg-gradient-to-br ${metrics.netIncome >= 0 ? 'from-cyan-500 to-blue-600' : 'from-orange-500 to-red-600'} text-white shadow-xl`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Calculator className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">صافي الدخل</p>
              <p className="text-3xl font-bold">{metrics.netIncome.toLocaleString()}</p>
              <p className="text-xs opacity-75 mt-2">هامش الربح: {metrics.profitMargin}%</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">التدفق النقدي</p>
              <p className="text-3xl font-bold">{metrics.cashFlow.toLocaleString()}</p>
              <p className="text-xs opacity-75 mt-2">AED</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Balance Sheet Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-white/80 backdrop-blur-xl border-blue-100 shadow-xl">
          <CardHeader>
            <CardTitle>الأصول</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl">
                <span className="font-semibold">الذمم المدينة</span>
                <span className="text-xl font-bold text-blue-600">
                  {metrics.accountsReceivable.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
                <span className="font-semibold">النقد</span>
                <span className="text-xl font-bold text-green-600">
                  {metrics.revenue.toLocaleString()}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-xl border-red-100 shadow-xl">
          <CardHeader>
            <CardTitle>الخصوم</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-gradient-to-r from-red-50 to-rose-50 rounded-xl">
                <span className="font-semibold">الذمم الدائنة</span>
                <span className="text-xl font-bold text-red-600">
                  {metrics.accountsPayable.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
                <span className="font-semibold">إجمالي الخصوم</span>
                <span className="text-xl font-bold text-purple-600">
                  {(metrics.accountsPayable + metrics.totalExpenses).toLocaleString()}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Expense Breakdown */}
      <Card className="bg-white/80 backdrop-blur-xl border-blue-100 shadow-xl">
        <CardHeader>
          <CardTitle>توزيع المصروفات حسب الفئة</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <RechartsPie>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </RechartsPie>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}