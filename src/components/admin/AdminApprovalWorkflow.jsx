import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Info,
  Zap,
  TrendingUp,
  Database,
  Bot
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ActivityLogger from "../activity/ActivityLogger";

const PRIORITY_ICONS = {
  critical: AlertTriangle,
  high: TrendingUp,
  medium: Info,
  low: Clock
};

const PRIORITY_COLORS = {
  critical: "bg-red-100 text-red-700 border-red-300",
  high: "bg-orange-100 text-orange-700 border-orange-300",
  medium: "bg-yellow-100 text-yellow-700 border-yellow-300",
  low: "bg-blue-100 text-blue-700 border-blue-300"
};

export default function AdminApprovalWorkflow() {
  const [selectedApproval, setSelectedApproval] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionType, setActionType] = useState(null);
  const [notes, setNotes] = useState("");

  const queryClient = useQueryClient();

  const { data: pendingApprovals, isLoading } = useQuery({
    queryKey: ['pending_approvals'],
    queryFn: async () => {
      const approvals = await base44.entities.AdminApproval.list('-created_date');
      return approvals.filter(a => a.status === "pending");
    },
    initialData: []
  });

  const approveMutation = useMutation({
    mutationFn: async ({ id, notes }) => {
      const user = await base44.auth.me();
      
      await base44.entities.AdminApproval.update(id, {
        status: "approved",
        approved_by: user.email,
        approved_at: new Date().toISOString(),
        notes
      });

      // Log activity
      await ActivityLogger.approve("admin_approval", id, selectedApproval?.action);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending_approvals'] });
      setDialogOpen(false);
      setSelectedApproval(null);
      setNotes("");
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ id, notes }) => {
      const user = await base44.auth.me();
      
      await base44.entities.AdminApproval.update(id, {
        status: "rejected",
        approved_by: user.email,
        approved_at: new Date().toISOString(),
        notes
      });

      // Log activity
      await ActivityLogger.reject("admin_approval", id, selectedApproval?.action, notes);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending_approvals'] });
      setDialogOpen(false);
      setSelectedApproval(null);
      setNotes("");
    }
  });

  const handleAction = (approval, type) => {
    setSelectedApproval(approval);
    setActionType(type);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (actionType === 'approve') {
      approveMutation.mutate({ id: selectedApproval.id, notes });
    } else {
      rejectMutation.mutate({ id: selectedApproval.id, notes });
    }
  };

  const getPriorityIcon = (priority) => {
    const Icon = PRIORITY_ICONS[priority] || Clock;
    return <Icon className="w-4 h-4" />;
  };

  const getActionIcon = (action) => {
    if (action?.includes('AI') || action?.includes('RARE')) return <Bot className="w-5 h-5" />;
    if (action?.includes('delete') || action?.includes('حذف')) return <XCircle className="w-5 h-5" />;
    if (action?.includes('create') || action?.includes('إنشاء')) return <Zap className="w-5 h-5" />;
    if (action?.includes('update') || action?.includes('تحديث')) return <TrendingUp className="w-5 h-5" />;
    return <Database className="w-5 h-5" />;
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">معلق</p>
                <p className="text-3xl font-bold">{pendingApprovals.length}</p>
              </div>
              <Clock className="w-12 h-12 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-500 to-pink-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">حرجة</p>
                <p className="text-3xl font-bold">
                  {pendingApprovals.filter(a => a.priority === 'critical').length}
                </p>
              </div>
              <AlertTriangle className="w-12 h-12 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">بواسطة AI</p>
                <p className="text-3xl font-bold">
                  {pendingApprovals.filter(a => a.requested_by?.includes('RARE')).length}
                </p>
              </div>
              <Bot className="w-12 h-12 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Approvals List */}
      <Card className="bg-white border-orange-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-orange-600" />
            طلبات الموافقة المعلقة
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          ) : pendingApprovals.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-3" />
              <p className="text-gray-600">لا توجد موافقات معلقة</p>
              <p className="text-sm text-gray-500 mt-1">جميع الطلبات تمت معالجتها ✓</p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {pendingApprovals.map((approval, index) => (
                  <motion.div
                    key={approval.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                    className={`p-4 rounded-xl border-2 ${PRIORITY_COLORS[approval.priority]} hover:shadow-lg transition-all`}
                  >
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={`w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 ${
                        approval.priority === 'critical' ? 'border-red-300' :
                        approval.priority === 'high' ? 'border-orange-300' :
                        'border-yellow-300'
                      }`}>
                        {getActionIcon(approval.action)}
                      </div>

                      {/* Content */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={`${PRIORITY_COLORS[approval.priority]} border`}>
                                {getPriorityIcon(approval.priority)}
                                <span className="mr-1">{approval.priority}</span>
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {approval.target_entity}
                              </Badge>
                            </div>

                            <h4 className="font-bold text-gray-900 mb-1">{approval.action}</h4>
                            <p className="text-sm text-gray-700 mb-2">{approval.reason}</p>

                            <div className="flex items-center gap-4 text-xs text-gray-600">
                              <span className="flex items-center gap-1">
                                <Bot className="w-3 h-3" />
                                {approval.requested_by}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(approval.created_date).toLocaleString('ar-SA')}
                              </span>
                            </div>

                            {/* Metadata */}
                            {approval.metadata && (
                              <div className="mt-3 p-2 bg-white/50 rounded border text-xs">
                                <pre className="whitespace-pre-wrap">
                                  {JSON.stringify(approval.metadata, null, 2)}
                                </pre>
                              </div>
                            )}
                          </div>

                          {/* Actions */}
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleAction(approval, 'approve')}
                              className="bg-green-600 hover:bg-green-700 text-white"
                            >
                              <CheckCircle className="w-4 h-4 ml-1" />
                              موافقة
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAction(approval, 'reject')}
                              className="border-red-300 text-red-600 hover:bg-red-50"
                            >
                              <XCircle className="w-4 h-4 ml-1" />
                              رفض
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Approval Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {actionType === 'approve' ? (
                <>
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  تأكيد الموافقة
                </>
              ) : (
                <>
                  <XCircle className="w-6 h-6 text-red-600" />
                  تأكيد الرفض
                </>
              )}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm font-semibold text-gray-900 mb-1">الإجراء:</p>
              <p className="text-sm text-gray-700">{selectedApproval?.action}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                ملاحظات {actionType === 'reject' ? '(مطلوبة)' : '(اختيارية)'}:
              </label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="أضف ملاحظاتك هنا..."
                rows={4}
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleSubmit}
                disabled={actionType === 'reject' && !notes.trim()}
                className={actionType === 'approve' ? 
                  'flex-1 bg-green-600 hover:bg-green-700' : 
                  'flex-1 bg-red-600 hover:bg-red-700'
                }
              >
                {actionType === 'approve' ? 'تأكيد الموافقة' : 'تأكيد الرفض'}
              </Button>
              <Button
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="flex-1"
              >
                إلغاء
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}