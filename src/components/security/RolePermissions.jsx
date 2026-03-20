import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Shield, Plus, Edit, Trash2, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function RolePermissions() {
  const [roles, setRoles] = useState([]);
  const [editingRole, setEditingRole] = useState(null);

  const permissions = [
    { id: 'view_invoices', name: 'عرض الفواتير', category: 'invoices' },
    { id: 'create_invoices', name: 'إنشاء فواتير', category: 'invoices' },
    { id: 'delete_invoices', name: 'حذف فواتير', category: 'invoices' },
    { id: 'view_contracts', name: 'عرض العقود', category: 'contracts' },
    { id: 'create_contracts', name: 'إنشاء عقود', category: 'contracts' },
    { id: 'view_payments', name: 'عرض المدفوعات', category: 'payments' },
    { id: 'approve_payments', name: 'الموافقة على مدفوعات', category: 'payments' },
    { id: 'view_reports', name: 'عرض التقارير', category: 'reports' },
    { id: 'manage_users', name: 'إدارة المستخدمين', category: 'admin' },
    { id: 'view_audit_logs', name: 'عرض سجلات التدقيق', category: 'admin' }
  ];

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      const rolesData = await base44.entities.Role.list();
      setRoles(rolesData);
    } catch (error) {
      console.error('Error loading roles:', error);
    }
  };

  const createRole = async () => {
    const roleName = prompt('اسم الدور الجديد:');
    if (!roleName) return;

    try {
      await base44.entities.Role.create({
        name: roleName,
        permissions: [],
        is_active: true
      });
      loadRoles();
      toast.success('تم إنشاء الدور');
    } catch (error) {
      toast.error('فشل إنشاء الدور');
    }
  };

  const togglePermission = async (role, permissionId) => {
    const hasPermission = role.permissions?.includes(permissionId);
    const newPermissions = hasPermission
      ? role.permissions.filter(p => p !== permissionId)
      : [...(role.permissions || []), permissionId];

    try {
      await base44.entities.Role.update(role.id, { permissions: newPermissions });
      loadRoles();
    } catch (error) {
      toast.error('فشل التحديث');
    }
  };

  const permissionsByCategory = permissions.reduce((acc, perm) => {
    if (!acc[perm.category]) acc[perm.category] = [];
    acc[perm.category].push(perm);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-3 text-2xl">
              <Shield className="w-8 h-8" />
              إدارة الأدوار والصلاحيات
            </CardTitle>
            <Button onClick={createRole} className="bg-white text-indigo-600 hover:bg-indigo-50">
              <Plus className="w-4 h-4 ml-2" />
              دور جديد
            </Button>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {roles.map((role, index) => (
          <motion.div
            key={role.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-indigo-600" />
                    {role.name}
                  </CardTitle>
                  <Badge className={role.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100'}>
                    {role.is_active ? 'نشط' : 'معطل'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(permissionsByCategory).map(([category, perms]) => (
                    <div key={category}>
                      <h4 className="text-sm font-bold text-gray-700 mb-2 capitalize">{category}</h4>
                      <div className="space-y-2">
                        {perms.map(perm => (
                          <div key={perm.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
                            <span className="text-sm text-gray-700">{perm.name}</span>
                            <Switch
                              checked={role.permissions?.includes(perm.id)}
                              onCheckedChange={() => togglePermission(role, perm.id)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t">
                  <p className="text-xs text-gray-500">
                    <CheckCircle className="w-3 h-3 inline ml-1" />
                    {role.permissions?.length || 0} صلاحية نشطة
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}