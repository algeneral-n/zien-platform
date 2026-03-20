import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  FileText, 
  Building2, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Download,
  Mail,
  User,
  Phone,
  FileCheck,
  Clock,
  AlertCircle,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Filter,
  Calendar
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import BulkActions from "./BulkActions";

export default function RegistrationRequestsTab() {
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [actionDialogOpen, setActionDialogOpen] = useState(null); // 'approve' or 'reject'
  const [rejectionReason, setRejectionReason] = useState("");
  const [processing, setProcessing] = useState(false);
  const [notification, setNotification] = useState(null); // { type: 'success' | 'error', message: string }
  const [selectedRequests, setSelectedRequests] = useState([]);
  const [filters, setFilters] = useState({
    status: "all",
    dateFrom: "",
    dateTo: "",
    search: ""
  });
  const [adminNotes, setAdminNotes] = useState("");

  const queryClient = useQueryClient();

  const { data: requests, isLoading } = useQuery({
    queryKey: ['registration_requests'],
    queryFn: () => base44.entities.CompanyRegistrationRequest.list('-created_date'),
    initialData: []
  });

  const { data: user } = useQuery({
    queryKey: ['current_user'],
    queryFn: () => base44.auth.me(),
  });

  const saveAdminNotes = async () => {
    if (!selectedRequest || !adminNotes.trim()) return;

    try {
      await base44.entities.CompanyRegistrationRequest.update(selectedRequest.id, {
        admin_notes: adminNotes
      });

      queryClient.invalidateQueries({ queryKey: ['registration_requests'] });
      setNotification({
        type: 'success',
        message: '✅ تم حفظ الملاحظات بنجاح'
      });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error("Error saving notes:", error);
    }
  };

  const addStatusToHistory = async (requestId, status, notes = "") => {
    try {
      const request = requests.find(r => r.id === requestId);
      const statusHistory = request?.status_history || [];
      
      const newHistoryEntry = {
        status,
        changed_by: user?.email || "admin",
        changed_at: new Date().toISOString(),
        notes
      };

      await base44.entities.CompanyRegistrationRequest.update(requestId, {
        status_history: [...statusHistory, newHistoryEntry]
      });
    } catch (error) {
      console.error("Error updating status history:", error);
    }
  };

  const handleApprove = async () => {
    if (!selectedRequest) return;
    
    setProcessing(true);
    try {
      // 1. Create Company
      const newCompany = await base44.entities.Company.create({
        name: selectedRequest.company_name_ar,
        name_en: selectedRequest.company_name_en,
        trade_license: selectedRequest.trade_license_number,
        tax_number: selectedRequest.tax_number,
        email: selectedRequest.contact_email,
        phone: selectedRequest.contact_phone,
        admin_email: selectedRequest.admin_email || selectedRequest.contact_email,
        status: "نشط",
        currency: "AED"
      });

      // 2. Generate random secure password
      const randomPassword = Math.random().toString(36).slice(-10) + 
                            Math.random().toString(36).slice(-8).toUpperCase() + 
                            Math.floor(Math.random() * 1000);
      
      // 3. Send welcome email with credentials
      await base44.integrations.Core.SendEmail({
        to: selectedRequest.admin_email || selectedRequest.contact_email,
        subject: "🎉 مرحباً بك في منصة زين - تم الموافقة على شركتك",
        body: `عزيزي ${selectedRequest.responsible_person},

🎊 **مبروك!** تم الموافقة على طلب تسجيل شركة "${selectedRequest.company_name_ar}" في منصة زين!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔐 **بيانات تسجيل الدخول:**

📧 **اسم المستخدم (البريد الإلكتروني):**
${selectedRequest.admin_email || selectedRequest.contact_email}

🔑 **كلمة المرور المؤقتة:**
${randomPassword}

🔗 **رابط تسجيل الدخول:**
${window.location.origin}${createPageUrl("Login")}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️ **ملاحظات هامة للغاية:**

1. 🔒 **غيّر كلمة المرور فوراً** بعد أول تسجيل دخول من الإعدادات
2. 🆓 **الخطة الحالية:** مجانية (Free Plan) - ترقّي للوصول لجميع الميزات
3. 💎 **للترقية:** Dashboard → الاشتراكات
4. 👥 **إضافة موظفين:** قسم "المستخدمون"
5. 🤖 **مساعد RARE:** جاهز للمساعدة 24/7
6. 📱 **تسجيل دخول سريع:** فعّل البيومتريك من الإعدادات

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✨ **ما يمكنك فعله الآن:**

✅ **مجاناً (Free):**
- عرض لوحة التحكم
- استكشاف المنصة
- قراءة عن الميزات

💎 **مع Starter ($50/شهر):**
- إدارة الشركات
- إنشاء الفواتير
- عروض الأسعار
- إضافة موظفين
- مساعد RARE AI

🚀 **مع Business & Pro:**
- جميع الميزات بلا حدود
- تقارير AI متقدمة
- تكاملات خارجية
- وأكثر بكثير!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📞 **الدعم الفني:**
support@zien.ae
متوفر 24/7 لخدمتك

أهلاً بك في عائلة زين! 🎉

مع أطيب التحيات،
فريق منصة زين`
      });

      // 4. Update request status
      await base44.entities.CompanyRegistrationRequest.update(selectedRequest.id, {
        status: "approved",
        company_id: newCompany.id,
        reviewed_by: user?.email || "admin",
        reviewed_at: new Date().toISOString()
      });

      // 4.5. Add to status history
      await addStatusToHistory(selectedRequest.id, "approved", "تمت الموافقة وإنشاء الشركة");

      // 5. Log the action
      await base44.entities.RARELog.create({
        log_type: "company_analysis",
        severity: "info",
        title: "تمت الموافقة على تسجيل شركة جديدة",
        description: `تم الموافقة على طلب تسجيل الشركة: ${selectedRequest.company_name_ar}`,
        affected_entity: newCompany.id,
        affected_entity_name: selectedRequest.company_name_ar,
        data: JSON.stringify({ 
          request_id: selectedRequest.id,
          admin_email: selectedRequest.admin_email || selectedRequest.contact_email
        })
      });

      queryClient.invalidateQueries({ queryKey: ['registration_requests'] });
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      
      setActionDialogOpen(null);
      setViewDialogOpen(false);
      setSelectedRequest(null);
      
      setNotification({
        type: 'success',
        message: '✅ تمت الموافقة بنجاح! تم إرسال بيانات تسجيل الدخول إلى البريد الإلكتروني.'
      });
      setTimeout(() => setNotification(null), 5000);
    } catch (error) {
      console.error("Approval error:", error);
      setNotification({
        type: 'error',
        message: `حدث خطأ أثناء الموافقة: ${error.message}`
      });
      setTimeout(() => setNotification(null), 5000);
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest || !rejectionReason.trim()) {
      setNotification({
        type: 'error',
        message: '⚠️ يرجى إدخال سبب الرفض'
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }
    
    setProcessing(true);
    try {
      // 1. Update request status
      await base44.entities.CompanyRegistrationRequest.update(selectedRequest.id, {
        status: "rejected",
        rejection_reason: rejectionReason,
        reviewed_by: user?.email || "admin",
        reviewed_at: new Date().toISOString()
      });

      // 1.5. Add to status history
      await addStatusToHistory(selectedRequest.id, "rejected", rejectionReason);

      // 2. Send rejection email
      await base44.integrations.Core.SendEmail({
        to: selectedRequest.contact_email,
        subject: "تحديث على طلب تسجيل شركتك - منصة زين",
        body: `عزيزي ${selectedRequest.responsible_person},\n\nشكراً لاهتمامك بمنصة زين.\n\nللأسف، لم نتمكن من الموافقة على طلب تسجيل شركة "${selectedRequest.company_name_ar}" للسبب التالي:\n\n${rejectionReason}\n\nيمكنك تقديم طلب جديد بعد معالجة الملاحظات المذكورة.\n\nللاستفسار: support@zien.ae\n\nمع تحيات فريق منصة زين`
      });

      // 3. Log the action
      await base44.entities.RARELog.create({
        log_type: "company_analysis",
        severity: "low",
        title: "تم رفض طلب تسجيل شركة",
        description: `تم رفض طلب تسجيل الشركة: ${selectedRequest.company_name_ar}`,
        affected_entity: selectedRequest.id,
        affected_entity_name: selectedRequest.company_name_ar,
        data: JSON.stringify({ 
          rejection_reason: rejectionReason
        })
      });

      queryClient.invalidateQueries({ queryKey: ['registration_requests'] });
      
      setActionDialogOpen(null);
      setViewDialogOpen(false);
      setSelectedRequest(null);
      setRejectionReason("");
      
      setNotification({
        type: 'success',
        message: '✅ تم رفض الطلب وإرسال إشعار للمتقدم.'
      });
      setTimeout(() => setNotification(null), 5000);
    } catch (error) {
      console.error("Rejection error:", error);
      setNotification({
        type: 'error',
        message: `حدث خطأ أثناء الرفض: ${error.message}`
      });
      setTimeout(() => setNotification(null), 5000);
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: { bg: "bg-yellow-100", text: "text-yellow-700", icon: Clock },
      under_review: { bg: "bg-blue-100", text: "text-blue-700", icon: Eye },
      approved: { bg: "bg-green-100", text: "text-green-700", icon: CheckCircle },
      rejected: { bg: "bg-red-100", text: "text-red-700", icon: XCircle }
    };
    
    const style = styles[status] || styles.pending;
    const Icon = style.icon;
    
    return (
      <Badge className={`${style.bg} ${style.text} flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {status === "pending" ? "معلق" :
         status === "under_review" ? "قيد المراجعة" :
         status === "approved" ? "مقبول" : "مرفوض"}
      </Badge>
    );
  };

  const toggleSelectRequest = (requestId) => {
    setSelectedRequests(prev => 
      prev.includes(requestId) 
        ? prev.filter(id => id !== requestId)
        : [...prev, requestId]
    );
  };

  const toggleSelectAll = (requestsList) => {
    const allIds = requestsList.map(r => r.id);
    if (selectedRequests.length === allIds.length) {
      setSelectedRequests([]);
    } else {
      setSelectedRequests(allIds);
    }
  };

  const filteredRequests = requests.filter(request => {
    const matchesStatus = filters.status === "all" || request.status === filters.status;
    
    let matchesDate = true;
    if (filters.dateFrom) {
      matchesDate = matchesDate && new Date(request.created_date) >= new Date(filters.dateFrom);
    }
    if (filters.dateTo) {
      matchesDate = matchesDate && new Date(request.created_date) <= new Date(filters.dateTo);
    }

    const matchesSearch = filters.search === "" ||
      request.company_name_ar?.toLowerCase().includes(filters.search.toLowerCase()) ||
      request.company_name_en?.toLowerCase().includes(filters.search.toLowerCase()) ||
      request.contact_email?.toLowerCase().includes(filters.search.toLowerCase()) ||
      request.admin_email?.toLowerCase().includes(filters.search.toLowerCase());

    return matchesStatus && matchesDate && matchesSearch;
  });

  const pendingRequests = filteredRequests.filter(r => r.status === "pending" || r.status === "under_review");
  const reviewedRequests = filteredRequests.filter(r => r.status === "approved" || r.status === "rejected");

  if (isLoading) {
    return (
      <div className="text-center py-20">
        <Loader2 className="w-12 h-12 text-[#00B4D8] animate-spin mx-auto" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="bg-white border-[#00B4D8]/20">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-[#00B4D8]" />
            <h3 className="font-bold text-gray-900">تصفية الطلبات</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select value={filters.status} onValueChange={(value) => setFilters({ ...filters, status: value })}>
              <SelectTrigger>
                <SelectValue placeholder="الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الحالات</SelectItem>
                <SelectItem value="pending">معلق</SelectItem>
                <SelectItem value="under_review">قيد المراجعة</SelectItem>
                <SelectItem value="approved">مقبول</SelectItem>
                <SelectItem value="rejected">مرفوض</SelectItem>
              </SelectContent>
            </Select>

            <div>
              <Input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                placeholder="من تاريخ"
              />
            </div>

            <div>
              <Input
                type="date"
                value={filters.dateTo}
                onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                placeholder="إلى تاريخ"
              />
            </div>
          </div>

          <div className="mt-3 relative">
            <Input
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="ابحث عن شركة أو بريد إلكتروني..."
              className="pr-10"
            />
            <FileText className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
        </CardContent>
      </Card>

      {/* Success/Error Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full mx-4 ${
              notification.type === 'success' 
                ? 'bg-gradient-to-r from-green-500 to-emerald-600' 
                : 'bg-gradient-to-r from-red-500 to-rose-600'
            } text-white p-4 rounded-2xl shadow-2xl border-2 border-white/20`}
          >
            <div className="flex items-center gap-3">
              {notification.type === 'success' ? (
                <CheckCircle2 className="w-6 h-6 flex-shrink-0" />
              ) : (
                <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              )}
              <p className="font-semibold text-sm flex-1">{notification.message}</p>
              <button
                onClick={() => setNotification(null)}
                className="text-white/80 hover:text-white transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-700">طلبات معلقة</p>
                <p className="text-2xl font-bold text-yellow-900">{pendingRequests.length}</p>
              </div>
              <Clock className="w-10 h-10 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-700">تمت الموافقة</p>
                <p className="text-2xl font-bold text-green-900">
                  {requests.filter(r => r.status === "approved").length}
                </p>
              </div>
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-rose-50 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-700">مرفوضة</p>
                <p className="text-2xl font-bold text-red-900">
                  {requests.filter(r => r.status === "rejected").length}
                </p>
              </div>
              <XCircle className="w-10 h-10 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-[#00B4D8]/10 to-[#0077B6]/10 border-[#00B4D8]/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#0077B6]">إجمالي الطلبات</p>
                <p className="text-2xl font-bold text-[#03045E]">{requests.length}</p>
              </div>
              <FileText className="w-10 h-10 text-[#00B4D8]" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Requests */}
      {pendingRequests.length > 0 && (
        <Card className="bg-white border-[#00B4D8]/20 shadow-xl">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-[#03045E]">
                <AlertCircle className="w-6 h-6 text-yellow-600" />
                طلبات تحتاج مراجعة ({pendingRequests.length})
              </CardTitle>
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={selectedRequests.length === pendingRequests.length && pendingRequests.length > 0}
                  onCheckedChange={() => toggleSelectAll(pendingRequests)}
                />
                <span className="text-sm text-gray-600">تحديد الكل</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <AnimatePresence>
                {pendingRequests.map((request, index) => (
                  <motion.div
                    key={request.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-200 hover:shadow-lg transition-all">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <Checkbox
                            checked={selectedRequests.includes(request.id)}
                            onCheckedChange={() => toggleSelectRequest(request.id)}
                            className="mt-1"
                          />
                          <div className="flex items-start justify-between flex-1">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <Building2 className="w-6 h-6 text-[#0077B6]" />
                              <div>
                                <h4 className="font-bold text-[#03045E]">{request.company_name_ar}</h4>
                                <p className="text-sm text-gray-600">{request.company_name_en}</p>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                              <div className="flex items-center gap-2 text-gray-700">
                                <FileCheck className="w-4 h-4 text-[#0077B6]" />
                                <span>رخصة: {request.trade_license_number}</span>
                              </div>
                              <div className="flex items-center gap-2 text-gray-700">
                                <User className="w-4 h-4 text-[#0077B6]" />
                                <span>{request.responsible_person}</span>
                              </div>
                              <div className="flex items-center gap-2 text-gray-700">
                                <Mail className="w-4 h-4 text-[#0077B6]" />
                                <span>{request.contact_email}</span>
                              </div>
                              {request.contact_phone && (
                                <div className="flex items-center gap-2 text-gray-700">
                                  <Phone className="w-4 h-4 text-[#0077B6]" />
                                  <span>{request.contact_phone}</span>
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              {getStatusBadge(request.status)}
                              <span className="text-xs text-gray-500">
                                {new Date(request.created_date).toLocaleDateString('ar-SA')}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-2">
                            <Button
                              size="sm"
                              onClick={() => {
                                setSelectedRequest(request);
                                setViewDialogOpen(true);
                              }}
                              className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white"
                            >
                              <Eye className="w-4 h-4 ml-1" />
                              عرض
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => {
                                setSelectedRequest(request);
                                setActionDialogOpen('approve');
                              }}
                              className="bg-gradient-to-r from-green-500 to-emerald-600 text-white"
                            >
                              <CheckCircle className="w-4 h-4 ml-1" />
                              موافقة
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedRequest(request);
                                setActionDialogOpen('reject');
                              }}
                              className="border-red-300 text-red-600 hover:bg-red-50"
                            >
                              <XCircle className="w-4 h-4 ml-1" />
                              رفض
                            </Button>
                          </div>
                        </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bulk Actions Bar */}
      <BulkActions 
        selectedRequests={selectedRequests.map(id => requests.find(r => r.id === id)).filter(Boolean)}
        onComplete={() => {
          setSelectedRequests([]);
          queryClient.invalidateQueries({ queryKey: ['registration_requests'] });
        }}
      />

      {/* Reviewed Requests History */}
      {reviewedRequests.length > 0 && (
        <Card className="bg-white border-[#00B4D8]/20 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#03045E]">
              <FileCheck className="w-6 h-6 text-[#00B4D8]" />
              سجل الطلبات المراجعة ({reviewedRequests.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {reviewedRequests.map((request) => (
                <div
                  key={request.id}
                  className="p-3 bg-gray-50 rounded-xl border border-gray-200 hover:shadow-md transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <Building2 className="w-5 h-5 text-gray-500" />
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-gray-900">{request.company_name_ar}</p>
                        <p className="text-xs text-gray-600">{request.contact_email}</p>
                        {request.reviewed_by && (
                          <p className="text-xs text-gray-500 mt-1">
                            بواسطة: {request.reviewed_by} - {new Date(request.reviewed_at).toLocaleDateString('ar-SA')}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {getStatusBadge(request.status)}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedRequest(request);
                          setAdminNotes(request.admin_notes || "");
                          setViewDialogOpen(true);
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {requests.length === 0 && (
        <Card className="bg-white border-[#00B4D8]/20 shadow-xl">
          <CardContent className="py-20 text-center">
            <FileText className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد طلبات تسجيل</h3>
            <p className="text-gray-600">سيظهر هنا الطلبات الجديدة من الشركات</p>
          </CardContent>
        </Card>
      )}

      {/* View Details Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white">
          <DialogHeader>
            <DialogTitle className="text-2xl text-[#03045E]">تفاصيل طلب التسجيل</DialogTitle>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-6 mt-4">
              {/* Company Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">اسم الشركة (عربي)</p>
                  <p className="font-bold text-[#03045E]">{selectedRequest.company_name_ar}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Company Name (EN)</p>
                  <p className="font-bold text-[#03045E]">{selectedRequest.company_name_en}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">رقم الرخصة</p>
                  <p className="font-bold text-[#03045E]">{selectedRequest.trade_license_number}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">الرقم الضريبي</p>
                  <p className="font-bold text-[#03045E]">{selectedRequest.tax_number || "غير محدد"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">الشخص المسؤول</p>
                  <p className="font-bold text-[#03045E]">{selectedRequest.responsible_person}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">البريد الإلكتروني</p>
                  <p className="font-bold text-[#03045E]">{selectedRequest.contact_email}</p>
                </div>
              </div>

              {/* Documents */}
              <div className="border-t pt-4">
                <h4 className="font-bold text-[#03045E] mb-3">المستندات المرفقة</h4>
                <div className="grid grid-cols-3 gap-3">
                  {selectedRequest.license_file_url && (
                    <a
                      href={selectedRequest.license_file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-[#00B4D8]/10 border border-[#00B4D8]/30 rounded-xl hover:bg-[#00B4D8]/20 transition-all"
                    >
                      <FileText className="w-6 h-6 text-[#0077B6] mx-auto mb-2" />
                      <p className="text-xs text-center font-semibold">الرخصة</p>
                      <Download className="w-4 h-4 text-[#0077B6] mx-auto mt-1" />
                    </a>
                  )}
                  {selectedRequest.owner_documents_url && (
                    <a
                      href={selectedRequest.owner_documents_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-[#00B4D8]/10 border border-[#00B4D8]/30 rounded-xl hover:bg-[#00B4D8]/20 transition-all"
                    >
                      <FileText className="w-6 h-6 text-[#0077B6] mx-auto mb-2" />
                      <p className="text-xs text-center font-semibold">أوراق المالك</p>
                      <Download className="w-4 h-4 text-[#0077B6] mx-auto mt-1" />
                    </a>
                  )}
                  {selectedRequest.official_letter_url && (
                    <a
                      href={selectedRequest.official_letter_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-[#00B4D8]/10 border border-[#00B4D8]/30 rounded-xl hover:bg-[#00B4D8]/20 transition-all"
                    >
                      <FileText className="w-6 h-6 text-[#0077B6] mx-auto mb-2" />
                      <p className="text-xs text-center font-semibold">الخطاب الرسمي</p>
                      <Download className="w-4 h-4 text-[#0077B6] mx-auto mt-1" />
                    </a>
                  )}
                </div>
              </div>

              {/* Admin Notes Section */}
              <div className="border-t pt-4">
                <h4 className="font-bold text-[#03045E] mb-3">ملاحظات المسؤول</h4>
                <Textarea
                  value={adminNotes || selectedRequest.admin_notes || ""}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="أضف ملاحظات خاصة حول هذا الطلب..."
                  rows={3}
                  className="mb-2"
                />
                <Button
                  size="sm"
                  onClick={saveAdminNotes}
                  className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6]"
                >
                  حفظ الملاحظات
                </Button>
              </div>

              {/* Status History */}
              {selectedRequest.status_history && selectedRequest.status_history.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="font-bold text-[#03045E] mb-3">سجل التغييرات</h4>
                  <div className="space-y-2">
                    {selectedRequest.status_history.map((history, idx) => (
                      <div key={idx} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-1">
                          <Badge className={
                            history.status === "approved" ? "bg-green-100 text-green-700" :
                            history.status === "rejected" ? "bg-red-100 text-red-700" :
                            history.status === "under_review" ? "bg-blue-100 text-blue-700" :
                            "bg-yellow-100 text-yellow-700"
                          }>
                            {history.status === "approved" ? "مقبول" :
                             history.status === "rejected" ? "مرفوض" :
                             history.status === "under_review" ? "قيد المراجعة" : "معلق"}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {new Date(history.changed_at).toLocaleString('ar-SA')}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700">بواسطة: {history.changed_by}</p>
                        {history.notes && (
                          <p className="text-sm text-gray-600 mt-1">{history.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Status & Actions */}
              {selectedRequest.status === "pending" && (
                <div className="flex gap-3 pt-4 border-t">
                  <Button
                    onClick={() => setActionDialogOpen('approve')}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white"
                  >
                    <CheckCircle className="w-5 h-5 ml-2" />
                    الموافقة وإرسال البيانات
                  </Button>
                  <Button
                    onClick={() => setActionDialogOpen('reject')}
                    variant="outline"
                    className="flex-1 border-red-300 text-red-600 hover:bg-red-50"
                  >
                    <XCircle className="w-5 h-5 ml-2" />
                    رفض الطلب
                  </Button>
                </div>
              )}

              {selectedRequest.status === "rejected" && selectedRequest.rejection_reason && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <p className="text-sm font-bold text-red-900 mb-2">سبب الرفض:</p>
                  <p className="text-sm text-red-700">{selectedRequest.rejection_reason}</p>
                </div>
              )}

              {/* Review Info */}
              {selectedRequest.reviewed_by && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                  <p className="text-xs text-blue-900">
                    <strong>تمت المراجعة بواسطة:</strong> {selectedRequest.reviewed_by}
                  </p>
                  <p className="text-xs text-blue-900 mt-1">
                    <strong>في:</strong> {new Date(selectedRequest.reviewed_at).toLocaleString('ar-SA')}
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Approve Confirmation Dialog */}
      <Dialog open={actionDialogOpen === 'approve'} onOpenChange={() => setActionDialogOpen(null)}>
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl text-green-900 flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-green-600" />
              تأكيد الموافقة
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <p className="text-gray-700">
              هل أنت متأكد من الموافقة على طلب تسجيل شركة <span className="font-bold">{selectedRequest?.company_name_ar}</span>?
            </p>
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <p className="text-sm text-green-900 font-semibold mb-2">سيتم تلقائياً:</p>
              <ul className="text-sm text-green-800 space-y-1 list-disc list-inside">
                <li>إنشاء حساب جديد للشركة</li>
                <li>توليد كلمة مرور عشوائية آمنة</li>
                <li>إرسال بيانات تسجيل الدخول إلى: {selectedRequest?.admin_email || selectedRequest?.contact_email}</li>
                <li>تفعيل جميع الميزات للشركة</li>
              </ul>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setActionDialogOpen(null)}
                className="flex-1 border-[#00B4D8]/30"
                disabled={processing}
              >
                إلغاء
              </Button>
              <Button
                onClick={handleApprove}
                disabled={processing}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white"
              >
                {processing ? (
                  <>
                    <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                    جاري الموافقة...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 ml-2" />
                    تأكيد الموافقة
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={actionDialogOpen === 'reject'} onOpenChange={() => {
        setActionDialogOpen(null);
        setRejectionReason("");
      }}>
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl text-red-900 flex items-center gap-2">
              <XCircle className="w-6 h-6 text-red-600" />
              رفض الطلب
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <p className="text-gray-700">
              يرجى توضيح سبب رفض طلب <span className="font-bold">{selectedRequest?.company_name_ar}</span>:
            </p>
            <Textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="اذكر السبب بوضوح ليتمكن المتقدم من معالجة الملاحظات..."
              rows={5}
              className="border-red-300"
            />
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setActionDialogOpen(null);
                  setRejectionReason("");
                }}
                className="flex-1 border-[#00B4D8]/30"
                disabled={processing}
              >
                إلغاء
              </Button>
              <Button
                onClick={handleReject}
                disabled={processing || !rejectionReason.trim()}
                className="flex-1 bg-gradient-to-r from-red-500 to-rose-600 text-white"
              >
                {processing ? (
                  <>
                    <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                    جاري الرفض...
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 ml-2" />
                    تأكيد الرفض
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}