import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Shield, Plus, Edit, Trash2, CheckCircle, XCircle, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function RoleManagement({ companyId }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [formData, setFormData] = useState({
    role_name: "",
    role_name_en: "",
    description: "",
    level: 50,
    company_id: companyId,
    color: "#6366f1",
    permissions: {
      view_dashboard: true,
      manage_companies: false,
      manage_invoices: false,
      manage_quotes: false,
      manage_contracts: false,
      manage_payments: false,
      manage_expenses: false,
      view_reports: false,
      generate_ai_reports: false,
      manage_users: false,
      manage_roles: false,
      access_ai_assistant: false,
      access_integrations: false,
      access_crm: false,
      access_accounting: false,
      access_chat: false,
      export_data: false,
      delete_records: false,
      system_settings: false
    }
  });

  const queryClient = useQueryClient();

  const { data: roles, isLoading } = useQuery({
    queryKey: ['user_roles', companyId],
    queryFn: async () => {
      if (companyId) {
        return base44.entities.UserRole.filter({ company_id: companyId });
      }
      return base44.entities.UserRole.list();
    },
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.UserRole.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user_roles'] });
      setDialogOpen(false);
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.UserRole.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user_roles'] });
      setDialogOpen(false);
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.UserRole.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user_roles'] });
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingRole) {
      updateMutation.mutate({ id: editingRole.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (role) => {
    setEditingRole(role);
    setFormData(role);
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      role_name: "",
      role_name_en: "",
      description: "",
      level: 50,
      company_id: companyId,
      color: "#6366f1",
      permissions: {
        view_dashboard: true,
        manage_companies: false,
        manage_invoices: false,
        manage_quotes: false,
        manage_contracts: false,
        manage_payments: false,
        manage_expenses: false,
        view_reports: false,
        generate_ai_reports: false,
        manage_users: false,
        manage_roles: false,
        access_ai_assistant: false,
        access_integrations: false,
        access_crm: false,
        access_accounting: false,
        access_chat: false,
        export_data: false,
        delete_records: false,
        system_settings: false
      }
    });
    setEditingRole(null);
  };

  const permissionLabels = {
    view_dashboard: "عرض لوحة التحكم",
    manage_companies: "إدارة الشركات",
    manage_invoices: "إدارة الفواتير",
    manage_quotes: "إدارة عروض الأسعار",
    manage_contracts: "إدارة العقود",
    manage_payments: "إدارة المدفوعات",
    manage_expenses: "إدارة المصروفات",
    view_reports: "عرض التقارير",
    generate_ai_reports: "توليد تقارير AI",
    manage_users: "إدارة المستخدمين",
    manage_roles: "إدارة الأدوار",
    access_ai_assistant: "الوصول لمساعد AI",
    access_integrations: "الوصول للتكاملات",
    access_crm: "الوصول لـ CRM",
    access_accounting: "الوصول للمحاسبة",
    access_chat: "الوصول للدردشة",
    export_data: "تصدير البيانات",
    delete_records: "حذف السجلات",
    system_settings: "إعدادات النظام"
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Shield className="w-6 h-6 text-indigo-600" />
            إدارة الأدوار والصلاحيات
          </h2>
          <p className="text-gray-600 mt-1">تخصيص أدوار المستخدمين وصلاحياتهم</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-indigo-500 to-purple-600">
              <Plus className="w-5 h-5 ml-2" />
              دور جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingRole ? "تعديل الدور" : "إنشاء دور جديد"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>اسم الدور (بالعربية) *</Label>
                  <Input
                    value={formData.role_name}
                    onChange={(e) => setFormData({ ...formData, role_name: e.target.value })}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>اسم الدور (بالإنجليزية)</Label>
                  <Input
                    value={formData.role_name_en}
                    onChange={(e) => setFormData({ ...formData, role_name_en: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label>الوصف</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="mt-1"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>مستوى الصلاحيات (0-100)</Label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: parseInt(e.target.value) })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>لون الدور</Label>
                  <Input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="mt-1 h-10"
                  />
                </div>
              </div>

              <div>
                <Label className="text-lg font-bold mb-4 block">الصلاحيات</Label>
                <div className="grid grid-cols-2 gap-4 max-h-64 overflow-y-auto p-4 bg-gray-50 rounded-xl">
                  {Object.keys(formData.permissions).map((permission) => (
                    <div key={permission} className="flex items-center justify-between p-2 bg-white rounded-lg border">
                      <span className="text-sm">{permissionLabels[permission]}</span>
                      <Switch
                        checked={formData.permissions[permission]}
                        onCheckedChange={(checked) => setFormData({
                          ...formData,
                          permissions: { ...formData.permissions, [permission]: checked }
                        })}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <Button type="submit" className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600">
                  {editingRole ? "تحديث الدور" : "إنشاء الدور"}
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
                  إلغاء
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-20">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-indigo-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {roles.map((role, index) => (
              <motion.div
                key={role.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="border-2 hover:shadow-2xl transition-all" style={{ borderColor: role.color + '40' }}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
                          style={{ background: role.color }}
                        >
                          <Shield className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{role.role_name}</CardTitle>
                          {role.role_name_en && (
                            <p className="text-sm text-gray-500">{role.role_name_en}</p>
                          )}
                        </div>
                      </div>
                      <Badge style={{ background: role.color, color: 'white' }}>
                        Level {role.level}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {role.description && (
                      <p className="text-sm text-gray-600 mb-4">{role.description}</p>
                    )}
                    <div className="space-y-2 mb-4">
                      <p className="text-xs font-bold text-gray-700">الصلاحيات النشطة:</p>
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(role.permissions).filter(([, val]) => val).slice(0, 6).map(([key]) => (
                          <Badge key={key} variant="outline" className="text-xs">
                            <CheckCircle className="w-3 h-3 ml-1 text-green-600" />
                            {permissionLabels[key]}
                          </Badge>
                        ))}
                        {Object.values(role.permissions).filter(v => v).length > 6 && (
                          <Badge variant="outline" className="text-xs">
                            +{Object.values(role.permissions).filter(v => v).length - 6} المزيد
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(role)}
                        className="flex-1"
                      >
                        <Edit className="w-4 h-4 ml-1" />
                        تعديل
                      </Button>
                      {!role.is_default && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (confirm("هل أنت متأكد من حذف هذا الدور؟")) {
                              deleteMutation.mutate(role.id);
                            }
                          }}
                          className="flex-1 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4 ml-1" />
                          حذف
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}