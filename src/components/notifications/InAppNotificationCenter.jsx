import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Bell, CheckCircle, AlertTriangle, Info, X, Trash2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useLanguage } from "../hooks/useLanguage";

export default function InAppNotificationCenter({ user }) {
  const queryClient = useQueryClient();
  const { t, currentLang } = useLanguage();
  const [open, setOpen] = useState(false);

  const { data: notifications = [] } = useQuery({
    queryKey: ['inapp_notifications', user?.email],
    queryFn: () => base44.entities.InAppNotification.filter(
      { user_email: user.email },
      '-created_date',
      15
    ),
    enabled: !!user && open,
    staleTime: 180 * 1000,
    refetchOnWindowFocus: false,
    refetchInterval: false,
    retry: 0
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (notification) => {
      await base44.entities.InAppNotification.update(notification.id, {
        ...notification,
        is_read: true
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inapp_notifications'] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await base44.entities.InAppNotification.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inapp_notifications'] });
      toast.success(currentLang === 'ar' ? 'تم الحذف' : 'Deleted');
    }
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      const unread = notifications.filter(n => !n.is_read);
      for (let i = 0; i < unread.length; i += 5) {
        const batch = unread.slice(i, i + 5);
        await Promise.all(
          batch.map(notification =>
            base44.entities.InAppNotification.update(notification.id, {
              ...notification,
              is_read: true
            })
          )
        );
        if (i + 5 < unread.length) {
          await new Promise(res => setTimeout(res, 300));
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inapp_notifications'] });
      toast.success(currentLang === 'ar' ? 'تم وضع علامة مقروء على الكل' : 'All marked as read');
    }
  });

  const getIcon = (type) => {
    switch (type) {
      case 'success': return CheckCircle;
      case 'warning': return AlertTriangle;
      case 'error': return AlertTriangle;
      default: return Info;
    }
  };

  const getColor = (type) => {
    switch (type) {
      case 'success': return 'bg-green-100 text-green-700';
      case 'warning': return 'bg-yellow-100 text-yellow-700';
      case 'error': return 'bg-red-100 text-red-700';
      default: return 'bg-blue-100 text-blue-700';
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm"
          className="h-10 px-4 rounded-xl bg-gradient-to-b from-[#1a4a6e]/80 to-[#0d2847]/90 hover:from-[#1a4a6e] hover:to-[#143c5a] border-2 border-[#5bc0eb]/50 hover:border-[#5bc0eb]/70 backdrop-blur-sm flex items-center gap-2 relative transition-all shadow-[0_4px_15px_rgba(0,0,0,0.3),0_0_20px_rgba(91,192,235,0.1),inset_0_1px_0_rgba(255,255,255,0.1)]"
        >
          <Bell className="w-4 h-4 text-[#5bc0eb]" />
          <span className="text-xs font-bold text-white/90 whitespace-nowrap">
            {currentLang === 'ar' ? 'الإشعارات' : 'Notifications'}
          </span>
          {unreadCount > 0 && (
            <span className="w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align="end">
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="font-bold text-gray-900">
            {currentLang === 'ar' ? 'الإشعارات' : 'Notifications'}
          </h3>
          {unreadCount > 0 && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => markAllAsReadMutation.mutate()}
              disabled={markAllAsReadMutation.isPending}
            >
              {currentLang === 'ar' ? 'وضع علامة مقروء على الكل' : 'Mark all as read'}
            </Button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-8 text-center">
              <Bell className="w-12 h-12 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-600">
                {currentLang === 'ar' ? 'لا توجد إشعارات' : 'No notifications'}
              </p>
            </div>
          ) : (
            <AnimatePresence>
              {notifications.map((notification) => {
                const Icon = getIcon(notification.type);
                return (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className={`p-4 border-b hover:bg-gray-50 ${
                      !notification.is_read ? 'bg-blue-50/50' : ''
                    }`}
                    onClick={() => {
                      if (!notification.is_read) {
                        markAsReadMutation.mutate(notification);
                      }
                      if (notification.action_url) {
                        window.location.href = notification.action_url;
                      }
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 ${getColor(notification.type)} rounded-full flex items-center justify-center flex-shrink-0`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 text-sm mb-1">
                          {notification.title}
                        </h4>
                        <p className="text-xs text-gray-600 line-clamp-2">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(notification.created_date).toLocaleString('ar-SA')}
                        </p>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteMutation.mutate(notification.id);
                        }}
                        className="flex-shrink-0"
                      >
                        <Trash2 className="w-4 h-4 text-gray-400" />
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}