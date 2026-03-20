import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Building2, Users, TrendingUp, Plus, Edit2, Target } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function DepartmentManagement({ companyId }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const queryClient = useQueryClient();

  const { data: departments = [] } = useQuery({
    queryKey: ['departments', companyId],
    queryFn: () => base44.entities.Department.filter({ company_id: companyId }),
    enabled: !!companyId
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees', companyId],
    queryFn: () => base44.entities.Employee.filter({ company_id: companyId }),
    enabled: !!companyId
  });

  const [formData, setFormData] = useState({
    department_name: "",
    department_type: "sales",
    manager_id: "",
    budget: 0,
    target: 0
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Department.create({
      company_id: companyId,
      ...data
    }),
    onSuccess: () => {
      queryClient.invalidateQueries(['departments']);
      toast.success("تم إنشاء القسم بنجاح");
      setDialogOpen(false);
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Department.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['departments']);
      toast.success("تم تحديث القسم");
      setDialogOpen(false);
      resetForm();
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const manager = employees.find(e => e.id === formData.manager_id);
    const submitData = {
      ...formData,
      manager_name: manager?.full_name || "",
      employee_count: employees.filter(e => e.department === formData.department_name).length
    };

    if (editingDept) {
      updateMutation.mutate({ id: editingDept.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const resetForm = () => {
    setFormData({
      department_name: "",
      department_type: "sales",
      manager_id: "",
      budget: 0,
      target: 0
    });
    setEditingDept(null);
  };

  const handleEdit = (dept) => {
    setEditingDept(dept);
    setFormData({
      department_name: dept.department_name,
      department_type: dept.department_type,
      manager_id: dept.manager_id || "",
      budget: dept.budget || 0,
      target: dept.target || 0
    });
    setDialogOpen(true);
  };

  const departmentTypes = {
    sales: { label: "المبيعات", icon: TrendingUp, color: "from-green-500 to-emerald-600" },
    purchases: { label: "المشتريات", icon: Building2, color: "from-blue-500 to-cyan-600" },
    marketing: { label: "التسويق", icon: Target, color: "from-purple-500 to-pink-600" },
    hr: { label: "الموارد البشرية", icon: Users, color: "from-orange-500 to-amber-600" },
    it: { label: "تقنية المعلومات", icon: Building2, color: "from-indigo-500 to-blue-600" },
    finance: { label: "المالية", icon: Building2, color: "from-yellow-500 to-orange-600" },
    operations: { label: "العمليات", icon: Building2, color: "from-teal-500 to-cyan-600" },
    management: { label: "الإدارة", icon: Building2, color: "from-red-500 to-rose-600" }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            إدارة الأقسام
          </CardTitle>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-purple-600 to-pink-600" onClick={resetForm}>
                <Plus className="w-4 h-4 ml-2" />
                قسم جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{editingDept ? 'تعديل القسم' : 'إضافة قسم جديد'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>اسم القسم</Label>
                  <Input
                    value={formData.department_name}
                    onChange={(e) => setFormData({ ...formData, department_name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>نوع القسم</Label>
                  <Select value={formData.department_type} onValueChange={(v) => setFormData({ ...formData, department_type: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(departmentTypes).map(([key, { label }]) => (
                        <SelectItem key={key} value={key}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>مدير القسم</Label>
                  <Select value={formData.manager_id} onValueChange={(v) => setFormData({ ...formData, manager_id: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر مدير" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((emp) => (
                        <SelectItem key={emp.id} value={emp.id}>{emp.full_name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>الميزانية السنوية (درهم)</Label>
                  <Input
                    type="number"
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: Number(e.target.value) })}
                  />
                </div>
                {['sales', 'marketing'].includes(formData.department_type) && (
                  <div>
                    <Label>الهدف السنوي (درهم)</Label>
                    <Input
                      type="number"
                      value={formData.target}
                      onChange={(e) => setFormData({ ...formData, target: Number(e.target.value) })}
                    />
                  </div>
                )}
                <Button type="submit" className="w-full">
                  {editingDept ? 'تحديث' : 'إضافة'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map((dept, index) => {
              const typeInfo = departmentTypes[dept.department_type] || departmentTypes.management;
              const Icon = typeInfo.icon;
              
              return (
                <motion.div
                  key={dept.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="hover:shadow-lg transition-all">
                    <CardContent className="p-6">
                      <div className={`w-12 h-12 bg-gradient-to-br ${typeInfo.color} rounded-xl flex items-center justify-center mb-4`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-lg font-bold mb-2">{dept.department_name}</h3>
                      <Badge className="mb-3">{typeInfo.label}</Badge>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">المدير:</span>
                          <span className="font-semibold">{dept.manager_name || '-'}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">الموظفون:</span>
                          <span className="font-semibold">{dept.employee_count || 0}</span>
                        </div>
                        {dept.budget > 0 && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">الميزانية:</span>
                            <span className="font-semibold">{dept.budget.toLocaleString()}</span>
                          </div>
                        )}
                        {dept.target > 0 && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">الهدف:</span>
                            <span className="font-semibold text-green-600">{dept.target.toLocaleString()}</span>
                          </div>
                        )}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full mt-4"
                        onClick={() => handleEdit(dept)}
                      >
                        <Edit2 className="w-3 h-3 ml-2" />
                        تعديل
                      </Button>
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