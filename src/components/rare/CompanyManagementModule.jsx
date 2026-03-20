import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Building2, CheckCircle, XCircle, Clock, Crown, Shield, 
  Mail, Phone, FileText, AlertTriangle, TrendingUp, Users,
  Eye, Ban, Trash2, RefreshCw, DollarSign, Calendar
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function CompanyManagementModule() {
  const queryClient = useQueryClient();
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [activeTab, setActiveTab] = useState("pending");

  // جلب طلبات التسجيل
  const { data: registrationRequests = [] } = useQuery({
    queryKey: ['registration-requests'],
    queryFn: () => base44.asServiceRole.entities.CompanyRegistrationRequest.list('-created_date')
  });

  // جلب الشركات
  const { data: companies = [] } = useQuery({
    queryKey: ['all-companies'],
    queryFn: () => base44.asServiceRole.entities.Company.list('-created_date')
  });

  // الموافقة على طلب
  const approveRequestMutation = useMutation({
    mutationFn: async ({ requestId, companyData }) => {
      // إنشاء الشركة
      const company = await base44.asServiceRole.entities.Company.create(companyData);
      
      // تحديث حالة الطلب
      await base44.asServiceRole.entities.CompanyRegistrationRequest.update(requestId, {
        status: "approved",
        company_id: company.id,
        reviewed_by: "RARE Director",
        reviewed_at: new Date().toISOString()
      });

      // إرسال بريد للشركة
      await base44.integrations.Core.SendEmail({
        to: companyData.admin_email,
        subject: "تمت الموافقة على تسجيل شركتك - ZIEN",
        body: `
          عزيزي ${companyData.name},
          
          تمت الموافقة على تسجيل شركتك في منصة ZIEN!
          
          يمكنك الآن تسجيل الدخول والبدء في استخدام المنصة.
          
          بيانات الدخول:
          - البريد الإلكتروني: ${companyData.admin_email}
          - رابط الدخول: https://zien.ae
          
          مع أطيب التحيات,
          فريق ZIEN
        `
      });

      return company;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['registration-requests']);
      queryClient.invalidateQueries(['all-companies']);
      toast.success("✅ تمت الموافقة على الطلب وإنشاء الشركة");
      setSelectedRequest(null);
    }
  });

  // رفض طلب
  const rejectRequestMutation = useMutation({
    mutationFn: async ({ requestId, reason }) => {
      const request = await base44.asServiceRole.entities.CompanyRegistrationRequest.update(requestId, {
        status: "rejected",
        rejection_reason: reason,
        reviewed_by: "RARE Director",
        reviewed_at: new Date().toISOString()
      });

      // إرسال بريد للشركة
      await base44.integrations.Core.SendEmail({
        to: request.contact_email,
        subject: "تحديث بشأن طلب تسجيل شركتك - ZIEN",
        body: `
          عزيزي ${request.responsible_person},
          
          نأسف لإبلاغك بأنه تم رفض طلب تسجيل شركة ${request.company_name_ar}.
          
          السبب: ${reason}
          
          يمكنك تقديم طلب جديد بعد معالجة الملاحظات.
          
          للاستفسار: support@zien.ae
          
          مع أطيب التحيات,
          فريق ZIEN
        `
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['registration-requests']);
      toast.success("❌ تم رفض الطلب");
      setSelectedRequest(null);
    }
  });

  // تحديث اشتراك الشركة
  const updateSubscriptionMutation = useMutation({
    mutationFn: async ({ companyId, tier, endDate }) => {
      return await base44.asServiceRole.entities.Company.update(companyId, {
        subscription_tier: tier,
        subscription_status: "active",
        subscription_end_date: endDate
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['all-companies']);
      toast.success("✅ تم تحديث الاشتراك");
    }
  });

  // تعليق/إيقاف شركة
  const suspendCompanyMutation = useMutation({
    mutationFn: async ({ companyId, reason }) => {
      // طلب موافقة من المؤسس
      await base44.asServiceRole.entities.AdminApproval.create({
        action_type: "suspend_company",
        action_description: "تعليق شركة",
        reason: reason,
        target_entity: companyId,
        priority: "high"
      });

      toast.info("⏳ تم إرسال الطلب للمؤسس للموافقة");
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['all-companies']);
    }
  });

  const handleApprove = (request) => {
    const companyData = {
      name: request.company_name_ar,
      name_en: request.company_name_en,
      trade_license: request.trade_license_number,
      tax_number: request.tax_number,
      email: request.contact_email,
      phone: request.contact_phone,
      admin_email: request.admin_email,
      city: request.city,
      country: request.country,
      status: "نشط",
      subscription_tier: "free",
      subscription_status: "trial",
      trial_end_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };

    approveRequestMutation.mutate({ requestId: request.id, companyData });
  };

  const handleReject = (request) => {
    const reason = prompt("سبب الرفض:");
    if (!reason) return;
    
    rejectRequestMutation.mutate({ requestId: request.id, reason });
  };

  const pendingRequests = registrationRequests.filter(r => r.status === "pending");
  const underReviewRequests = registrationRequests.filter(r => r.status === "under_review");
  const processedRequests = registrationRequests.filter(r => r.status === "approved" || r.status === "rejected");

  const activeCompanies = companies.filter(c => c.status === "نشط");
  const suspendedCompanies = companies.filter(c => c.status === "معلق");

  return (
    <div className="space-y-6" dir="rtl">
      {/* إحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
          <CardContent className="p-6">
            <Clock className="w-8 h-8 mb-2" />
            <h3 className="text-3xl font-bold">{pendingRequests.length}</h3>
            <p className="text-sm opacity-90">طلبات معلقة</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
          <CardContent className="p-6">
            <Building2 className="w-8 h-8 mb-2" />
            <h3 className="text-3xl font-bold">{activeCompanies.length}</h3>
            <p className="text-sm opacity-90">شركات نشطة</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
          <CardContent className="p-6">
            <AlertTriangle className="w-8 h-8 mb-2" />
            <h3 className="text-3xl font-bold">{suspendedCompanies.length}</h3>
            <p className="text-sm opacity-90">شركات معلقة</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
          <CardContent className="p-6">
            <DollarSign className="w-8 h-8 mb-2" />
            <h3 className="text-3xl font-bold">
              {companies.reduce((sum, c) => {
                const prices = { free: 0, starter: 300, business: 1000, professional: 5000 };
                return sum + (prices[c.subscription_tier] || 0);
              }, 0).toLocaleString()}
            </h3>
            <p className="text-sm opacity-90">إيرادات شهرية (د.إ)</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending">طلبات معلقة ({pendingRequests.length})</TabsTrigger>
          <TabsTrigger value="companies">الشركات ({companies.length})</TabsTrigger>
          <TabsTrigger value="processed">معالجة ({processedRequests.length})</TabsTrigger>
        </TabsList>

        {/* طلبات معلقة */}
        <TabsContent value="pending" className="space-y-4">
          {pendingRequests.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center text-gray-500">
                <Clock className="w-16 h-16 mx-auto mb-4 opacity-20" />
                لا توجد طلبات معلقة
              </CardContent>
            </Card>
          ) : (
            pendingRequests.map(request => (
              <Card key={request.id} className="border-2 border-blue-200 hover:border-blue-400 transition-all">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl">{request.company_name_ar}</CardTitle>
                      <p className="text-sm text-gray-600">{request.company_name_en}</p>
                      <Badge className="mt-2 bg-blue-500">جديد</Badge>
                    </div>
                    <div className="text-left">
                      <p className="text-xs text-gray-500">
                        {new Date(request.created_date).toLocaleDateString('ar-SA')}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">المسؤول:</p>
                      <p className="font-semibold">{request.responsible_person}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">البريد:</p>
                      <p className="font-semibold">{request.contact_email}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">الرخصة التجارية:</p>
                      <p className="font-semibold">{request.trade_license_number}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">المدينة:</p>
                      <p className="font-semibold">{request.city}</p>
                    </div>
                  </div>

                  {request.notes && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-600">ملاحظات:</p>
                      <p className="text-sm">{request.notes}</p>
                    </div>
                  )}

                  <div className="flex gap-2 pt-4">
                    <Button 
                      onClick={() => handleApprove(request)}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600"
                      disabled={approveRequestMutation.isPending}
                    >
                      <CheckCircle className="w-4 h-4 ml-2" />
                      موافقة وإنشاء الشركة
                    </Button>
                    <Button 
                      onClick={() => handleReject(request)}
                      variant="destructive"
                      className="flex-1"
                      disabled={rejectRequestMutation.isPending}
                    >
                      <XCircle className="w-4 h-4 ml-2" />
                      رفض
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* الشركات */}
        <TabsContent value="companies" className="space-y-4">
          {companies.map(company => {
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
              <Card key={company.id} className="border-2">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl">{company.name}</CardTitle>
                      <p className="text-sm text-gray-600">{company.name_en}</p>
                      <div className="flex gap-2 mt-2">
                        <Badge className={tierColors[company.subscription_tier] || "bg-gray-500"}>
                          {company.subscription_tier || "free"}
                        </Badge>
                        <Badge className={statusColors[company.status] || "bg-gray-500"}>
                          {company.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-left">
                      <p className="text-xs text-gray-500">
                        تاريخ التسجيل: {new Date(company.created_date).toLocaleDateString('ar-SA')}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">المسؤول:</p>
                      <p className="font-semibold">{company.admin_email}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">الرخصة:</p>
                      <p className="font-semibold">{company.trade_license}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">المدينة:</p>
                      <p className="font-semibold">{company.city}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">الاشتراك:</p>
                      <p className="font-semibold">{company.subscription_status}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">ينتهي في:</p>
                      <p className="font-semibold">
                        {company.subscription_end_date ? new Date(company.subscription_end_date).toLocaleDateString('ar-SA') : '-'}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        const tier = prompt("الخطة الجديدة (free/starter/business/professional):", company.subscription_tier);
                        if (!tier) return;
                        const endDate = prompt("تاريخ الانتهاء (YYYY-MM-DD):");
                        if (!endDate) return;
                        updateSubscriptionMutation.mutate({ companyId: company.id, tier, endDate });
                      }}
                    >
                      <Crown className="w-4 h-4 ml-2" />
                      تحديث الاشتراك
                    </Button>
                    
                    {company.status === "نشط" && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="border-orange-300 text-orange-600"
                        onClick={() => {
                          const reason = prompt("سبب التعليق:");
                          if (!reason) return;
                          suspendCompanyMutation.mutate({ companyId: company.id, reason });
                        }}
                      >
                        <Ban className="w-4 h-4 ml-2" />
                        تعليق
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        {/* الطلبات المعالجة */}
        <TabsContent value="processed" className="space-y-4">
          {processedRequests.map(request => (
            <Card key={request.id} className={`border-2 ${request.status === "approved" ? "border-green-200" : "border-red-200"}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{request.company_name_ar}</CardTitle>
                    <Badge className={request.status === "approved" ? "bg-green-500" : "bg-red-500"}>
                      {request.status === "approved" ? "✅ موافق" : "❌ مرفوض"}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500">
                    {new Date(request.reviewed_at).toLocaleDateString('ar-SA')}
                  </p>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">راجعه: {request.reviewed_by}</p>
                {request.rejection_reason && (
                  <div className="bg-red-50 rounded-lg p-3 mt-3">
                    <p className="text-xs text-red-600">سبب الرفض:</p>
                    <p className="text-sm text-red-900">{request.rejection_reason}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}