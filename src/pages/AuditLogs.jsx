import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Shield, Search, Filter, AlertTriangle, Info, AlertCircle, Download } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function AuditLogs() {
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAction, setFilterAction] = useState("all");
  const [filterSeverity, setFilterSeverity] = useState("all");

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const { data: logs = [] } = useQuery({
    queryKey: ['audit_logs'],
    queryFn: () => base44.entities.AuditLog.list('-created_date', 100),
    enabled: !!user && user.role === 'admin'
  });

  if (!user || user.role !== 'admin') {
    return (
      <Card className="text-center py-20">
        <Shield className="w-20 h-20 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">غير مصرح</h3>
        <p className="text-gray-600">هذه الصفحة متاحة للمسؤولين فقط</p>
      </Card>
    );
  }

  const filteredLogs = logs.filter(log => {
    const searchMatch = !searchTerm || 
      log.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entity_type?.toLowerCase().includes(searchTerm.toLowerCase());
    const actionMatch = filterAction === "all" || log.action_type === filterAction;
    const severityMatch = filterSeverity === "all" || log.severity === filterSeverity;
    return searchMatch && actionMatch && severityMatch;
  });

  const exportLogs = () => {
    const csv = [
      ['التاريخ', 'المستخدم', 'الإجراء', 'الكيان', 'الخطورة'].join(','),
      ...filteredLogs.map(log => [
        new Date(log.created_date).toLocaleString('ar-SA'),
        log.user_email,
        log.action_type,
        log.entity_type || '-',
        log.severity
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString()}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-red-500 to-orange-600 rounded-3xl p-8 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
              <Shield className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">سجلات التدقيق</h1>
              <p className="text-lg text-white/90">مراقبة جميع الإجراءات الأمنية</p>
            </div>
          </div>
          <Button onClick={exportLogs} className="bg-white text-red-600 hover:bg-red-50">
            <Download className="w-4 h-4 ml-2" />
            تصدير
          </Button>
        </div>
      </motion.div>

      {/* Filters */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="بحث بالمستخدم أو الكيان..."
                  className="pr-10"
                />
              </div>
            </div>
            <Select value={filterAction} onValueChange={setFilterAction}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="الإجراء" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الإجراءات</SelectItem>
                <SelectItem value="create">إنشاء</SelectItem>
                <SelectItem value="update">تعديل</SelectItem>
                <SelectItem value="delete">حذف</SelectItem>
                <SelectItem value="login">تسجيل دخول</SelectItem>
                <SelectItem value="settings_change">تغيير إعدادات</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterSeverity} onValueChange={setFilterSeverity}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="الخطورة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع المستويات</SelectItem>
                <SelectItem value="info">معلومات</SelectItem>
                <SelectItem value="warning">تحذير</SelectItem>
                <SelectItem value="critical">حرج</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Logs */}
      <Card>
        <CardHeader>
          <CardTitle>السجلات ({filteredLogs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {filteredLogs.map((log, index) => {
              const severityConfig = {
                info: { icon: Info, color: 'blue', bg: 'bg-blue-50', border: 'border-blue-200' },
                warning: { icon: AlertCircle, color: 'orange', bg: 'bg-orange-50', border: 'border-orange-200' },
                critical: { icon: AlertTriangle, color: 'red', bg: 'bg-red-50', border: 'border-red-200' }
              }[log.severity] || { icon: Info, color: 'gray', bg: 'bg-gray-50', border: 'border-gray-200' };
              
              const Icon = severityConfig.icon;
              
              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                  className={`p-4 rounded-lg border-2 ${severityConfig.bg} ${severityConfig.border}`}
                >
                  <div className="flex items-start gap-4">
                    <Icon className={`w-5 h-5 text-${severityConfig.color}-600 mt-1`} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={`bg-${severityConfig.color}-100 text-${severityConfig.color}-700`}>
                          {log.action_type}
                        </Badge>
                        {log.entity_type && (
                          <Badge variant="outline">{log.entity_type}</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-700 mb-1">
                        <span className="font-semibold">{log.user_email}</span> قام بـ {log.action_type}
                        {log.entity_type && ` على ${log.entity_type}`}
                      </p>
                      {log.changes && (
                        <pre className="text-xs bg-white/50 p-2 rounded mt-2 overflow-x-auto">
                          {JSON.stringify(log.changes, null, 2)}
                        </pre>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>{new Date(log.created_date).toLocaleString('ar-SA')}</span>
                        {log.ip_address && <span>IP: {log.ip_address}</span>}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
            
            {filteredLogs.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <Shield className="w-16 h-16 mx-auto mb-3 opacity-50" />
                <p>لا توجد سجلات</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}