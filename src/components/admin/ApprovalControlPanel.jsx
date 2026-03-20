import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle, XCircle, Clock, AlertTriangle, Activity } from "lucide-react";
import { motion } from "framer-motion";
import ApprovalManager from "@/components/utils/ApprovalManager";

export default function ApprovalControlPanel() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const approvalStats = await ApprovalManager.getApprovalStats();
    setStats(approvalStats);
  };

  if (!stats) {
    return (
      <Card className="bg-white border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
        <CardContent className="p-10 text-center">
          <Activity className="w-12 h-12 animate-spin text-[#00B4D8] mx-auto mb-3" />
          <p className="text-gray-600">جاري تحميل إحصائيات الموافقات...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-white border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">إجمالي</p>
                <Activity className="w-5 h-5 text-[#00B4D8]" />
              </div>
              <p className="text-3xl font-bold text-[#00B4D8]">{stats.total}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-white border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">معلق</p>
                <Clock className="w-5 h-5 text-[#0077B6]" />
              </div>
              <p className="text-3xl font-bold text-[#0077B6]">{stats.pending}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-white border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">موافق</p>
                <CheckCircle className="w-5 h-5 text-[#00B4D8]" />
              </div>
              <p className="text-3xl font-bold text-[#00B4D8]">{stats.approved}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-white border-green-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">منفذ</p>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-3xl font-bold text-green-600">{stats.executed}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="bg-white border-red-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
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

      {/* Priority Breakdown */}
      <Card className="bg-white border-slate-200 shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <AlertTriangle className="w-5 h-5 text-[#00B4D8]" />
            توزيع حسب الأولوية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white border-2 border-red-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <Badge className="bg-red-600 text-white shadow-sm">حرج</Badge>
                <Shield className="w-5 h-5 text-red-600" />
              </div>
              <p className="text-2xl font-bold text-red-600">{stats.by_priority.critical}</p>
              <p className="text-xs text-gray-600 mt-1">يحتاج انتباه فوري</p>
            </div>

            <div className="bg-white border-2 border-slate-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <Badge className="bg-[#0077B6] text-white shadow-sm">عالي</Badge>
                <AlertTriangle className="w-5 h-5 text-[#0077B6]" />
              </div>
              <p className="text-2xl font-bold text-[#0077B6]">{stats.by_priority.high}</p>
              <p className="text-xs text-gray-600 mt-1">أولوية عالية</p>
            </div>

            <div className="bg-white border-2 border-slate-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <Badge className="bg-[#00B4D8] text-white shadow-sm">متوسط</Badge>
                <Activity className="w-5 h-5 text-[#00B4D8]" />
              </div>
              <p className="text-2xl font-bold text-[#00B4D8]">{stats.by_priority.medium}</p>
              <p className="text-xs text-gray-600 mt-1">أولوية متوسطة</p>
            </div>

            <div className="bg-white border-2 border-slate-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <Badge className="bg-slate-500 text-white shadow-sm">منخفض</Badge>
                <Activity className="w-5 h-5 text-slate-500" />
              </div>
              <p className="text-2xl font-bold text-slate-500">{stats.by_priority.low}</p>
              <p className="text-xs text-gray-600 mt-1">أولوية منخفضة</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Success Rate */}
      <Card className="bg-white border-green-200 shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">معدل النجاح</h3>
              <p className="text-sm text-gray-700">
                {stats.executed} من {stats.total} طلب تم تنفيذه بنجاح
              </p>
            </div>
            <div className="text-right">
              <p className="text-4xl font-bold text-green-600">
                {stats.total > 0 ? Math.round((stats.executed / stats.total) * 100) : 0}%
              </p>
              <p className="text-xs text-gray-600 mt-1">معدل الموافقة</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Info */}
      <Card className="bg-white border-slate-200 shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <Shield className="w-10 h-10 text-[#00B4D8]" />
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">
                نظام الموافقات المركزي
              </h3>
              <p className="text-sm text-gray-600">
                جميع طلبات الموافقات من الوكلاء الذكيين تتم مراجعتها وتسجيلها مركزياً
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}