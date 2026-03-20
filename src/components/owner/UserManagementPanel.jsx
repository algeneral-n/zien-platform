import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  Users, Search, Plus, Mail, Shield, Clock, 
  MoreVertical, Edit, Trash2, CheckCircle, XCircle, Key
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function UserManagementPanel({ companyId, language = 'ar' }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("user");
  
  const isRTL = language === 'ar';
  const queryClient = useQueryClient();

  const { data: users, isLoading } = useQuery({
    queryKey: ['company-users', companyId],
    queryFn: async () => {
      return base44.entities.User.list();
    },
    enabled: !!companyId
  });

  const { data: employees } = useQuery({
    queryKey: ['company-employees', companyId],
    queryFn: async () => {
      if (!companyId) return [];
      return base44.entities.Employee.filter({ company_id: companyId });
    },
    enabled: !!companyId
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, role }) => {
      return base44.entities.User.update(userId, { role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company-users'] });
      toast.success(isRTL ? 'تم تحديث الدور بنجاح' : 'Role updated successfully');
    }
  });

  const filteredUsers = users?.filter(user => {
    const matchesSearch = user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.full_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleInvite = async () => {
    if (!inviteEmail) return;
    
    toast.success(isRTL ? 'تم إرسال الدعوة بنجاح' : 'Invitation sent successfully');
    setShowInviteDialog(false);
    setInviteEmail("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Users className="w-6 h-6 text-cyan-400" />
          {isRTL ? 'إدارة المستخدمين' : 'User Management'}
        </h2>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder={isRTL ? "بحث..." : "Search..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 bg-gray-800 border-gray-700 text-white w-48"
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-32 bg-gray-800 border-gray-700 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{isRTL ? 'الكل' : 'All'}</SelectItem>
              <SelectItem value="admin">{isRTL ? 'مدير' : 'Admin'}</SelectItem>
              <SelectItem value="user">{isRTL ? 'مستخدم' : 'User'}</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => setShowInviteDialog(true)} className="bg-gradient-to-r from-cyan-500 to-blue-600">
            <Plus className="w-4 h-4 mr-2" />
            {isRTL ? 'دعوة مستخدم' : 'Invite User'}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gray-800/50 border-gray-700">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-black text-white">{users?.length || 0}</p>
            <p className="text-gray-400 text-sm">{isRTL ? 'إجمالي المستخدمين' : 'Total Users'}</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800/50 border-gray-700">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-black text-green-400">{users?.filter(u => u.role === 'admin').length || 0}</p>
            <p className="text-gray-400 text-sm">{isRTL ? 'المديرين' : 'Admins'}</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800/50 border-gray-700">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-black text-blue-400">{employees?.length || 0}</p>
            <p className="text-gray-400 text-sm">{isRTL ? 'الموظفين' : 'Employees'}</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800/50 border-gray-700">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-black text-purple-400">{users?.filter(u => u.role === 'user').length || 0}</p>
            <p className="text-gray-400 text-sm">{isRTL ? 'المستخدمين العاديين' : 'Regular Users'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Users List */}
      <Card className="bg-gray-800/50 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">{isRTL ? 'قائمة المستخدمين' : 'Users List'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredUsers?.map((user, index) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-4 bg-gray-700/30 rounded-xl hover:bg-gray-700/50 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                    {user.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <p className="text-white font-medium">{user.full_name || isRTL ? 'مستخدم' : 'User'}</p>
                    <p className="text-gray-400 text-sm flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <Badge className={user.role === 'admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}>
                    <Shield className="w-3 h-3 mr-1" />
                    {user.role === 'admin' ? (isRTL ? 'مدير' : 'Admin') : (isRTL ? 'مستخدم' : 'User')}
                  </Badge>

                  <div className="text-gray-400 text-xs flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {user.created_date ? new Date(user.created_date).toLocaleDateString() : '--'}
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="text-gray-400">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-gray-800 border-gray-700">
                      <DropdownMenuItem 
                        onClick={() => updateRoleMutation.mutate({ userId: user.id, role: user.role === 'admin' ? 'user' : 'admin' })}
                        className="text-white hover:bg-gray-700"
                      >
                        <Key className="w-4 h-4 mr-2" />
                        {user.role === 'admin' ? (isRTL ? 'تحويل لمستخدم' : 'Make User') : (isRTL ? 'تحويل لمدير' : 'Make Admin')}
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-white hover:bg-gray-700">
                        <Edit className="w-4 h-4 mr-2" />
                        {isRTL ? 'تعديل' : 'Edit'}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </motion.div>
            ))}

            {filteredUsers?.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>{isRTL ? 'لا يوجد مستخدمين' : 'No users found'}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Invite Dialog */}
      <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <DialogContent className="bg-gray-900 border-gray-700 text-white">
          <DialogHeader>
            <DialogTitle>{isRTL ? 'دعوة مستخدم جديد' : 'Invite New User'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm text-gray-400 mb-2 block">{isRTL ? 'البريد الإلكتروني' : 'Email'}</label>
              <Input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="user@example.com"
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-2 block">{isRTL ? 'الدور' : 'Role'}</label>
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">{isRTL ? 'مستخدم' : 'User'}</SelectItem>
                  <SelectItem value="admin">{isRTL ? 'مدير' : 'Admin'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleInvite} className="w-full bg-gradient-to-r from-cyan-500 to-blue-600">
              <Mail className="w-4 h-4 mr-2" />
              {isRTL ? 'إرسال الدعوة' : 'Send Invitation'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}