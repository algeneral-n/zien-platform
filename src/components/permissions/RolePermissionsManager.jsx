import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Shield, Plus, Save, Trash2, Eye, Edit, FileText, Users, Building2, FileSignature, CreditCard, FileSpreadsheet, Crown, Brain, BarChart3, Settings } from "lucide-react";
import { toast } from "sonner";

const MODULES = [
  { id: 'users', name: 'المستخدمين', icon: Users },
  { id: 'companies', name: 'الشركات', icon: Building2 },
  { id: 'invoices', name: 'الفواتير', icon: FileText },
  { id: 'contracts', name: 'العقود', icon: FileSignature },
  { id: 'payments', name: 'المدفوعات', icon: CreditCard },
  { id: 'quotes', name: 'عروض الأسعار', icon: FileSpreadsheet },
  { id: 'subscriptions', name: 'الاشتراكات', icon: Crown },
  { id: 'rare_ai', name: 'RARE AI', icon: Brain },
  { id: 'reports', name: 'التقارير', icon: BarChart3 },
  { id: 'settings', name: 'الإعدادات', icon: Settings }
];

const ACTIONS = ['view', 'create', 'edit', 'delete', 'export', 'approve'];

export default function RolePermissionsManager() {
  const queryClient = useQueryClient();
  const [currentRole, setCurrentRole] = useState(null);
  const [newRoleName, setNewRoleName] = useState("");
  const [permissions, setPermissions] = useState({});

  const { data: roles = [] } = useQuery({
    queryKey: ['user_roles'],
    queryFn: () => base44.entities.UserRole.list()
  });

  const createRoleMutation = useMutation({
    mutationFn: (data) => base44.entities.UserRole.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user_roles'] });
      toast.success("تم إنشاء الدور بنجاح");
      setNewRoleName("");
    }
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.UserRole.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user_roles'] });
      toast.success("تم تحديث الأذونات");
    }
  });

  const deleteRoleMutation = useMutation({
    mutationFn: (id) => base44.entities.UserRole.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user_roles'] });
      toast.success("تم حذف الدور");
      setCurrentRole(null);
    }
  });

  useEffect(() => {
    if (currentRole) {
      setPermissions(currentRole.permissions || {});
    }
  }, [currentRole]);

  const handlePermissionChange = (module, action, value) => {
    setPermissions(prev => ({
      ...prev,
      [module]: {
        ...prev[module],
        [action]: value
      }
    }));
  };

  const savePermissions = () => {
    if (!currentRole) return;
    
    updateRoleMutation.mutate({
      id: currentRole.id,
      data: { permissions }
    });
  };

  const createNewRole = () => {
    if (!newRoleName.trim()) {
      toast.error("الرجاء إدخال اسم الدور");
      return;
    }

    createRoleMutation.mutate({
      role_name: newRoleName,
      permissions: {}
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-purple-600" />
            إدارة الأدوار والأذونات
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Create New Role */}
          <div className="flex gap-2 mb-6">
            <Input
              placeholder="اسم الدور الجديد..."
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
            />
            <Button onClick={createNewRole} className="bg-gradient-to-r from-purple-500 to-pink-500">
              <Plus className="w-5 h-5 ml-2" />
              إضافة دور
            </Button>
          </div>

          {/* Roles List */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            {roles.map((role) => (
              <Button
                key={role.id}
                variant={currentRole?.id === role.id ? "default" : "outline"}
                onClick={() => setCurrentRole(role)}
                className="justify-start"
              >
                {role.role_name}
                <Badge className="mr-2" variant="secondary">
                  {Object.keys(role.permissions || {}).length}
                </Badge>
              </Button>
            ))}
          </div>

          {/* Permissions Matrix */}
          {currentRole && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900">
                  أذونات: {currentRole.role_name}
                </h3>
                <div className="flex gap-2">
                  <Button onClick={savePermissions} className="bg-green-600">
                    <Save className="w-5 h-5 ml-2" />
                    حفظ الأذونات
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => deleteRoleMutation.mutate(currentRole.id)}
                    className="text-red-600 border-red-600"
                  >
                    <Trash2 className="w-5 h-5 ml-2" />
                    حذف الدور
                  </Button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border p-3 text-right font-bold">الوحدة</th>
                      {ACTIONS.map((action) => (
                        <th key={action} className="border p-3 text-center font-bold">
                          {action === 'view' ? 'عرض' :
                           action === 'create' ? 'إنشاء' :
                           action === 'edit' ? 'تعديل' :
                           action === 'delete' ? 'حذف' :
                           action === 'export' ? 'تصدير' : 'موافقة'}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {MODULES.map((module) => (
                      <tr key={module.id} className="hover:bg-gray-50">
                        <td className="border p-3 font-semibold">
                          <div className="flex items-center gap-2">
                            <module.icon className="w-5 h-5 text-gray-600" />
                            {module.name}
                          </div>
                        </td>
                        {ACTIONS.map((action) => (
                          <td key={action} className="border p-3 text-center">
                            <input
                              type="checkbox"
                              checked={permissions[module.id]?.[action] || false}
                              onChange={(e) => handlePermissionChange(module.id, action, e.target.checked)}
                              className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}