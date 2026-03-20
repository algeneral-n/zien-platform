import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Shield, Plus, Edit, Trash2, Save } from "lucide-react";
import { motion } from "framer-motion";

export default function RoleManagement() {
  const [editMode, setEditMode] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [roleName, setRoleName] = useState("");
  const [roleDesc, setRoleDesc] = useState("");
  const [permissions, setPermissions] = useState({});

  const queryClient = useQueryClient();

  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => base44.entities.Role.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Role.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['roles']);
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Role.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['roles']);
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Role.delete(id),
    onSuccess: () => queryClient.invalidateQueries(['roles'])
  });

  const modules = ['invoices', 'quotes', 'contracts', 'payments', 'projects', 'tasks', 'hr', 'reports', 'settings', 'users'];
  const actions = ['view', 'create', 'edit', 'delete'];

  const handlePermissionChange = (module, action) => {
    setPermissions(prev => ({
      ...prev,
      [module]: {
        ...prev[module],
        [action]: !prev[module]?.[action]
      }
    }));
  };

  const handleSave = () => {
    const data = {
      name: roleName,
      description: roleDesc,
      permissions: { dashboard: true, ...permissions }
    };

    if (selectedRole) {
      updateMutation.mutate({ id: selectedRole.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (role) => {
    setSelectedRole(role);
    setRoleName(role.name);
    setRoleDesc(role.description);
    setPermissions(role.permissions);
    setEditMode(true);
  };

  const resetForm = () => {
    setSelectedRole(null);
    setRoleName("");
    setRoleDesc("");
    setPermissions({});
    setEditMode(false);
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl">
              <Shield className="w-8 h-8" />
              Role & Permission Management
            </CardTitle>
          </CardHeader>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Roles List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Roles</span>
              <Button size="sm" onClick={() => setEditMode(true)}>
                <Plus className="w-4 h-4 mr-1" /> New Role
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {roles.map((role) => (
              <div key={role.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                <div>
                  <p className="font-semibold">{role.name}</p>
                  <p className="text-xs text-gray-500">{role.description}</p>
                  {role.is_system_role && <Badge variant="secondary" className="mt-1">System</Badge>}
                </div>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => handleEdit(role)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  {!role.is_system_role && (
                    <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(role.id)}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Role Editor */}
        {editMode && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>{selectedRole ? 'Edit Role' : 'Create New Role'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Role Name</Label>
                <Input value={roleName} onChange={(e) => setRoleName(e.target.value)} placeholder="e.g., Manager" />
              </div>
              <div>
                <Label>Description</Label>
                <Input value={roleDesc} onChange={(e) => setRoleDesc(e.target.value)} placeholder="Role description" />
              </div>

              <div className="border rounded-lg p-4">
                <h4 className="font-semibold mb-4">Permissions</h4>
                <div className="space-y-3">
                  {modules.map((module) => (
                    <div key={module} className="border-b pb-3">
                      <p className="font-medium text-sm mb-2 capitalize">{module}</p>
                      <div className="flex gap-4">
                        {actions.map((action) => (
                          <label key={action} className="flex items-center gap-2 text-sm">
                            <Switch
                              checked={permissions[module]?.[action] || false}
                              onCheckedChange={() => handlePermissionChange(module, action)}
                            />
                            <span className="capitalize">{action}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleSave} className="flex-1">
                  <Save className="w-4 h-4 mr-2" /> Save Role
                </Button>
                <Button variant="outline" onClick={resetForm}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}