import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, TrendingUp, TrendingDown, AlertCircle, Award, Target } from "lucide-react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function CompanyAnalyzer({ companies, invoices, payments }) {
  const [analysis, setAnalysis] = useState({
    topPerformers: [],
    atRisk: [],
    growthTrends: [],
    revenueByCompany: []
  });

  useEffect(() => {
    analyzeCompanies();
  }, [companies, invoices, payments]);

  const analyzeCompanies = () => {
    // تحليل إيرادات كل شركة
    const companyRevenue = companies.map(company => {
      const companyInvoices = invoices.filter(inv => inv.company_id === company.id);
      const companyPayments = payments.filter(pay => pay.company_id === company.id && pay.status === "مكتمل");
      
      const totalInvoiced = companyInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
      const totalPaid = companyPayments.reduce((sum, pay) => sum + (pay.amount || 0), 0);
      const totalPending = companyInvoices
        .filter(inv => inv.status === "معلقة")
        .reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
      
      const collectionRate = totalInvoiced > 0 ? (totalPaid / totalInvoiced) * 100 : 0;
      const invoiceCount = companyInvoices.length;
      
      return {
        ...company,
        totalInvoiced,
        totalPaid,
        totalPending,
        collectionRate,
        invoiceCount,
        avgInvoiceValue: invoiceCount > 0 ? totalInvoiced / invoiceCount : 0
      };
    });

    // أفضل الشركات أداءً (حسب الإيرادات)
    const topPerformers = companyRevenue
      .sort((a, b) => b.totalPaid - a.totalPaid)
      .slice(0, 5);

    // الشركات المعرضة للخطر (معدل تحصيل منخفض أو متأخرات كثيرة)
    const atRisk = companyRevenue
      .filter(c => c.collectionRate < 60 || c.totalPending > c.totalPaid)
      .sort((a, b) => a.collectionRate - b.collectionRate)
      .slice(0, 5);

    // توزيع الإيرادات
    const revenueByCompany = companyRevenue
      .sort((a, b) => b.totalPaid - a.totalPaid)
      .slice(0, 8)
      .map(c => ({
        name: c.name,
        value: c.totalPaid
      }));

    // اتجاهات النمو (محاكاة - في الواقع تحتاج بيانات تاريخية)
    const growthTrends = topPerformers.map(company => ({
      name: company.name,
      lastMonth: Math.floor(company.totalPaid * 0.8),
      thisMonth: company.totalPaid,
      growth: 25 // محاكاة نسبة النمو
    }));

    setAnalysis({
      topPerformers,
      atRisk,
      growthTrends,
      revenueByCompany
    });
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <Building2 className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">إجمالي الشركات</p>
              <p className="text-3xl font-bold">{companies.length}</p>
              <p className="text-xs opacity-75 mt-2">
                {companies.filter(c => c.status === "نشط").length} نشط
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <TrendingUp className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">أفضل أداء</p>
              <p className="text-3xl font-bold">{analysis.topPerformers.length}</p>
              <p className="text-xs opacity-75 mt-2">شركات متميزة</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <AlertCircle className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">تحتاج متابعة</p>
              <p className="text-3xl font-bold">{analysis.atRisk.length}</p>
              <p className="text-xs opacity-75 mt-2">شركات معرضة للخطر</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Top Performers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-6 h-6 text-yellow-600" />
            أفضل 5 شركات أداءً
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analysis.topPerformers.map((company, index) => (
              <motion.div
                key={company.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900">{company.name}</h4>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-sm text-gray-600">
                      الإيرادات: <strong className="text-green-600">{company.totalPaid.toLocaleString()} AED</strong>
                    </span>
                    <span className="text-sm text-gray-600">
                      الفواتير: <strong>{company.invoiceCount}</strong>
                    </span>
                    <Badge className="bg-green-100 text-green-700">
                      معدل التحصيل: {company.collectionRate.toFixed(0)}%
                    </Badge>
                  </div>
                </div>
                <TrendingUp className="w-6 h-6 text-green-600" />
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Companies at Risk */}
      {analysis.atRisk.length > 0 && (
        <Card className="border-orange-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-orange-600" />
              شركات تحتاج متابعة عاجلة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analysis.atRisk.map((company, index) => (
                <motion.div
                  key={company.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-4 p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-200"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900">{company.name}</h4>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-sm text-gray-600">
                        معدل التحصيل: <strong className="text-red-600">{company.collectionRate.toFixed(0)}%</strong>
                      </span>
                      <span className="text-sm text-gray-600">
                        متأخرات: <strong className="text-orange-600">{company.totalPending.toLocaleString()} AED</strong>
                      </span>
                    </div>
                  </div>
                  <div className="text-left">
                    <Badge className="bg-orange-100 text-orange-700">يحتاج متابعة</Badge>
                    <p className="text-xs text-gray-600 mt-1">💡 اتصل للمتابعة</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>توزيع الإيرادات</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analysis.revenueByCompany}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analysis.revenueByCompany.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Growth Trends */}
        <Card>
          <CardHeader>
            <CardTitle>اتجاهات النمو</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analysis.growthTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="lastMonth" fill="#94a3b8" name="الشهر الماضي" />
                <Bar dataKey="thisMonth" fill="#10b981" name="هذا الشهر" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}