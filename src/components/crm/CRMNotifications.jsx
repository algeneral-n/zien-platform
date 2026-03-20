import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Calendar, UserPlus, TrendingUp, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function CRMNotifications({ companyId, userEmail }) {
  const [notifications, setNotifications] = useState([]);
  const [dismissed, setDismissed] = useState([]);

  const { data: meetings } = useQuery({
    queryKey: ['upcoming_meetings', companyId],
    queryFn: async () => {
      const allMeetings = await base44.entities.CRMMeeting.filter({ 
        company_id: companyId,
        status: 'scheduled'
      });
      
      const now = new Date();
      const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      
      return allMeetings.filter(m => {
        const meetingDate = new Date(m.meeting_date);
        return meetingDate >= now && meetingDate <= next24Hours;
      });
    },
    initialData: []
  });

  const { data: tasks } = useQuery({
    queryKey: ['pending_tasks', companyId],
    queryFn: async () => {
      const allTasks = await base44.entities.AutomatedTask.filter({ 
        company_id: companyId,
        status: 'pending'
      });
      
      const now = new Date();
      return allTasks.filter(t => {
        if (!t.due_date) return false;
        const dueDate = new Date(t.due_date);
        return dueDate <= new Date(now.getTime() + 24 * 60 * 60 * 1000);
      });
    },
    initialData: []
  });

  const { data: contacts } = useQuery({
    queryKey: ['new_leads', companyId],
    queryFn: async () => {
      const allContacts = await base44.entities.CRMContact.filter({ 
        company_id: companyId,
        status: 'lead'
      });
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      return allContacts.filter(c => new Date(c.created_date) >= today);
    },
    initialData: []
  });

  useEffect(() => {
    const newNotifications = [];

    // إشعارات الاجتماعات
    meetings.forEach(meeting => {
      newNotifications.push({
        id: `meeting-${meeting.id}`,
        type: 'meeting',
        icon: Calendar,
        title: 'اجتماع قادم',
        message: `${meeting.title} مع ${meeting.contact_name}`,
        time: new Date(meeting.meeting_date),
        priority: 'high'
      });
    });

    // إشعارات المهام
    tasks.forEach(task => {
      newNotifications.push({
        id: `task-${task.id}`,
        type: 'task',
        icon: TrendingUp,
        title: 'مهمة مستحقة',
        message: task.task_title,
        time: new Date(task.due_date),
        priority: task.priority
      });
    });

    // إشعارات العملاء الجدد
    if (contacts.length > 0) {
      newNotifications.push({
        id: `leads-${Date.now()}`,
        type: 'lead',
        icon: UserPlus,
        title: 'عملاء محتملون جدد',
        message: `${contacts.length} عميل محتمل جديد اليوم`,
        time: new Date(),
        priority: 'medium'
      });
    }

    setNotifications(newNotifications.filter(n => !dismissed.includes(n.id)));
  }, [meetings, tasks, contacts, dismissed]);

  const handleDismiss = (id) => {
    setDismissed([...dismissed, id]);
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 space-y-2 max-w-sm">
      <AnimatePresence>
        {notifications.slice(0, 3).map((notification) => {
          const Icon = notification.icon;
          const priorityColors = {
            urgent: 'border-red-500 bg-red-50',
            high: 'border-orange-500 bg-orange-50',
            medium: 'border-blue-500 bg-blue-50',
            low: 'border-gray-500 bg-gray-50'
          };

          return (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, x: -50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -50, scale: 0.9 }}
              className={`p-4 bg-white border-l-4 rounded-lg shadow-xl ${priorityColors[notification.priority]}`}
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-sm mb-1">{notification.title}</h4>
                  <p className="text-sm text-gray-700">{notification.message}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {notification.time.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => handleDismiss(notification.id)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}