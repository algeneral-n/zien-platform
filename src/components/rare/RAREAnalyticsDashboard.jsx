import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, TrendingDown, DollarSign, AlertTriangle, 
  CheckCircle, Clock, BarChart3, PieChart, Activity,
  ArrowUpRight, ArrowDownRight, Zap
} from "lucide-react";
import { motion } from "framer-motion";
import { 
  AreaChart, Area, BarChart, Bar, PieChart as RechartsPie, 
  Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Legend, LineChart, Line 
} from "recharts";

export default function RAREAnalyticsDashboard({ analysisData, reportData, kpisData, predictionsData }) {
  const [activeTab, setActiveTab] = useState('overview');

  // If we have KPIs data, use it
  const kpis = kpisData || {};
  const financial = kpis.financial || {};
  const contracts = kpis.contracts || {};
  const tasks = kpis.tasks || {};
  const performance = kpis.performance || {};

  // Colors for charts
  const COLORS = ['#00B4D8', '#0077B6', '#1e3a8a', '#22c55e', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6">
      {/* KPIs Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-[#00B4D8] to-[#0077B6] text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="w-8 h-8" />
                <TrendingUp className="w-5 h-5" />
              </div>
              <p className="text-sm opacity-90">إجمالي الإيرادات</p>
              <p className="text-3xl font-bold">{(financial.total_revenue || 0).toLocaleString()}</p>
              <p className="text-xs opacity-75 mt-1">معدل التحصيل: {financial.collection_rate || 0}%</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <CheckCircle className="w-8 h-8" />
                <ArrowUpRight className="w-5 h-5" />
              </div>
              <p className="text-sm opacity-90">المبالغ المحصلة</p>
              <p className="text-3xl font-bold">{(financial.total_collected || 0).toLocaleString()}</p>
              <p className="text-xs opacity-75 mt-1">من {invoices?.length || 0} فاتورة</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Clock className="w-8 h-8" />
                <AlertTriangle className="w-5 h-5" />
              </div>
              <p className="text-sm opacity-90">مبالغ معلقة</p>
              <p className="text-3xl font-bold">{(financial.pending_amount || 0).toLocaleString()}</p>
              <p className="text-xs opacity-75 mt-1">متأخرة: {(financial.overdue_amount || 0).toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Activity className="w-8 h-8" />
                <Zap className="w-5 h-5" />
              </div>
              <p className="text-sm opacity-90">العقود النشطة</p>
              <p className="text-3xl font-bold">{contracts.active_contracts || 0}</p>
              <p className="text-xs opacity-75 mt-1">قيمة: {(contracts.total_contract_value || 0).toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Analysis Results */}
      {analysisData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-[#00B4D8]" />
              نتائج التحليل
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-lg mb-2">الملخص</h3>
                <p className="text-gray-700">{analysisData.summary}</p>
              </div>

              {analysisData.insights && analysisData.insights.length > 0 && (
                <div>
                  <h3 className="font-bold text-lg mb-2">الرؤى الذكية</h3>
                  <ul className="space-y-2">
                    {analysisData.insights.map((insight, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysisData.recommendations && analysisData.recommendations.length > 0 && (
                <div>
                  <h3 className="font-bold text-lg mb-2">التوصيات</h3>
                  <ul className="space-y-2">
                    {analysisData.recommendations.map((rec, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Zap className="w-5 h-5 text-[#00B4D8] flex-shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysisData.warnings && analysisData.warnings.length > 0 && (
                <div>
                  <h3 className="font-bold text-lg mb-2 text-red-600">تحذيرات</h3>
                  <ul className="space-y-2">
                    {analysisData.warnings.map((warning, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                        <span className="text-red-700">{warning}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Financial Report */}
      {reportData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="w-6 h-6 text-[#00B4D8]" />
              التقرير المالي الشامل
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Executive Summary */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-bold text-lg mb-2">الملخص التنفيذي</h3>
                <p>{reportData.executive_summary}</p>
              </div>

              {/* Revenue Analysis */}
              {reportData.revenue_analysis && (
                <div>
                  <h3 className="font-bold text-lg mb-3">تحليل الإيرادات</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="bg-green-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">إجمالي الإيرادات</p>
                      <p className="text-2xl font-bold text-green-600">
                        {(reportData.revenue_analysis.total_revenue || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">معدل النمو</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {reportData.revenue_analysis.revenue_growth || 0}%
                      </p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">أفضل العملاء</p>
                      <p className="text-sm font-semibold">
                        {reportData.revenue_analysis.top_clients?.slice(0, 3).join(', ') || 'لا يوجد'}
                      </p>
                    </div>
                  </div>

                  {/* Revenue Chart */}
                  {reportData.revenue_analysis.revenue_by_month && (
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={reportData.revenue_analysis.revenue_by_month}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Area type="monotone" dataKey="revenue" stroke="#00B4D8" fill="#00B4D8" fillOpacity={0.6} />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              )}

              {/* KPIs Section */}
              {reportData.kpis && (
                <div>
                  <h3 className="font-bold text-lg mb-3">مؤشرات الأداء الرئيسية</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">هامش الربح</p>
                      <p className="text-2xl font-bold text-[#00B4D8]">
                        {(reportData.kpis.profit_margin || 0).toFixed(1)}%
                      </p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">معدل التحصيل</p>
                      <p className="text-2xl font-bold text-green-600">
                        {(reportData.kpis.collection_rate || 0).toFixed(1)}%
                      </p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">متوسط أيام الدفع</p>
                      <p className="text-2xl font-bold text-orange-600">
                        {Math.round(reportData.kpis.average_payment_time || 0)}
                      </p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">معدل تجديد العقود</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {(reportData.kpis.contract_renewal_rate || 0).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {reportData.recommendations && reportData.recommendations.length > 0 && (
                <div>
                  <h3 className="font-bold text-lg mb-3">التوصيات الاستراتيجية</h3>
                  <div className="space-y-2">
                    {reportData.recommendations.map((rec, i) => (
                      <div key={i} className="flex items-start gap-2 p-3 bg-yellow-50 rounded-lg">
                        <Zap className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Predictions */}
      {predictionsData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-[#00B4D8]" />
              التنبؤات المالية
              <Badge className="bg-green-100 text-green-700">
                دقة {((predictionsData.confidence_level || 0.85) * 100).toFixed(0)}%
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">الإيرادات المتوقعة - الشهر القادم</p>
                  <p className="text-3xl font-bold text-[#00B4D8]">
                    {(predictionsData.next_month_revenue || 0).toLocaleString()}
                  </p>
                </div>
                <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">الإيرادات المتوقعة - الربع القادم</p>
                  <p className="text-3xl font-bold text-purple-600">
                    {(predictionsData.next_quarter_revenue || 0).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Trends */}
              {predictionsData.trends && predictionsData.trends.length > 0 && (
                <div>
                  <h4 className="font-bold mb-3">الاتجاهات المتوقعة</h4>
                  <div className="space-y-2">
                    {predictionsData.trends.map((trend, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          {trend.direction === 'up' ? (
                            <TrendingUp className="w-5 h-5 text-green-500" />
                          ) : (
                            <TrendingDown className="w-5 h-5 text-red-500" />
                          )}
                          <span className="font-semibold">{trend.metric}</span>
                        </div>
                        <Badge className={trend.direction === 'up' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                          {trend.percentage > 0 ? '+' : ''}{trend.percentage}%
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Opportunities */}
              {predictionsData.opportunities && predictionsData.opportunities.length > 0 && (
                <div>
                  <h4 className="font-bold mb-3 text-green-600">الفرص المتاحة</h4>
                  <ul className="space-y-2">
                    {predictionsData.opportunities.map((opp, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{opp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Risks */}
              {predictionsData.risks && predictionsData.risks.length > 0 && (
                <div>
                  <h4 className="font-bold mb-3 text-red-600">المخاطر المحتملة</h4>
                  <ul className="space-y-2">
                    {predictionsData.risks.map((risk, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{risk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}