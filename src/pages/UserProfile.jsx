import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  User,
  Mail,
  Shield,
  Building2,
  Calendar,
  Activity,
  TrendingUp,
  FileText,
  DollarSign,
  Edit,
  Save,
  X,
  Award,
  Clock,
  BarChart3
} from "lucide-react";
import { motion } from "framer-motion";
import ActivityFeed from "../components/activity/ActivityFeed";
import BiometricManager from "../components/auth/BiometricManager";
import { useLanguage } from "../components/hooks/useLanguage";

export default function UserProfile() {
  const { t, isRTL } = useLanguage();
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    bio: ""
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      setFormData({
        full_name: userData.full_name || "",
        phone: userData.phone || "",
        bio: userData.bio || ""
      });
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  // Fetch user stats
  const { data: companies } = useQuery({
    queryKey: ['user_companies', user?.email],
    queryFn: () => base44.entities.Company.filter({ admin_email: user?.email }),
    initialData: [],
    enabled: !!user
  });

  const { data: invoices } = useQuery({
    queryKey: ['user_invoices', user?.email],
    queryFn: () => base44.entities.Invoice.filter({ created_by: user?.email }),
    initialData: [],
    enabled: !!user
  });

  const { data: contracts } = useQuery({
    queryKey: ['user_contracts', user?.email],
    queryFn: () => base44.entities.Contract.filter({ created_by: user?.email }),
    initialData: [],
    enabled: !!user
  });

  const { data: payments } = useQuery({
    queryKey: ['user_payments', user?.email],
    queryFn: () => base44.entities.Payment.filter({ created_by: user?.email }),
    initialData: [],
    enabled: !!user
  });

  const handleSave = async () => {
    try {
      await base44.auth.updateMe(formData);
      await loadUser();
      setEditing(false);
      alert("تم تحديث الملف الشخصي بنجاح! ✓");
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("حدث خطأ أثناء التحديث");
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
  const paidInvoices = invoices.filter(inv => inv.status === "مدفوعة").length;
  const activeContracts = contracts.filter(c => c.status === "نشط").length;

  const stats = [
    {
      title: t('companiesCount') || "الشركات",
      value: companies.length,
      icon: Building2,
      color: "from-blue-500 to-cyan-600",
      textColor: "text-blue-600"
    },
    {
      title: t('invoicesCount') || "الفواتير",
      value: invoices.length,
      icon: FileText,
      color: "from-green-500 to-emerald-600",
      textColor: "text-green-600"
    },
    {
      title: t('activeContractsCount') || "العقود النشطة",
      value: activeContracts,
      icon: FileText,
      color: "from-purple-500 to-pink-600",
      textColor: "text-purple-600"
    },
    {
      title: t('revenueTotal') || "الإيرادات",
      value: `${totalRevenue.toLocaleString()} AED`,
      icon: DollarSign,
      color: "from-orange-500 to-red-600",
      textColor: "text-orange-600"
    }
  ];

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Profile Header */}
      <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white border-0">
        <CardContent className="p-8">
          <div className={`flex flex-col md:flex-row items-center gap-6 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
            {/* Avatar */}
            <Avatar className="w-32 h-32 border-4 border-white shadow-xl">
              <AvatarFallback className="text-4xl font-bold bg-gradient-to-br from-blue-600 to-cyan-700 text-white">
                {getInitials(user.full_name || user.email)}
              </AvatarFallback>
            </Avatar>

            {/* User Info */}
            <div className={`flex-1 text-center ${isRTL ? 'md:text-right' : 'md:text-left'}`}>
              <h1 className="text-3xl font-bold mb-2">
                {user.full_name || user.email}
              </h1>
              <div className={`flex flex-wrap items-center justify-center gap-3 mb-3 ${isRTL ? 'md:justify-start' : 'md:justify-start'}`}>
                <Badge className="bg-white/20 text-white border-white/30 px-4 py-1">
                  <Mail className={`w-4 h-4 ${isRTL ? 'ml-1' : 'mr-1'}`} />
                  {user.email}
                </Badge>
                <Badge className={user.role === 'admin' ? 
                  "bg-purple-600 text-white px-4 py-1" : 
                  "bg-white/20 text-white border-white/30 px-4 py-1"
                }>
                  <Shield className={`w-4 h-4 ${isRTL ? 'ml-1' : 'mr-1'}`} />
                  {user.role === 'admin' ? (t('adminRole') || 'مدير') : (t('userRole') || 'مستخدم')}
                </Badge>
                <Badge className="bg-white/20 text-white border-white/30 px-4 py-1">
                  <Calendar className={`w-4 h-4 ${isRTL ? 'ml-1' : 'mr-1'}`} />
                  {t('memberSince') || 'عضو منذ'} {new Date(user.created_date).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US')}
                </Badge>
              </div>
              {user.bio && (
                <p className="text-white/90 max-w-2xl">{user.bio}</p>
              )}
            </div>

            {/* Edit Button */}
            <Button
              variant="outline"
              onClick={() => setEditing(!editing)}
              className="bg-white text-blue-600 hover:bg-blue-50"
            >
              {editing ? (
                <>
                  <X className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                  {t('cancel') || 'إلغاء'}
                </>
              ) : (
                <>
                  <Edit className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                  {t('edit') || 'تعديل'}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Edit Form */}
      {editing && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-2 border-blue-300">
            <CardHeader>
              <CardTitle>{t('editProfile') || 'تعديل الملف الشخصي'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>{t('fullNameLabel') || 'الاسم الكامل'}</Label>
                <Input
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>{t('phoneLabel') || 'رقم الهاتف'}</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>{t('bioLabel') || 'نبذة عنك'}</Label>
                <Input
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder={t('bioPlaceholder') || 'أخبرنا عن نفسك...'}
                  className="mt-1"
                />
              </div>
              <Button
                onClick={handleSave}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-600"
              >
                <Save className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {t('saveChanges') || 'حفظ التغييرات'}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Stats Cards */}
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
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className={`text-2xl font-bold ${stat.textColor}`}>
                    {stat.value}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Activity Section */}
      <Card>
        <CardHeader>
          <CardTitle className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
            <Activity className="w-5 h-5 text-blue-600" />
            {t('myRecentActivity') || 'نشاطاتي الأخيرة'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ActivityFeed userId={user.email} limit={20} showFilters={false} />
        </CardContent>
      </Card>

      {/* Security Section */}
      <BiometricManager />

      {/* Stats Section */}
      <Card>
        <CardHeader>
          <CardTitle className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
            <BarChart3 className="w-5 h-5 text-purple-600" />
            {t('detailedStats') || 'الإحصائيات التفصيلية'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Invoice Stats */}
            <Card>
              <CardHeader>
                <CardTitle className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <FileText className="w-5 h-5 text-green-600" />
                  {t('invoiceStats') || 'إحصائيات الفواتير'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className={`flex justify-between items-center p-3 bg-green-50 rounded-lg ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className="text-gray-700">{t('totalInvoicesLabel') || 'إجمالي الفواتير'}</span>
                  <span className="font-bold text-green-600">{invoices.length}</span>
                </div>
                <div className={`flex justify-between items-center p-3 bg-blue-50 rounded-lg ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className="text-gray-700">{t('paidInvoicesLabel') || 'فواتير مدفوعة'}</span>
                  <span className="font-bold text-blue-600">{paidInvoices}</span>
                </div>
                <div className={`flex justify-between items-center p-3 bg-orange-50 rounded-lg ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className="text-gray-700">{t('paymentRate') || 'معدل الدفع'}</span>
                  <span className="font-bold text-orange-600">
                    {invoices.length > 0 ? Math.round((paidInvoices / invoices.length) * 100) : 0}%
                  </span>
                </div>
                <div className={`flex justify-between items-center p-3 bg-purple-50 rounded-lg ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className="text-gray-700">{t('totalRevenueLabel') || 'إجمالي الإيرادات'}</span>
                  <span className="font-bold text-purple-600">
                    {totalRevenue.toLocaleString()} AED
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Contract Stats */}
            <Card>
              <CardHeader>
                <CardTitle className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <FileText className="w-5 h-5 text-purple-600" />
                  {t('contractStats') || 'إحصائيات العقود'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className={`flex justify-between items-center p-3 bg-purple-50 rounded-lg ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className="text-gray-700">{t('totalContractsLabel') || 'إجمالي العقود'}</span>
                  <span className="font-bold text-purple-600">{contracts.length}</span>
                </div>
                <div className={`flex justify-between items-center p-3 bg-green-50 rounded-lg ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className="text-gray-700">{t('activeContractsLabel') || 'عقود نشطة'}</span>
                  <span className="font-bold text-green-600">{activeContracts}</span>
                </div>
                <div className={`flex justify-between items-center p-3 bg-gray-50 rounded-lg ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className="text-gray-700">{t('expiredContractsLabel') || 'عقود منتهية'}</span>
                  <span className="font-bold text-gray-600">
                    {contracts.filter(c => c.status === "منتهي").length}
                  </span>
                </div>
                <div className={`flex justify-between items-center p-3 bg-blue-50 rounded-lg ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className="text-gray-700">{t('totalPaymentsLabel') || 'إجمالي الدفعات'}</span>
                  <span className="font-bold text-blue-600">{payments.length}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}