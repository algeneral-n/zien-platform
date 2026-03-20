import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Bell, BellRing, Volume2, Filter, CheckCircle, 
  AlertTriangle, Clock, Trash2, Settings, Brain,
  Mail, MessageSquare, Smartphone, X, Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import AINotificationEngine from "./AINotificationEngine";

export default function SmartNotificationHub({ userEmail, language = 'ar', onVoiceSummary }) {
  const [activeTab, setActiveTab] = useState("all");
  const [showSettings, setShowSettings] = useState(false);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [voiceSummary, setVoiceSummary] = useState(null);
  
  const isRTL = language === 'ar';
  const queryClient = useQueryClient();

  // جلب الإشعارات
  const { data: rawNotifications = [] } = useQuery({
    queryKey: ['notifications', userEmail],
    queryFn: async () => {
      try {
        const notifs = await base44.entities.InAppNotification.filter(
          { user_email: userEmail },
          '-created_date',
          50
        );
        return notifs;
      } catch {
        return [];
      }
    },
    enabled: !!userEmail,
    refetchInterval: 30000
  });

  // معالجة الإشعارات بالذكاء الاصطناعي
  const [processedNotifications, setProcessedNotifications] = useState([]);

  useEffect(() => {
    const processNotifications = async () => {
      const processed = await Promise.all(
        rawNotifications.map(n => AINotificationEngine.processNotification(n))
      );
      setProcessedNotifications(AINotificationEngine.sortByPriority(processed));
    };

    if (rawNotifications.length > 0) {
      processNotifications();
    }
  }, [rawNotifications]);

  // تصفية حسب الفئة
  const filteredNotifications = processedNotifications.filter(n => {
    if (activeTab === 'all') return true;
    if (activeTab === 'unread') return !n.is_read;
    return n.category === activeTab;
  });

  // إحصائيات
  const stats = {
    total: processedNotifications.length,
    unread: processedNotifications.filter(n => !n.is_read).length,
    critical: processedNotifications.filter(n => n.priority === 'critical').length,
    high: processedNotifications.filter(n => n.priority === 'high').length
  };

  // تحديث كمقروء
  const markReadMutation = useMutation({
    mutationFn: async (notificationId) => {
      return base44.entities.InAppNotification.update(notificationId, { is_read: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });

  // حذف إشعار
  const deleteMutation = useMutation({
    mutationFn: async (notificationId) => {
      return base44.entities.InAppNotification.delete(notificationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success(isRTL ? 'تم حذف الإشعار' : 'Notification deleted');
    }
  });

  // إنشاء ملخص صوتي ذكي
  const generateVoiceSummary = async () => {
    setIsGeneratingSummary(true);
    try {
      const unread = processedNotifications.filter(n => !n.is_read);
      const summary = await AINotificationEngine.createVoiceSummary(unread, language);
      setVoiceSummary(summary);
      
      if (onVoiceSummary) {
        onVoiceSummary(summary.text);
      }
      
      toast.success(isRTL ? 'تم إنشاء الملخص الصوتي' : 'Voice summary generated');
    } catch (error) {
      toast.error(isRTL ? 'فشل إنشاء الملخص' : 'Failed to generate summary');
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  // تحديد كل الإشعارات كمقروءة
  const markAllRead = async () => {
    const unread = processedNotifications.filter(n => !n.is_read);
    for (const n of unread) {
      await markReadMutation.mutateAsync(n.id);
    }
    toast.success(isRTL ? 'تم تحديد الكل كمقروء' : 'All marked as read');
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'medium': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      critical: isRTL ? 'حرج' : 'Critical',
      high: isRTL ? 'مهم' : 'High',
      medium: isRTL ? 'متوسط' : 'Medium',
      low: isRTL ? 'منخفض' : 'Low'
    };
    return labels[priority] || priority;
  };

  return (
    <Card className="bg-gray-800/50 border-gray-700">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-400" />
            {isRTL ? 'مركز الإشعارات الذكي' : 'Smart Notification Hub'}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={generateVoiceSummary}
              disabled={isGeneratingSummary}
              className="border-purple-500/30 text-purple-400 hover:bg-purple-500/20"
            >
              {isGeneratingSummary ? (
                <div className="animate-spin w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              <span className="mr-2">{isRTL ? 'ملخص صوتي' : 'Voice Summary'}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSettings(!showSettings)}
              className="text-gray-400"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="flex items-center gap-4 mt-3 text-sm">
          <Badge className="bg-gray-700">
            {stats.total} {isRTL ? 'إجمالي' : 'Total'}
          </Badge>
          {stats.unread > 0 && (
            <Badge className="bg-blue-500/20 text-blue-400">
              {stats.unread} {isRTL ? 'غير مقروء' : 'Unread'}
            </Badge>
          )}
          {stats.critical > 0 && (
            <Badge className="bg-red-500/20 text-red-400 animate-pulse">
              {stats.critical} {isRTL ? 'حرج' : 'Critical'}
            </Badge>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={markAllRead}
            className="text-cyan-400 text-xs mr-auto"
          >
            <CheckCircle className="w-3 h-3 mr-1" />
            {isRTL ? 'قراءة الكل' : 'Mark all read'}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-2">
        {/* Voice Summary Display */}
        <AnimatePresence>
          {voiceSummary && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 p-3 bg-purple-900/30 border border-purple-500/30 rounded-lg"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span className="text-purple-300 text-sm font-medium">
                    {isRTL ? 'الملخص الصوتي' : 'Voice Summary'}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setVoiceSummary(null)}
                  className="h-6 w-6 p-0 text-gray-400"
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
              <p className="text-white text-sm mt-2">{voiceSummary.text}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-gray-700/50 w-full justify-start overflow-x-auto">
            <TabsTrigger value="all" className="text-xs">{isRTL ? 'الكل' : 'All'}</TabsTrigger>
            <TabsTrigger value="unread" className="text-xs">{isRTL ? 'غير مقروء' : 'Unread'}</TabsTrigger>
            <TabsTrigger value="financial" className="text-xs">💰</TabsTrigger>
            <TabsTrigger value="meeting" className="text-xs">📅</TabsTrigger>
            <TabsTrigger value="task" className="text-xs">✅</TabsTrigger>
            <TabsTrigger value="alert" className="text-xs">🚨</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-3">
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {filteredNotifications.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <Bell className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p>{isRTL ? 'لا توجد إشعارات' : 'No notifications'}</p>
                </div>
              ) : (
                filteredNotifications.map((notification, index) => (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className={`p-3 rounded-lg border transition-all cursor-pointer ${
                      notification.is_read 
                        ? 'bg-gray-700/20 border-gray-700' 
                        : 'bg-gray-700/50 border-cyan-500/30'
                    }`}
                    onClick={() => !notification.is_read && markReadMutation.mutate(notification.id)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">{notification.categoryIcon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`font-medium ${notification.is_read ? 'text-gray-400' : 'text-white'}`}>
                            {notification.title}
                          </span>
                          <Badge className={`text-[10px] ${getPriorityColor(notification.priority)}`}>
                            {getPriorityLabel(notification.priority)}
                          </Badge>
                        </div>
                        <p className="text-gray-400 text-sm truncate">{notification.message}</p>
                        <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          {notification.created_date ? new Date(notification.created_date).toLocaleString() : '--'}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteMutation.mutate(notification.id);
                        }}
                        className="text-gray-500 hover:text-red-400 h-8 w-8 p-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Channel Indicators */}
        <div className="flex items-center gap-3 mt-4 pt-3 border-t border-gray-700">
          <span className="text-gray-400 text-xs">{isRTL ? 'القنوات النشطة:' : 'Active channels:'}</span>
          <Badge variant="outline" className="border-blue-500/30 text-blue-400 text-xs">
            <Bell className="w-3 h-3 mr-1" /> In-App
          </Badge>
          <Badge variant="outline" className="border-green-500/30 text-green-400 text-xs">
            <Mail className="w-3 h-3 mr-1" /> Email
          </Badge>
          <Badge variant="outline" className="border-purple-500/30 text-purple-400 text-xs">
            <MessageSquare className="w-3 h-3 mr-1" /> Slack
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}