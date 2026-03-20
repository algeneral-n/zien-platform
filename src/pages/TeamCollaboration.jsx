import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Plus, 
  MessageSquare, 
  CheckSquare, 
  Calendar,
  Target,
  TrendingUp,
  Send,
  Folder
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function TeamCollaboration() {
  const [user, setUser] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const queryClient = useQueryClient();

  const [projectForm, setProjectForm] = useState({
    name: '',
    description: '',
    deadline: '',
    team_members: []
  });

  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    assigned_to: '',
    priority: 'medium',
    due_date: ''
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const { data: projects = [] } = useQuery({
    queryKey: ['projects', user?.email],
    queryFn: () => base44.entities.Project.list('-created_date'),
    enabled: !!user
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ['tasks', selectedProject?.id],
    queryFn: () => {
      if (selectedProject) {
        return base44.entities.Task.filter({ project_id: selectedProject.id });
      }
      return [];
    },
    enabled: !!selectedProject
  });

  const { data: teamMessages = [] } = useQuery({
    queryKey: ['team-messages', selectedProject?.id],
    queryFn: () => {
      if (selectedProject) {
        return base44.entities.TeamMessage.filter({ project_id: selectedProject.id }, '-created_date', 50);
      }
      return [];
    },
    enabled: !!selectedProject
  });

  const createProjectMutation = useMutation({
    mutationFn: (data) => base44.entities.Project.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setProjectDialogOpen(false);
      setProjectForm({ name: '', description: '', deadline: '', team_members: [] });
      toast.success('✅ تم إنشاء المشروع');
    }
  });

  const createTaskMutation = useMutation({
    mutationFn: (data) => base44.entities.Task.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setTaskDialogOpen(false);
      setTaskForm({ title: '', description: '', assigned_to: '', priority: 'medium', due_date: '' });
      toast.success('✅ تم إضافة المهمة');
    }
  });

  const sendMessageMutation = useMutation({
    mutationFn: (data) => base44.entities.TeamMessage.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-messages'] });
      setChatMessage("");
    }
  });

  const handleCreateProject = (e) => {
    e.preventDefault();
    createProjectMutation.mutate({
      ...projectForm,
      status: 'active',
      progress: 0
    });
  };

  const handleCreateTask = (e) => {
    e.preventDefault();
    createTaskMutation.mutate({
      ...taskForm,
      project_id: selectedProject.id,
      status: 'todo',
      completion_percentage: 0
    });
  };

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return;
    
    sendMessageMutation.mutate({
      project_id: selectedProject.id,
      sender_email: user.email,
      sender_name: user.full_name,
      message: chatMessage,
      message_type: 'text'
    });
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      await base44.entities.Task.update(taskId, { 
        status: newStatus,
        completion_percentage: newStatus === 'done' ? 100 : newStatus === 'in_progress' ? 50 : 0
      });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('تم تحديث المهمة');
    } catch (error) {
      toast.error('فشل التحديث');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-3xl p-8 text-white shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
              <Users className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">التعاون الجماعي</h1>
              <p className="text-lg text-white/90">إدارة المشاريع والفرق والتواصل</p>
            </div>
          </div>
          
          <Dialog open={projectDialogOpen} onOpenChange={setProjectDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-white text-purple-600 hover:bg-white/90">
                <Plus className="w-5 h-5 ml-2" />
                مشروع جديد
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>إنشاء مشروع جديد</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateProject} className="space-y-4 mt-4">
                <div>
                  <Label>اسم المشروع</Label>
                  <Input
                    value={projectForm.name}
                    onChange={(e) => setProjectForm({...projectForm, name: e.target.value})}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>الوصف</Label>
                  <Textarea
                    value={projectForm.description}
                    onChange={(e) => setProjectForm({...projectForm, description: e.target.value})}
                    className="mt-1"
                    rows={3}
                  />
                </div>
                <div>
                  <Label>الموعد النهائي</Label>
                  <Input
                    type="date"
                    value={projectForm.deadline}
                    onChange={(e) => setProjectForm({...projectForm, deadline: e.target.value})}
                    className="mt-1"
                  />
                </div>
                <Button type="submit" className="w-full bg-purple-600">
                  إنشاء المشروع
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {projects.map((project, idx) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            onClick={() => setSelectedProject(project)}
            className={`cursor-pointer transition-all ${
              selectedProject?.id === project.id ? 'ring-2 ring-purple-500' : ''
            }`}
          >
            <Card className="hover:shadow-xl">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{project.name}</CardTitle>
                    <p className="text-sm text-gray-600 mt-1">{project.description}</p>
                  </div>
                  <Badge className={
                    project.status === 'completed' ? 'bg-green-100 text-green-700' :
                    project.status === 'active' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }>
                    {project.status === 'completed' ? 'مكتمل' : 
                     project.status === 'active' ? 'نشط' : 'معلق'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">التقدم</span>
                      <span className="font-bold text-blue-600">{project.progress || 0}%</span>
                    </div>
                    <Progress value={project.progress || 0} className="h-2" />
                  </div>
                  
                  {project.deadline && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      {new Date(project.deadline).toLocaleDateString('ar-SA')}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}

        {projects.length === 0 && (
          <Card className="col-span-3">
            <CardContent className="py-20 text-center">
              <Folder className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">لا توجد مشاريع بعد</p>
              <Button onClick={() => setProjectDialogOpen(true)} className="bg-purple-600">
                <Plus className="w-4 h-4 ml-2" />
                إنشاء أول مشروع
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Project Dashboard */}
      {selectedProject && (
        <Card className="border-2 border-purple-200">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
            <CardTitle className="flex items-center gap-2">
              <Target className="w-6 h-6 text-purple-600" />
              {selectedProject.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs defaultValue="tasks">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="tasks">
                  <CheckSquare className="w-4 h-4 ml-2" />
                  المهام
                </TabsTrigger>
                <TabsTrigger value="chat">
                  <MessageSquare className="w-4 h-4 ml-2" />
                  الدردشة
                </TabsTrigger>
                <TabsTrigger value="overview">
                  <TrendingUp className="w-4 h-4 ml-2" />
                  الملخص
                </TabsTrigger>
              </TabsList>

              {/* Tasks Tab */}
              <TabsContent value="tasks" className="space-y-4">
                <Button onClick={() => setTaskDialogOpen(true)} className="w-full bg-blue-600">
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة مهمة
                </Button>

                <div className="space-y-3">
                  {tasks.map((task, idx) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">{task.title}</h4>
                          <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                        </div>
                        <Badge className={
                          task.priority === 'high' ? 'bg-red-100 text-red-700' :
                          task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-blue-100 text-blue-700'
                        }>
                          {task.priority}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-2 mt-3">
                        <Button
                          size="sm"
                          variant={task.status === 'todo' ? 'default' : 'outline'}
                          onClick={() => updateTaskStatus(task.id, 'todo')}
                          className="text-xs"
                        >
                          معلق
                        </Button>
                        <Button
                          size="sm"
                          variant={task.status === 'in_progress' ? 'default' : 'outline'}
                          onClick={() => updateTaskStatus(task.id, 'in_progress')}
                          className="text-xs"
                        >
                          جاري
                        </Button>
                        <Button
                          size="sm"
                          variant={task.status === 'done' ? 'default' : 'outline'}
                          onClick={() => updateTaskStatus(task.id, 'done')}
                          className="text-xs"
                        >
                          مكتمل
                        </Button>
                      </div>

                      <div className="flex items-center justify-between mt-3 text-xs text-gray-600">
                        <span>المسؤول: {task.assigned_to}</span>
                        {task.due_date && (
                          <span>
                            <Calendar className="w-3 h-3 inline ml-1" />
                            {new Date(task.due_date).toLocaleDateString('ar-SA')}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Task Creation Dialog */}
                <Dialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>مهمة جديدة</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleCreateTask} className="space-y-4 mt-4">
                      <div>
                        <Label>عنوان المهمة</Label>
                        <Input
                          value={taskForm.title}
                          onChange={(e) => setTaskForm({...taskForm, title: e.target.value})}
                          required
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label>الوصف</Label>
                        <Textarea
                          value={taskForm.description}
                          onChange={(e) => setTaskForm({...taskForm, description: e.target.value})}
                          className="mt-1"
                          rows={3}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>المسؤول (البريد)</Label>
                          <Input
                            type="email"
                            value={taskForm.assigned_to}
                            onChange={(e) => setTaskForm({...taskForm, assigned_to: e.target.value})}
                            required
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>الأولوية</Label>
                          <select
                            value={taskForm.priority}
                            onChange={(e) => setTaskForm({...taskForm, priority: e.target.value})}
                            className="w-full mt-1 px-3 py-2 border rounded-md"
                          >
                            <option value="low">منخفضة</option>
                            <option value="medium">متوسطة</option>
                            <option value="high">عالية</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <Label>الموعد النهائي</Label>
                        <Input
                          type="date"
                          value={taskForm.due_date}
                          onChange={(e) => setTaskForm({...taskForm, due_date: e.target.value})}
                          className="mt-1"
                        />
                      </div>
                      <Button type="submit" className="w-full bg-blue-600">
                        إضافة المهمة
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </TabsContent>

              {/* Chat Tab */}
              <TabsContent value="chat" className="space-y-4">
                <Card>
                  <CardContent className="p-0">
                    {/* Messages */}
                    <div className="h-[400px] overflow-y-auto p-4 space-y-3 bg-gray-50">
                      {teamMessages.map((msg, idx) => (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex ${msg.sender_email === user?.email ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`max-w-[70%] rounded-2xl p-3 ${
                            msg.sender_email === user?.email
                              ? 'bg-purple-600 text-white'
                              : 'bg-white border border-gray-200'
                          }`}>
                            <p className="text-xs font-semibold mb-1 opacity-80">
                              {msg.sender_name}
                            </p>
                            <p className="text-sm">{msg.message}</p>
                            <p className="text-xs opacity-70 mt-1">
                              {new Date(msg.created_date).toLocaleTimeString('ar-SA', { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </p>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    {/* Input */}
                    <div className="p-4 border-t bg-white">
                      <div className="flex gap-2">
                        <Input
                          value={chatMessage}
                          onChange={(e) => setChatMessage(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                          placeholder="اكتب رسالة..."
                          className="flex-1"
                        />
                        <Button onClick={handleSendMessage} disabled={!chatMessage.trim()}>
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="bg-blue-50 rounded-lg p-3 text-sm text-blue-700">
                  💡 يمكنك أيضاً الربط مع Slack أو Teams من إعدادات التكاملات
                </div>
              </TabsContent>

              {/* Overview Tab */}
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-4 gap-4">
                  <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
                    <CardContent className="p-4 text-center">
                      <CheckSquare className="w-6 h-6 mx-auto mb-2 opacity-80" />
                      <p className="text-2xl font-bold">{tasks.length}</p>
                      <p className="text-xs opacity-90">إجمالي المهام</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
                    <CardContent className="p-4 text-center">
                      <CheckSquare className="w-6 h-6 mx-auto mb-2 opacity-80" />
                      <p className="text-2xl font-bold">
                        {tasks.filter(t => t.status === 'done').length}
                      </p>
                      <p className="text-xs opacity-90">مكتملة</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white">
                    <CardContent className="p-4 text-center">
                      <CheckSquare className="w-6 h-6 mx-auto mb-2 opacity-80" />
                      <p className="text-2xl font-bold">
                        {tasks.filter(t => t.status === 'in_progress').length}
                      </p>
                      <p className="text-xs opacity-90">جارية</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
                    <CardContent className="p-4 text-center">
                      <MessageSquare className="w-6 h-6 mx-auto mb-2 opacity-80" />
                      <p className="text-2xl font-bold">{teamMessages.length}</p>
                      <p className="text-xs opacity-90">رسائل</p>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">تفاصيل المشروع</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-gray-600">الوصف</Label>
                      <p className="mt-1 text-gray-900">{selectedProject.description || 'لا يوجد'}</p>
                    </div>
                    <div>
                      <Label className="text-gray-600">الموعد النهائي</Label>
                      <p className="mt-1 text-gray-900">
                        {selectedProject.deadline 
                          ? new Date(selectedProject.deadline).toLocaleDateString('ar-SA')
                          : 'غير محدد'}
                      </p>
                    </div>
                    <div>
                      <Label className="text-gray-600">المنشئ</Label>
                      <p className="mt-1 text-gray-900">{selectedProject.created_by}</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}