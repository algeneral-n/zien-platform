import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Search, Filter, Download, User, Calendar, Activity } from "lucide-react";
import { motion } from "framer-motion";

export default function AuditLogViewer({ companyId }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("today");
  const [userFilter, setUserFilter] = useState("all");

  const { data: logs = [] } = useQuery({
    queryKey: ['audit_logs', companyId, actionFilter, dateFilter, userFilter],
    queryFn: async () => {
      const query = { company_id: companyId };
      
      // Apply filters
      if (actionFilter !== 'all') {
        query.action = actionFilter;
      }
      
      // Date filter
      if (dateFilter !== 'all') {
        const now = new Date();
        let startDate;
        
        switch (dateFilter) {
          case 'today':
            startDate = new Date(now.setHours(0, 0, 0, 0));
            break;
          case 'week':
            startDate = new Date(now.setDate(now.getDate() - 7));
            break;
          case 'month':
            startDate = new Date(now.setMonth(now.getMonth() - 1));
            break;
        }
        
        if (startDate) {
          query.created_date = { $gte: startDate.toISOString() };
        }
      }
      
      const allLogs = await base44.entities.AuditLog.filter(query, '-created_date', 500);
      
      // Filter by user if needed
      if (userFilter !== 'all') {
        return allLogs.filter(log => log.user_email === userFilter);
      }
      
      return allLogs;
    }
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users_list'],
    queryFn: () => base44.entities.User.list()
  });

  const filteredLogs = logs.filter(log => {
    if (!searchQuery) return true;
    const searchLower = searchQuery.toLowerCase();
    return (
      log.action?.toLowerCase().includes(searchLower) ||
      log.entity_type?.toLowerCase().includes(searchLower) ||
      log.user_email?.toLowerCase().includes(searchLower) ||
      log.description?.toLowerCase().includes(searchLower)
    );
  });

  const actionTypes = [
    { value: 'all', label: 'جميع الإجراءات' },
    { value: 'create', label: 'إنشاء', color: 'bg-green-100 text-green-700' },
    { value: 'update', label: 'تحديث', color: 'bg-blue-100 text-blue-700' },
    { value: 'delete', label: 'حذف', color: 'bg-red-100 text-red-700' },
    { value: 'login', label: 'تسجيل دخول', color: 'bg-purple-100 text-purple-700' },
    { value: 'logout', label: 'تسجيل خروج', color: 'bg-gray-100 text-gray-700' },
    { value: 'export', label: 'تصدير', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'import', label: 'استيراد', color: 'bg-cyan-100 text-cyan-700' }
  ];

  const exportLogs = () => {
    const csv = [
      ['التاريخ', 'المستخدم', 'الإجراء', 'النوع', 'الوصف'].join(','),
      ...filteredLogs.map(log => [
        new Date(log.created_date).toLocaleString('ar-SA'),
        log.user_email,
        log.action,
        log.entity_type,
        log.description || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `audit_logs_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const stats = {
    total: logs.length,
    today: logs.filter(l => {
      const today = new Date().toISOString().split('T')[0];
      return l.created_date?.startsWith(today);
    }).length,
    creates: logs.filter(l => l.action === 'create').length,
    updates: logs.filter(l => l.action === 'update').length,
    deletes: logs.filter(l => l.action === 'delete').length
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-6 h-6 text-indigo-600" />
              مراقبة سجلات التدقيق (Audit Logs)
            </CardTitle>
            <Button onClick={exportLogs} variant="outline">
              <Download className="w-4 h-4 ml-2" />
              تصدير CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <Card className="bg-blue-100 border-blue-300">
              <CardContent className="p-4 text-center">
                <Activity className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                <p className="text-2xl font-bold text-blue-700">{stats.total}</p>
                <p className="text-xs text-blue-600">إجمالي السجلات</p>
              </CardContent>
            </Card>
            <Card className="bg-purple-100 border-purple-300">
              <CardContent className="p-4 text-center">
                <Calendar className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                <p className="text-2xl font-bold text-purple-700">{stats.today}</p>
                <p className="text-xs text-purple-600">اليوم</p>
              </CardContent>
            </Card>
            <Card className="bg-green-100 border-green-300">
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-green-700">{stats.creates}</p>
                <p className="text-xs text-green-600">إنشاء</p>
              </CardContent>
            </Card>
            <Card className="bg-blue-100 border-blue-300">
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-blue-700">{stats.updates}</p>
                <p className="text-xs text-blue-600">تحديث</p>
              </CardContent>
            </Card>
            <Card className="bg-red-100 border-red-300">
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-red-700">{stats.deletes}</p>
                <p className="text-xs text-red-600">حذف</p>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div>
              <Label className="flex items-center gap-2 mb-2">
                <Search className="w-4 h-4" />
                بحث
              </Label>
              <Input
                placeholder="ابحث في السجلات..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div>
              <Label className="flex items-center gap-2 mb-2">
                <Filter className="w-4 h-4" />
                الإجراء
              </Label>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {actionTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4" />
                الفترة الزمنية
              </Label>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">اليوم</SelectItem>
                  <SelectItem value="week">آخر أسبوع</SelectItem>
                  <SelectItem value="month">آخر شهر</SelectItem>
                  <SelectItem value="all">الكل</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="flex items-center gap-2 mb-2">
                <User className="w-4 h-4" />
                المستخدم
              </Label>
              <Select value={userFilter} onValueChange={setUserFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">الكل</SelectItem>
                  {users.map(user => (
                    <SelectItem key={user.email} value={user.email}>
                      {user.full_name || user.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logs List */}
      <div className="space-y-2">
        {filteredLogs.map((log, index) => {
          const actionType = actionTypes.find(t => t.value === log.action);
          
          return (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.02 }}
            >
              <Card className="hover:shadow-lg transition-all">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge className={actionType?.color || 'bg-gray-100 text-gray-700'}>
                          {log.action}
                        </Badge>
                        <span className="font-semibold">{log.entity_type}</span>
                        <span className="text-sm text-gray-500">
                          {log.entity_id ? `#${log.entity_id.slice(0, 8)}` : ''}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mb-2">
                        {log.description || 'لا يوجد وصف'}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {log.user_email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(log.created_date).toLocaleString('ar-SA')}
                        </span>
                        {log.ip_address && (
                          <span>IP: {log.ip_address}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}

        {filteredLogs.length === 0 && (
          <Card className="border-2 border-dashed">
            <CardContent className="py-20 text-center">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد سجلات</h3>
              <p className="text-gray-600">جرب تغيير معايير البحث أو الفلترة</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}