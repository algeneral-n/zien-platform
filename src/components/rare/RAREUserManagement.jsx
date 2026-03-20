import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Users, Shield, Key, Loader2, CheckCircle, 
  XCircle, Clock, AlertTriangle, UserCog 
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function RAREUserManagement() {
  const [user, setUser] = useState(null);
  const [selectedAction, setSelectedAction] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  // Fetch pending approval requests
  const { data: approvalRequests = [], isLoading } = useQuery({
    queryKey: ['approval_requests'],
    queryFn: async () => {
      const requests = await base44.entities.ApprovalRequest.filter({ 
        request_type: 'user_management',
        status: 'pending'
      }, '-created_date');
      return requests;
    },
    refetchInterval: 10000 // Refresh every 10 seconds
  });

  // Create approval request
  const createRequestMutation = useMutation({
    mutationFn: async ({ action, target_user }) => {
      // Create approval request
      const request = await base44.entities.ApprovalRequest.create({
        request_type: 'user_management',
        requested_by: user.email,
        requester_role: user.role,
        tenant_id: target_user.company_id || 'system',
        feature_name: action,
        request_details: {
          action,
          target_user_email: target_user.email,
          target_user_name: target_user.full_name,
          new_password: action === 'reset_password' ? newPassword : null
        },
        status: 'pending',
        priority: 'high'
      });

      // Send notification to admin
      const company = await base44.entities.Company.filter({ id: target_user.company_id });
      if (company.length > 0) {
        await base44.asServiceRole.entities.InAppNotification.create({
          user_email: company[0].admin_email,
          title: '🔐 طلب موافقة RARE',
          message: `يطلب RARE موافقتك على: ${action === 'reset_password' ? 'إعادة تعيين كلمة المرور' : 'تعديل صلاحيات'} للمستخدم ${target_user.full_name}`,
          type: 'warning',
          priority: 'high',
          action_url: '/ApprovalCenter'
        });
      }

      return request;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approval_requests'] });
      toast.success('تم إرسال طلب الموافقة للمدير');
      setConfirmDialogOpen(false);
      setSelectedUser(null);
      setNewPassword("");
    },
    onError: () => {
      toast.error('فشل في إرسال طلب الموافقة');
    }
  });

  const handlePasswordReset = (targetUser) => {
    setSelectedAction('reset_password');
    setSelectedUser(targetUser);
    setConfirmDialogOpen(true);
  };

  const handleRoleChange = (targetUser) => {
    setSelectedAction('change_role');
    setSelectedUser(targetUser);
    setConfirmDialogOpen(true);
  };

  const confirmAction = () => {
    if (!selectedUser || !selectedAction) return;

    createRequestMutation.mutate({
      action: selectedAction,
      target_user: selectedUser
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'approved': return 'bg-green-100 text-green-700 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-2 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCog className="w-6 h-6 text-purple-600" />
            إدارة المستخدمين بواسطة RARE
            <Badge className="mr-auto bg-purple-100 text-purple-700">يتطلب موافقة المدير</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-blue-900 mb-1">نظام الموافقات الأمني</p>
                <p className="text-xs text-blue-800">
                  جميع عمليات إدارة المستخدمين تتطلب موافقة المدير لضمان الأمان. سيتم إرسال إشعار للمدير فوراً بعد تقديم الطلب.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900 mb-3">العمليات المتاحة:</h3>
              <div className="grid gap-3">
                <div className="bg-white border-2 border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-all">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Key className="w-6 h-6 text-purple-600" />
                      <div>
                        <h4 className="font-semibold text-gray-900">إعادة تعيين كلمة المرور</h4>
                        <p className="text-xs text-gray-600">تعيين كلمة مرور جديدة للمستخدم</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        // Demo user selection
                        setSelectedUser({ 
                          email: 'user@example.com', 
                          full_name: 'مستخدم تجريبي',
                          company_id: 'demo'
                        });
                        handlePasswordReset({ 
                          email: 'user@example.com', 
                          full_name: 'مستخدم تجريبي',
                          company_id: 'demo'
                        });
                      }}
                      className="border-purple-300 text-purple-700"
                    >
                      تطبيق
                    </Button>
                  </div>
                </div>

                <div className="bg-white border-2 border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-all">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Shield className="w-6 h-6 text-purple-600" />
                      <div>
                        <h4 className="font-semibold text-gray-900">تعديل الصلاحيات</h4>
                        <p className="text-xs text-gray-600">تغيير دور أو صلاحيات المستخدم</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled
                      className="border-gray-300"
                    >
                      قريباً
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pending Requests */}
      {approvalRequests.length > 0 && (
        <Card className="border-2 border-orange-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-6 h-6 text-orange-600" />
              الطلبات قيد الانتظار
              <Badge className="mr-auto bg-orange-100 text-orange-700">
                {approvalRequests.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <AnimatePresence>
              {approvalRequests.map((request, index) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white border-2 border-gray-200 rounded-lg p-4"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {request.request_details?.action === 'reset_password' 
                          ? 'إعادة تعيين كلمة المرور' 
                          : 'تعديل الصلاحيات'}
                      </h4>
                      <p className="text-sm text-gray-600">
                        للمستخدم: {request.request_details?.target_user_name}
                      </p>
                    </div>
                    <Badge className={`${getStatusColor(request.status)} border`}>
                      {request.status === 'pending' ? 'قيد المراجعة' : 
                       request.status === 'approved' ? 'تمت الموافقة' : 'مرفوض'}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500">
                    تم الطلب: {new Date(request.created_date).toLocaleString('ar-SA')}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
          </CardContent>
        </Card>
      )}

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-6 h-6 text-orange-600" />
              تأكيد العملية
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <p className="text-sm text-orange-900">
                هذه العملية تتطلب موافقة المدير. سيتم إرسال طلب الموافقة فوراً.
              </p>
            </div>

            {selectedAction === 'reset_password' && (
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  كلمة المرور الجديدة
                </label>
                <Input
                  type="password"
                  placeholder="أدخل كلمة المرور الجديدة"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
            )}

            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-sm text-gray-700">
                <strong>المستخدم:</strong> {selectedUser?.full_name}
              </p>
              <p className="text-sm text-gray-700">
                <strong>البريد:</strong> {selectedUser?.email}
              </p>
              <p className="text-sm text-gray-700">
                <strong>العملية:</strong> {selectedAction === 'reset_password' ? 'إعادة تعيين كلمة المرور' : 'تعديل الصلاحيات'}
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setConfirmDialogOpen(false);
                setSelectedUser(null);
                setNewPassword("");
              }}
            >
              إلغاء
            </Button>
            <Button
              onClick={confirmAction}
              disabled={selectedAction === 'reset_password' && !newPassword}
              className="bg-gradient-to-r from-purple-500 to-pink-600"
            >
              {createRequestMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                  جاري الإرسال...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 ml-2" />
                  إرسال للموافقة
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}