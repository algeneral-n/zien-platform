import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, Building2, Shield, Ban, CheckCircle, Search,
  Crown, Calendar, TrendingUp, AlertTriangle, Activity,
  Lock, Unlock, RefreshCw, Eye, XCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

/**
 * إدارة المنصة - للمؤسس فقط
 * مراقبة جميع الشركات وجميع المستخدمين
 * Multi-tenant: التحكم الكامل مع نظام الأمان
 */
export default function PlatformUserManagement() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCompany, setSelectedCompany] = useState(null);

  // جلب جميع الشركات
  const { data: allCompanies = [] } = useQuery({
    queryKey: ['all-platform-companies'],
    queryFn: () => base44.asServiceRole.entities.Company.list('-created_date')
  });

  // جلب جميع المستخدمين
  const { data: allUsers = [] } = useQuery({
    queryKey: ['all-platform-users'],
    queryFn: () => base44.asServiceRole.entities.User.list('-created_date')
  });

  // تعليق/تفعيل شركة (يؤثر على جميع مستخدميها)
  const toggleCompanyMutation = useMutation({
    mutationFn: async ({ companyId, newStatus, reason }) => {
      // تحديث حالة الشركة
      const company = await base44.asServiceRole.entities.Company.update(companyId, {
        status: newStatus
      });

      // تسجيل الإجراء
      await base44.asServiceRole.entities.RARELog.create({
        log_type: "security_alert",
        severity: "high",
        title: `${newStatus === "معلق" ? "تعليق" : newStatus === "محذوف" ? "حظر" : "تفعيل"} شركة`,
        description: `تم ${newStatus === "معلق" ? "تعليق" : newStatus === "محذوف" ? "حظر نهائي لـ" : "تفعيل"} شركة ${company.name}`,
        affected_entity: companyId,
        affected_entity_name: company.name,
        data: JSON.stringify({ reason, previous_status: company.status, new_status: newStatus }),
        requires_action: false
      });

      // إيقاف جميع مستخدمي الشركة عند التعليق/الحظر
      if (newStatus === "معلق" || newStatus === "محذوف") {
        const companyUsers = allUsers.filter(u => u.company_id === companyId);
        for (const user of companyUsers) {
          await base44.asServiceRole.entities.User.update(user.id, { is_active: false });
        }
        
        toast.success(`✅ تم ${newStatus === "معلق" ? "تعليق" : "حظر"} الشركة وجميع مستخدميها`);
      } else {
        toast.success("✅ تم تفعيل الشركة");
      }

      return company;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['all-platform-companies']);
      queryClient.invalidateQueries(['all-platform-users']);
    }
  });

  const updateSubscriptionMutation = useMutation({
    mutationFn: async ({ companyId, tier, endDate }) => {
      return await base44.asServiceRole.entities.Company.update(companyId, {
        subscription_tier: tier,
        subscription_end_date: endDate,
        subscription_status: "active"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['all-platform-companies']);
      toast.success("✅ تم تحديث الاشتراك");
    }
  });

  const userLimits = {
    free: 5,
    starter: 10,
    business: 50,
    professional: Infinity
  };

  const filteredCompanies = allCompanies.filter(c => 
    searchTerm === "" || 
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.admin_email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCompanyUsers = (companyId) => {
    return allUsers.filter(u => u.company_id === companyId);
  };

  const tierColors = {
    free: "bg-gray-500",
    starter: "bg-blue-500",
    business: "bg-purple-600",
    professional: "bg-orange-600"
  };

  const statusColors = {
    "نشط": "bg-green-500",
    "معلق": "bg-orange-500",
    "محذوف": "bg-red-500"
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-600 to-orange-600 text-white rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Crown className="w-10 h-10" />
              إدارة المنصة - جميع الشركات
            </h1>
            <p className="opacity-90 mt-1">🛡️ مخصص للمؤسس فقط - التحكم الكامل</p>
          </div>
          <Badge className="bg-white/20 text-white text-lg px-4 py-2">
            <Shield className="w-5 h-5 ml-2" />
            مؤسس المنصة
          </Badge>
        </div>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
          <CardContent className="p-6">
            <Building2 className="w-8 h-8 mb-2" />
            <h3 className="text-3xl font-bold">{allCompanies.length}</h3>
            <p className="text-sm opacity-90">إجمالي الشركات</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
          <CardContent className="p-6">
            <CheckCircle className="w-8 h-8 mb-2" />
            <h3 className="text-3xl font-bold">
              {allCompanies.filter(c => c.status === "نشط").length}
            </h3>
            <p className="text-sm opacity-90">شركات نشطة</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
          <CardContent className="p-6">
            <AlertTriangle className="w-8 h-8 mb-2" />
            <h3 className="text-3xl font-bold">
              {allCompanies.filter(c => c.status === "معلق").length}
            </h3>
            <p className="text-sm opacity-90">شركات معلقة</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
          <CardContent className="p-6">
            <Users className="w-8 h-8 mb-2" />
            <h3 className="text-3xl font-bold">{allUsers.length}</h3>
            <p className="text-sm opacity-90">إجمالي المستخدمين</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500 to-orange-600 text-white">
          <CardContent className="p-6">
            <TrendingUp className="w-8 h-8 mb-2" />
            <h3 className="text-3xl font-bold">
              {allCompanies.reduce((sum, c) => {
                const prices = { free: 0, starter: 300, business: 1000, professional: 5000 };
                return sum + (prices[c.subscription_tier] || 0);
              }, 0).toLocaleString()}
            </h3>
            <p className="text-sm opacity-90">إيرادات شهرية (د.إ)</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="ابحث عن شركة..."
          className="pr-10"
        />
      </div>

      {/* Companies List */}
      <div className="space-y-4">
        {filteredCompanies.map(company => {
          const companyUsers = getCompanyUsers(company.id);
          const tier = company.subscription_tier || "free";
          const maxUsers = userLimits[tier];
          const currentUsers = companyUsers.length;
          const daysUntilExpiry = company.subscription_end_date 
            ? Math.ceil((new Date(company.subscription_end_date) - new Date()) / (1000 * 60 * 60 * 24))
            : null;

          return (
            <Card key={company.id} className="border-2">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-lg flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">{company.name}</CardTitle>
                        <p className="text-sm text-gray-600">{company.name_en}</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 flex-wrap">
                      <Badge className={tierColors[tier]}>
                        {tier}
                      </Badge>
                      <Badge className={statusColors[company.status]}>
                        {company.status}
                      </Badge>
                      {company.subscription_status && (
                        <Badge variant="outline">
                          {company.subscription_status}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Company Info */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">المسؤول:</p>
                    <p className="font-semibold">{company.admin_email}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">المدينة:</p>
                    <p className="font-semibold">{company.city || "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">تاريخ التسجيل:</p>
                    <p className="font-semibold">
                      {new Date(company.created_date).toLocaleDateString('ar-SA')}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">الرخصة:</p>
                    <p className="font-semibold">{company.trade_license || "-"}</p>
                  </div>
                </div>

                {/* Users Stats */}
                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-4 border border-blue-200">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <Users className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                      <p className="text-2xl font-bold text-blue-600">{currentUsers}</p>
                      <p className="text-xs text-gray-600">مستخدمين حاليين</p>
                    </div>
                    <div>
                      <Activity className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                      <p className="text-2xl font-bold text-purple-600">
                        {maxUsers === Infinity ? "∞" : maxUsers}
                      </p>
                      <p className="text-xs text-gray-600">الحد الأقصى</p>
                    </div>
                    <div>
                      <TrendingUp className="w-6 h-6 text-green-600 mx-auto mb-1" />
                      <p className="text-2xl font-bold text-green-600">
                        {maxUsers === Infinity ? "∞" : Math.max(0, maxUsers - currentUsers)}
                      </p>
                      <p className="text-xs text-gray-600">متاح</p>
                    </div>
                  </div>

                  {currentUsers > maxUsers && maxUsers !== Infinity && (
                    <div className="mt-3 bg-red-100 border border-red-300 rounded-lg p-2 text-center">
                      <p className="text-xs text-red-800">⚠️ تجاوز الحد! يجب الترقية</p>
                    </div>
                  )}
                </div>

                {/* Subscription Info */}
                {company.subscription_end_date && (
                  <div className={`rounded-lg p-3 border ${
                    daysUntilExpiry < 7 ? 'bg-red-50 border-red-300' :
                    daysUntilExpiry < 30 ? 'bg-yellow-50 border-yellow-300' :
                    'bg-green-50 border-green-300'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-600">انتهاء الاشتراك:</p>
                        <p className="font-bold">
                          {new Date(company.subscription_end_date).toLocaleDateString('ar-SA')}
                        </p>
                      </div>
                      <Badge className={
                        daysUntilExpiry < 7 ? 'bg-red-500' :
                        daysUntilExpiry < 30 ? 'bg-yellow-500' :
                        'bg-green-500'
                      }>
                        {daysUntilExpiry > 0 ? `${daysUntilExpiry} يوم متبقي` : "منتهي"}
                      </Badge>
                    </div>
                  </div>
                )}

                {/* Control Buttons */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-4">
                  {company.status === "نشط" && (
                    <Button 
                      size="sm"
                      variant="outline"
                      className="border-orange-300 text-orange-600 hover:bg-orange-50"
                      onClick={() => {
                        const reason = prompt("سبب الإيقاف المؤقت:");
                        if (!reason) return;
                        toggleCompanyMutation.mutate({ 
                          companyId: company.id, 
                          newStatus: "معلق",
                          reason 
                        });
                      }}
                    >
                      <Lock className="w-4 h-4 ml-1" />
                      إيقاف مؤقت
                    </Button>
                  )}

                  {company.status === "نشط" && (
                    <Button 
                      size="sm"
                      variant="outline"
                      className="border-red-300 text-red-600 hover:bg-red-50"
                      onClick={() => {
                        const reason = prompt("سبب الحظر الدائم:");
                        if (!reason) return;
                        if (!confirm("⚠️ هل أنت متأكد؟ الحظر الدائم سيمنع الوصول نهائياً!")) return;
                        toggleCompanyMutation.mutate({ 
                          companyId: company.id, 
                          newStatus: "محذوف",
                          reason 
                        });
                      }}
                    >
                      <Ban className="w-4 h-4 ml-1" />
                      حظر دائم
                    </Button>
                  )}

                  {company.status !== "نشط" && (
                    <Button 
                      size="sm"
                      variant="outline"
                      className="border-green-300 text-green-600 hover:bg-green-50"
                      onClick={() => {
                        toggleCompanyMutation.mutate({ 
                          companyId: company.id, 
                          newStatus: "نشط",
                          reason: "إعادة تفعيل من المؤسس"
                        });
                      }}
                    >
                      <Unlock className="w-4 h-4 ml-1" />
                      {company.status === "معلق" ? "إعادة تفعيل" : "تفعيل"}
                    </Button>
                  )}

                  <Button 
                    size="sm"
                    variant="outline"
                    className="border-purple-300 text-purple-600 hover:bg-purple-50"
                    onClick={() => {
                      const tier = prompt("الخطة الجديدة (free/starter/business/professional):", company.subscription_tier);
                      if (!tier) return;
                      const months = parseInt(prompt("عدد الأشهر:", "1"));
                      if (!months) return;
                      
                      const endDate = new Date();
                      endDate.setMonth(endDate.getMonth() + months);
                      
                      updateSubscriptionMutation.mutate({ 
                        companyId: company.id, 
                        tier,
                        endDate: endDate.toISOString().split('T')[0]
                      });
                    }}
                  >
                    <RefreshCw className="w-4 h-4 ml-1" />
                    تحديث الاشتراك
                  </Button>

                  <Button 
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedCompany(company)}
                  >
                    <Eye className="w-4 h-4 ml-1" />
                    عرض المستخدمين
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Company Users Dialog */}
      {selectedCompany && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedCompany(null)}>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-xl max-w-4xl w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white p-6 rounded-t-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{selectedCompany.name}</h2>
                  <p className="opacity-90">مستخدمو الشركة ({getCompanyUsers(selectedCompany.id).length})</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedCompany(null)}>
                  <XCircle className="w-6 h-6 text-white" />
                </Button>
              </div>
            </div>

            <div className="p-6 space-y-3">
              {getCompanyUsers(selectedCompany.id).length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Users className="w-16 h-16 mx-auto mb-4 opacity-20" />
                  لا يوجد مستخدمين مسجلين لهذه الشركة بعد
                </div>
              ) : (
                getCompanyUsers(selectedCompany.id).map(usr => (
                  <Card key={usr.id} className={`border ${!usr.is_active && 'opacity-50 border-red-300'}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-bold">{usr.full_name}</p>
                          <p className="text-sm text-gray-600">{usr.email}</p>
                          {usr.position && (
                            <p className="text-xs text-gray-500 mt-1">{usr.position}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={usr.is_active ? "bg-green-500" : "bg-red-500"}>
                            {usr.is_active ? "نشط" : "محظور"}
                          </Badge>
                          <Badge variant="outline">
                            {usr.department_role || "employee"}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}