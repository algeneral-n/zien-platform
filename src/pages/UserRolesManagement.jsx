import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Users, Shield, Edit, Search } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function UserRolesManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [selectedRoles, setSelectedRoles] = useState([]);

  const queryClient = useQueryClient();

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list()
  });

  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => base44.entities.Role.list()
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ userId, roleIds }) => base44.entities.User.update(userId, { role_ids: roleIds }),
    onSuccess: () => {
      queryClient.invalidateQueries(['users']);
      setEditingUser(null);
      toast.success('تم تحديث الصلاحيات');
    }
  });

  const filteredUsers = users.filter(u =>
    u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEditUser = (user) => {
    setEditingUser(user);
    setSelectedRoles(user.role_ids || []);
  };

  const handleSaveRoles = () => {
    updateUserMutation.mutate({
      userId: editingUser.id,
      roleIds: selectedRoles
    });
  };

  const toggleRole = (roleId) => {
    setSelectedRoles(prev =>
      prev.includes(roleId)
        ? prev.filter(r => r !== roleId)
        : [...prev, roleId]
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl p-8 text-white shadow-2xl"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
            <Users className="w-10 h-10 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold mb-2">إدارة صلاحيات المستخدمين</h1>
            <p className="text-lg text-white/90">تعيين وإدارة أدوار المستخدمين</p>
          </div>
        </div>
      </motion.div>

      {/* Search */}
      <Card>
        <CardContent className="py-4">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث عن مستخدم..."
              className="pr-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map((user, index) => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{user.full_name}</CardTitle>
                    <p className="text-sm text-gray-500">{user.email}</p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleEditUser(user)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={user.role === 'admin' ? 'default' : 'outline'}>
                      {user.role}
                    </Badge>
                    {user.is_active ? (
                      <Badge className="bg-green-100 text-green-700">نشط</Badge>
                    ) : (
                      <Badge variant="outline">معطل</Badge>
                    )}
                  </div>
                  {user.role_ids && user.role_ids.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">الأدوار:</p>
                      <div className="flex flex-wrap gap-1">
                        {user.role_ids.map(roleId => {
                          const role = roles.find(r => r.id === roleId);
                          return role ? (
                            <Badge key={roleId} variant="outline" className="text-xs">
                              {role.name}
                            </Badge>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Edit Roles Dialog */}
      <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تعديل صلاحيات المستخدم</DialogTitle>
          </DialogHeader>
          {editingUser && (
            <div className="space-y-4 py-4">
              <div>
                <p className="font-semibold">{editingUser.full_name}</p>
                <p className="text-sm text-gray-500">{editingUser.email}</p>
              </div>
              <div className="space-y-3">
                <p className="text-sm font-medium">الأدوار المتاحة:</p>
                {roles.map(role => (
                  <div key={role.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
                    <Checkbox
                      checked={selectedRoles.includes(role.id)}
                      onCheckedChange={() => toggleRole(role.id)}
                    />
                    <div className="flex-1">
                      <p className="font-medium">{role.name}</p>
                      <p className="text-xs text-gray-500">
                        {role.permissions?.length || 0} صلاحية
                      </p>
                    </div>
                    <Shield className="w-4 h-4 text-indigo-600" />
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <Button onClick={handleSaveRoles} className="flex-1">
                  حفظ التغييرات
                </Button>
                <Button onClick={() => setEditingUser(null)} variant="outline" className="flex-1">
                  إلغاء
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}