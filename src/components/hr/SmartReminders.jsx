import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { 
  Bell, Plus, Calendar, Upload, FileText, CheckCircle, 
  AlertTriangle, Clock, Sparkles, Loader2, Filter,
  File, TrendingUp, Users, Eye, Edit, Trash2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SmartReminders({ companyId }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("list"); // list or calendar

  const [formData, setFormData] = useState({
    company_id: companyId,
    title: "",
    description: "",
    category: "أخرى",
    priority: "متوسطة",
    due_date: "",
    due_time: "",
    status: "معلق",
    assigned_to: [],
    file_urls: [],
    days_before_reminder: 7,
    recurrence: "لا يتكرر"
  });

  const queryClient = useQueryClient();

  const { data: reminders, isLoading } = useQuery({
    queryKey: ['reminders', companyId],
    queryFn: () => base44.entities.Reminder.filter({ company_id: companyId }, '-due_date'),
    initialData: []
  });

  const { data: employees } = useQuery({
    queryKey: ['employees', companyId],
    queryFn: () => base44.entities.Employee.filter({ company_id: companyId }),
    initialData: []
  });

  const { data: contracts } = useQuery({
    queryKey: ['contracts', companyId],
    queryFn: () => base44.entities.Contract.filter({ company_id: companyId }),
    initialData: []
  });

  const { data: invoices } = useQuery({
    queryKey: ['invoices', companyId],
    queryFn: () => base44.entities.Invoice.filter({ company_id: companyId }),
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Reminder.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      setDialogOpen(false);
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Reminder.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      setDialogOpen(false);
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Reminder.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
    }
  });

  const handleAIAnalysis = async () => {
    setAiAnalyzing(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت نظام ذكي لإدارة التذكيرات والمواعيد. حلل البيانات التالية واقترح تذكيرات مهمة:

الموظفون: ${employees.length}
العقود: ${contracts.length} (نشطة: ${contracts.filter(c => c.status === "نشط").length})
الفواتير: ${invoices.length} (معلقة: ${invoices.filter(i => i.status === "معلقة").length})

بيانات مفصلة:
موظفون: ${JSON.stringify(employees.slice(0, 10).map(e => ({
  name: e.full_name,
  hire_date: e.hire_date,
  position: e.position
})))}

عقود: ${JSON.stringify(contracts.slice(0, 5).map(c => ({
  title: c.title,
  start: c.start_date,
  end: c.end_date,
  status: c.status
})))}

فواتير: ${JSON.stringify(invoices.slice(0, 5).map(i => ({
  number: i.invoice_number,
  client: i.client_name,
  due: i.due_date,
  status: i.status,
  amount: i.total_amount
})))}

قدم:
1. تذكيرات مهمة يجب إضافتها فوراً (5-10 تذكيرات)
2. كل تذكير يجب أن يحتوي على: عنوان، وصف، تصنيف، أولوية، تاريخ استحقاق، الكيان المرتبط
3. ركز على التواريخ القريبة والمتأخرة`,
        response_json_schema: {
          type: "object",
          properties: {
            urgent_reminders: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  category: { type: "string" },
                  priority: { type: "string" },
                  due_date: { type: "string" },
                  related_type: { type: "string" },
                  related_name: { type: "string" }
                }
              }
            },
            analysis_summary: { type: "string" }
          }
        }
      });

      if (response.urgent_reminders?.length > 0) {
        // Create reminders automatically
        for (const reminder of response.urgent_reminders) {
          await createMutation.mutateAsync({
            company_id: companyId,
            title: reminder.title,
            description: reminder.description,
            category: reminder.category,
            priority: reminder.priority,
            due_date: reminder.due_date,
            status: "معلق",
            auto_generated: true,
            related_entity_name: reminder.related_name
          });
        }
        alert(`تم إنشاء ${response.urgent_reminders.length} تذكير بنجاح!\n\n${response.analysis_summary}`);
      }
    } catch (error) {
      alert("فشل التحليل الذكي");
    } finally {
      setAiAnalyzing(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ 
        ...formData, 
        file_urls: [...(formData.file_urls || []), file_url] 
      });
    } catch (error) {
      alert("فشل رفع الملف");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSubmit = { ...formData, company_id: companyId };
    
    if (editingReminder) {
      updateMutation.mutate({ id: editingReminder.id, data: dataToSubmit });
    } else {
      createMutation.mutate(dataToSubmit);
    }
  };

  const handleEdit = (reminder) => {
    setEditingReminder(reminder);
    setFormData(reminder);
    setDialogOpen(true);
  };

  const handleComplete = async (reminder) => {
    await updateMutation.mutateAsync({
      id: reminder.id,
      data: {
        ...reminder,
        status: "مكتمل",
        completed_at: new Date().toISOString()
      }
    });
  };

  const resetForm = () => {
    setFormData({
      company_id: companyId,
      title: "",
      description: "",
      category: "أخرى",
      priority: "متوسطة",
      due_date: "",
      due_time: "",
      status: "معلق",
      assigned_to: [],
      file_urls: [],
      days_before_reminder: 7,
      recurrence: "لا يتكرر"
    });
    setEditingReminder(null);
  };

  const filteredReminders = reminders.filter(r => {
    const matchesCategory = categoryFilter === "all" || r.category === categoryFilter;
    const matchesStatus = statusFilter === "all" || r.status === statusFilter;
    return matchesCategory && matchesStatus;
  });

  // Group by urgency
  const today = new Date().toISOString().split('T')[0];
  const urgentReminders = filteredReminders.filter(r => r.due_date <= today && r.status === "معلق");
  const upcomingReminders = filteredReminders.filter(r => r.due_date > today && r.status === "معلق");
  const completedReminders = filteredReminders.filter(r => r.status === "مكتمل");

  // Stats
  const stats = {
    total: reminders.length,
    urgent: urgentReminders.length,
    upcoming: upcomingReminders.length,
    completed: completedReminders.length
  };

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-red-50 to-rose-50 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">عاجل</p>
                <p className="text-3xl font-bold text-red-600">{stats.urgent}</p>
              </div>
              <AlertTriangle className="w-10 h-10 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">قادم</p>
                <p className="text-3xl font-bold text-orange-600">{stats.upcoming}</p>
              </div>
              <Clock className="w-10 h-10 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">مكتمل</p>
                <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
              </div>
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">الإجمالي</p>
                <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
              </div>
              <Bell className="w-10 h-10 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-2xl">
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-6 h-6 text-purple-600" />
              التذكيرات الذكية
              <Badge className="bg-purple-100 text-purple-700">
                <Sparkles className="w-3 h-3 ml-1" />
                AI Powered
              </Badge>
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                onClick={handleAIAnalysis}
                disabled={aiAnalyzing}
                variant="outline"
                className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-300"
              >
                {aiAnalyzing ? (
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4 ml-2" />
                )}
                تحليل ذكي
              </Button>
              <Dialog open={dialogOpen} onOpenChange={(open) => {
                setDialogOpen(open);
                if (!open) resetForm();
              }}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-indigo-600 to-purple-600">
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة تذكير
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingReminder ? "تعديل التذكير" : "إضافة تذكير جديد"}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <Label>عنوان التذكير *</Label>
                        <Input
                          value={formData.title}
                          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                          required
                          className="mt-1"
                          placeholder="تجديد رخصة تجارية..."
                        />
                      </div>

                      <div>
                        <Label>التصنيف *</Label>
                        <Select
                          value={formData.category}
                          onValueChange={(value) => setFormData({ ...formData, category: value })}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="عقد موظف">عقد موظف</SelectItem>
                            <SelectItem value="تأشيرة">تأشيرة</SelectItem>
                            <SelectItem value="رخصة تجارية">رخصة تجارية</SelectItem>
                            <SelectItem value="تأمين">تأمين</SelectItem>
                            <SelectItem value="مستحقات">مستحقات</SelectItem>
                            <SelectItem value="إجازة">إجازة</SelectItem>
                            <SelectItem value="تجديد وثيقة">تجديد وثيقة</SelectItem>
                            <SelectItem value="اجتماع">اجتماع</SelectItem>
                            <SelectItem value="تدريب">تدريب</SelectItem>
                            <SelectItem value="تقييم أداء">تقييم أداء</SelectItem>
                            <SelectItem value="دفع راتب">دفع راتب</SelectItem>
                            <SelectItem value="أخرى">أخرى</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>الأولوية *</Label>
                        <Select
                          value={formData.priority}
                          onValueChange={(value) => setFormData({ ...formData, priority: value })}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="عالية">عالية</SelectItem>
                            <SelectItem value="متوسطة">متوسطة</SelectItem>
                            <SelectItem value="منخفضة">منخفضة</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>تاريخ الاستحقاق *</Label>
                        <Input
                          type="date"
                          value={formData.due_date}
                          onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                          required
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label>وقت التذكير</Label>
                        <Input
                          type="time"
                          value={formData.due_time}
                          onChange={(e) => setFormData({ ...formData, due_time: e.target.value })}
                          className="mt-1"
                        />
                      </div>
                    </div>

                    <div>
                      <Label>الوصف</Label>
                      <Textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows={3}
                        className="mt-1"
                        placeholder="تفاصيل التذكير..."
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>التذكير قبل (بالأيام)</Label>
                        <Input
                          type="number"
                          value={formData.days_before_reminder}
                          onChange={(e) => setFormData({ ...formData, days_before_reminder: parseInt(e.target.value) || 0 })}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label>التكرار</Label>
                        <Select
                          value={formData.recurrence}
                          onValueChange={(value) => setFormData({ ...formData, recurrence: value })}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="لا يتكرر">لا يتكرر</SelectItem>
                            <SelectItem value="يومي">يومي</SelectItem>
                            <SelectItem value="أسبوعي">أسبوعي</SelectItem>
                            <SelectItem value="شهري">شهري</SelectItem>
                            <SelectItem value="سنوي">سنوي</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label>رفع ملفات</Label>
                      <div className="mt-2 border-2 border-dashed border-purple-300 rounded-xl p-4 text-center">
                        <input
                          type="file"
                          onChange={handleFileUpload}
                          className="hidden"
                          id="reminder-file-upload"
                          multiple
                        />
                        <label htmlFor="reminder-file-upload" className="cursor-pointer">
                          <Upload className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                          <p className="text-sm text-gray-600">اضغط لرفع الملفات</p>
                        </label>
                        {formData.file_urls?.length > 0 && (
                          <div className="mt-2 text-xs text-green-600">
                            {formData.file_urls.length} ملف مرفق
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button type="submit" className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600">
                        {editingReminder ? "تحديث" : "إضافة تذكير"}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="flex-1">
                        إلغاء
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex gap-4 mb-6 flex-wrap">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="جميع التصنيفات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع التصنيفات</SelectItem>
                <SelectItem value="عقد موظف">عقد موظف</SelectItem>
                <SelectItem value="تأشيرة">تأشيرة</SelectItem>
                <SelectItem value="رخصة تجارية">رخصة تجارية</SelectItem>
                <SelectItem value="مستحقات">مستحقات</SelectItem>
                <SelectItem value="دفع راتب">دفع راتب</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="جميع الحالات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="معلق">معلق</SelectItem>
                <SelectItem value="مكتمل">مكتمل</SelectItem>
                <SelectItem value="متأخر">متأخر</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Reminders List */}
          {isLoading ? (
            <div className="text-center py-20">
              <Loader2 className="w-12 h-12 text-purple-600 animate-spin mx-auto" />
            </div>
          ) : filteredReminders.length === 0 ? (
            <div className="text-center py-20">
              <Bell className="w-20 h-20 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">لا توجد تذكيرات</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Urgent */}
              {urgentReminders.length > 0 && (
                <div>
                  <h3 className="font-bold text-red-600 mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    عاجل ومتأخر ({urgentReminders.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <AnimatePresence>
                      {urgentReminders.map((reminder, index) => (
                        <ReminderCard
                          key={reminder.id}
                          reminder={reminder}
                          index={index}
                          onEdit={handleEdit}
                          onComplete={handleComplete}
                          onDelete={deleteMutation.mutate}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {/* Upcoming */}
              {upcomingReminders.length > 0 && (
                <div>
                  <h3 className="font-bold text-orange-600 mb-3 flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    قادم ({upcomingReminders.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <AnimatePresence>
                      {upcomingReminders.map((reminder, index) => (
                        <ReminderCard
                          key={reminder.id}
                          reminder={reminder}
                          index={index}
                          onEdit={handleEdit}
                          onComplete={handleComplete}
                          onDelete={deleteMutation.mutate}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {/* Completed */}
              {completedReminders.length > 0 && statusFilter === "all" && (
                <div>
                  <h3 className="font-bold text-green-600 mb-3 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    مكتمل ({completedReminders.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <AnimatePresence>
                      {completedReminders.map((reminder, index) => (
                        <ReminderCard
                          key={reminder.id}
                          reminder={reminder}
                          index={index}
                          onEdit={handleEdit}
                          onComplete={handleComplete}
                          onDelete={deleteMutation.mutate}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ReminderCard({ reminder, index, onEdit, onComplete, onDelete }) {
  const today = new Date().toISOString().split('T')[0];
  const isOverdue = reminder.due_date < today && reminder.status === "معلق";
  const isUrgent = reminder.priority === "عالية";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ delay: index * 0.05 }}
      className={`p-4 rounded-xl border-2 ${
        isOverdue ? "bg-red-50 border-red-300" :
        isUrgent ? "bg-orange-50 border-orange-300" :
        reminder.status === "مكتمل" ? "bg-green-50 border-green-300" :
        "bg-white border-gray-200"
      } hover:shadow-lg transition-all`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-bold text-gray-900">{reminder.title}</h4>
            {reminder.auto_generated && (
              <Badge className="bg-purple-100 text-purple-700 text-xs">
                <Sparkles className="w-3 h-3" />
              </Badge>
            )}
          </div>
          <p className="text-sm text-gray-600 mb-2">{reminder.description}</p>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={
              reminder.priority === "عالية" ? "bg-red-100 text-red-700" :
              reminder.priority === "متوسطة" ? "bg-orange-100 text-orange-700" :
              "bg-gray-100 text-gray-700"
            }>
              {reminder.priority}
            </Badge>
            <Badge className="bg-blue-100 text-blue-700">
              {reminder.category}
            </Badge>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {reminder.due_date}
            </span>
            {reminder.file_urls?.length > 0 && (
              <Badge variant="outline" className="text-xs">
                <File className="w-3 h-3 ml-1" />
                {reminder.file_urls.length} ملف
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        {reminder.status === "معلق" && (
          <Button size="sm" onClick={() => onComplete(reminder)} className="flex-1 bg-green-500 hover:bg-green-600">
            <CheckCircle className="w-3 h-3 ml-1" />
            إكمال
          </Button>
        )}
        <Button size="sm" variant="outline" onClick={() => onEdit(reminder)} className="flex-1">
          <Edit className="w-3 h-3 ml-1" />
          تعديل
        </Button>
        <Button 
          size="sm" 
          variant="outline" 
          onClick={() => {
            if (confirm("هل أنت متأكد من الحذف؟")) {
              onDelete(reminder.id);
            }
          }}
          className="hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>
    </motion.div>
  );
}