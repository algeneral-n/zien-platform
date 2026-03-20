import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckSquare, Plus, User, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function TeamTaskBoard({ user }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    assigned_to: "",
    priority: "medium",
    due_date: ""
  });

  const queryClient = useQueryClient();

  const { data: tasks = [] } = useQuery({
    queryKey: ['team_tasks'],
    queryFn: () => base44.entities.TeamTask.list('-created_date')
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users_list'],
    queryFn: () => base44.entities.User.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TeamTask.create({
      ...data,
      assigned_by: user.email
    }),
    onSuccess: () => {
      queryClient.invalidateQueries(['team_tasks']);
      setDialogOpen(false);
      setFormData({ title: "", description: "", assigned_to: "", priority: "medium", due_date: "" });
      toast.success('تم إنشاء المهمة');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.TeamTask.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries(['team_tasks']);
    }
  });

  const columns = [
    { id: 'todo', title: 'للإنجاز', color: 'bg-gray-100' },
    { id: 'in_progress', title: 'قيد التنفيذ', color: 'bg-blue-100' },
    { id: 'review', title: 'مراجعة', color: 'bg-yellow-100' },
    { id: 'done', title: 'مكتمل', color: 'bg-green-100' }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <CheckSquare className="w-6 h-6 text-blue-600" />
          لوحة المهام
        </h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600">
              <Plus className="w-4 h-4 ml-2" />
              مهمة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إنشاء مهمة جديدة</DialogTitle>
            </DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(formData); }} className="space-y-4 mt-4">
              <div>
                <Label>العنوان *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>الوصف</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>تكليف إلى</Label>
                  <Select value={formData.assigned_to} onValueChange={(v) => setFormData({...formData, assigned_to: v})}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر مستخدم" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map(u => (
                        <SelectItem key={u.email} value={u.email}>{u.full_name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>الأولوية</Label>
                  <Select value={formData.priority} onValueChange={(v) => setFormData({...formData, priority: v})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">منخفضة</SelectItem>
                      <SelectItem value="medium">متوسطة</SelectItem>
                      <SelectItem value="high">عالية</SelectItem>
                      <SelectItem value="urgent">عاجلة</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>تاريخ الاستحقاق</Label>
                <Input
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                />
              </div>
              <Button type="submit" className="w-full">إنشاء المهمة</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {columns.map(column => (
          <div key={column.id} className="space-y-3">
            <div className={`${column.color} p-3 rounded-lg`}>
              <h3 className="font-semibold text-sm">{column.title}</h3>
              <p className="text-xs text-gray-600 mt-1">
                {tasks.filter(t => t.status === column.id).length} مهمة
              </p>
            </div>
            
            <div className="space-y-2">
              {tasks.filter(t => t.status === column.id).map((task, i) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-3">
                      <h4 className="font-semibold text-sm mb-2">{task.title}</h4>
                      {task.description && (
                        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{task.description}</p>
                      )}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge className={
                            task.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                            task.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                            'bg-blue-100 text-blue-700'
                          }>
                            {task.priority}
                          </Badge>
                          {task.due_date && (
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(task.due_date).toLocaleDateString('ar-SA')}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1 mt-2">
                        {column.id !== 'done' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-xs h-6"
                            onClick={() => updateMutation.mutate({ 
                              id: task.id, 
                              status: columns[columns.findIndex(c => c.id === column.id) + 1]?.id || 'done'
                            })}
                          >
                            تقدم →
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}