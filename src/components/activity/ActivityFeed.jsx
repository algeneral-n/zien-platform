import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Activity,
  LogIn,
  LogOut,
  Plus,
  Edit,
  Trash2,
  Eye,
  Download,
  Share2,
  CheckCircle,
  XCircle,
  Bot,
  BarChart3,
  Mail,
  Search,
  Filter,
  Clock,
  MapPin,
  Monitor
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const ACTION_ICONS = {
  login: LogIn,
  logout: LogOut,
  create: Plus,
  update: Edit,
  delete: Trash2,
  view: Eye,
  export: Download,
  share: Share2,
  approve: CheckCircle,
  reject: XCircle,
  ai_query: Bot,
  generate_report: BarChart3,
  send_email: Mail
};

const ACTION_COLORS = {
  login: "bg-green-100 text-green-700",
  logout: "bg-gray-100 text-gray-700",
  create: "bg-blue-100 text-blue-700",
  update: "bg-yellow-100 text-yellow-700",
  delete: "bg-red-100 text-red-700",
  view: "bg-purple-100 text-purple-700",
  export: "bg-indigo-100 text-indigo-700",
  share: "bg-cyan-100 text-cyan-700",
  approve: "bg-green-100 text-green-700",
  reject: "bg-red-100 text-red-700",
  ai_query: "bg-pink-100 text-pink-700",
  generate_report: "bg-orange-100 text-orange-700",
  send_email: "bg-blue-100 text-blue-700"
};

export default function ActivityFeed({ userId, limit = 50, showFilters = true }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: activities, isLoading } = useQuery({
    queryKey: ['activities', userId, actionFilter, statusFilter],
    queryFn: async () => {
      let filter = {};
      
      if (userId) {
        filter.user_email = userId;
      }
      
      if (actionFilter !== "all") {
        filter.action_type = actionFilter;
      }
      
      if (statusFilter !== "all") {
        filter.status = statusFilter;
      }

      return base44.entities.ActivityLog.filter(filter, '-created_date', limit);
    },
    initialData: []
  });

  const filteredActivities = activities.filter(activity => {
    if (!searchQuery) return true;
    const searchLower = searchQuery.toLowerCase();
    return (
      activity.description?.toLowerCase().includes(searchLower) ||
      activity.user_name?.toLowerCase().includes(searchLower) ||
      activity.entity_type?.toLowerCase().includes(searchLower)
    );
  });

  const getIcon = (actionType) => {
    const Icon = ACTION_ICONS[actionType] || Activity;
    return <Icon className="w-4 h-4" />;
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return "الآن";
    if (minutes < 60) return `منذ ${minutes} دقيقة`;
    if (hours < 24) return `منذ ${hours} ساعة`;
    if (days < 7) return `منذ ${days} يوم`;
    
    return date.toLocaleDateString('ar-SA', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-4">
      {showFilters && (
        <Card className="bg-white border-blue-200">
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-3">
              <div className="flex-1 min-w-64">
                <div className="relative">
                  <Search className="w-4 h-4 absolute right-3 top-3 text-gray-400" />
                  <Input
                    placeholder="ابحث في النشاطات..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pr-10"
                  />
                </div>
              </div>
              
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-48">
                  <Filter className="w-4 h-4 ml-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الإجراءات</SelectItem>
                  <SelectItem value="login">تسجيل دخول</SelectItem>
                  <SelectItem value="create">إنشاء</SelectItem>
                  <SelectItem value="update">تحديث</SelectItem>
                  <SelectItem value="delete">حذف</SelectItem>
                  <SelectItem value="export">تصدير</SelectItem>
                  <SelectItem value="ai_query">AI</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الحالات</SelectItem>
                  <SelectItem value="success">ناجح</SelectItem>
                  <SelectItem value="failed">فاشل</SelectItem>
                  <SelectItem value="pending">معلق</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="bg-white border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" />
            سجل النشاطات ({filteredActivities.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="text-center py-12">
              <Activity className="w-16 h-16 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">لا توجد نشاطات</p>
            </div>
          ) : (
            <div className="space-y-2">
              <AnimatePresence>
                {filteredActivities.map((activity, index) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ delay: index * 0.02 }}
                    className="flex items-start gap-3 p-4 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-200"
                  >
                    {/* Icon */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${ACTION_COLORS[activity.action_type] || 'bg-gray-100 text-gray-700'}`}>
                      {getIcon(activity.action_type)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{activity.user_name}</p>
                          <p className="text-sm text-gray-700 mt-0.5">{activity.description}</p>
                          
                          {activity.entity_type && (
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline" className="text-xs">
                                {activity.entity_type}
                              </Badge>
                              {activity.entity_name && (
                                <span className="text-xs text-gray-500">
                                  {activity.entity_name}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Additional Info */}
                          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                            {activity.device_info && (
                              <span className="flex items-center gap-1">
                                <Monitor className="w-3 h-3" />
                                {activity.device_info.includes('Mobile') ? 'موبايل' : 'سطح المكتب'}
                              </span>
                            )}
                            {activity.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {activity.location}
                              </span>
                            )}
                            {activity.ip_address && (
                              <span className="text-gray-400">
                                {activity.ip_address}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Timestamp & Status */}
                        <div className="text-left">
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Clock className="w-3 h-3" />
                            {formatTimestamp(activity.created_date)}
                          </div>
                          {activity.status && (
                            <Badge 
                              className={`mt-2 text-xs ${
                                activity.status === 'success' ? 'bg-green-100 text-green-700' :
                                activity.status === 'failed' ? 'bg-red-100 text-red-700' :
                                'bg-yellow-100 text-yellow-700'
                              }`}
                            >
                              {activity.status === 'success' ? '✓ نجح' :
                               activity.status === 'failed' ? '✗ فشل' :
                               '⏳ معلق'}
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Error Message */}
                      {activity.error_message && (
                        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                          {activity.error_message}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}