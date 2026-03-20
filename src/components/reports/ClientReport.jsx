import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, DollarSign, FileText, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import ExportButton from "./ExportButton";
import { motion } from "framer-motion";

export default function ClientReport({ companies, invoices }) {
  const [selectedCompany, setSelectedCompany] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    generateReport();
  }, [selectedCompany, searchTerm, invoices]);

  const generateReport = () => {
    // Filter invoices
    let filteredInvoices = invoices.filter(inv => {
      const matchesCompany = !selectedCompany || inv.company_id === selectedCompany;
      const matchesSearch = !searchTerm || inv.client_name?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCompany && matchesSearch;
    });

    // Group by client
    const clientData = {};
    filteredInvoices.forEach(inv => {
      const clientName = inv.client_name || "غير محدد";
      if (!clientData[clientName]) {
        clientData[clientName] = {
          name: clientName,
          email: inv.client_email || "-",
          phone: inv.client_phone || "-",
          totalInvoices: 0,
          totalAmount: 0,
          paidAmount: 0,
          pendingAmount: 0,
          overdueAmount: 0,
          invoices: []
        };
      }
      
      clientData[clientName].totalInvoices++;
      clientData[clientName].totalAmount += inv.total_amount || 0;
      clientData[clientName].invoices.push(inv);
      
      if (inv.status === "مدفوعة") {
        clientData[clientName].paidAmount += inv.total_amount || 0;
      } else if (inv.status === "معلقة") {
        clientData[clientName].pendingAmount += inv.total_amount || 0;
      } else if (inv.status === "متأخرة") {
        clientData[clientName].overdueAmount += inv.total_amount || 0;
      }
    });

    const clients = Object.values(clientData).sort((a, b) => b.totalAmount - a.totalAmount);

    // Top clients for chart
    const topClients = clients.slice(0, 10);

    // Payment status distribution
    const totalPaid = clients.reduce((sum, c) => sum + c.paidAmount, 0);
    const totalPending = clients.reduce((sum, c) => sum + c.pendingAmount, 0);
    const totalOverdue = clients.reduce((sum, c) => sum + c.overdueAmount, 0);

    const paymentStatusData = [
      { name: "مدفوع", value: totalPaid, color: "#10b981" },
      { name: "معلق", value: totalPending, color: "#f59e0b" },
      { name: "متأخر", value: totalOverdue, color: "#ef4444" }
    ].filter(item => item.value > 0);

    setReportData({
      clients,
      topClients,
      paymentStatusData,
      summary: {
        totalClients: clients.length,
        totalRevenue: clients.reduce((sum, c) => sum + c.totalAmount, 0),
        avgRevenuePerClient: clients.length > 0 ? clients.reduce((sum, c) => sum + c.totalAmount, 0) / clients.length : 0
      },
      exportData: clients.map(client => ({
        "اسم العميل": client.name,
        "البريد الإلكتروني": client.email,
        "الهاتف": client.phone,
        "عدد الفواتير": client.totalInvoices,
        "إجمالي المبلغ": client.totalAmount,
        "المدفوع": client.paidAmount,
        "المعلق": client.pendingAmount,
        "المتأخر": client.overdueAmount
      }))
    });
  };

  if (!reportData) {
    return <div className="text-center py-10">جاري تحميل التقرير...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" />
            معايير التقرير
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              <Label>البحث عن عميل</Label>
              <Input
                placeholder="اسم العميل..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="mt-1"
              />
            </div>
            <div className="flex items-end">
              <ExportButton
                data={reportData.exportData}
                filename="client_report"
                reportTitle="تقرير العملاء"
                showExcel={true}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">إجمالي العملاء</p>
              <p className="text-3xl font-bold">{reportData.summary.totalClients}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">إجمالي الإيرادات</p>
              <p className="text-3xl font-bold">{reportData.summary.totalRevenue.toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">متوسط الإيراد لكل عميل</p>
              <p className="text-3xl font-bold">{reportData.summary.avgRevenuePerClient.toLocaleString(undefined, {maximumFractionDigits: 0})}</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Clients */}
        <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-xl">
          <CardHeader>
            <CardTitle>أفضل 10 عملاء</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={reportData.topClients} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip />
                <Bar dataKey="totalAmount" fill="#8b5cf6" name="المبلغ الإجمالي" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Payment Status */}
        <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-xl">
          <CardHeader>
            <CardTitle>توزيع حالة المدفوعات</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie
                  data={reportData.paymentStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {reportData.paymentStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Client Details Table */}
      <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-xl">
        <CardHeader>
          <CardTitle>تفاصيل العملاء</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-purple-50">
                <tr>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">اسم العميل</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">البريد الإلكتروني</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">عدد الفواتير</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">المبلغ الإجمالي</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">المدفوع</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">المعلق</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {reportData.clients.map((client, index) => (
                  <motion.tr
                    key={index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.02 }}
                    className="hover:bg-purple-50 transition-colors"
                  >
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{client.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{client.email}</td>
                    <td className="px-4 py-3 text-sm text-center">{client.totalInvoices}</td>
                    <td className="px-4 py-3 text-sm text-center font-semibold text-purple-600">
                      {client.totalAmount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-center text-green-600">
                      {client.paidAmount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-center text-orange-600">
                      {client.pendingAmount.toLocaleString()}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}