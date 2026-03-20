import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Shield, Lock, Users, Plus, Edit, Save } from "lucide-react";
import { toast } from "sonner";

export default function PermissionsManager({ companyId }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [roleForm, setRoleForm] = useState({
    role_name: "",
    permissions: {}
  });

  const queryClient = useQueryClient();

  const { data: roles = [] } = useQuery({
    queryKey: ['roles', companyId],
    queryFn: () => base44.entities.Role.filter({ company_id: companyId })
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (selectedRole) {
        return base44.entities.Role.update(selectedRole.id, data);
      }
      return base44.entities.Role.create({ company_id: companyId, ...data });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['roles']);
      setDialogOpen(false);
      setSelectedRole(null);
      toast.success("تم حفظ الصلاحيات بنجاح");
    }
  });

  const modules = [
    {
      id: 'invoices',
      name: 'الفواتير',
      icon: '📄',
      permissions: ['create', 'read', 'update', 'delete', 'approve', 'export']
    },
    {
      id: 'payments',
      name: 'المدفوعات',
      icon: '💰',
      permissions: ['create', 'read', 'update', 'delete', 'approve']
    },
    {
      id: 'contracts',
      name: 'العقود',
      icon: '📝',
      permissions: ['create', 'read', 'update', 'delete', 'sign']
    },
    {
      id: 'employees',
      name: 'الموظفون',
      icon: '👥',
      permissions: ['create', 'read', 'update', 'delete', 'view_salary']
    },
    {
      id: 'projects',
      name: 'المشاريع',
      icon: '📊',
      permissions: ['create', 'read', 'update', 'delete', 'manage_tasks']
    },
    {
      id: 'reports',
      name: 'التقارير',
      icon: '📈',
      permissions: ['view', 'export', 'create_custom']
    },
    {
      id: 'settings',
      name: 'الإعدادات',
      icon: '⚙️',
      permissions: ['view', 'edit_company', 'manage_users', 'manage_roles']
    },
    {
      id: 'rare',
      name: 'RARE AI',
      icon: '🤖',
      permissions: ['use', 'view_logs', 'manage_settings']
    }
  ];

  const permissionLabels = {
    create: 'إنشاء',
    read: 'عرض',
    update: 'تعديل',
    delete: 'حذف',
    approve: 'موافقة',
    export: 'تصدير',
    sign: 'توقيع',
    view_salary: 'عرض الرواتب',
    manage_tasks: 'إدارة المهام',
    view: 'عرض',
    create_custom: 'إنشاء مخصص',
    edit_company: 'تعديل الشركة',
    manage_users: 'إدارة المستخدمين',
    manage_roles: 'إدارة الأدوار',
    use: 'استخدام',
    view_logs: 'عرض السجلات',
    manage_settings: 'إدارة الإعدادات'
  };

  const handleEdit = (role) => {
    setSelectedRole(role);
    setRoleForm({
      role_name: role.role_name,
      permissions: role.permissions || {}
    });
    setDialogOpen(true);
  };

  const handlePermissionToggle = (moduleId, permission) => {
    setRoleForm(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [moduleId]: {
          ...(prev.permissions[moduleId] || {}),
          [permission]: !(prev.permissions[moduleId]?.[permission])
        }
      }
    }));
  };

  const handleModuleToggleAll = (moduleId, permissions) => {
    const allEnabled = permissions.every(p => roleForm.permissions[moduleId]?.[p]);
    
    setRoleForm(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [moduleId]: permissions.reduce((acc, p) => ({
          ...acc,
          [p]: !allEnabled
        }), {})
      }
    }));
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-purple-600" />
              إدارة الصلاحيات الدقيقة
            </CardTitle>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-purple-600 to-indigo-600">
                  <Plus className="w-4 h-4 ml-2" />
                  دور جديد
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {selectedRole ? 'تعديل الدور والصلاحيات' : 'إنشاء دور جديد'}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-6 mt-4">
                  <div>
                    <Label>اسم الدور</Label>
                    <Input
                      value={roleForm.role_name}
                      onChange={(e) => setRoleForm({ ...roleForm, role_name: e.target.value })}
                      placeholder="مثال: مدير المبيعات"
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label className="text-lg font-bold mb-4 block">الصلاحيات التفصيلية</Label>
                    <div className="space-y-4">
                      {modules.map(module => {
                        const allEnabled = module.permissions.every(
                          p => roleForm.permissions[module.id]?.[p]
                        );
                        
                        return (
                          <Card key={module.id} className="bg-white">
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="text-2xl">{module.icon}</span>
                                  <h4 className="font-bold">{module.name}</h4>
                                </div>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleModuleToggleAll(module.id, module.permissions)}
                                >
                                  {allEnabled ? 'إلغاء الكل' : 'تحديد الكل'}
                                </Button>
                              </div>
                            </CardHeader>
                            <CardContent>
                              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                                {module.permissions.map(permission => (
                                  <div
                                    key={permission}
                                    className="flex items-center justify-between p-3 rounded-lg border bg-gray-50"
                                  >
                                    <Label className="cursor-pointer text-sm">
                                      {permissionLabels[permission]}
                                    </Label>
                                    <Switch
                                      checked={roleForm.permissions[module.id]?.[permission] || false}
                                      onCheckedChange={() => handlePermissionToggle(module.id, permission)}
                                    />
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </div>

                  <Button
                    onClick={() => saveMutation.mutate(roleForm)}
                    disabled={!roleForm.role_name}
                    className="w-full bg-gradient-to-r from-purple-600 to-indigo-600"
                  >
                    <Save className="w-4 h-4 ml-2" />
                    {selectedRole ? 'حفظ التعديلات' : 'إنشاء الدور'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-6">
            تحكم دقيق في الصلاحيات على مستوى الوحدة والميزة لكل دور
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="bg-purple-100 border-purple-300">
              <CardContent className="p-4 text-center">
                <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-purple-700">{roles.length}</p>
                <p className="text-sm text-purple-600">إجمالي الأدوار</p>
              </CardContent>
            </Card>
            <Card className="bg-blue-100 border-blue-300">
              <CardContent className="p-4 text-center">
                <Shield className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-blue-700">{modules.length}</p>
                <p className="text-sm text-blue-600">الوحدات</p>
              </CardContent>
            </Card>
            <Card className="bg-green-100 border-green-300">
              <CardContent className="p-4 text-center">
                <Lock className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-green-700">
                  {modules.reduce((sum, m) => sum + m.permissions.length, 0)}
                </p>
                <p className="text-sm text-green-600">الصلاحيات</p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Roles List */}
      <div className="grid gap-4">
        {roles.map(role => {
          const enabledModules = Object.keys(role.permissions || {}).filter(
            moduleId => Object.values(role.permissions[moduleId] || {}).some(v => v)
          );
          
          return (
            <Card key={role.id} className="hover:shadow-lg transition-all">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-xl font-bold">{role.role_name}</h3>
                      <Badge className={role.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
                        {role.is_active ? 'نشط' : 'غير نشط'}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {enabledModules.map(moduleId => {
                        const module = modules.find(m => m.id === moduleId);
                        const enabledPerms = Object.entries(role.permissions[moduleId] || {})
                          .filter(([_, enabled]) => enabled)
                          .map(([perm]) => permissionLabels[perm]);
                        
                        return module ? (
                          <div key={moduleId} className="bg-purple-50 border border-purple-200 rounded-lg px-3 py-2">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-lg">{module.icon}</span>
                              <span className="font-semibold text-sm">{module.name}</span>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {enabledPerms.map((perm, i) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {perm}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        ) : null;
                      })}
                    </div>
                  </div>
                  <Button
                    onClick={() => handleEdit(role)}
                    variant="outline"
                    size="sm"
                  >
                    <Edit className="w-4 h-4 ml-1" />
                    تعديل
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {roles.length === 0 && (
          <Card className="border-2 border-dashed">
            <CardContent className="py-20 text-center">
              <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد أدوار</h3>
              <p className="text-gray-600">ابدأ بإنشاء أول دور مخصص</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}