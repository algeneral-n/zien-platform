import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Activity, CheckCircle, XCircle, Clock, User, 
  MapPin, Monitor, Calendar, Filter, Plus, Edit, Trash2
} from "lucide-react";
import { motion } from "framer-motion";

export default function ActivityMonitor() {
  const [filterType, setFilterType] = useState("all");
  const [filterUser, setFilterUser] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data: activities, isLoading } = useQuery({
    queryKey: ['activity_logs'],
    queryFn: () => base44.entities.ActivityLog.list('-created_date', 100),
    initialData: []
  });

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
    initialData: []
  });

  const filteredActivities = activities.filter(activity => {
    if (filterType !== "all" && activity.action_type !== filterType) return false;
    if (filterUser !== "all" && activity.user_email !== filterUser) return false;
    if (startDate && new Date(activity.created_date) < new Date(startDate)) return false;
    if (endDate && new Date(activity.created_date) > new Date(endDate)) return false;
    return true;
  });

  const getActionIcon = (type) => {
    switch(type) {
      case "login": return <User className="w-4 h-4 text-green-600" />;
      case "logout": return <User className="w-4 h-4 text-gray-600" />;
      case "create": return <Plus className="w-4 h-4 text-blue-600" />;
      case "update": return <Edit className="w-4 h-4 text-orange-600" />;
      case "delete": return <Trash2 className="w-4 h-4 text-red-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case "success":
        return <Badge className="bg-green-100 text-green-700"><CheckCircle className="w-3 h-3 ml-1" />نجح</Badge>;
      case "failed":
        return <Badge className="bg-red-100 text-red-700"><XCircle className="w-3 h-3 ml-1" />فشل</Badge>;
      case "pending":
        return <Badge className="bg-orange-100 text-orange-700"><Clock className="w-3 h-3 ml-1" />معلق</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="border-indigo-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            تصفية النشاط
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label>نوع الإجراء</Label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الإجراءات</SelectItem>
                  <SelectItem value="login">تسجيل دخول</SelectItem>
                  <SelectItem value="logout">تسجيل خروج</SelectItem>
                  <SelectItem value="create">إنشاء</SelectItem>
                  <SelectItem value="update">تحديث</SelectItem>
                  <SelectItem value="delete">حذف</SelectItem>
                  <SelectItem value="export">تصدير</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>المستخدم</Label>
              <Select value={filterUser} onValueChange={setFilterUser}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع المستخدمين</SelectItem>
                  {users.map(user => (
                    <SelectItem key={user.id} value={user.email}>
                      {user.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>من تاريخ</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <Label>إلى تاريخ</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Activity List */}
      {isLoading ? (
        <div className="text-center py-20">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-indigo-500"></div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredActivities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.02 }}
            >
              <Card className="border-indigo-100 hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="mt-1">{getActionIcon(activity.action_type)}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <p className="font-semibold text-gray-900">{activity.user_name || activity.user_email}</p>
                          {getStatusBadge(activity.status)}
                        </div>
                        <p className="text-sm text-gray-700 mb-2">{activity.description}</p>
                        <div className="flex flex-wrap gap-3 text-xs text-gray-600">
                          {activity.entity_type && (
                            <span className="flex items-center gap-1">
                              <Activity className="w-3 h-3" />
                              {activity.entity_type}: {activity.entity_name}
                            </span>
                          )}
                          {activity.ip_address && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {activity.ip_address}
                            </span>
                          )}
                          {activity.device_info && (
                            <span className="flex items-center gap-1">
                              <Monitor className="w-3 h-3" />
                              {activity.device_info}
                            </span>
                          )}
                          {activity.created_date && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(activity.created_date).toLocaleString('ar-SA')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          
          {filteredActivities.length === 0 && (
            <Card className="border-indigo-100">
              <CardContent className="p-12 text-center">
                <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">لا يوجد نشاط يطابق الفلاتر المحددة</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}