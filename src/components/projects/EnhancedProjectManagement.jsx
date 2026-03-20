import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Folder, 
  ListChecks, 
  AlertTriangle, 
  DollarSign, 
  FileText,
  Plus,
  CheckCircle,
  Clock,
  Users,
  TrendingUp,
  Calendar
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function EnhancedProjectManagement({ companyId }) {
  const [selectedProject, setSelectedProject] = useState(null);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [riskDialogOpen, setRiskDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: projects = [] } = useQuery({
    queryKey: ['projects', companyId],
    queryFn: () => base44.entities.Project.filter({ company_id: companyId })
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ['tasks', companyId],
    queryFn: () => base44.entities.ProjectTask.filter({ company_id: companyId }),
    enabled: !!selectedProject
  });

  const { data: risks = [] } = useQuery({
    queryKey: ['risks', companyId],
    queryFn: () => base44.entities.ProjectRisk.filter({ company_id: companyId }),
    enabled: !!selectedProject
  });

  const { data: timeLogs = [] } = useQuery({
    queryKey: ['timelogs', companyId],
    queryFn: () => base44.entities.ProjectTimeLog.filter({ company_id: companyId }),
    enabled: !!selectedProject
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees', companyId],
    queryFn: () => base44.entities.Employee.filter({ company_id: companyId })
  });

  const createTaskMutation = useMutation({
    mutationFn: (data) => base44.entities.ProjectTask.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      toast.success("تم إنشاء المهمة");
      setTaskDialogOpen(false);
    }
  });

  const createRiskMutation = useMutation({
    mutationFn: (data) => base44.entities.ProjectRisk.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['risks']);
      toast.success("تم تسجيل المخاطرة");
      setRiskDialogOpen(false);
    }
  });

  const calculateRiskScore = (probability, impact) => {
    const probValues = { very_low: 1, low: 2, medium: 3, high: 4, very_high: 5 };
    const impactValues = { very_low: 1, low: 2, medium: 3, high: 4, very_high: 5 };
    return probValues[probability] * impactValues[impact];
  };

  const projectTasks = tasks.filter(t => t.project_id === selectedProject?.id);
  const projectRisks = risks.filter(r => r.project_id === selectedProject?.id);
  const projectTimeLogs = timeLogs.filter(t => t.project_id === selectedProject?.id);

  // حساب التكاليف والميزانية
  const calculateProjectMetrics = (project) => {
    const projectLogs = timeLogs.filter(t => t.project_id === project.id);
    const projectTasks = tasks.filter(t => t.project_id === project.id);
    
    const totalLaborCost = projectLogs.reduce((sum, log) => sum + (log.cost || 0), 0);
    const totalTaskCost = projectTasks.reduce((sum, task) => sum + (task.actual_cost || 0), 0);
    const totalCost = totalLaborCost + totalTaskCost + (project.material_cost || 0);
    
    const budgetUtilization = project.budget ? (totalCost / project.budget) * 100 : 0;
    const progressVsBudget = project.progress - budgetUtilization;

    return {
      totalCost,
      budgetUtilization,
      progressVsBudget,
      totalLaborCost,
      totalTaskCost
    };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl">
            <Folder className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-gray-900">إدارة المشاريع المتقدمة</h2>
            <p className="text-gray-600">تتبع المهام والمخاطر والتكاليف</p>
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project) => {
          const metrics = calculateProjectMetrics(project);
          const projectTasks = tasks.filter(t => t.project_id === project.id);
          const completedTasks = projectTasks.filter(t => t.status === "completed").length;

          return (
            <motion.div
              key={project.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card 
                className="cursor-pointer hover:shadow-xl transition-all"
                onClick={() => setSelectedProject(project)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{project.name}</CardTitle>
                      <p className="text-sm text-gray-600 mt-1">{project.client_name}</p>
                    </div>
                    <Badge className={`
                      ${project.status === "completed" ? "bg-green-500" :
                        project.status === "in_progress" ? "bg-blue-500" :
                        project.status === "on_hold" ? "bg-yellow-500" :
                        "bg-gray-500"}
                    `}>
                      {project.status === "completed" ? "مكتمل" :
                       project.status === "in_progress" ? "قيد التنفيذ" :
                       project.status === "on_hold" ? "معلق" : "تخطيط"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">التقدم</span>
                    <span className="font-bold">{project.progress || 0}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-purple-500 to-indigo-600 h-2 rounded-full transition-all"
                      style={{ width: `${project.progress || 0}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-gray-600">المهام</p>
                      <p className="font-bold">{completedTasks}/{projectTasks.length}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">الميزانية</p>
                      <p className="font-bold">{metrics.budgetUtilization.toFixed(1)}%</p>
                    </div>
                  </div>

                  {metrics.progressVsBudget < -10 && (
                    <Badge className="bg-red-500 text-white w-full justify-center">
                      ⚠️ تجاوز الميزانية
                    </Badge>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Project Details */}
      {selectedProject && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">{selectedProject.name}</CardTitle>
                <p className="text-gray-600">{selectedProject.description}</p>
              </div>
              <Button variant="outline" onClick={() => setSelectedProject(null)}>
                إغلاق
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="tasks">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="tasks">
                  <ListChecks className="w-4 h-4 ml-2" />
                  المهام
                </TabsTrigger>
                <TabsTrigger value="risks">
                  <AlertTriangle className="w-4 h-4 ml-2" />
                  المخاطر
                </TabsTrigger>
                <TabsTrigger value="budget">
                  <DollarSign className="w-4 h-4 ml-2" />
                  الميزانية
                </TabsTrigger>
                <TabsTrigger value="invoice">
                  <FileText className="w-4 h-4 ml-2" />
                  الفواتير
                </TabsTrigger>
              </TabsList>

              {/* Tasks Tab */}
              <TabsContent value="tasks" className="space-y-4">
                <div className="flex justify-end">
                  <Dialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-gradient-to-r from-blue-500 to-indigo-600">
                        <Plus className="w-4 h-4 ml-2" />
                        إضافة مهمة
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>إضافة مهمة جديدة</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.target);
                        createTaskMutation.mutate({
                          company_id: companyId,
                          project_id: selectedProject.id,
                          project_name: selectedProject.name,
                          task_name: formData.get('task_name'),
                          description: formData.get('description'),
                          status: formData.get('status'),
                          priority: formData.get('priority'),
                          start_date: formData.get('start_date'),
                          due_date: formData.get('due_date'),
                          estimated_hours: parseFloat(formData.get('estimated_hours')),
                          estimated_cost: parseFloat(formData.get('estimated_cost'))
                        });
                      }} className="space-y-4">
                        <div>
                          <Label>اسم المهمة</Label>
                          <Input name="task_name" required />
                        </div>
                        <div>
                          <Label>الوصف</Label>
                          <Textarea name="description" rows={3} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>الحالة</Label>
                            <Select name="status" defaultValue="not_started">
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="not_started">لم تبدأ</SelectItem>
                                <SelectItem value="in_progress">قيد التنفيذ</SelectItem>
                                <SelectItem value="blocked">معلقة</SelectItem>
                                <SelectItem value="completed">مكتملة</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>الأولوية</Label>
                            <Select name="priority" defaultValue="medium">
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="low">منخفضة</SelectItem>
                                <SelectItem value="medium">متوسطة</SelectItem>
                                <SelectItem value="high">عالية</SelectItem>
                                <SelectItem value="critical">حرجة</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>تاريخ البدء</Label>
                            <Input name="start_date" type="date" />
                          </div>
                          <div>
                            <Label>تاريخ الاستحقاق</Label>
                            <Input name="due_date" type="date" />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>الساعات المقدرة</Label>
                            <Input name="estimated_hours" type="number" step="0.5" />
                          </div>
                          <div>
                            <Label>التكلفة المقدرة (درهم)</Label>
                            <Input name="estimated_cost" type="number" step="0.01" />
                          </div>
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button type="button" variant="outline" onClick={() => setTaskDialogOpen(false)}>
                            إلغاء
                          </Button>
                          <Button type="submit">حفظ</Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>

                <div className="space-y-2">
                  {projectTasks.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      لا توجد مهام بعد
                    </div>
                  ) : (
                    projectTasks.map((task) => (
                      <Card key={task.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-bold">{task.task_name}</h4>
                              <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                              <div className="flex items-center gap-4 mt-2 text-sm">
                                <Badge className={`
                                  ${task.priority === "critical" ? "bg-red-500" :
                                    task.priority === "high" ? "bg-orange-500" :
                                    task.priority === "medium" ? "bg-yellow-500" :
                                    "bg-green-500"}
                                `}>
                                  {task.priority === "critical" ? "حرجة" :
                                   task.priority === "high" ? "عالية" :
                                   task.priority === "medium" ? "متوسطة" : "منخفضة"}
                                </Badge>
                                {task.due_date && (
                                  <span className="text-gray-600">
                                    <Calendar className="w-4 h-4 inline ml-1" />
                                    {new Date(task.due_date).toLocaleDateString('ar')}
                                  </span>
                                )}
                              </div>
                            </div>
                            <Badge className={`
                              ${task.status === "completed" ? "bg-green-500" :
                                task.status === "in_progress" ? "bg-blue-500" :
                                task.status === "blocked" ? "bg-red-500" :
                                "bg-gray-500"}
                            `}>
                              {task.status === "completed" ? "مكتملة" :
                               task.status === "in_progress" ? "قيد التنفيذ" :
                               task.status === "blocked" ? "معلقة" : "لم تبدأ"}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>

              {/* Risks Tab */}
              <TabsContent value="risks" className="space-y-4">
                <div className="flex justify-end">
                  <Dialog open={riskDialogOpen} onOpenChange={setRiskDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-gradient-to-r from-red-500 to-orange-600">
                        <Plus className="w-4 h-4 ml-2" />
                        إضافة مخاطرة
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>تسجيل مخاطرة جديدة</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.target);
                        const probability = formData.get('probability');
                        const impact = formData.get('impact');
                        
                        createRiskMutation.mutate({
                          company_id: companyId,
                          project_id: selectedProject.id,
                          project_name: selectedProject.name,
                          risk_title: formData.get('risk_title'),
                          description: formData.get('description'),
                          category: formData.get('category'),
                          probability,
                          impact,
                          risk_score: calculateRiskScore(probability, impact),
                          status: "identified",
                          mitigation_plan: formData.get('mitigation_plan'),
                          owner: formData.get('owner'),
                          identified_date: new Date().toISOString().split('T')[0]
                        });
                      }} className="space-y-4">
                        <div>
                          <Label>عنوان المخاطرة</Label>
                          <Input name="risk_title" required />
                        </div>
                        <div>
                          <Label>الوصف</Label>
                          <Textarea name="description" rows={3} />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <Label>الفئة</Label>
                            <Select name="category">
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="technical">تقنية</SelectItem>
                                <SelectItem value="financial">مالية</SelectItem>
                                <SelectItem value="resource">موارد</SelectItem>
                                <SelectItem value="schedule">جدولة</SelectItem>
                                <SelectItem value="external">خارجية</SelectItem>
                                <SelectItem value="quality">جودة</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>الاحتمالية</Label>
                            <Select name="probability">
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="very_low">منخفضة جداً</SelectItem>
                                <SelectItem value="low">منخفضة</SelectItem>
                                <SelectItem value="medium">متوسطة</SelectItem>
                                <SelectItem value="high">عالية</SelectItem>
                                <SelectItem value="very_high">عالية جداً</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>التأثير</Label>
                            <Select name="impact">
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="very_low">منخفض جداً</SelectItem>
                                <SelectItem value="low">منخفض</SelectItem>
                                <SelectItem value="medium">متوسط</SelectItem>
                                <SelectItem value="high">عالي</SelectItem>
                                <SelectItem value="very_high">عالي جداً</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label>خطة التخفيف</Label>
                          <Textarea name="mitigation_plan" rows={3} />
                        </div>
                        <div>
                          <Label>المسؤول</Label>
                          <Input name="owner" />
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button type="button" variant="outline" onClick={() => setRiskDialogOpen(false)}>
                            إلغاء
                          </Button>
                          <Button type="submit">حفظ</Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>

                <div className="space-y-2">
                  {projectRisks.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      لا توجد مخاطر مسجلة
                    </div>
                  ) : (
                    projectRisks.map((risk) => (
                      <Card key={risk.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="font-bold">{risk.risk_title}</h4>
                                <Badge className={`
                                  ${risk.risk_score >= 15 ? "bg-red-600" :
                                    risk.risk_score >= 10 ? "bg-orange-500" :
                                    risk.risk_score >= 5 ? "bg-yellow-500" :
                                    "bg-green-500"}
                                  text-white
                                `}>
                                  درجة المخاطرة: {risk.risk_score}/25
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600">{risk.description}</p>
                              {risk.mitigation_plan && (
                                <div className="mt-2 p-2 bg-blue-50 rounded">
                                  <p className="text-xs font-semibold text-blue-900">خطة التخفيف:</p>
                                  <p className="text-xs text-blue-700">{risk.mitigation_plan}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>

              {/* Budget Tab */}
              <TabsContent value="budget">
                {(() => {
                  const metrics = calculateProjectMetrics(selectedProject);
                  return (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm">الميزانية المخصصة</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-2xl font-bold">{selectedProject.budget?.toLocaleString()} درهم</p>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm">إجمالي التكاليف</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-2xl font-bold text-orange-600">
                              {metrics.totalCost.toLocaleString()} درهم
                            </p>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm">نسبة الاستهلاك</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className={`text-2xl font-bold ${metrics.budgetUtilization > 100 ? 'text-red-600' : 'text-green-600'}`}>
                              {metrics.budgetUtilization.toFixed(1)}%
                            </p>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm">المتبقي</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className={`text-2xl font-bold ${(selectedProject.budget - metrics.totalCost) < 0 ? 'text-red-600' : 'text-green-600'}`}>
                              {(selectedProject.budget - metrics.totalCost).toLocaleString()} درهم
                            </p>
                          </CardContent>
                        </Card>
                      </div>

                      <Card>
                        <CardHeader>
                          <CardTitle>تفصيل التكاليف</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 bg-blue-50 rounded">
                              <span className="font-semibold">تكاليف العمالة</span>
                              <span className="font-bold text-blue-600">{metrics.totalLaborCost.toLocaleString()} درهم</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-green-50 rounded">
                              <span className="font-semibold">تكاليف المواد</span>
                              <span className="font-bold text-green-600">{(selectedProject.material_cost || 0).toLocaleString()} درهم</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-purple-50 rounded">
                              <span className="font-semibold">تكاليف أخرى</span>
                              <span className="font-bold text-purple-600">{metrics.totalTaskCost.toLocaleString()} درهم</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })()}
              </TabsContent>

              {/* Invoice Tab */}
              <TabsContent value="invoice">
                <Card>
                  <CardHeader>
                    <CardTitle>إنشاء فاتورة مشروع</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">
                      يمكنك إنشاء فاتورة بناءً على الوقت المسجل والتكاليف الفعلية
                    </p>
                    <Button className="bg-gradient-to-r from-green-500 to-emerald-600">
                      <FileText className="w-4 h-4 ml-2" />
                      إنشاء فاتورة
                    </Button>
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