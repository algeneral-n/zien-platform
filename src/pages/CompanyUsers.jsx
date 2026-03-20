import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Users, Plus, Mail, Shield, Ban, CheckCircle, 
  XCircle, Edit, Trash2, AlertTriangle, Crown, Lock
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

/**
 * صفحة إدارة مستخدمي الشركة
 * Multi-tenant: كل شركة ترى موظفيها فقط
 */
export default function CompanyUsers() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [company, setCompany] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    email: "",
    full_name: "",
    department: "operations",
    department_role: "employee",
    phone: "",
    position: ""
  });

  useEffect(() => {
    loadUserAndCompany();
  }, []);

  const loadUserAndCompany = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);

      // جلب الشركة
      const companies = await base44.entities.Company.filter({ admin_email: userData.email });
      if (companies.length > 0) {
        setCompany(companies[0]);
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  // جلب مستخدمي الشركة فقط
  const { data: companyUsers = [] } = useQuery({
    queryKey: ['company-users', company?.id],
    queryFn: async () => {
      if (!company) return [];
      
      const allUsers = await base44.asServiceRole.entities.User.list();
      return allUsers.filter(u => u.company_id === company.id);
    },
    enabled: !!company
  });

  // حساب حدود المستخدمين
  const userLimits = {
    free: 5,
    starter: 10,
    business: 50,
    professional: Infinity
  };

  const tier = company?.subscription_tier || "free";
  const maxUsers = userLimits[tier];
  const currentUsers = companyUsers.length;
  const availableSlots = maxUsers === Infinity ? "غير محدود" : maxUsers - currentUsers;

  const inviteUserMutation = useMutation({
    mutationFn: async (userData) => {
      // التحقق من الحد
      if (currentUsers >= maxUsers) {
        throw new Error("تجاوزت حد المستخدمين للاشتراك الحالي");
      }

      // إنشاء المستخدم مباشرة مع company_id
      // Note: سيحتاج المستخدم لتسجيل الدخول عبر OAuth أو email/password
      // وسيتم التحقق من company_id في EnhancedSecurityGuard
      
      await base44.integrations.Core.SendEmail({
        to: userData.email,
        subject: "دعوة للانضمام إلى شركة " + company.name + " - ZIEN",
        body: `
          مرحباً ${userData.full_name},
          
          تمت دعوتك للانضمام إلى شركة ${company.name} على منصة ZIEN.
          
          🎯 بياناتك:
          - الدور الوظيفي: ${userData.department_role}
          - القسم: ${userData.department}
          - البريد: ${userData.email}
          
          📝 خطوات التفعيل:
          1. اذهب إلى: https://zien.ae
          2. سجل الدخول باستخدام بريدك: ${userData.email}
          3. يمكنك استخدام Google/Microsoft أو Email/Password
          4. سيتم ربطك تلقائياً بالشركة
          
          ملاحظة: يجب استخدام البريد ${userData.email} للتسجيل
          
          مع تحيات فريق ZIEN 🚀
        `
      });

      // حفظ بيانات الموظف المدعو - سيتم ربطه بالـ User عند التسجيل
      await base44.asServiceRole.entities.Employee.create({
        company_id: company.id,
        full_name: userData.full_name,
        email: userData.email,
        department: userData.department,
        position: userData.position,
        phone: userData.phone,
        status: "pending_activation"
      });

      return userData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['company-users']);
      toast.success("✅ تم إرسال الدعوة");
      setDialogOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, data }) => {
      return await base44.asServiceRole.entities.User.update(userId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['company-users']);
      toast.success("✅ تم التحديث");
      setDialogOpen(false);
      resetForm();
    }
  });

  const toggleUserStatusMutation = useMutation({
    mutationFn: async ({ userId, isActive }) => {
      return await base44.asServiceRole.entities.User.update(userId, { is_active: isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['company-users']);
      toast.success("✅ تم تحديث الحالة");
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingUser) {
      updateUserMutation.mutate({ 
        userId: editingUser.id, 
        data: {
          department: formData.department,
          department_role: formData.department_role,
          phone: formData.phone,
          position: formData.position
        }
      });
    } else {
      inviteUserMutation.mutate({
        ...formData,
        company_id: company.id
      });
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      email: user.email,
      full_name: user.full_name,
      department: user.department || "operations",
      department_role: user.department_role || "employee",
      phone: user.phone || "",
      position: user.position || ""
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      email: "",
      full_name: "",
      department: "operations",
      department_role: "employee",
      phone: "",
      position: ""
    });
    setEditingUser(null);
  };

  const roleColors = {
    admin: "bg-yellow-100 text-yellow-800",
    executive: "bg-purple-100 text-purple-800",
    manager: "bg-blue-100 text-blue-800",
    accountant: "bg-green-100 text-green-800",
    employee: "bg-gray-100 text-gray-800"
  };

  const departmentNames = {
    accounting: "المحاسبة",
    hr: "الموارد البشرية",
    management: "الإدارة",
    sales: "المبيعات",
    operations: "العمليات",
    it: "تقنية المعلومات",
    other: "أخرى"
  };

  const roleNames = {
    admin: "مسؤول",
    executive: "إداري أول",
    manager: "مدير",
    accountant: "محاسب",
    employee: "موظف"
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header with Stats */}
      <div className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Users className="w-8 h-8" />
              مستخدمو {company?.name}
            </h1>
            <p className="opacity-90 mt-1">إدارة موظفي الشركة</p>
          </div>
          <Badge className="bg-white/20 text-white text-lg px-4 py-2">
            {tier}
          </Badge>
        </div>

        {/* Usage Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-xl">
            <p className="text-sm opacity-80">المستخدمين الحاليين</p>
            <p className="text-3xl font-bold">{currentUsers}</p>
          </div>
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-xl">
            <p className="text-sm opacity-80">الحد الأقصى</p>
            <p className="text-3xl font-bold">{maxUsers === Infinity ? "∞" : maxUsers}</p>
          </div>
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-xl">
            <p className="text-sm opacity-80">متاح</p>
            <p className="text-3xl font-bold">{availableSlots}</p>
          </div>
        </div>

        {currentUsers >= maxUsers && maxUsers !== Infinity && (
          <div className="mt-4 bg-red-500/20 border border-red-300/30 rounded-lg p-3">
            <p className="text-sm">⚠️ وصلت للحد الأقصى - قم بترقية الاشتراك لإضافة المزيد</p>
          </div>
        )}
      </div>

      {/* Add User Button */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">الموظفين ({companyUsers.length})</h2>
        <Button 
          onClick={() => setDialogOpen(true)}
          disabled={currentUsers >= maxUsers && maxUsers !== Infinity}
          className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6]"
        >
          <Plus className="w-4 h-4 ml-2" />
          دعوة موظف جديد
        </Button>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {companyUsers.map(usr => (
          <Card key={usr.id} className={`border-2 ${!usr.is_active ? 'opacity-50 border-red-300' : 'border-blue-200'}`}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{usr.full_name}</CardTitle>
                  <p className="text-sm text-gray-600">{usr.email}</p>
                </div>
                <div className="flex gap-1">
                  {usr.is_active ? (
                    <Badge className="bg-green-500">نشط</Badge>
                  ) : (
                    <Badge className="bg-red-500">محظور</Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge className={roleColors[usr.department_role] || roleColors.employee}>
                  {roleNames[usr.department_role] || "موظف"}
                </Badge>
                <span className="text-xs text-gray-600">
                  {departmentNames[usr.department] || usr.department}
                </span>
              </div>

              {usr.position && (
                <p className="text-sm text-gray-600">المسمى: {usr.position}</p>
              )}

              <div className="flex gap-2 pt-3">
                <Button size="sm" variant="outline" onClick={() => handleEdit(usr)} className="flex-1">
                  <Edit className="w-4 h-4 ml-1" />
                  تعديل
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => toggleUserStatusMutation.mutate({ 
                    userId: usr.id, 
                    isActive: !usr.is_active 
                  })}
                  className={usr.is_active ? "text-red-600" : "text-green-600"}
                >
                  {usr.is_active ? (
                    <>
                      <Ban className="w-4 h-4 ml-1" />
                      حظر
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 ml-1" />
                      تفعيل
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Invite User Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => {
        setDialogOpen(open);
        if (!open) resetForm();
      }}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>
              {editingUser ? "تعديل بيانات الموظف" : "دعوة موظف جديد"}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <Label>البريد الإلكتروني *</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={editingUser}
                required
              />
            </div>

            <div>
              <Label>الاسم الكامل *</Label>
              <Input
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                disabled={editingUser}
                required
              />
            </div>

            <div>
              <Label>المسمى الوظيفي</Label>
              <Input
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                placeholder="مثال: محاسب أول"
              />
            </div>

            <div>
              <Label>رقم الهاتف</Label>
              <Input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+971 50 123 4567"
              />
            </div>

            <div>
              <Label>القسم *</Label>
              <Select value={formData.department} onValueChange={(v) => setFormData({ ...formData, department: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="accounting">المحاسبة</SelectItem>
                  <SelectItem value="hr">الموارد البشرية</SelectItem>
                  <SelectItem value="management">الإدارة</SelectItem>
                  <SelectItem value="sales">المبيعات</SelectItem>
                  <SelectItem value="operations">العمليات</SelectItem>
                  <SelectItem value="it">تقنية المعلومات</SelectItem>
                  <SelectItem value="other">أخرى</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>الدور الوظيفي *</Label>
              <Select value={formData.department_role} onValueChange={(v) => setFormData({ ...formData, department_role: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="employee">موظف</SelectItem>
                  <SelectItem value="accountant">محاسب</SelectItem>
                  <SelectItem value="manager">مدير</SelectItem>
                  <SelectItem value="executive">إداري أول</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 pt-4">
              <Button type="submit" className="flex-1 bg-gradient-to-r from-[#00B4D8] to-[#0077B6]">
                {editingUser ? "تحديث" : "إرسال الدعوة"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="flex-1">
                إلغاء
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}