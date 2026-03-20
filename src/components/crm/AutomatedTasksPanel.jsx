import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Circle, Clock, Sparkles, Mail, Phone, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function AutomatedTasksPanel({ contactId, companyId }) {
  const queryClient = useQueryClient();

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['automated_tasks', contactId],
    queryFn: () => base44.entities.AutomatedTask.filter({ contact_id: contactId }, '-created_date'),
    initialData: []
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.AutomatedTask.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automated_tasks'] });
      toast.success("تم تحديث حالة المهمة");
    }
  });

  const taskIcons = {
    follow_up_email: Mail,
    follow_up_call: Phone,
    send_proposal: Mail,
    schedule_meeting: Calendar,
    update_status: CheckCircle
  };

  const priorityColors = {
    low: "bg-gray-100 text-gray-800",
    medium: "bg-blue-100 text-blue-800",
    high: "bg-orange-100 text-orange-800",
    urgent: "bg-red-100 text-red-800"
  };

  const statusIcons = {
    pending: Circle,
    in_progress: Clock,
    completed: CheckCircle
  };

  const pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'in_progress');

  if (isLoading) {
    return (
      <div className="text-center py-4">
        <div className="inline-block animate-spin rounded-full h-6 w-6 border-t-4 border-b-4 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-purple-600" />
        <h3 className="font-bold">المهام التلقائية</h3>
        {pendingTasks.length > 0 && (
          <Badge className="bg-orange-500 text-white">{pendingTasks.length}</Badge>
        )}
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-6 text-gray-500 text-sm">
          لا توجد مهام تلقائية حالياً
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.slice(0, 5).map((task, index) => {
            const Icon = taskIcons[task.task_type] || CheckCircle;
            const StatusIcon = statusIcons[task.status];
            
            return (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={`hover:shadow-md transition-shadow ${task.status === 'completed' ? 'opacity-60' : ''}`}>
                  <CardContent className="p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Icon className="w-4 h-4 text-purple-600" />
                          <h4 className="font-semibold text-sm">{task.task_title}</h4>
                        </div>
                        <p className="text-xs text-gray-600 mb-2">{task.task_description}</p>
                        <div className="flex items-center gap-2">
                          <Badge className={priorityColors[task.priority]} size="sm">
                            {task.priority === 'urgent' ? 'عاجل' :
                             task.priority === 'high' ? 'عالي' :
                             task.priority === 'medium' ? 'متوسط' : 'منخفض'}
                          </Badge>
                          {task.ai_generated && (
                            <Badge variant="outline" className="text-xs">
                              <Brain className="w-3 h-3 ml-1" />
                              AI
                            </Badge>
                          )}
                        </div>
                        {task.due_date && (
                          <p className="text-xs text-gray-500 mt-1">
                            الاستحقاق: {new Date(task.due_date).toLocaleDateString('ar-SA')}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col gap-1">
                        {task.status !== 'completed' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 px-2"
                            onClick={() => updateStatusMutation.mutate({ id: task.id, status: 'completed' })}
                          >
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          </Button>
                        )}
                        <StatusIcon className={`w-5 h-5 ${
                          task.status === 'completed' ? 'text-green-600' :
                          task.status === 'in_progress' ? 'text-blue-600' : 'text-gray-400'
                        }`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}