import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Shield, Edit, Trash2, Plus, Users, Lock,
  Eye, FileText, DollarSign, Settings, 
  CheckCircle, XCircle, Crown
} from "lucide-react";
import { motion } from "framer-motion";

export default function RoleManager() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [formData, setFormData] = useState({
    role_name: "",
    role_name_en: "",
    description: "",
    level: 50,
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

  const { data: roles } = useQuery({
    queryKey: ['roles'],
    queryFn: () => base44.entities.UserRole.list('-level'),
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.UserRole.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      setDialogOpen(false);
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.UserRole.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      setDialogOpen(false);
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.UserRole.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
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

  const togglePermission = (key) => {
    setFormData({
      ...formData,
      permissions: {
        ...formData.permissions,
        [key]: !formData.permissions[key]
      }
    });
  };

  const permissionGroups = [
    {
      title: "الأساسيات",
      permissions: [
        { key: "view_dashboard", label: "عرض لوحة التحكم", icon: Eye },
        { key: "access_ai_assistant", label: "المساعد الذكي", icon: Shield },
        { key: "access_chat", label: "الدردشة", icon: Users },
      ]
    },
    {
      title: "إدارة البيانات",
      permissions: [
        { key: "manage_invoices", label: "إدارة الفواتير", icon: FileText },
        { key: "manage_quotes", label: "إدارة عروض الأسعار", icon: FileText },
        { key: "manage_contracts", label: "إدارة العقود", icon: FileText },
        { key: "manage_payments", label: "إدارة المدفوعات", icon: DollarSign },
        { key: "manage_expenses", label: "إدارة المصروفات", icon: DollarSign },
      ]
    },
    {
      title: "الأنظمة المتقدمة",
      permissions: [
        { key: "access_crm", label: "نظام CRM", icon: Users },
        { key: "access_accounting", label: "المحاسبة", icon: DollarSign },
        { key: "access_integrations", label: "التكاملات", icon: Settings },
        { key: "view_reports", label: "عرض التقارير", icon: FileText },
        { key: "generate_ai_reports", label: "تقارير AI", icon: Shield },
      ]
    },
    {
      title: "الإدارة والإعدادات",
      permissions: [
        { key: "manage_users", label: "إدارة المستخدمين", icon: Users },
        { key: "manage_roles", label: "إدارة الأدوار", icon: Shield },
        { key: "manage_companies", label: "إدارة الشركات", icon: Users },
        { key: "system_settings", label: "إعدادات النظام", icon: Settings },
      ]
    },
    {
      title: "عمليات متقدمة",
      permissions: [
        { key: "export_data", label: "تصدير البيانات", icon: FileText },
        { key: "delete_records", label: "حذف السجلات", icon: Trash2 },
      ]
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">إدارة الأدوار والصلاحيات</h2>
          <p className="text-gray-600 mt-1">تحكم في صلاحيات المستخدمين بدقة</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-purple-600 to-pink-600">
              <Plus className="w-5 h-5 ml-2" />
              دور جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingRole ? "تعديل الدور" : "إنشاء دور جديد"}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>اسم الدور (عربي) *</Label>
                  <Input
                    value={formData.role_name}
                    onChange={(e) => setFormData({ ...formData, role_name: e.target.value })}
                    required
                    className="mt-1"
                    placeholder="مدير مبيعات"
                  />
                </div>
                <div>
                  <Label>اسم الدور (إنجليزي) *</Label>
                  <Input
                    value={formData.role_name_en}
                    onChange={(e) => setFormData({ ...formData, role_name_en: e.target.value })}
                    required
                    className="mt-1"
                    placeholder="Sales Manager"
                  />
                </div>
              </div>

              <div>
                <Label>الوصف</Label>
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="mt-1"
                  placeholder="وصف مختصر للدور..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>المستوى (0-100)</Label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: parseInt(e.target.value) })}
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    المستوى الأعلى = صلاحيات أكثر
                  </p>
                </div>
                <div>
                  <Label>اللون</Label>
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
                <div className="space-y-6">
                  {permissionGroups.map((group, idx) => (
                    <div key={idx} className="bg-gray-50 rounded-xl p-4">
                      <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <Lock className="w-4 h-4" />
                        {group.title}
                      </h4>
                      <div className="grid grid-cols-2 gap-3">
                        {group.permissions.map((perm) => {
                          const Icon = perm.icon;
                          return (
                            <div
                              key={perm.key}
                              className="flex items-center justify-between p-3 bg-white rounded-lg border-2 border-gray-200 hover:border-purple-300 transition-colors"
                            >
                              <div className="flex items-center gap-2">
                                <Icon className="w-4 h-4 text-gray-600" />
                                <span className="text-sm text-gray-700">{perm.label}</span>
                              </div>
                              <Switch
                                checked={formData.permissions[perm.key]}
                                onCheckedChange={() => togglePermission(perm.key)}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600"
                >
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

      {/* Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles.map((role, index) => {
          const enabledPermissions = Object.values(role.permissions || {}).filter(Boolean).length;
          const totalPermissions = Object.keys(role.permissions || {}).length;

          return (
            <motion.div
              key={role.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className={`hover:shadow-2xl transition-all border-2 ${
                role.is_default ? 'border-purple-300 bg-purple-50' : 'border-gray-200'
              }`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: role.color + '20' }}
                      >
                        <Shield className="w-7 h-7" style={{ color: role.color }} />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{role.role_name}</CardTitle>
                        <p className="text-sm text-gray-600">{role.role_name_en}</p>
                      </div>
                    </div>
                    {role.is_default && (
                      <Badge className="bg-purple-500 text-white">
                        <Crown className="w-3 h-3 ml-1" />
                        افتراضي
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {role.description && (
                      <p className="text-sm text-gray-600">{role.description}</p>
                    )}

                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-gray-600">المستوى</span>
                        <Badge style={{ backgroundColor: role.color }}>
                          {role.level}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600">الصلاحيات</span>
                        <span className="text-xs font-bold" style={{ color: role.color }}>
                          {enabledPermissions} / {totalPermissions}
                        </span>
                      </div>
                    </div>

                    {/* Permission Preview */}
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(role.permissions || {})
                        .filter(([key, value]) => value)
                        .slice(0, 4)
                        .map(([key]) => (
                          <Badge
                            key={key}
                            variant="outline"
                            className="text-xs"
                            style={{ borderColor: role.color, color: role.color }}
                          >
                            {key.replace(/_/g, ' ')}
                          </Badge>
                        ))}
                      {enabledPermissions > 4 && (
                        <Badge variant="outline" className="text-xs">
                          +{enabledPermissions - 4} أخرى
                        </Badge>
                      )}
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(role)}
                        className="flex-1"
                      >
                        <Edit className="w-4 h-4 ml-1" />
                        تعديل
                      </Button>
                      {!role.is_default && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            if (confirm("هل أنت متأكد من حذف هذا الدور؟")) {
                              deleteMutation.mutate(role.id);
                            }
                          }}
                          className="hover:bg-red-50 hover:border-red-300 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {roles.length === 0 && (
        <Card className="border-2 border-dashed border-gray-300 bg-gray-50">
          <CardContent className="py-20 text-center">
            <Shield className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد أدوار</h3>
            <p className="text-gray-600 mb-6">ابدأ بإنشاء أول دور للمستخدمين</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}