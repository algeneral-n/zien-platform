import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle, XCircle, Clock, AlertTriangle, Shield,
  Eye, MessageSquare, Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export default function ApprovalManagement() {
  const [user, setUser] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [reviewDialog, setReviewDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const { data: approvalRequests = [], isLoading } = useQuery({
    queryKey: ['approval_requests'],
    queryFn: () => base44.entities.ApprovalRequest.filter({}, '-created_date', 100),
    enabled: !!user,
    refetchInterval: 10000 // Refresh every 10 seconds
  });

  const approveMutation = useMutation({
    mutationFn: async ({ id, request }) => {
      await base44.entities.ApprovalRequest.update(id, {
        ...request,
        status: 'approved',
        approved_by: user.email,
        approval_date: new Date().toISOString()
      });

      // Execute the approved action
      if (request.request_type === 'feature_activation') {
        const features = await base44.entities.TenantFeature.filter({
          tenant_id: request.tenant_id,
          feature_name: request.feature_name
        });

        if (features.length > 0) {
          await base44.entities.TenantFeature.update(features[0].id, {
            ...features[0],
            is_active: true,
            activated_by: user.email,
            activation_date: new Date().toISOString()
          });
        }
      }

      // Send notification
      await base44.entities.Notification.create({
        user_email: request.requested_by,
        title: '✅ تمت الموافقة على طلبك',
        message: `تم قبول طلب ${getRequestTypeLabel(request.request_type)}`,
        type: 'success',
        priority: 'high'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approval_requests'] });
      toast.success('تمت الموافقة بنجاح');
      setReviewDialog(false);
      setSelectedRequest(null);
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ id, request, reason }) => {
      await base44.entities.ApprovalRequest.update(id, {
        ...request,
        status: 'rejected',
        approved_by: user.email,
        rejection_reason: reason,
        approval_date: new Date().toISOString()
      });

      // Send notification
      await base44.entities.Notification.create({
        user_email: request.requested_by,
        title: '❌ تم رفض طلبك',
        message: `تم رفض طلب ${getRequestTypeLabel(request.request_type)}\nالسبب: ${reason}`,
        type: 'error',
        priority: 'high'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approval_requests'] });
      toast.success('تم الرفض');
      setReviewDialog(false);
      setSelectedRequest(null);
      setRejectionReason("");
    }
  });

  const getRequestTypeLabel = (type) => {
    const labels = {
      feature_activation: 'تفعيل ميزة',
      integration_activation: 'تفعيل تكامل',
      subscription_change: 'تغيير الاشتراك',
      data_access: 'الوصول للبيانات',
      user_deletion: 'حذف مستخدم',
      company_deletion: 'حذف شركة'
    };
    return labels[type] || type;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'bg-blue-100 text-blue-700',
      medium: 'bg-yellow-100 text-yellow-700',
      high: 'bg-orange-100 text-orange-700',
      critical: 'bg-red-100 text-red-700'
    };
    return colors[priority] || colors.medium;
  };

  const pendingRequests = approvalRequests.filter(r => r.status === 'pending');
  const reviewedRequests = approvalRequests.filter(r => r.status !== 'pending');

  if (!user || (user.email !== 'algeneral.n.s@gmail.com' && user.role !== 'admin')) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600">ليس لديك صلاحية للوصول لهذه الصفحة</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">إدارة الموافقات</h1>
        <Badge className="bg-gradient-to-r from-orange-500 to-red-600 text-white">
          {pendingRequests.length} طلب معلق
        </Badge>
      </div>

      {/* Pending Requests */}
      <Card className="border-2 border-orange-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-700">
            <Clock className="w-6 h-6" />
            الطلبات المعلقة
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 text-orange-600 animate-spin mx-auto" />
            </div>
          ) : pendingRequests.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <p className="text-gray-600">لا توجد طلبات معلقة</p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {pendingRequests.map((request) => (
                  <motion.div
                    key={request.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="p-4 bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200 rounded-xl"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={getPriorityColor(request.priority)}>
                            {request.priority}
                          </Badge>
                          <Badge variant="outline">
                            {getRequestTypeLabel(request.request_type)}
                          </Badge>
                        </div>
                        <h4 className="font-bold text-gray-900 mb-1">
                          {request.feature_name || request.request_type}
                        </h4>
                        <p className="text-sm text-gray-600 mb-2">
                          طلب من: {request.requested_by}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(request.created_date).toLocaleString('ar-SA')}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedRequest(request);
                            setReviewDialog(true);
                          }}
                        >
                          <Eye className="w-4 h-4 ml-1" />
                          مراجعة
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reviewed Requests */}
      <Card>
        <CardHeader>
          <CardTitle>السجل</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {reviewedRequests.slice(0, 10).map((request) => (
              <div
                key={request.id}
                className={`p-3 rounded-lg border ${
                  request.status === 'approved'
                    ? 'bg-green-50 border-green-200'
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">
                      {getRequestTypeLabel(request.request_type)}
                    </p>
                    <p className="text-xs text-gray-600">
                      {request.requested_by}
                    </p>
                  </div>
                  <Badge
                    className={
                      request.status === 'approved'
                        ? 'bg-green-600'
                        : 'bg-red-600'
                    }
                  >
                    {request.status === 'approved' ? 'موافق' : 'مرفوض'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={reviewDialog} onOpenChange={setReviewDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>مراجعة الطلب</DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">نوع الطلب</p>
                  <p className="font-semibold">
                    {getRequestTypeLabel(selectedRequest.request_type)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">الأولوية</p>
                  <Badge className={getPriorityColor(selectedRequest.priority)}>
                    {selectedRequest.priority}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-600">مقدم الطلب</p>
                  <p className="font-semibold">{selectedRequest.requested_by}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">التاريخ</p>
                  <p className="text-sm">
                    {new Date(selectedRequest.created_date).toLocaleString('ar-SA')}
                  </p>
                </div>
              </div>

              {selectedRequest.request_details && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">التفاصيل</p>
                  <pre className="bg-gray-100 p-3 rounded-lg text-xs overflow-auto">
                    {JSON.stringify(selectedRequest.request_details, null, 2)}
                  </pre>
                </div>
              )}

              <Textarea
                placeholder="سبب الرفض (اختياري)"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="mt-4"
              />
            </div>
          )}
          <DialogFooter>
            <div className="flex gap-2 w-full">
              <Button
                className="flex-1 bg-green-600 hover:bg-green-700"
                onClick={() =>
                  approveMutation.mutate({
                    id: selectedRequest.id,
                    request: selectedRequest
                  })
                }
                disabled={approveMutation.isPending}
              >
                <CheckCircle className="w-4 h-4 ml-2" />
                موافقة
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700"
                onClick={() =>
                  rejectMutation.mutate({
                    id: selectedRequest.id,
                    request: selectedRequest,
                    reason: rejectionReason
                  })
                }
                disabled={rejectMutation.isPending}
              >
                <XCircle className="w-4 h-4 ml-2" />
                رفض
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}