import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "../components/hooks/useLanguage";
import UsageIndicator from "../components/subscription/UsageIndicator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import RARETaskAnalyzer from "../components/ai/RARETaskAnalyzer";
import { GamificationHelper } from "../components/gamification/EnhancedGamification";
import { AgentCollaboration } from "../components/agents/AgentCollaborationEngine";
import KanbanBoard from "../components/tasks/KanbanBoard";
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Plus, 
  Edit, 
  Trash2,
  User,
  Calendar,
  Filter,
  TrendingUp,
  Brain,
  LayoutGrid,
  Kanban
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function Tasks() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [viewMode, setViewMode] = useState("kanban"); // "kanban" or "grid"
  const { t, isRTL } = useLanguage();
  const [user, setUser] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);

  const [formData, setFormData] = useState({
    company_id: "",
    title: "",
    description: "",
    assigned_to: "",
    deadline: "",
    priority: "medium",
    status: "pending",
    category: "other",
    estimated_hours: 0,
    progress: 0
  });

  const queryClient = useQueryClient();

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

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const { data: employees } = useQuery({
    queryKey: ['employees', selectedCompany],
    queryFn: () => selectedCompany 
      ? base44.entities.Employee.filter({ company_id: selectedCompany })
      : base44.entities.Employee.list(),
    initialData: [],
    enabled: !!selectedCompany
  });

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks', selectedCompany, user?.email],
    queryFn: async () => {
      if (user?.role === 'admin') {
        if (selectedCompany) {
          return base44.entities.Task.filter({ company_id: selectedCompany }, '-created_date');
        }
        return base44.entities.Task.list('-created_date');
      } else {
        const filter = {
          $or: [
            { created_by: user?.email },
            { assigned_to: user?.email }
          ]
        };
        if (selectedCompany) {
          filter.company_id = selectedCompany;
        }
        return base44.entities.Task.filter(filter, '-created_date');
      }
    },
    initialData: [],
    enabled: !!user
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Task.create(data),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setDialogOpen(false);
      resetForm();
      
      // Award points for creating task
      if (user) {
        await GamificationHelper.awardPoints(user.email, 20, 'task_created');
      }
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Task.update(id, data),
    onSuccess: async (_, { data }) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setDialogOpen(false);
      resetForm();
      
      // Award points for completing task
      if (user && data.status === 'completed') {
        await GamificationHelper.awardPoints(user.email, 50, 'task_completed');
        await GamificationHelper.awardBadge(user.email, 'first_task');
      }
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Task.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingTask) {
      updateMutation.mutate({ id: editingTask.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData(task);
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      company_id: "",
      title: "",
      description: "",
      assigned_to: "",
      deadline: "",
      priority: "medium",
      status: "pending",
      category: "other",
      estimated_hours: 0,
      progress: 0
    });
    setEditingTask(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed": return "bg-green-100 text-green-700 border-green-200";
      case "in_progress": return "bg-blue-100 text-blue-700 border-blue-200";
      case "cancelled": return "bg-gray-100 text-gray-700 border-gray-200";
      default: return "bg-orange-100 text-orange-700 border-orange-200";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "urgent": return "bg-red-100 text-red-700 border-red-200";
      case "high": return "bg-orange-100 text-orange-700 border-orange-200";
      case "medium": return "bg-yellow-100 text-yellow-700 border-yellow-200";
      default: return "bg-blue-100 text-blue-700 border-blue-200";
    }
  };

  const filteredTasks = tasks.filter(task => {
    const statusMatch = filterStatus === "all" || task.status === filterStatus;
    const priorityMatch = filterPriority === "all" || task.priority === filterPriority;
    return statusMatch && priorityMatch;
  });

  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === "pending").length,
    inProgress: tasks.filter(t => t.status === "in_progress").length,
    completed: tasks.filter(t => t.status === "completed").length
  };

  // Charts data
  const tasksByPriority = [
    { name: t('low'), value: tasks.filter(t => t.priority === 'low').length },
    { name: t('medium'), value: tasks.filter(t => t.priority === 'medium').length },
    { name: t('high'), value: tasks.filter(t => t.priority === 'high').length },
    { name: t('urgent'), value: tasks.filter(t => t.priority === 'urgent').length }
  ];

  const completionTrend = [
    { day: isRTL ? 'الأحد' : 'Sun', completed: 3, total: 8 },
    { day: isRTL ? 'الاثنين' : 'Mon', completed: 5, total: 10 },
    { day: isRTL ? 'الثلاثاء' : 'Tue', completed: 4, total: 7 },
    { day: isRTL ? 'الأربعاء' : 'Wed', completed: 6, total: 9 },
    { day: isRTL ? 'الخميس' : 'Thu', completed: 7, total: 11 },
    { day: isRTL ? 'الجمعة' : 'Fri', completed: 2, total: 5 },
    { day: isRTL ? 'السبت' : 'Sat', completed: 1, total: 3 }
  ];

  const quickActions = [
    { label: t('urgentTask'), action: () => { setFormData({...formData, priority: 'urgent'}); setDialogOpen(true); } },
    { label: t('todayTasks'), action: () => setFilterStatus('pending') },
    { label: t('completedThisWeek'), action: () => setFilterStatus('completed') }
  ];

  const handleAutoAssign = (assignments) => {
    assignments.forEach(async (assignment) => {
      const task = tasks.find(t => t.title === assignment.task_title);
      if (task) {
        await updateMutation.mutate({
          id: task.id,
          data: { ...task, assigned_to: assignment.recommended_employee }
        });
      }
    });
  };

  const handleAutoSchedule = (rankings) => {
    rankings.forEach(async (ranking, index) => {
      const task = tasks.find(t => t.title === ranking.task_title);
      if (task) {
        const priorityMap = { 0: "urgent", 1: "high", 2: "medium" };
        await updateMutation.mutate({
          id: task.id,
          data: { ...task, priority: priorityMap[index] || "low" }
        });
      }
    });
  };

  // معالجات Kanban
  const handleKanbanTaskUpdate = async (taskId, data) => {
    await updateMutation.mutateAsync({ id: taskId, data });
  };

  const handleKanbanTaskCreate = async (taskData) => {
    await createMutation.mutateAsync({
      ...taskData,
      company_id: selectedCompany || companies[0]?.id || ""
    });
  };

  const handleKanbanTaskDelete = async (taskId) => {
    if (confirm(t('confirmDeleteTask'))) {
      await deleteMutation.mutateAsync(taskId);
    }
  };

  return (
    <Tabs defaultValue="tasks" className="space-y-6">
      <TabsList className="grid w-full grid-cols-3 max-w-lg">
        <TabsTrigger value="tasks">{t('taskManagement')}</TabsTrigger>
        <TabsTrigger value="kanban">
          <Kanban className="w-4 h-4 ml-2" />
          Kanban
        </TabsTrigger>
        <TabsTrigger value="ai">
          <Brain className="w-4 h-4 ml-2" />
          RARE AI
        </TabsTrigger>
      </TabsList>

      <TabsContent value="tasks" className="space-y-6">
        <UsageIndicator feature="tasks" />

        {/* Header - Mobile Optimized */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-500 to-cyan-600 rounded-2xl sm:rounded-3xl p-4 sm:p-8 text-white shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 backdrop-blur-xl rounded-xl sm:rounded-2xl flex items-center justify-center">
                <CheckCircle className="w-7 h-7 sm:w-10 sm:h-10 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-4xl font-bold">{t('tasks')}</h1>
                <p className="text-sm sm:text-lg text-white/90 mt-1">{t('organizeAndTrack')}</p>
              </div>
            </div>
            <Dialog open={dialogOpen} onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button className="bg-white text-blue-600 hover:bg-blue-50">
                  <Plus className="w-4 h-4 sm:w-5 sm:h-5 ml-2" />
                  <span className="hidden sm:inline">{t('newTask')}</span>
                  <span className="sm:hidden">{t('new')}</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="text-2xl">
                    {editingTask ? t('editTask') : t('createNewTask')}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>{t('company')} *</Label>
                      <Select
                        value={formData.company_id}
                        onValueChange={(value) => setFormData({ ...formData, company_id: value })}
                        required
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder={t('selectCompany')} />
                        </SelectTrigger>
                        <SelectContent>
                          {companies.map((company) => (
                            <SelectItem key={company.id} value={company.id}>
                              {company.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>{t('taskTitle')} *</Label>
                      <Input
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label>{t('description')}</Label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="mt-1"
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>{t('assignedTo')}</Label>
                      <Input
                        type="email"
                        value={formData.assigned_to}
                        onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}
                        placeholder={t('email')}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>{t('deadline')} *</Label>
                      <Input
                        type="date"
                        value={formData.deadline}
                        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                        required
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label>{t('priority')}</Label>
                      <Select
                        value={formData.priority}
                        onValueChange={(value) => setFormData({ ...formData, priority: value })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">{t('low')}</SelectItem>
                          <SelectItem value="medium">{t('medium')}</SelectItem>
                          <SelectItem value="high">{t('high')}</SelectItem>
                          <SelectItem value="urgent">{t('urgent')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>{t('status')}</Label>
                      <Select
                        value={formData.status}
                        onValueChange={(value) => setFormData({ ...formData, status: value })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">{t('pending')}</SelectItem>
                          <SelectItem value="in_progress">{t('inProgress')}</SelectItem>
                          <SelectItem value="completed">{t('completed')}</SelectItem>
                          <SelectItem value="cancelled">{t('cancelled')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>{t('category')}</Label>
                      <Select
                        value={formData.category}
                        onValueChange={(value) => setFormData({ ...formData, category: value })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="development">{t('development')}</SelectItem>
                          <SelectItem value="design">{t('design')}</SelectItem>
                          <SelectItem value="marketing">{t('marketing')}</SelectItem>
                          <SelectItem value="sales">{t('sales')}</SelectItem>
                          <SelectItem value="hr">{t('hr')}</SelectItem>
                          <SelectItem value="finance">{t('finance')}</SelectItem>
                          <SelectItem value="other">{t('other')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>{t('estimatedHours')}</Label>
                      <Input
                        type="number"
                        value={formData.estimated_hours}
                        onChange={(e) => setFormData({ ...formData, estimated_hours: parseFloat(e.target.value) || 0 })}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>{t('completionPercentage')} (%)</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={formData.progress}
                        onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) || 0 })}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button type="submit" className="flex-1 bg-gradient-to-r from-[#00B4D8] to-[#0077B6]">
                      {editingTask ? t('updateTask') : t('createTask')}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setDialogOpen(false);
                        resetForm();
                      }}
                      className="flex-1"
                    >
                      {t('cancel')}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <Card>
          <CardContent className="py-3">
            <div className="flex flex-wrap gap-2">
              {quickActions.map((qa, i) => (
                <Button key={i} variant="outline" size="sm" onClick={qa.action}>
                  {t(qa.label)}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Stats - Mobile Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-3 sm:p-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-0">
                <div className="text-center sm:text-right">
                  <p className="text-xs sm:text-sm text-gray-600">{t('totalTasks')}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">{stats.total}</p>
                </div>
                <CheckCircle className="w-8 h-8 sm:w-10 sm:h-10 text-[#00B4D8]" />
              </div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-3 sm:p-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-0">
                <div className="text-center sm:text-right">
                  <p className="text-xs sm:text-sm text-gray-600">{t('pendingTasks')}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-orange-600 mt-1">{stats.pending}</p>
                </div>
                <Clock className="w-8 h-8 sm:w-10 sm:h-10 text-orange-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-3 sm:p-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-0">
                <div className="text-center sm:text-right">
                  <p className="text-xs sm:text-sm text-gray-600">{t('inProgress')}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-blue-600 mt-1">{stats.inProgress}</p>
                </div>
                <TrendingUp className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-3 sm:p-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-0">
                <div className="text-center sm:text-right">
                  <p className="text-xs sm:text-sm text-gray-600">{t('completedTasks')}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-1">{stats.completed}</p>
                </div>
                <CheckCircle className="w-8 h-8 sm:w-10 sm:h-10 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('completionTrend')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={completionTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={2} name={t('completed')} />
                  <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} name={t('total')} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('tasksByPriority')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={tasksByPriority}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#00B4D8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="py-4">
            <div className="flex flex-wrap items-center gap-2 sm:gap-4">
              <Filter className="w-5 h-5 text-gray-600" />
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-32 sm:w-40">
                  <SelectValue placeholder={t('status')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('allStatuses')}</SelectItem>
                  <SelectItem value="pending">{t('pending')}</SelectItem>
                  <SelectItem value="in_progress">{t('inProgress')}</SelectItem>
                  <SelectItem value="completed">{t('completed')}</SelectItem>
                  <SelectItem value="cancelled">{t('cancelled')}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterPriority} onValueChange={setFilterPriority}>
                <SelectTrigger className="w-32 sm:w-40">
                  <SelectValue placeholder={t('priority')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('allPriorities')}</SelectItem>
                  <SelectItem value="low">{t('low')}</SelectItem>
                  <SelectItem value="medium">{t('medium')}</SelectItem>
                  <SelectItem value="high">{t('high')}</SelectItem>
                  <SelectItem value="urgent">{t('urgent')}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={selectedCompany || ""} onValueChange={setSelectedCompany}>
                <SelectTrigger className="w-36 sm:w-48">
                  <SelectValue placeholder={t('allCompanies')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>{t('allCompanies')}</SelectItem>
                  {companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Tasks Grid - Mobile Responsive */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          <AnimatePresence>
            {filteredTasks.map((task, index) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="hover:shadow-xl transition-all duration-300">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-base sm:text-lg">{task.title}</CardTitle>
                      <Badge className={getPriorityColor(task.priority)}>
                        {task.priority}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {task.description && (
                        <p className="text-xs sm:text-sm text-gray-600 line-clamp-2">{task.description}</p>
                      )}
                      
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
                          <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span>{new Date(task.deadline).toLocaleDateString('ar-SA')}</span>
                        </div>
                        {task.assigned_to && (
                          <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
                            <User className="w-3 h-3 sm:w-4 sm:h-4" />
                            <span className="truncate">{task.assigned_to}</span>
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs sm:text-sm mb-1">
                          <span className="text-gray-600">{t('progress')}</span>
                          <span className="font-bold text-[#00B4D8]">{task.progress}%</span>
                        </div>
                        <Progress value={task.progress} className="h-2" />
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t">
                        <Badge className={getStatusColor(task.status)}>
                          {t(task.status)}
                        </Badge>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(task)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (confirm(t('confirmDeleteTask'))) {
                                deleteMutation.mutate(task.id);
                              }
                            }}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredTasks.length === 0 && (
          <Card>
            <CardContent className="py-20 text-center">
              <CheckCircle className="w-20 h-20 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">{t('noTasks')}</h3>
              <p className="text-gray-600">{t('startCreatingTask')}</p>
            </CardContent>
          </Card>
        )}
      </TabsContent>

      <TabsContent value="kanban" className="space-y-6">
        <UsageIndicator feature="tasks" />
        
        {/* Kanban Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl sm:rounded-3xl p-4 sm:p-8 text-white shadow-2xl"
        >
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 backdrop-blur-xl rounded-xl sm:rounded-2xl flex items-center justify-center">
              <Kanban className="w-7 h-7 sm:w-10 sm:h-10 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-4xl font-bold">Kanban Board</h1>
              <p className="text-sm sm:text-lg text-white/90 mt-1">
                {isRTL ? 'اسحب وأفلت المهام لتحديث حالتها' : 'Drag and drop tasks to update status'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Kanban Board */}
        <div className="min-h-[600px]">
          <KanbanBoard
            tasks={tasks}
            onTaskUpdate={handleKanbanTaskUpdate}
            onTaskCreate={handleKanbanTaskCreate}
            onTaskDelete={handleKanbanTaskDelete}
          />
        </div>
      </TabsContent>

      <TabsContent value="ai" className="space-y-6">
        <RARETaskAnalyzer 
          tasks={tasks}
          employees={employees}
          onAutoAssign={handleAutoAssign}
          onAutoSchedule={handleAutoSchedule}
        />
      </TabsContent>
    </Tabs>
  );
}