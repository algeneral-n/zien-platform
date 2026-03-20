import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  CheckCircle, XCircle, Clock, Bot, Shield, TrendingUp, 
  Database, Building2, Filter, Calendar, Download, Activity,
  AlertTriangle, Zap
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function AgentActions() {
  const [filterAgent, setFilterAgent] = useState("all");
  const [filterActionType, setFilterActionType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Fetch all agent actions (AdminApproval records)
  const { data: actions, isLoading } = useQuery({
    queryKey: ['agent_actions'],
    queryFn: () => base44.entities.AdminApproval.list('-created_date', 200),
    initialData: []
  });

  // Filter actions
  const filteredActions = actions.filter(action => {
    // Filter by agent
    if (filterAgent !== "all" && !action.requested_by?.includes(filterAgent)) {
      return false;
    }

    // Filter by action type
    if (filterActionType !== "all" && action.action_type !== filterActionType) {
      return false;
    }

    // Filter by status
    if (filterStatus !== "all" && action.status !== filterStatus) {
      return false;
    }

    // Filter by date range
    if (dateFrom && new Date(action.created_date) < new Date(dateFrom)) {
      return false;
    }
    if (dateTo && new Date(action.created_date) > new Date(dateTo)) {
      return false;
    }

    return true;
  });

  // Calculate statistics
  const stats = {
    total: filteredActions.length,
    executed: filteredActions.filter(a => a.status === "executed").length,
    pending: filteredActions.filter(a => a.status === "pending").length,
    approved: filteredActions.filter(a => a.status === "approved").length,
    rejected: filteredActions.filter(a => a.status === "rejected").length,
  };

  // Prepare data for charts
  const statusData = [
    { name: "تم التنفيذ", value: stats.executed, color: "#10b981" },
    { name: "معلق", value: stats.pending, color: "#f59e0b" },
    { name: "تمت الموافقة", value: stats.approved, color: "#3b82f6" },
    { name: "مرفوض", value: stats.rejected, color: "#ef4444" }
  ];

  // Actions by agent
  const agentActions = {};
  filteredActions.forEach(action => {
    const agent = action.requested_by?.split(" ")[0] || "Unknown";
    agentActions[agent] = (agentActions[agent] || 0) + 1;
  });

  const agentChartData = Object.entries(agentActions).map(([agent, count]) => ({
    agent,
    count
  }));

  // Actions by type
  const actionTypeData = {};
  filteredActions.forEach(action => {
    const type = action.action_type || "unknown";
    actionTypeData[type] = (actionTypeData[type] || 0) + 1;
  });

  const typeChartData = Object.entries(actionTypeData).map(([type, count]) => ({
    type: type.replace(/_/g, ' '),
    count
  }));

  const getAgentIcon = (requestedBy) => {
    if (requestedBy?.includes("Security")) return Shield;
    if (requestedBy?.includes("Finance")) return TrendingUp;
    if (requestedBy?.includes("Data")) return Database;
    if (requestedBy?.includes("Company")) return Building2;
    return Bot;
  };

  const getAgentColor = (requestedBy) => {
    if (requestedBy?.includes("Security")) return "text-red-600 bg-red-50 border-red-200";
    if (requestedBy?.includes("Finance")) return "text-green-600 bg-green-50 border-green-200";
    if (requestedBy?.includes("Data")) return "text-blue-600 bg-blue-50 border-blue-200";
    if (requestedBy?.includes("Company")) return "text-purple-600 bg-purple-50 border-purple-200";
    return "text-gray-600 bg-gray-50 border-gray-200";
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "executed":
        return <Badge className="bg-green-100 text-green-700"><CheckCircle className="w-3 h-3 ml-1" />تم التنفيذ</Badge>;
      case "pending":
        return <Badge className="bg-orange-100 text-orange-700"><Clock className="w-3 h-3 ml-1" />معلق</Badge>;
      case "approved":
        return <Badge className="bg-blue-100 text-blue-700"><CheckCircle className="w-3 h-3 ml-1" />تمت الموافقة</Badge>;
      case "rejected":
        return <Badge className="bg-red-100 text-red-700"><XCircle className="w-3 h-3 ml-1" />مرفوض</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-700">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "critical":
        return <Badge className="bg-red-600 text-white">حرج</Badge>;
      case "high":
        return <Badge className="bg-orange-600 text-white">عالي</Badge>;
      case "medium":
        return <Badge className="bg-yellow-600 text-white">متوسط</Badge>;
      case "low":
        return <Badge className="bg-blue-600 text-white">منخفض</Badge>;
      default:
        return null;
    }
  };

  const exportToCSV = () => {
    const csvData = filteredActions.map(action => ({
      'التاريخ': new Date(action.created_date).toLocaleString('ar-SA'),
      'الوكيل': action.requested_by,
      'نوع الإجراء': action.action_type,
      'الوصف': action.action_description,
      'الحالة': action.status,
      'الأولوية': action.priority,
      'تمت الموافقة بواسطة': action.approved_by || '-',
      'السبب': action.reason
    }));

    const csv = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `agent_actions_${new Date().toISOString()}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-500 via-violet-500 to-indigo-500 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
              <Activity className="w-10 h-10 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
                لوحة إجراءات الوكلاء الذكيين
                <Zap className="w-8 h-8" />
              </h1>
              <p className="text-lg text-white/90">
                تتبع ومراقبة جميع إجراءات RARE AI وفريق الوكلاء
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">إجمالي الإجراءات</p>
                <Activity className="w-5 h-5 text-purple-600" />
              </div>
              <p className="text-3xl font-bold text-purple-600">{stats.total}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">تم التنفيذ</p>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-3xl font-bold text-green-600">{stats.executed}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">معلق</p>
                <Clock className="w-5 h-5 text-orange-600" />
              </div>
              <p className="text-3xl font-bold text-orange-600">{stats.pending}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">تمت الموافقة</p>
                <CheckCircle className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-3xl font-bold text-blue-600">{stats.approved}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="bg-gradient-to-br from-red-50 to-rose-50 border-red-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">مرفوض</p>
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
              <p className="text-3xl font-bold text-red-600">{stats.rejected}</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-purple-600" />
            فلترة الإجراءات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
            <Select value={filterAgent} onValueChange={setFilterAgent}>
              <SelectTrigger>
                <SelectValue placeholder="كل الوكلاء" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الوكلاء</SelectItem>
                <SelectItem value="Security">Security Agent</SelectItem>
                <SelectItem value="Finance">Finance Agent</SelectItem>
                <SelectItem value="Data">Data Agent</SelectItem>
                <SelectItem value="Company">Company Agent</SelectItem>
                <SelectItem value="Automation">Automation Agent</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterActionType} onValueChange={setFilterActionType}>
              <SelectTrigger>
                <SelectValue placeholder="كل أنواع الإجراءات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الأنواع</SelectItem>
                <SelectItem value="security_action">إجراء أمني</SelectItem>
                <SelectItem value="data_modification">تعديل بيانات</SelectItem>
                <SelectItem value="financial_adjustment">تعديل مالي</SelectItem>
                <SelectItem value="bulk_operation">عملية شاملة</SelectItem>
                <SelectItem value="system_update">تحديث نظام</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger>
                <SelectValue placeholder="كل الحالات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الحالات</SelectItem>
                <SelectItem value="executed">تم التنفيذ</SelectItem>
                <SelectItem value="pending">معلق</SelectItem>
                <SelectItem value="approved">تمت الموافقة</SelectItem>
                <SelectItem value="rejected">مرفوض</SelectItem>
              </SelectContent>
            </Select>

            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              placeholder="من تاريخ"
              className="text-sm"
            />

            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              placeholder="إلى تاريخ"
              className="text-sm"
            />
          </div>
          <div className="flex justify-end mt-3">
            <Button onClick={exportToCSV} variant="outline" size="sm">
              <Download className="w-4 h-4 ml-1" />
              تصدير CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>توزيع حالة الإجراءات</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData.filter(d => d.value > 0)}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Actions by Agent */}
        <Card>
          <CardHeader>
            <CardTitle>الإجراءات حسب الوكيل</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={agentChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="agent" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Actions List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>سجل الإجراءات ({filteredActions.length})</span>
            <Badge className="bg-purple-100 text-purple-700">
              عرض {filteredActions.length} من {actions.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-10">
              <Activity className="w-12 h-12 animate-spin text-purple-400 mx-auto mb-3" />
              <p className="text-gray-600">جاري تحميل الإجراءات...</p>
            </div>
          ) : filteredActions.length === 0 ? (
            <div className="text-center py-10">
              <AlertTriangle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">لا توجد إجراءات مطابقة للفلاتر</p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {filteredActions.map((action, index) => {
                  const AgentIcon = getAgentIcon(action.requested_by);
                  return (
                    <motion.div
                      key={action.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.02 }}
                      className={`p-4 rounded-xl border-2 ${getAgentColor(action.requested_by)} hover:shadow-lg transition-all`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
                          <AgentIcon className="w-6 h-6 text-white" />
                        </div>

                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex-1">
                              <h4 className="font-bold text-gray-900 mb-1">{action.action_description}</h4>
                              <p className="text-sm text-gray-600">{action.reason}</p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              {getStatusBadge(action.status)}
                              {getPriorityBadge(action.priority)}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs mt-3">
                            <div>
                              <p className="text-gray-500 mb-1">الوكيل</p>
                              <p className="font-semibold text-gray-900">{action.requested_by}</p>
                            </div>
                            <div>
                              <p className="text-gray-500 mb-1">نوع الإجراء</p>
                              <p className="font-semibold text-gray-900">{action.action_type?.replace(/_/g, ' ')}</p>
                            </div>
                            <div>
                              <p className="text-gray-500 mb-1">الهدف</p>
                              <p className="font-semibold text-gray-900">{action.target_name || '-'}</p>
                            </div>
                            <div>
                              <p className="text-gray-500 mb-1">التاريخ</p>
                              <p className="font-semibold text-gray-900">
                                {new Date(action.created_date).toLocaleDateString('ar-SA')}
                              </p>
                            </div>
                          </div>

                          {action.approved_by && (
                            <div className="mt-3 pt-3 border-t border-gray-200">
                              <div className="flex items-center gap-2 text-xs">
                                <CheckCircle className="w-4 h-4 text-green-600" />
                                <span className="text-gray-600">
                                  تمت الموافقة بواسطة: <strong>{action.approved_by}</strong>
                                </span>
                                {action.approved_at && (
                                  <span className="text-gray-500">
                                    • {new Date(action.approved_at).toLocaleString('ar-SA')}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}

                          {action.rejection_reason && (
                            <div className="mt-3 pt-3 border-t border-red-200 bg-red-50 rounded p-2">
                              <div className="flex items-start gap-2 text-xs">
                                <XCircle className="w-4 h-4 text-red-600 mt-0.5" />
                                <div>
                                  <p className="text-red-900 font-semibold mb-1">سبب الرفض:</p>
                                  <p className="text-red-800">{action.rejection_reason}</p>
                                </div>
                              </div>
                            </div>
                          )}

                          {action.executed_at && (
                            <div className="mt-2 flex items-center gap-2 text-xs text-green-700">
                              <Zap className="w-3 h-3" />
                              <span>تم التنفيذ: {new Date(action.executed_at).toLocaleString('ar-SA')}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}