import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileSignature, CheckCircle, Clock, XCircle, AlertTriangle } from "lucide-react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import ExportButton from "./ExportButton";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

export default function ContractReport({ companies, contracts }) {
  const [selectedCompany, setSelectedCompany] = useState("");
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    generateReport();
  }, [selectedCompany, contracts]);

  const generateReport = () => {
    // Filter contracts
    let filteredContracts = contracts.filter(contract => {
      const matchesCompany = !selectedCompany || contract.company_id === selectedCompany;
      return matchesCompany;
    });

    // Status breakdown
    const statusCounts = {
      "نشط": filteredContracts.filter(c => c.status === "نشط").length,
      "مسودة": filteredContracts.filter(c => c.status === "مسودة").length,
      "منتهي": filteredContracts.filter(c => c.status === "منتهي").length,
      "ملغى": filteredContracts.filter(c => c.status === "ملغى").length
    };

    const statusData = [
      { name: "نشط", value: statusCounts["نشط"], color: "#10b981", icon: CheckCircle },
      { name: "مسودة", value: statusCounts["مسودة"], color: "#6b7280", icon: Clock },
      { name: "منتهي", value: statusCounts["منتهي"], color: "#f59e0b", icon: AlertTriangle },
      { name: "ملغى", value: statusCounts["ملغى"], color: "#ef4444", icon: XCircle }
    ].filter(item => item.value > 0);

    // Value by status
    const valueByStatus = {
      "نشط": 0,
      "مسودة": 0,
      "منتهي": 0,
      "ملغى": 0
    };

    filteredContracts.forEach(contract => {
      if (contract.contract_value) {
        valueByStatus[contract.status] += contract.contract_value;
      }
    });

    const valueData = Object.entries(valueByStatus)
      .filter(([_, value]) => value > 0)
      .map(([status, value]) => ({
        status,
        value
      }));

    // Expiring soon (contracts ending in next 30 days)
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    const expiringSoon = filteredContracts.filter(contract => {
      if (!contract.end_date || contract.status !== "نشط") return false;
      const endDate = new Date(contract.end_date);
      return endDate >= today && endDate <= thirtyDaysFromNow;
    });

    // Total contract value
    const totalValue = filteredContracts.reduce((sum, c) => sum + (c.contract_value || 0), 0);
    const activeValue = filteredContracts
      .filter(c => c.status === "نشط")
      .reduce((sum, c) => sum + (c.contract_value || 0), 0);

    setReportData({
      totalContracts: filteredContracts.length,
      activeContracts: statusCounts["نشط"],
      expiringSoon: expiringSoon.length,
      totalValue,
      activeValue,
      statusData,
      valueData,
      expiringSoonList: expiringSoon,
      allContracts: filteredContracts,
      exportData: filteredContracts.map(contract => ({
        "رقم العقد": contract.contract_number,
        "العنوان": contract.title,
        "اسم العميل": contract.client_name,
        "البريد الإلكتروني": contract.client_email || "-",
        "قيمة العقد": contract.contract_value || 0,
        "العملة": contract.currency || "AED",
        "الحالة": contract.status,
        "تاريخ البداية": contract.start_date || "-",
        "تاريخ الانتهاء": contract.end_date || "-"
      }))
    });
  };

  if (!reportData) {
    return <div className="text-center py-10">جاري تحميل التقرير...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="bg-white/80 backdrop-blur-xl border-indigo-100 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSignature className="w-5 h-5 text-indigo-600" />
            معايير التقرير
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            <div className="flex items-end">
              <ExportButton
                data={reportData.exportData}
                filename="contract_report"
                reportTitle="تقرير العقود"
                showExcel={true}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <FileSignature className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">إجمالي العقود</p>
              <p className="text-3xl font-bold">{reportData.totalContracts}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <CheckCircle className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">العقود النشطة</p>
              <p className="text-3xl font-bold">{reportData.activeContracts}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">تنتهي قريباً (30 يوم)</p>
              <p className="text-3xl font-bold">{reportData.expiringSoon}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <FileSignature className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">قيمة العقود النشطة</p>
              <p className="text-3xl font-bold">{reportData.activeValue.toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <Card className="bg-white/80 backdrop-blur-xl border-indigo-100 shadow-xl">
          <CardHeader>
            <CardTitle>توزيع حالة العقود</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={reportData.statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {reportData.statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Value by Status */}
        <Card className="bg-white/80 backdrop-blur-xl border-indigo-100 shadow-xl">
          <CardHeader>
            <CardTitle>قيمة العقود حسب الحالة</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={reportData.valueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#6366f1" name="القيمة" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Expiring Soon */}
      {reportData.expiringSoonList.length > 0 && (
        <Card className="bg-white/80 backdrop-blur-xl border-orange-200 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-600">
              <AlertTriangle className="w-5 h-5" />
              عقود تنتهي خلال 30 يوم
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {reportData.expiringSoonList.map((contract, index) => (
                <motion.div
                  key={contract.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-4 bg-orange-50 rounded-xl border border-orange-200"
                >
                  <div>
                    <p className="font-semibold text-gray-900">{contract.title}</p>
                    <p className="text-sm text-gray-600">{contract.client_name}</p>
                  </div>
                  <div className="text-left">
                    <p className="text-sm text-gray-600">ينتهي في</p>
                    <p className="font-bold text-orange-600">
                      {new Date(contract.end_date).toLocaleDateString('ar-SA')}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Contracts Table */}
      <Card className="bg-white/80 backdrop-blur-xl border-indigo-100 shadow-xl">
        <CardHeader>
          <CardTitle>جميع العقود</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-indigo-50">
                <tr>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">رقم العقد</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">العنوان</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">العميل</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">القيمة</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">تاريخ الانتهاء</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {reportData.allContracts.map((contract, index) => (
                  <motion.tr
                    key={contract.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.02 }}
                    className="hover:bg-indigo-50 transition-colors"
                  >
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{contract.contract_number}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{contract.title}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{contract.client_name}</td>
                    <td className="px-4 py-3 text-sm text-center font-semibold text-indigo-600">
                      {contract.contract_value?.toLocaleString() || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-center">
                      {contract.end_date ? new Date(contract.end_date).toLocaleDateString('ar-SA') : "-"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge className={
                        contract.status === "نشط" ? "bg-green-100 text-green-700" :
                        contract.status === "منتهي" ? "bg-orange-100 text-orange-700" :
                        contract.status === "ملغى" ? "bg-red-100 text-red-700" :
                        "bg-gray-100 text-gray-700"
                      }>
                        {contract.status}
                      </Badge>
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