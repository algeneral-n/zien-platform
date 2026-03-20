import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BookOpen, Plus, Award, Clock, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function TrainingTracking({ companyId, employees = [] }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    employee_id: "",
    training_title: "",
    training_type: "online",
    provider: "",
    start_date: "",
    end_date: "",
    duration_hours: 0,
    status: "planned"
  });

  const queryClient = useQueryClient();

  const { data: trainings = [] } = useQuery({
    queryKey: ['trainings', companyId],
    queryFn: () => base44.entities.TrainingRecord.filter({ company_id: companyId }),
    enabled: !!companyId
  });

  const createTraining = useMutation({
    mutationFn: (data) => base44.entities.TrainingRecord.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['trainings']);
      toast.success('تم إضافة التدريب بنجاح');
      setShowForm(false);
    }
  });

  const handleSubmit = () => {
    if (!formData.employee_id || !formData.training_title) {
      toast.error('يرجى ملء الحقول المطلوبة');
      return;
    }

    createTraining.mutate({
      company_id: companyId,
      ...formData,
      completion_percentage: 0
    });
  };

  // Calculate training stats
  const stats = {
    total: trainings.length,
    completed: trainings.filter(t => t.status === 'completed').length,
    inProgress: trainings.filter(t => t.status === 'in_progress').length,
    totalHours: trainings.reduce((sum, t) => sum + (t.duration_hours || 0), 0)
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return 'bg-green-100 text-green-700';
      case 'in_progress': return 'bg-blue-100 text-blue-700';
      case 'planned': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      planned: 'مخطط',
      in_progress: 'جاري',
      completed: 'مكتمل',
      cancelled: 'ملغي'
    };
    return labels[status] || status;
  };

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-indigo-600" />
          تتبع التدريب والتطوير
        </h2>
        <Button onClick={() => setShowForm(true)} className="bg-indigo-600">
          <Plus className="w-4 h-4 ml-2" />
          تدريب جديد
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
          <CardContent className="p-4">
            <BookOpen className="w-6 h-6 mb-2 opacity-80" />
            <p className="text-sm opacity-90">إجمالي التدريبات</p>
            <p className="text-3xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
          <CardContent className="p-4">
            <Award className="w-6 h-6 mb-2 opacity-80" />
            <p className="text-sm opacity-90">مكتملة</p>
            <p className="text-3xl font-bold">{stats.completed}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
          <CardContent className="p-4">
            <TrendingUp className="w-6 h-6 mb-2 opacity-80" />
            <p className="text-sm opacity-90">قيد التنفيذ</p>
            <p className="text-3xl font-bold">{stats.inProgress}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
          <CardContent className="p-4">
            <Clock className="w-6 h-6 mb-2 opacity-80" />
            <p className="text-sm opacity-90">إجمالي الساعات</p>
            <p className="text-3xl font-bold">{stats.totalHours}</p>
          </CardContent>
        </Card>
      </div>

      {/* Trainings List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {trainings.map((training) => {
          const employee = employees.find(e => e.id === training.employee_id);

          return (
            <motion.div
              key={training.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{training.training_title}</CardTitle>
                  <p className="text-sm text-gray-500">{employee?.full_name}</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge className={getStatusColor(training.status)}>
                      {getStatusLabel(training.status)}
                    </Badge>
                    <span className="text-sm text-gray-500">{training.duration_hours}h</span>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">التقدم</span>
                      <span className="font-semibold">{training.completion_percentage}%</span>
                    </div>
                    <Progress value={training.completion_percentage} className="h-2" />
                  </div>

                  <div className="space-y-1 text-sm">
                    <p className="flex justify-between">
                      <span className="text-gray-600">النوع:</span>
                      <span className="font-semibold">{training.training_type}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-gray-600">المقدم:</span>
                      <span className="font-semibold">{training.provider || 'N/A'}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-gray-600">البداية:</span>
                      <span className="font-semibold">{new Date(training.start_date).toLocaleDateString('ar-SA')}</span>
                    </p>
                  </div>

                  {training.score && (
                    <div className="bg-green-50 rounded-lg p-2 text-center">
                      <p className="text-sm text-gray-600">الدرجة النهائية</p>
                      <p className="text-2xl font-bold text-green-600">{training.score}%</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Add Training Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>إضافة تدريب جديد</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>الموظف *</Label>
              <Select value={formData.employee_id} onValueChange={(val) => setFormData({...formData, employee_id: val})}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر موظف" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map(emp => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>عنوان التدريب *</Label>
              <Input
                value={formData.training_title}
                onChange={(e) => setFormData({...formData, training_title: e.target.value})}
                placeholder="مثال: دورة البرمجة المتقدمة"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>نوع التدريب</Label>
                <Select value={formData.training_type} onValueChange={(val) => setFormData({...formData, training_type: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="internal">داخلي</SelectItem>
                    <SelectItem value="external">خارجي</SelectItem>
                    <SelectItem value="online">أونلاين</SelectItem>
                    <SelectItem value="certification">شهادة</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>مقدم التدريب</Label>
                <Input
                  value={formData.provider}
                  onChange={(e) => setFormData({...formData, provider: e.target.value})}
                  placeholder="اسم المؤسسة"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>تاريخ البداية *</Label>
                <Input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                />
              </div>

              <div>
                <Label>تاريخ الانتهاء</Label>
                <Input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                />
              </div>
            </div>

            <div>
              <Label>المدة (ساعات)</Label>
              <Input
                type="number"
                value={formData.duration_hours}
                onChange={(e) => setFormData({...formData, duration_hours: parseInt(e.target.value)})}
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowForm(false)}>
                إلغاء
              </Button>
              <Button onClick={handleSubmit} disabled={createTraining.isPending}>
                {createTraining.isPending ? 'جاري الحفظ...' : 'إضافة التدريب'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}