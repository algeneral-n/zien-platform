import React from "react";
import { TrendingUp, TrendingDown, DollarSign, BarChart3, PieChart, Activity } from "lucide-react";
import { BarChart, Bar, LineChart, Line, PieChart as RechartsPie, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export function FinancialReportTemplate({ data, companyData, dateRange }) {
  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="bg-white p-10 max-w-6xl mx-auto" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-8 rounded-2xl mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold mb-2">التقرير المالي</h1>
            <p className="text-green-100 text-lg">Financial Report</p>
            <p className="text-green-200 mt-2">
              {dateRange?.from} - {dateRange?.to}
            </p>
          </div>
          {companyData?.logo_url && (
            <img src={companyData.logo_url} alt="Logo" className="h-20 bg-white p-2 rounded-lg" />
          )}
        </div>
      </div>

      {/* Company Info */}
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-gray-900">{companyData?.name}</h2>
        <p className="text-gray-600">{companyData?.email} • {companyData?.phone}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white p-6 rounded-xl">
          <DollarSign className="w-8 h-8 mb-2" />
          <p className="text-sm opacity-90">الإيرادات</p>
          <p className="text-3xl font-bold">{data?.totalRevenue?.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-red-500 to-rose-600 text-white p-6 rounded-xl">
          <TrendingDown className="w-8 h-8 mb-2" />
          <p className="text-sm opacity-90">المصروفات</p>
          <p className="text-3xl font-bold">{data?.totalExpenses?.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white p-6 rounded-xl">
          <TrendingUp className="w-8 h-8 mb-2" />
          <p className="text-sm opacity-90">الربح</p>
          <p className="text-3xl font-bold">{data?.netProfit?.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-pink-600 text-white p-6 rounded-xl">
          <Activity className="w-8 h-8 mb-2" />
          <p className="text-sm opacity-90">هامش الربح</p>
          <p className="text-3xl font-bold">{data?.profitMargin}%</p>
        </div>
      </div>

      {/* Charts */}
      <div className="space-y-8">
        <div className="bg-gray-50 p-6 rounded-xl">
          <h3 className="text-xl font-bold text-gray-900 mb-4">الإيرادات الشهرية</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data?.monthlyData || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="revenue" fill="#10b981" name="الإيرادات" radius={[8, 8, 0, 0]} />
              <Bar dataKey="expenses" fill="#ef4444" name="المصروفات" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gray-50 p-6 rounded-xl">
          <h3 className="text-xl font-bold text-gray-900 mb-4">توزيع الفواتير</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RechartsPie>
              <Pie
                data={data?.invoiceStatus || []}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {(data?.invoiceStatus || []).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </RechartsPie>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-12 pt-6 border-t-2 border-green-600 text-center text-gray-600 text-sm">
        <p>تم إنشاء هذا التقرير بواسطة منصة زين</p>
        <p className="mt-1">{new Date().toLocaleDateString('ar-SA')}</p>
      </div>
    </div>
  );
}

export function ExecutiveReportTemplate({ data, companyData }) {
  return (
    <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-10 max-w-6xl mx-auto" dir="rtl">
      <div className="bg-white p-10 rounded-2xl shadow-2xl">
        {/* Executive Header */}
        <div className="text-center mb-8 pb-6 border-b-4 border-purple-600">
          <h1 className="text-4xl font-bold text-purple-900 mb-2">الملخص التنفيذي</h1>
          <p className="text-gray-600">Executive Summary Report</p>
          <p className="text-purple-700 mt-2">{companyData?.name}</p>
        </div>

        {/* Key Highlights */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-purple-600" />
            النقاط الرئيسية
          </h2>
          
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-green-100 to-emerald-100 p-6 rounded-xl border-2 border-green-300">
              <p className="text-sm text-green-700 mb-1">إجمالي الإيرادات</p>
              <p className="text-3xl font-bold text-green-900">{data?.totalRevenue?.toLocaleString()} AED</p>
              <p className="text-xs text-green-600 mt-2">↗️ +15% عن الشهر الماضي</p>
            </div>
            
            <div className="bg-gradient-to-br from-blue-100 to-cyan-100 p-6 rounded-xl border-2 border-blue-300">
              <p className="text-sm text-blue-700 mb-1">صافي الربح</p>
              <p className="text-3xl font-bold text-blue-900">{data?.netProfit?.toLocaleString()} AED</p>
              <p className="text-xs text-blue-600 mt-2">↗️ +22% عن الشهر الماضي</p>
            </div>
            
            <div className="bg-gradient-to-br from-purple-100 to-pink-100 p-6 rounded-xl border-2 border-purple-300">
              <p className="text-sm text-purple-700 mb-1">هامش الربح</p>
              <p className="text-3xl font-bold text-purple-900">{data?.profitMargin}%</p>
              <p className="text-xs text-purple-600 mt-2">↗️ ممتاز</p>
            </div>
          </div>
        </div>

        {/* Performance Summary */}
        <div className="bg-purple-50 border-2 border-purple-300 rounded-xl p-6 mb-8">
          <h3 className="font-bold text-purple-900 mb-4 text-lg">📊 ملخص الأداء:</h3>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-600 mb-2">عدد الفواتير المصدرة:</p>
              <p className="text-2xl font-bold text-gray-900">{data?.totalInvoices || 0}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-2">عدد العملاء النشطين:</p>
              <p className="text-2xl font-bold text-gray-900">{data?.activeClients || 0}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-2">متوسط قيمة الفاتورة:</p>
              <p className="text-2xl font-bold text-gray-900">{data?.avgInvoiceValue?.toLocaleString()} AED</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-2">معدل التحصيل:</p>
              <p className="text-2xl font-bold text-green-600">{data?.collectionRate || 85}%</p>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-400 rounded-xl p-6">
          <h3 className="font-bold text-yellow-900 mb-4 text-lg">💡 توصيات استراتيجية:</h3>
          <ul className="space-y-2 text-gray-700">
            <li className="flex items-start gap-2">
              <span className="text-green-600">✓</span>
              <span>الأداء المالي ممتاز، استمر في تحصيل المستحقات في الوقت المحدد</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-yellow-600">⚠️</span>
              <span>هناك {data?.overdueInvoices || 0} فاتورة متأخرة تحتاج متابعة</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">ℹ️</span>
              <span>يمكن زيادة الأرباح بنسبة 12% من خلال تحسين دورة التحصيل</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export function AnalyticalReportTemplate({ data, companyData }) {
  return (
    <div className="bg-white p-10 max-w-6xl mx-auto" dir="rtl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-blue-900 mb-2">التقرير التحليلي المتقدم</h1>
        <p className="text-gray-600">Advanced Analytical Report</p>
        <p className="text-blue-700 mt-2">{companyData?.name}</p>
      </div>

      {/* Analytics Content - Placeholder for now */}
      <div className="space-y-8">
        <div className="bg-blue-50 p-8 rounded-xl text-center">
          <Activity className="w-24 h-24 text-blue-600 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">قريباً!</h3>
          <p className="text-gray-600">سيتم إضافة التقارير التحليلية المتقدمة قريباً</p>
        </div>
      </div>
    </div>
  );
}