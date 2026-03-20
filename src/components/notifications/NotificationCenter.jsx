import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Bell, X, Check, CheckCheck, Trash2, 
  AlertCircle, Info, CheckCircle, XCircle,
  FileText, DollarSign, Clock, Sparkles,
  AlertTriangle, TrendingUp
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function NotificationCenter() {
  const [user, setUser] = useState(null);
  const [filter, setFilter] = useState("all");

  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const [open, setOpen] = useState(false);

  const { data: notifications } = useQuery({
    queryKey: ['notifications', user?.email],
    queryFn: () => user ? base44.entities.Notification.filter({ user_email: user.email }, '-created_date', 15) : [],
    enabled: !!user && open,
    initialData: [],
    staleTime: 180 * 1000,
    refetchOnWindowFocus: false,
    refetchInterval: false,
    retry: 0
  });

  const markAsReadMutation = useMutation({
    mutationFn: ({ id }) => 
      base44.entities.Notification.update(id, { 
        is_read: true,
        read_at: new Date().toISOString() 
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.email] });
    }
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      const unread = notifications.filter(n => !n.is_read);
      for (let i = 0; i < unread.length; i += 5) {
        const batch = unread.slice(i, i + 5);
        await Promise.all(
          batch.map(n => base44.entities.Notification.update(n.id, {
            is_read: true,
            read_at: new Date().toISOString()
          }))
        );
        if (i + 5 < unread.length) {
          await new Promise(res => setTimeout(res, 300));
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.email] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Notification.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });

  const getIcon = (type) => {
    const icons = {
      info: Info,
      success: CheckCircle,
      warning: AlertTriangle,
      error: XCircle,
      invoice: FileText,
      payment: DollarSign,
      reminder: Clock,
      system: Sparkles,
      ai_insight: TrendingUp
    };
    return icons[type] || Info;
  };

  const getColor = (type, priority) => {
    if (priority === "urgent") return "from-red-500 to-rose-600";
    
    const colors = {
      info: "from-blue-500 to-cyan-600",
      success: "from-green-500 to-emerald-600",
      warning: "from-orange-500 to-amber-600",
      error: "from-red-500 to-rose-600",
      invoice: "from-purple-500 to-pink-600",
      payment: "from-green-500 to-teal-600",
      reminder: "from-yellow-500 to-orange-600",
      system: "from-gray-500 to-slate-600",
      ai_insight: "from-indigo-500 to-purple-600"
    };
    return colors[type] || "from-gray-500 to-slate-600";
  };

  const filteredNotifications = filter === "all" 
    ? notifications 
    : filter === "unread"
    ? notifications.filter(n => !n.is_read)
    : notifications.filter(n => n.type === filter);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative hover:bg-[#00B4D8]/10">
          <Bell className="w-5 h-5 text-[#0077B6]" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96 max-h-[600px] overflow-y-auto p-0">
        <div className="sticky top-0 bg-white border-b p-4 z-10">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-lg">الإشعارات</h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => markAllAsReadMutation.mutate()}
                  className="text-xs"
                >
                  <CheckCheck className="w-4 h-4 ml-1" />
                  قراءة الكل
                </Button>
              )}
            </div>
          </div>
          
          <div className="flex gap-2 flex-wrap">
            <Button
              size="sm"
              variant={filter === "all" ? "default" : "outline"}
              onClick={() => setFilter("all")}
              className="text-xs"
            >
              الكل ({notifications.length})
            </Button>
            <Button
              size="sm"
              variant={filter === "unread" ? "default" : "outline"}
              onClick={() => setFilter("unread")}
              className="text-xs"
            >
              غير مقروءة ({unreadCount})
            </Button>
            <Button
              size="sm"
              variant={filter === "ai_insight" ? "default" : "outline"}
              onClick={() => setFilter("ai_insight")}
              className="text-xs"
            >
              AI Insights
            </Button>
          </div>
        </div>

        <div className="p-2">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600 text-sm">لا توجد إشعارات</p>
            </div>
          ) : (
            <AnimatePresence>
              {filteredNotifications.map((notification, index) => {
                const Icon = getIcon(notification.type);
                const color = getColor(notification.type, notification.priority);
                
                return (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: index * 0.05 }}
                    className={`p-3 mb-2 rounded-xl border-2 hover:shadow-lg transition-all cursor-pointer ${
                      notification.is_read 
                        ? 'bg-gray-50 border-gray-200' 
                        : 'bg-white border-blue-200 shadow-md'
                    }`}
                    onClick={() => {
                      if (!notification.is_read) {
                        markAsReadMutation.mutate({ id: notification.id });
                      }
                      if (notification.action_url) {
                        window.location.href = notification.action_url;
                      }
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 bg-gradient-to-r ${color} rounded-xl flex items-center justify-center shrink-0`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className={`font-semibold text-sm ${!notification.is_read ? 'text-gray-900' : 'text-gray-600'}`}>
                            {notification.title}
                          </h4>
                          {notification.priority === "urgent" && (
                            <Badge className="bg-red-500 text-white text-xs shrink-0">
                              عاجل
                            </Badge>
                          )}
                        </div>
                        
                        <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                          {notification.message}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">
                            {new Date(notification.created_date).toLocaleDateString('ar-SA', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                          
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteMutation.mutate(notification.id);
                            }}
                            className="h-6 w-6 p-0 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}