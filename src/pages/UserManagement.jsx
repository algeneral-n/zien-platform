import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getTranslation } from "../components/utils/translations";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Users,
  UserPlus,
  Shield,
  Mail,
  Phone,
  Building2,
  Search,
  Edit,
  Trash2,
  Crown,
  Activity,
  TrendingUp,
  Clock,
  Download,
  MoreVertical,
  Eye
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ActivityLogger from "../components/activity/ActivityLogger";

export default function UserManagement() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentLanguage, setCurrentLanguage] = useState(localStorage.getItem('language') || 'ar');
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [inviteDialog, setInviteDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [inviteData, setInviteData] = useState({
    email: "",
    full_name: "",
    role: "user",
    company_id: ""
  });

  const queryClient = useQueryClient();

  useEffect(() => {
    const handleLanguageChange = () => {
      setCurrentLanguage(localStorage.getItem('language') || 'ar');
    };
    
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  useEffect(() => {
    loadCurrentUser();
  }, []);

  const loadCurrentUser = async () => {
    try {
      const userData = await base44.auth.me();
      setCurrentUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const t = (key) => getTranslation(key, currentLanguage);

  // Fetch users
  const { data: users, isLoading } = useQuery({
    queryKey: ['all_users'],
    queryFn: () => base44.entities.User.list('-created_date'),
    initialData: []
  });

  // Fetch companies
  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  // Fetch user activities count
  const { data: activityCounts } = useQuery({
    queryKey: ['user_activity_counts'],
    queryFn: async () => {
      const logs = await base44.entities.ActivityLog.list('-created_date', 1000);
      const counts = {};
      logs.forEach(log => {
        counts[log.user_email] = (counts[log.user_email] || 0) + 1;
      });
      return counts;
    },
    initialData: {}
  });

  const inviteUserMutation = useMutation({
    mutationFn: async (data) => {
      const company = companies.find(c => c.id === data.company_id);
      
      await base44.integrations.Core.SendEmail({
        to: data.email,
        subject: `دعوة للانضمام إلى ${company?.name || 'ZIEN Platform'}`,
        body: `مرحباً ${data.full_name},

تمت دعوتك للانضمام إلى ${company?.name || 'ZIEN Platform'} على منصة ZIEN.

الرجاء تسجيل الدخول باستخدام بريدك الإلكتروني: ${data.email}

دورك: ${data.role === 'admin' ? 'مدير' : 'مستخدم'}

مع تحيات فريق ZIEN`
      });

      await ActivityLogger.create("user_invitation", data.email, `دعوة مستخدم جديد: ${data.full_name}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all_users'] });
      setInviteDialog(false);
      setInviteData({ email: "", full_name: "", role: "user", company_id: "" });
      alert("تم إرسال الدعوة بنجاح! ✓");
    }
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ email, data }) => {
      await ActivityLogger.update("user", email, selectedUser?.full_name || email, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all_users'] });
      setEditDialog(false);
      setSelectedUser(null);
      alert("تم تحديث المستخدم بنجاح! ✓");
    }
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (email) => {
      await ActivityLogger.delete("user", email, email);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all_users'] });
      alert("تم حذف المستخدم بنجاح! ✓");
    }
  });

  // Filter users
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.full_name?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    const matchesStatus = statusFilter === "all";
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Stats
  const stats = [
    {
      title: t("totalUsers"),
      value: users.length,
      icon: Users,
      textColor: "text-[#00B4D8]"
    },
    {
      title: t("admins"),
      value: users.filter(u => u.role === 'admin').length,
      icon: Crown,
      textColor: "text-[#0077B6]"
    },
    {
      title: t("activeUsers"),
      value: users.filter(u => !u.disabled).length,
      icon: Activity,
      textColor: "text-[#00B4D8]"
    },
    {
      title: t("newUsers30d"),
      value: users.filter(u => {
        const created = new Date(u.created_date);
        const now = new Date();
        const diff = now - created;
        return diff < 30 * 24 * 60 * 60 * 1000;
      }).length,
      icon: TrendingUp,
      textColor: "text-[#0077B6]"
    }
  ];

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const exportUsers = () => {
    const csv = [
      ['Email', 'Name', 'Role', 'Created Date'].join(','),
      ...filteredUsers.map(u => [
        u.email,
        u.full_name || '',
        u.role,
        new Date(u.created_date).toLocaleDateString('ar-SA')
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `users-${Date.now()}.csv`;
    link.click();
  };

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md shadow-[0_4px_20px_rgba(0,0,0,0.15)]">
          <CardContent className="p-8 text-center">
            <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">{t("unauthorized")}</h3>
            <p className="text-gray-600">{t("adminOnly")}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#00B4D8] via-[#0077B6] to-[#1e3a8a] rounded-lg p-8 text-white shadow-[0_4px_20px_rgba(0,0,0,0.15)] relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-lg flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
              <Users className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-1">{t("userManagement")}</h1>
              <p className="text-white/90">{t("manageTrackUsers")}</p>
            </div>
          </div>
          <Button
            onClick={() => setInviteDialog(true)}
            className="bg-white/20 hover:bg-white/30 text-white border border-white/30"
          >
            <UserPlus className="w-5 h-5 ml-2" />
            {t("inviteUser")}
          </Button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-shadow bg-white border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-lg flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className={`text-3xl font-bold ${stat.textColor}`}>
                    {stat.value}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Filters */}
      <Card className="bg-white border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="w-4 h-4 absolute right-3 top-3 text-gray-400" />
                <Input
                  placeholder={t("searchByNameEmail")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                />
              </div>
            </div>
            
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allRoles")}</SelectItem>
                <SelectItem value="admin">{t("admin")}</SelectItem>
                <SelectItem value="user">{t("userRole")}</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={exportUsers}
              className="border-slate-200 hover:bg-cyan-50"
            >
              <Download className="w-4 h-4 ml-2" />
              {t("export")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <Card className="bg-white border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
        <CardHeader>
          <CardTitle className="text-slate-900">{t("users")} ({filteredUsers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-[#00B4D8] border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">{t("noUsersFound")}</p>
            </div>
          ) : (
            <div className="space-y-2">
              <AnimatePresence>
                {filteredUsers.map((user, index) => (
                  <motion.div
                    key={user.email}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ delay: index * 0.02 }}
                    className="flex items-center gap-4 p-4 bg-cyan-50/30 rounded-lg hover:bg-cyan-50 transition-colors border border-slate-200"
                  >
                    {/* Avatar */}
                    <Avatar className="w-12 h-12">
                      <AvatarFallback className="bg-gradient-to-br from-[#00B4D8] to-[#0077B6] text-white font-bold">
                        {getInitials(user.full_name || user.email)}
                      </AvatarFallback>
                    </Avatar>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-gray-900">
                          {user.full_name || user.email}
                        </h4>
                        {user.role === 'admin' && (
                          <Badge className="bg-[#0077B6] text-white shadow-sm">
                            <Crown className="w-3 h-3 ml-1" />
                            {t("admin")}
                          </Badge>
                        )}
                        {user.email === currentUser.email && (
                          <Badge className="bg-[#00B4D8] text-white shadow-sm">{t("you")}</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {user.email}
                        </span>
                        {user.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {user.phone}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(user.created_date).toLocaleDateString('ar-SA')}
                        </span>
                        {activityCounts[user.email] && (
                          <span className="flex items-center gap-1">
                            <Activity className="w-3 h-3" />
                            {activityCounts[user.email]} {t("activities")}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions - Styled as Table Buttons */}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedUser(user);
                          setEditDialog(true);
                        }}
                        className="bg-green-600 hover:bg-green-700 text-white border-0 shadow-sm"
                      >
                        <Edit className="w-4 h-4 ml-1" />
                        {currentLanguage === 'ar' ? 'تعديل' : 'Edit'}
                      </Button>
                      
                      {user.email !== currentUser.email && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            if (confirm(`${currentLanguage === 'ar' ? 'هل أنت متأكد من حذف' : 'Are you sure you want to delete'} ${user.full_name || user.email}?`)) {
                              deleteUserMutation.mutate(user.email);
                            }
                          }}
                          className="bg-red-600 hover:bg-red-700 text-white border-0 shadow-sm"
                        >
                          <Trash2 className="w-4 h-4 ml-1" />
                          {currentLanguage === 'ar' ? 'حذف' : 'Delete'}
                        </Button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invite Dialog */}
      <Dialog open={inviteDialog} onOpenChange={setInviteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="w-6 h-6 text-[#00B4D8]" />
              {t("inviteNewUser")}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>{t("fullName")} *</Label>
              <Input
                value={inviteData.full_name}
                onChange={(e) => setInviteData({ ...inviteData, full_name: e.target.value })}
                className="mt-1"
              />
            </div>

            <div>
              <Label>{t("email")} *</Label>
              <Input
                type="email"
                value={inviteData.email}
                onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                className="mt-1"
              />
            </div>

            <div>
              <Label>{t("role")} *</Label>
              <Select
                value={inviteData.role}
                onValueChange={(value) => setInviteData({ ...inviteData, role: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">{t("userRole")}</SelectItem>
                  <SelectItem value="admin">{t("admin")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>{t("company")} *</Label>
              <Select
                value={inviteData.company_id}
                onValueChange={(value) => setInviteData({ ...inviteData, company_id: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder={t("selectCompany")} />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={() => inviteUserMutation.mutate(inviteData)}
                disabled={
                  !inviteData.email || 
                  !inviteData.full_name || 
                  !inviteData.company_id ||
                  inviteUserMutation.isPending
                }
                className="flex-1 bg-gradient-to-r from-[#00B4D8] to-[#0077B6] hover:from-[#0077B6] hover:to-[#1e3a8a] shadow-[0_2px_8px_rgba(0,0,0,0.15)]"
              >
                <Mail className="w-4 h-4 ml-2" />
                {t("sendInvite")}
              </Button>
              <Button
                variant="outline"
                onClick={() => setInviteDialog(false)}
                className="flex-1 border-slate-200"
              >
                {t("cancel")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      {selectedUser && (
        <Dialog open={editDialog} onOpenChange={setEditDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{currentLanguage === 'ar' ? 'تفاصيل المستخدم' : 'User Details'}</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-cyan-50/30 rounded-lg border border-slate-200">
                <Avatar className="w-16 h-16">
                  <AvatarFallback className="text-2xl bg-gradient-to-br from-[#00B4D8] to-[#0077B6] text-white">
                    {getInitials(selectedUser.full_name || selectedUser.email)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-bold text-lg">{selectedUser.full_name || selectedUser.email}</h3>
                  <p className="text-sm text-gray-600">{selectedUser.email}</p>
                  <Badge className={selectedUser.role === 'admin' ? 'bg-[#0077B6] text-white mt-1 shadow-sm' : 'bg-cyan-100 text-cyan-700 mt-1 border border-cyan-200'}>
                    {selectedUser.role === 'admin' ? t("admin") : t("userRole")}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-cyan-50/30 rounded-lg border border-slate-200">
                  <p className="text-xs text-gray-600 mb-1">{t("registrationDate")}</p>
                  <p className="font-semibold">{new Date(selectedUser.created_date).toLocaleDateString(currentLanguage === 'ar' ? 'ar-SA' : 'en-US')}</p>
                </div>
                <div className="p-3 bg-cyan-50/30 rounded-lg border border-slate-200">
                  <p className="text-xs text-gray-600 mb-1">{t("activities")}</p>
                  <p className="font-semibold">{activityCounts[selectedUser.email] || 0}</p>
                </div>
              </div>

              <Button
                variant="outline"
                onClick={() => setEditDialog(false)}
                className="w-full border-slate-200"
              >
                {t("close")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}