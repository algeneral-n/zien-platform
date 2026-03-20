import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, TrendingUp, Calendar, Activity } from "lucide-react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function PaymentDashboard({ payments, invoices, recurringPayments }) {
  // Calculate analytics
  const analytics = calculateAnalytics(payments, invoices);
  const trendData = calculateTrends(payments);
  const statusDistribution = calculateStatusDistribution(payments);
  const methodDistribution = calculateMethodDistribution(payments);

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <OverviewCard
          title="الإيرادات الشهرية"
          value={`${analytics.monthlyRevenue.toLocaleString()} AED`}
          icon={DollarSign}
          color="from-[#00B4D8] to-[#0077B6]"
        />
        <OverviewCard
          title="معدل التحصيل"
          value={`${analytics.collectionRate}%`}
          icon={TrendingUp}
          color="from-[#0077B6] to-[#03045E]"
        />
        <OverviewCard
          title="المدفوعات القادمة"
          value={analytics.upcomingPayments}
          icon={Calendar}
          color="from-[#00B4D8] to-[#0077B6]"
        />
        <OverviewCard
          title="متوسط المبلغ"
          value={`${analytics.avgAmount.toLocaleString()} AED`}
          icon={Activity}
          color="from-[#0077B6] to-[#03045E]"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <Card className="bg-white border-[#00B4D8]/20 shadow-lg">
          <CardHeader>
            <CardTitle className="text-[#03045E] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#00B4D8]" />
              اتجاه الإيرادات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip />
                <Line type="monotone" dataKey="amount" stroke="#00B4D8" strokeWidth={3} name="الإيرادات" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Payment Status Distribution */}
        <Card className="bg-white border-[#00B4D8]/20 shadow-lg">
          <CardHeader>
            <CardTitle className="text-[#03045E] flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#0077B6]" />
              توزيع حالات الدفع
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Payment Methods Distribution */}
        <Card className="bg-white border-[#00B4D8]/20 shadow-lg">
          <CardHeader>
            <CardTitle className="text-[#03045E] flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-[#00B4D8]" />
              طرق الدفع الأكثر استخداماً
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={methodDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="method" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip />
                <Bar dataKey="count" fill="#00B4D8" radius={[8, 8, 0, 0]} name="العدد" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Payments */}
        <Card className="bg-white border-[#00B4D8]/20 shadow-lg">
          <CardHeader>
            <CardTitle className="text-[#03045E]">آخر المدفوعات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {payments.slice(0, 5).map((payment, index) => (
                <div key={payment.id} className="flex items-center justify-between p-3 bg-gradient-to-r from-[#00B4D8]/5 to-[#0077B6]/5 rounded-lg border border-[#00B4D8]/20">
                  <div>
                    <p className="font-semibold text-[#03045E] text-sm">#{payment.payment_number}</p>
                    <p className="text-xs text-gray-600">
                      {new Date(payment.payment_date).toLocaleDateString('ar-SA')}
                    </p>
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-[#03045E]">{payment.amount?.toLocaleString()} {payment.currency}</p>
                    <Badge className={
                      payment.status === 'مكتمل' ? 'bg-green-100 text-green-700' :
                      payment.status === 'معلق' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }>
                      {payment.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function calculateAnalytics(payments, invoices) {
  const now = new Date();
  const thisMonth = payments.filter(p => {
    const date = new Date(p.payment_date);
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  });

  const monthlyRevenue = thisMonth
    .filter(p => p.status === 'مكتمل')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const paidInvoices = invoices.filter(i => i.status === 'مدفوعة').length;
  const totalInvoices = invoices.length;
  const collectionRate = totalInvoices > 0 ? Math.round((paidInvoices / totalInvoices) * 100) : 0;

  const upcomingPayments = payments.filter(p => p.status === 'معلق').length;

  const avgAmount = payments.length > 0
    ? Math.round(payments.reduce((sum, p) => sum + (p.amount || 0), 0) / payments.length)
    : 0;

  return { monthlyRevenue, collectionRate, upcomingPayments, avgAmount };
}

function calculateTrends(payments) {
  const monthlyData = {};
  
  payments.forEach(payment => {
    const date = new Date(payment.payment_date);
    const month = date.toLocaleDateString('ar-SA', { month: 'short', year: 'numeric' });
    
    if (!monthlyData[month]) {
      monthlyData[month] = 0;
    }
    
    if (payment.status === 'مكتمل') {
      monthlyData[month] += payment.amount || 0;
    }
  });

  return Object.entries(monthlyData)
    .slice(-6)
    .map(([month, amount]) => ({ month, amount }));
}

function calculateStatusDistribution(payments) {
  const distribution = {};
  
  payments.forEach(payment => {
    const status = payment.status || 'unknown';
    distribution[status] = (distribution[status] || 0) + 1;
  });

  const colors = {
    'مكتمل': '#10b981',
    'معلق': '#f59e0b',
    'فاشل': '#ef4444',
    'ملغى': '#6b7280'
  };

  return Object.entries(distribution).map(([status, count]) => ({
    name: status,
    value: count,
    color: colors[status] || '#6b7280'
  }));
}

function calculateMethodDistribution(payments) {
  const distribution = {};
  
  payments.forEach(payment => {
    const method = payment.payment_method || 'غير محدد';
    distribution[method] = (distribution[method] || 0) + 1;
  });

  return Object.entries(distribution)
    .map(([method, count]) => ({ method, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
}

function OverviewCard({ title, value, icon: Icon, color }) {
  return (
    <Card className="bg-white border-[#00B4D8]/20 shadow-lg hover:shadow-xl transition-all">
      <CardContent className="p-4">
        <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mb-3 shadow-lg shadow-[#00B4D8]/30`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <p className="text-xs text-gray-600 mb-1">{title}</p>
        <p className="text-2xl font-bold text-[#03045E]">{value}</p>
      </CardContent>
    </Card>
  );
}