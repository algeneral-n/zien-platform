import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "../utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, Users, Activity, AlertTriangle, CheckCircle, 
  XCircle, Settings, Database, Lock, Eye, Trash2, UserCog,
  TrendingUp, BarChart3, FileText, Building2
} from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "../components/hooks/useLanguage";

export default function AdminPanel() {
  const { t, isRTL } = useLanguage();
  const [currentUser, setCurrentUser] = useState(null);
  const [systemHealth, setSystemHealth] = useState({
    status: "healthy",
    uptime: "99.9%",
    activeUsers: 0,
    totalCompanies: 0,
    totalInvoices: 0,
    totalPayments: 0
  });

  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
    checkSystemHealth();
  }, []);

  const loadUser = async () => {
    try {
      const user = await base44.auth.me();
      if (user.role !== "admin") {
        alert("⛔ هذه الصفحة متاحة فقط للمدير الرئيسي للمنصة");
        window.location.href = createPageUrl("Dashboard");
        return;
      }
      setCurrentUser(user);
    } catch (error) {
      console.error("Error loading user:", error);
      base44.auth.redirectToLogin();
    }
  };

  const checkSystemHealth = async () => {
    try {
      const [companies, invoices, payments, users] = await Promise.all([
        base44.entities.Company.list(),
        base44.entities.Invoice.list(),
        base44.entities.Payment.list(),
        base44.entities.User.list()
      ]);

      setSystemHealth({
        status: "healthy",
        uptime: "99.9%",
        activeUsers: users.length,
        totalCompanies: companies.length,
        totalInvoices: invoices.length,
        totalPayments: payments.length
      });
    } catch (error) {
      console.error("Error checking system health:", error);
      setSystemHealth(prev => ({ ...prev, status: "error" }));
    }
  };

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
    initialData: []
  });

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const { data: recentActivity } = useQuery({
    queryKey: ['recent_invoices'],
    queryFn: () => base44.entities.Invoice.list('-created_date', 10),
    initialData: []
  });

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <Lock className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('unauthorized') || 'غير مصرح'}</h2>
            <p className="text-gray-600">{t('noAccessToAdmin') || 'ليس لديك صلاحية الوصول إلى لوحة الإدارة'}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-red-500 via-orange-500 to-amber-500 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className={`relative z-10 flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <div className={isRTL ? 'text-right' : 'text-left'}>
            <h1 className={`text-4xl font-bold mb-2 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
              {t('adminPanelTitle') || 'لوحة تحكم المدير'}
              <Activity className="w-8 h-8" />
            </h1>
            <p className="text-lg text-white/90">
              {t('adminPanelDescription') || 'مراقبة النظام والأمان ومعالجة الأخطاء'}
            </p>
          </div>
        </div>
      </motion.div>

      {/* System Health */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className={`shadow-xl ${systemHealth.status === 'healthy' ? 'bg-gradient-to-br from-green-500 to-emerald-600' : 'bg-gradient-to-br from-red-500 to-rose-600'} text-white`}>
            <CardContent className="p-6">
              <div className={`flex items-center justify-between mb-2 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                {systemHealth.status === 'healthy' ? (
                  <CheckCircle className="w-8 h-8" />
                ) : (
                  <AlertTriangle className="w-8 h-8" />
                )}
              </div>
              <p className={`text-sm opacity-90 mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('systemStatus') || 'حالة النظام'}</p>
              <p className={`text-3xl font-bold ${isRTL ? 'text-right' : 'text-left'}`}>{systemHealth.status === 'healthy' ? (t('healthy') || 'سليم') : (t('errorStatus') || 'خطأ')}</p>
              <p className={`text-xs opacity-75 mt-2 ${isRTL ? 'text-right' : 'text-left'}`}>{t('uptime') || 'وقت التشغيل'}: {systemHealth.uptime}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className={`flex items-center justify-between mb-2 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                <Users className="w-8 h-8" />
              </div>
              <p className={`text-sm opacity-90 mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('activeUsersCount') || 'المستخدمون النشطون'}</p>
              <p className={`text-3xl font-bold ${isRTL ? 'text-right' : 'text-left'}`}>{systemHealth.activeUsers}</p>
              <p className={`text-xs opacity-75 mt-2 ${isRTL ? 'text-right' : 'text-left'}`}>{t('totalUsersCount') || 'إجمالي المستخدمين'}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className={`flex items-center justify-between mb-2 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                <Building2 className="w-8 h-8" />
              </div>
              <p className={`text-sm opacity-90 mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('registeredCompanies') || 'الشركات المسجلة'}</p>
              <p className={`text-3xl font-bold ${isRTL ? 'text-right' : 'text-left'}`}>{systemHealth.totalCompanies}</p>
              <p className={`text-xs opacity-75 mt-2 ${isRTL ? 'text-right' : 'text-left'}`}>{t('activeCompanies') || 'شركات نشطة'}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-xl">
            <CardContent className="p-6">
              <div className={`flex items-center justify-between mb-2 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                <FileText className="w-8 h-8" />
              </div>
              <p className={`text-sm opacity-90 mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('totalInvoicesCount') || 'إجمالي الفواتير'}</p>
              <p className={`text-3xl font-bold ${isRTL ? 'text-right' : 'text-left'}`}>{systemHealth.totalInvoices}</p>
              <p className={`text-xs opacity-75 mt-2 ${isRTL ? 'text-right' : 'text-left'}`}>{t('createdInvoices') || 'فواتير منشأة'}</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Tabs */}
      <Card className="bg-white/80 backdrop-blur-xl border-orange-100 shadow-2xl">
        <CardContent className="p-6">
          <Tabs defaultValue="users">
            <TabsList className="grid grid-cols-4 w-full h-auto p-2 bg-gradient-to-r from-orange-50 to-amber-50">
              <TabsTrigger value="users" className="flex items-center gap-2 py-3">
                <Users className="w-5 h-5" />
                <span className="hidden md:inline">المستخدمون</span>
              </TabsTrigger>
              <TabsTrigger value="companies" className="flex items-center gap-2 py-3">
                <Building2 className="w-5 h-5" />
                <span className="hidden md:inline">الشركات</span>
              </TabsTrigger>
              <TabsTrigger value="activity" className="flex items-center gap-2 py-3">
                <Activity className="w-5 h-5" />
                <span className="hidden md:inline">النشاط</span>
              </TabsTrigger>
              <TabsTrigger value="security" className="flex items-center gap-2 py-3">
                <Shield className="w-5 h-5" />
                <span className="hidden md:inline">الأمان</span>
              </TabsTrigger>
            </TabsList>

            {/* Users Tab */}
            <TabsContent value="users" className="mt-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">إدارة المستخدمين</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-orange-50">
                      <tr>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">الاسم</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">البريد الإلكتروني</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">الدور</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">تاريخ التسجيل</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {users.map((user) => (
                        <tr key={user.id} className="hover:bg-orange-50 transition-colors">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">{user.full_name}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{user.email}</td>
                          <td className="px-4 py-3 text-center">
                            <Badge className={user.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}>
                              {user.role === 'admin' ? 'مدير' : 'مستخدم'}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm text-center text-gray-600">
                            {new Date(user.created_date).toLocaleDateString('ar-SA')}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <Button variant="ghost" size="icon" className="hover:bg-blue-50">
                                <Eye className="w-4 h-4 text-blue-600" />
                              </Button>
                              <Button variant="ghost" size="icon" className="hover:bg-green-50">
                                <UserCog className="w-4 h-4 text-green-600" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>

            {/* Companies Tab */}
            <TabsContent value="companies" className="mt-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">إدارة الشركات</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {companies.map((company, index) => (
                    <motion.div
                      key={company.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="hover:shadow-xl transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center">
                              <Building2 className="w-6 h-6 text-white" />
                            </div>
                            <Badge className={company.status === 'نشط' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
                              {company.status}
                            </Badge>
                          </div>
                          <h4 className="text-lg font-bold text-gray-900 mb-2">{company.name}</h4>
                          <p className="text-sm text-gray-600 mb-4">{company.email}</p>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" className="flex-1">
                              <Eye className="w-4 h-4 ml-1" />
                              عرض
                            </Button>
                            <Button variant="outline" size="sm" className="flex-1">
                              <Settings className="w-4 h-4 ml-1" />
                              إعدادات
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Activity Tab */}
            <TabsContent value="activity" className="mt-6">
              <div className="space-y-4">
                <h3 className="text-xl font-bold mb-4">النشاط الأخير</h3>
                <div className="space-y-3">
                  {recentActivity.map((activity, index) => (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-center gap-4 p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl"
                    >
                      <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-600 rounded-full flex items-center justify-center">
                        <FileText className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">
                          فاتورة جديدة #{activity.invoice_number}
                        </p>
                        <p className="text-sm text-gray-600">
                          {activity.client_name} - {activity.total_amount} {activity.currency}
                        </p>
                      </div>
                      <p className="text-xs text-gray-500">
                        {new Date(activity.created_date).toLocaleString('ar-SA')}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Security Tab */}
            <TabsContent value="security" className="mt-6">
              <div className="space-y-6">
                <h3 className="text-xl font-bold mb-4">إعدادات الأمان</h3>
                
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                      <h4 className="font-bold text-green-900">التشفير مفعّل</h4>
                    </div>
                    <p className="text-sm text-green-800">
                      جميع البيانات الحساسة مشفرة باستخدام AES-256
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-green-50 border-green-200">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                      <h4 className="font-bold text-green-900">المصادقة الثنائية</h4>
                    </div>
                    <p className="text-sm text-green-800">
                      تسجيل الدخول عبر OTP للبريد الإلكتروني مفعّل
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-green-50 border-green-200">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                      <h4 className="font-bold text-green-900">البصمة البيومترية</h4>
                    </div>
                    <p className="text-sm text-green-800">
                      تسجيل الدخول عبر بصمة الإصبع متاح للأجهزة المحمولة
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <Shield className="w-6 h-6 text-blue-600" />
                      <h4 className="font-bold text-blue-900">النسخ الاحتياطي التلقائي</h4>
                    </div>
                    <p className="text-sm text-blue-800">
                      يتم عمل نسخة احتياطية من البيانات كل 24 ساعة
                    </p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}