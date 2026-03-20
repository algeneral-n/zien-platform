import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Folder, Plus, Users, Clock, DollarSign, TrendingUp, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function ProjectManagementModule({ companyId }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const queryClient = useQueryClient();

  const { data: projects = [] } = useQuery({
    queryKey: ['projects', companyId],
    queryFn: () => base44.entities.Project.filter({ company_id: companyId }),
    enabled: !!companyId
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees', companyId],
    queryFn: () => base44.entities.Employee.filter({ company_id: companyId }),
    enabled: !!companyId
  });

  const { data: timeLogs = [] } = useQuery({
    queryKey: ['time_logs', companyId],
    queryFn: () => base44.entities.ProjectTimeLog.filter({ company_id: companyId }),
    enabled: !!companyId
  });

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    start_date: "",
    end_date: "",
    budget: 0,
    client_name: "",
    team_members: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Project.create({
      company_id: companyId,
      ...data
    }),
    onSuccess: () => {
      queryClient.invalidateQueries(['projects']);
      toast.success("تم إنشاء المشروع");
      setDialogOpen(false);
      resetForm();
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      start_date: "",
      end_date: "",
      budget: 0,
      client_name: "",
      team_members: []
    });
  };

  const getProjectStats = (projectId) => {
    const logs = timeLogs.filter(log => log.project_id === projectId);
    const totalHours = logs.reduce((sum, log) => sum + log.hours_worked, 0);
    const totalCost = logs.reduce((sum, log) => sum + (log.cost || 0), 0);
    return { totalHours, totalCost };
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Folder className="w-5 h-5" />
            إدارة المشاريع
          </CardTitle>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-600 to-cyan-600">
                <Plus className="w-4 h-4 ml-2" />
                مشروع جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>إضافة مشروع جديد</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>اسم المشروع</Label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label>اسم العميل</Label>
                    <Input
                      value={formData.client_name}
                      onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <Label>الوصف</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>تاريخ البدء</Label>
                    <Input
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label>تاريخ الانتهاء</Label>
                    <Input
                      type="date"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>الميزانية (درهم)</Label>
                    <Input
                      type="number"
                      value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: Number(e.target.value) })}
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full">إنشاء المشروع</Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project, index) => {
              const stats = getProjectStats(project.id);
              const budgetUsed = (stats.totalCost / (project.budget || 1)) * 100;
              
              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="hover:shadow-xl transition-all">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="text-lg font-bold">{project.name}</h3>
                        <Badge className={
                          project.status === 'completed' ? 'bg-green-600' :
                          project.status === 'in_progress' ? 'bg-blue-600' :
                          project.status === 'on_hold' ? 'bg-orange-600' :
                          'bg-gray-600'
                        }>
                          {project.status === 'completed' ? 'مكتمل' :
                           project.status === 'in_progress' ? 'قيد التنفيذ' :
                           project.status === 'on_hold' ? 'متوقف' :
                           project.status === 'planning' ? 'تخطيط' : 'ملغي'}
                        </Badge>
                      </div>
                      
                      {project.client_name && (
                        <p className="text-sm text-gray-600 mb-3">العميل: {project.client_name}</p>
                      )}

                      <div className="space-y-2 text-sm mb-4">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            ساعات العمل:
                          </span>
                          <span className="font-bold">{stats.totalHours.toFixed(1)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600 flex items-center gap-1">
                            <DollarSign className="w-3 h-3" />
                            التكلفة:
                          </span>
                          <span className="font-bold">{stats.totalCost.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600 flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            الميزانية:
                          </span>
                          <span className="font-bold">{project.budget?.toLocaleString() || 0}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600 flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            الفريق:
                          </span>
                          <span className="font-bold">{project.team_members?.length || 0}</span>
                        </div>
                      </div>

                      <div className="mb-3">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span>التقدم</span>
                          <span>{project.progress || 0}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-blue-600 to-cyan-600 h-2 rounded-full"
                            style={{ width: `${project.progress || 0}%` }}
                          />
                        </div>
                      </div>

                      {budgetUsed > 90 && (
                        <div className="flex items-center gap-2 text-xs text-orange-600 bg-orange-50 p-2 rounded">
                          <AlertCircle className="w-3 h-3" />
                          <span>تجاوز 90% من الميزانية</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}