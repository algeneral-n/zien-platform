import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, Users, Car, Radio, Crown, UserCog, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function RoleSelector({ userEmail, companyId, onRoleSelect }) {
  const [selectedRole, setSelectedRole] = useState(null);

  const { data: roles = [], isLoading } = useQuery({
    queryKey: ['roles', companyId],
    queryFn: async () => {
      const allRoles = await base44.entities.Role.filter({ company_id: companyId, is_active: true });
      return allRoles;
    },
    enabled: !!companyId
  });

  const roleIcons = {
    driver: Car,
    dispatcher: Radio,
    manager: Crown,
    admin: Shield,
    employee: Users,
    accountant: UserCog,
    viewer: Eye
  };

  const handleSelectRole = (role) => {
    setSelectedRole(role);
    if (onRoleSelect) {
      onRoleSelect(role);
    }
    toast.success(`تم تحديد الدور: ${role.role_name}`);
  };

  if (isLoading) {
    return <div className="animate-pulse">جاري التحميل...</div>;
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold">اختر الدور:</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {roles.map((role, index) => {
          const Icon = roleIcons[role.role_type] || Users;
          const isSelected = selectedRole?.id === role.id;
          
          return (
            <motion.div
              key={role.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  isSelected ? 'border-4 border-blue-500 shadow-xl' : 'border-2 border-gray-200'
                }`}
                onClick={() => handleSelectRole(role)}
              >
                <CardContent className="p-6 text-center">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                    style={{ backgroundColor: role.color || '#00B4D8' }}
                  >
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="font-bold text-lg mb-2">{role.role_name}</h4>
                  {role.role_name_en && (
                    <p className="text-sm text-gray-500 mb-2">{role.role_name_en}</p>
                  )}
                  {role.description && (
                    <p className="text-xs text-gray-600 mb-3">{role.description}</p>
                  )}
                  <Badge variant="outline">{role.role_type}</Badge>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}