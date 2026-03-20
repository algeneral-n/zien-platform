import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, Save, Users, Eye, Edit, Trash2, CheckCircle, FileText } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useLanguage } from "../hooks/useLanguage";

/**
 * مصفوفة الصلاحيات - نظام متقدم
 * التحكم الدقيق في صلاحيات كل مستخدم لكل وحدة
 */
export default function PermissionMatrix({ companyId }) {
  const { t, currentLang } = useLanguage();
  const queryClient = useQueryClient();
  const [selectedUser, setSelectedUser] = useState(null);

  const modules = currentLang === 'ar' ? [
    { id: "invoices", name: "الفواتير", icon: FileText },
    { id: "payments", name: "المدفوعات", icon: CheckCircle },
    { id: "contracts", name: "العقود", icon: FileText },
    { id: "quotes", name: "عروض الأسعار", icon: FileText },
    { id: "accounting", name: "المحاسبة", icon: FileText },
    { id: "hr", name: "الموارد البشرية", icon: Users },
    { id: "employees", name: "الموظفين", icon: Users },
    { id: "crm", name: "CRM", icon: Users },
    { id: "projects", name: "المشاريع", icon: FileText },
    { id: "reports", name: "التقارير", icon: FileText },
    { id: "settings", name: "الإعدادات", icon: Shield },
    { id: "users", name: "المستخدمين", icon: Users },
    { id: "companies", name: "الشركات", icon: FileText },
    { id: "integrations", name: "التكاملات", icon: FileText }
  ] : [
    { id: "invoices", name: "Invoices", icon: FileText },
    { id: "payments", name: "Payments", icon: CheckCircle },
    { id: "contracts", name: "Contracts", icon: FileText },
    { id: "quotes", name: "Quotes", icon: FileText },
    { id: "accounting", name: "Accounting", icon: FileText },
    { id: "hr", name: "HR", icon: Users },
    { id: "employees", name: "Employees", icon: Users },
    { id: "crm", name: "CRM", icon: Users },
    { id: "projects", name: "Projects", icon: FileText },
    { id: "reports", name: "Reports", icon: FileText },
    { id: "settings", name: "Settings", icon: Shield },
    { id: "users", name: "Users", icon: Users },
    { id: "companies", name: "Companies", icon: FileText },
    { id: "integrations", name: "Integrations", icon: FileText }
  ];

  const permissionTypes = currentLang === 'ar' ? [
    { id: "create", name: "إنشاء", icon: "+" },
    { id: "read", name: "قراءة", icon: Eye },
    { id: "update", name: "تعديل", icon: Edit },
    { id: "delete", name: "حذف", icon: Trash2 },
    { id: "approve", name: "موافقة", icon: CheckCircle },
    { id: "export", name: "تصدير", icon: "↓" }
  ] : [
    { id: "create", name: "Create", icon: "+" },
    { id: "read", name: "Read", icon: Eye },
    { id: "update", name: "Update", icon: Edit },
    { id: "delete", name: "Delete", icon: Trash2 },
    { id: "approve", name: "Approve", icon: CheckCircle },
    { id: "export", name: "Export", icon: "↓" }
  ];

  const { data: companyUsers = [] } = useQuery({
    queryKey: ['company_users_permissions', companyId],
    queryFn: async () => {
      const allUsers = await base44.asServiceRole.entities.User.list();
      return allUsers.filter(u => u.company_id === companyId);
    },
    enabled: !!companyId
  });

  const { data: permissions = [] } = useQuery({
    queryKey: ['user_permissions', selectedUser],
    queryFn: () => base44.entities.Permission.filter({ 
      user_email: selectedUser,
      company_id: companyId 
    }),
    enabled: !!selectedUser
  });

  const updatePermissionMutation = useMutation({
    mutationFn: async ({ module, permType, value }) => {
      const existing = permissions.find(p => p.module === module);
      
      if (existing) {
        return await base44.entities.Permission.update(existing.id, {
          ...existing,
          permissions: {
            ...existing.permissions,
            [permType]: value
          }
        });
      } else {
        return await base44.entities.Permission.create({
          company_id: companyId,
          user_email: selectedUser,
          module,
          permissions: {
            create: false,
            read: true,
            update: false,
            delete: false,
            approve: false,
            export: false,
            [permType]: value
          }
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user_permissions']);
      toast.success(currentLang === 'ar' ? '✅ تم التحديث' : '✅ Updated');
    }
  });

  const getPermissionValue = (module, permType) => {
    const perm = permissions.find(p => p.module === module);
    return perm?.permissions?.[permType] || false;
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-purple-600" />
            {currentLang === 'ar' ? 'مصفوفة الصلاحيات' : 'Permission Matrix'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* User Selector */}
          <div>
            <label className="text-sm font-bold mb-2 block">
              {currentLang === 'ar' ? 'اختر المستخدم' : 'Select User'}
            </label>
            <Select value={selectedUser || ""} onValueChange={setSelectedUser}>
              <SelectTrigger>
                <SelectValue placeholder={currentLang === 'ar' ? 'اختر مستخدم...' : 'Select user...'} />
              </SelectTrigger>
              <SelectContent>
                {companyUsers.map(user => (
                  <SelectItem key={user.id} value={user.email}>
                    {user.full_name} ({user.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedUser && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
                    <th className="p-3 text-right font-bold">
                      {currentLang === 'ar' ? 'الوحدة' : 'Module'}
                    </th>
                    {permissionTypes.map(pType => (
                      <th key={pType.id} className="p-3 text-center font-bold text-sm">
                        {pType.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {modules.map((module, idx) => {
                    const Icon = module.icon;
                    return (
                      <tr key={module.id} className={idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                        <td className="p-3 font-semibold flex items-center gap-2">
                          <Icon className="w-4 h-4 text-blue-600" />
                          {module.name}
                        </td>
                        {permissionTypes.map(pType => (
                          <td key={pType.id} className="p-3 text-center">
                            <Checkbox
                              checked={getPermissionValue(module.id, pType.id)}
                              onCheckedChange={(checked) => {
                                updatePermissionMutation.mutate({
                                  module: module.id,
                                  permType: pType.id,
                                  value: checked
                                });
                              }}
                            />
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {!selectedUser && (
            <div className="text-center py-12 text-gray-500">
              <Users className="w-16 h-16 mx-auto mb-3 opacity-20" />
              <p>{currentLang === 'ar' ? 'اختر مستخدماً لعرض وتعديل صلاحياته' : 'Select a user to view and edit permissions'}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Calendar Events */}
      {selectedUser && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Calendar className="w-6 h-6 text-green-600" />
              {currentLang === 'ar' ? 'مواعيد اليوم' : "Today's Events"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {events.length === 0 ? (
              <p className="text-center text-gray-500 py-6">
                {currentLang === 'ar' ? 'لا توجد مواعيد' : 'No events'}
              </p>
            ) : (
              <div className="space-y-3">
                {events.map((event, i) => (
                  <div key={i} className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="font-bold text-gray-900">{event.summary}</p>
                    {event.start?.dateTime && (
                      <p className="text-sm text-gray-600 flex items-center gap-2 mt-1">
                        <Clock className="w-4 h-4" />
                        {new Date(event.start.dateTime).toLocaleTimeString(currentLang === 'ar' ? 'ar-SA' : 'en-US')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}