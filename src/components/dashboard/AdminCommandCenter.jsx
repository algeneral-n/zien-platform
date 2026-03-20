import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, CheckCircle, XCircle, AlertTriangle, Clock, Shield, Activity, TrendingUp, Users, Building2, BarChart3 } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { motion, AnimatePresence } from "framer-motion";
import ProactiveAlertSystem from "../admin/ProactiveAlertSystem";
import ActionApprovalDialog from "../admin/ActionApprovalDialog";
import ApprovalControlPanel from "../admin/ApprovalControlPanel";

export default function AdminCommandCenter({ user, companies = [], invoices = [], payments = [], users = [] }) {
  const queryClient = useQueryClient();
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState(null);

  const { data: pendingApprovals, isLoading: approvalsLoading } = useQuery({
    queryKey: ['admin_approvals_pending'],
    queryFn: () => base44.entities.AdminApproval.filter({ status: "pending" }, '-created_date'),
    initialData: [],
    enabled: user?.role === 'admin'
  });

  const { data: criticalLogs, isLoading: logsLoading } = useQuery({
    queryKey: ['rare_logs_critical'],
    queryFn: () => base44.entities.RARELog.filter({ 
      requires_action: true,
      auto_resolved: false
    }, '-created_date', 10),
    initialData: [],
    enabled: user?.role === 'admin'
  });

  const approveMutation = useMutation({
    mutationFn: async (approval) => {
      await base44.entities.AdminApproval.update(approval.id, {
        status: "approved",
        approved_by: user.email,
        approved_at: new Date().toISOString()
      });
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      await base44.entities.AdminApproval.update(approval.id, {
        status: "executed",
        executed_at: new Date().toISOString()
      });

      await base44.entities.RARELog.create({
        log_type: approval.action_type.includes("security") ? "security_alert" : "system_health",
        severity: approval.priority === "critical" ? "high" : "medium",
        title: `تم تنفيذ: ${approval.action_description}`,
        description: `تمت الموافقة والتنفيذ بواسطة ${user.email}`,
        recommendation: "تم التنفيذ بنجاح",
        auto_resolved: true,
        resolved_by: user.email,
        resolved_at: new Date().toISOString(),
        action_taken: `تنفيذ ${approval.action_type}: ${approval.action_description}`
      });

      await base44.entities.AgentCommunication.create({
        from_agent: "Automation Agent",
        to_agent: approval.requested_by.includes("Security") ? "Security Agent" : 
                  approval.requested_by.includes("Finance") ? "Finance Agent" :
                  approval.requested_by.includes("Data") ? "Data Agent" : "Company Agent",
        message: `تم تنفيذ الإجراء المطلوب: ${approval.action_description}`,
        message_type: "status_update",
        priority: "low",
        action_taken: `تمت الموافقة والتنفيذ من قبل ${user.email}`,
        acknowledged: true
      });

      return approval;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin_approvals_pending'] });
      queryClient.invalidateQueries({ queryKey: ['rare_logs_critical'] });
      queryClient.invalidateQueries({ queryKey: ['agent_communications'] });
      setApprovalDialogOpen(false);
      setSelectedApproval(null);
    },
    onError: (error) => {
      console.error("Error executing approval:", error);
      alert("❌ حدث خطأ أثناء تنفيذ الإجراء");
    }
  });

  const handleApprovalClick = (approval) => {
    setSelectedApproval(approval);
    setApprovalDialogOpen(true);
  };

  const handleConfirmApproval = (approval) => {
    approveMutation.mutate(approval);
  };

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => 
      base44.entities.AdminApproval.update(id, {
        status: "rejected",
        approved_by: user.email,
        approved_at: new Date().toISOString(),
        rejection_reason: reason
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin_approvals_pending'] });
    }
  });

  const resolveLogMutation = useMutation({
    mutationFn: ({ id, action }) => 
      base44.entities.RARELog.update(id, {
        auto_resolved: true,
        resolved_by: user.email,
        resolved_at: new Date().toISOString(),
        action_taken: action
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rare_logs_critical'] });
    }
  });

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-500 text-white shadow-sm';
      case 'high': return 'bg-[#0077B6] text-white shadow-sm';
      case 'medium': return 'bg-[#00B4D8] text-white shadow-sm';
      default: return 'bg-slate-500 text-white shadow-sm';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-[#0077B6] bg-cyan-50 border-[#0077B6]/30';
      case 'medium': return 'text-[#00B4D8] bg-cyan-50 border-[#00B4D8]/30';
      case 'low': return 'text-slate-600 bg-slate-50 border-slate-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getActionIcon = (actionType) => {
    if (actionType.includes('delete')) return <XCircle className="w-5 h-5 text-red-600" />;
    if (actionType.includes('security')) return <Shield className="w-5 h-5 text-[#0077B6]" />;
    if (actionType.includes('system')) return <Activity className="w-5 h-5 text-[#00B4D8]" />;
    return <AlertTriangle className="w-5 h-5 text-[#00B4D8]" />;
  };

  if (user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="space-y-6">
      <ApprovalControlPanel />
      <ProactiveAlertSystem 
        companies={companies}
        invoices={invoices}
        payments={payments}
        users={users}
      />

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-white border-red-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">طلبات معلقة</p>
                  <p className="text-3xl font-bold text-red-600">{pendingApprovals.length}</p>
                </div>
                <Bell className="w-10 h-10 text-red-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-white border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">تنبيهات حرجة</p>
                  <p className="text-3xl font-bold text-[#00B4D8]">{criticalLogs.length}</p>
                </div>
                <AlertTriangle className="w-10 h-10 text-[#00B4D8] opacity-20" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-white border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">حالة النظام</p>
                  <p className="text-xl font-bold text-[#0077B6]">مستقر</p>
                </div>
                <Activity className="w-10 h-10 text-[#0077B6] opacity-20" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-white border-green-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">معدل الأداء</p>
                  <p className="text-3xl font-bold text-green-600">98%</p>
                </div>
                <TrendingUp className="w-10 h-10 text-green-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Pending Approvals */}
      {pendingApprovals.length > 0 && (
        <Card className="border-2 border-red-200 bg-white shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Bell className="w-6 h-6 text-red-600" />
              طلبات موافقة RARE - تحتاج قرارك
              <Badge className="bg-red-500 text-white shadow-sm">{pendingApprovals.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <AnimatePresence>
                {pendingApprovals.map((approval, index) => (
                  <motion.div
                    key={approval.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-cyan-50/30 rounded-lg p-4 border-2 border-slate-200 shadow-sm"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#00B4D8] to-[#0077B6] flex items-center justify-center flex-shrink-0 shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
                        {getActionIcon(approval.action_type)}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-bold text-gray-900">{approval.action_description}</h4>
                          <Badge className={getPriorityColor(approval.priority)}>
                            {approval.priority === 'critical' ? 'حرج' :
                             approval.priority === 'high' ? 'عالي' :
                             approval.priority === 'medium' ? 'متوسط' : 'منخفض'}
                          </Badge>
                        </div>
                        
                        <div className="space-y-2 text-sm text-gray-700">
                          <p><strong>الهدف:</strong> {approval.target_name}</p>
                          <p><strong>السبب:</strong> {approval.reason}</p>
                          <p className="text-xs text-gray-500">
                            <Clock className="w-3 h-3 inline ml-1" />
                            {new Date(approval.created_date).toLocaleString('ar-SA')}
                          </p>
                        </div>

                        <div className="flex gap-3 mt-4">
                          <Button
                            onClick={() => handleApprovalClick(approval)}
                            disabled={approveMutation.isLoading}
                            className="bg-green-500 hover:bg-green-600 text-white shadow-sm"
                          >
                            <CheckCircle className="w-4 h-4 ml-1" />
                            مراجعة والموافقة
                          </Button>
                          <Button
                            onClick={() => {
                              const reason = prompt("سبب الرفض:");
                              if (reason) {
                                rejectMutation.mutate({ id: approval.id, reason });
                              }
                            }}
                            disabled={rejectMutation.isLoading}
                            variant="outline"
                            className="border-red-300 text-red-600 hover:bg-red-50"
                          >
                            <XCircle className="w-4 h-4 ml-1" />
                            رفض
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Critical RARE Logs */}
      {criticalLogs.length > 0 && (
        <Card className="bg-white border-slate-200 shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <AlertTriangle className="w-6 h-6 text-[#00B4D8]" />
              تنبيهات RARE الحرجة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {criticalLogs.map((log, index) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`p-4 rounded-lg border ${getSeverityColor(log.severity)} shadow-sm`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold">{log.title}</h4>
                        <Badge variant="outline" className="text-xs border-slate-300">
                          {log.log_type.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-sm mb-2">{log.description}</p>
                      {log.recommendation && (
                        <p className="text-xs bg-white rounded px-3 py-2 border border-slate-200">
                          💡 <strong>التوصية:</strong> {log.recommendation}
                        </p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        const action = prompt("ما الإجراء المتخذ؟");
                        if (action) {
                          resolveLogMutation.mutate({ id: log.id, action });
                        }
                      }}
                      className="flex-shrink-0 bg-gradient-to-r from-[#00B4D8] to-[#0077B6] hover:from-[#0077B6] hover:to-[#1e3a8a]"
                    >
                      حل المشكلة
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* System Overview */}
      <Card className="border-2 border-slate-200 bg-white shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <BarChart3 className="w-6 h-6 text-[#00B4D8]" />
            نظرة شاملة على النظام
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg border border-slate-200">
              <Users className="w-6 h-6 text-[#0077B6] mb-2" />
              <p className="text-2xl font-bold text-gray-900">{users.length}</p>
              <p className="text-xs text-gray-600">مستخدمين نشطين</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg border border-slate-200">
              <Building2 className="w-6 h-6 text-[#00B4D8] mb-2" />
              <p className="text-2xl font-bold text-gray-900">{companies.length}</p>
              <p className="text-xs text-gray-600">شركات مسجلة</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg border border-slate-200">
              <CheckCircle className="w-6 h-6 text-green-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900">{invoices.length}</p>
              <p className="text-xs text-gray-600">فاتورة كلية</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg border border-slate-200">
              <TrendingUp className="w-6 h-6 text-[#0077B6] mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {(payments.filter(p => p.status === "مكتمل").reduce((sum, p) => sum + (p.amount || 0), 0) / 1000).toFixed(0)}K
              </p>
              <p className="text-xs text-gray-600">إيرادات (AED)</p>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-200">
            <Link to={createPageUrl("UserManagement")}>
              <Button variant="outline" size="sm" className="w-full hover:bg-cyan-50 border-slate-200">
                <Users className="w-4 h-4 ml-1" />
                إدارة المستخدمين
              </Button>
            </Link>
            <Link to={createPageUrl("Companies")}>
              <Button variant="outline" size="sm" className="w-full hover:bg-cyan-50 border-slate-200">
                <Building2 className="w-4 h-4 ml-1" />
                الشركات
              </Button>
            </Link>
            <Link to={createPageUrl("SystemAnalytics")}>
              <Button variant="outline" size="sm" className="w-full hover:bg-cyan-50 border-slate-200">
                <BarChart3 className="w-4 h-4 ml-1" />
                التحليلات المتقدمة
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* No Pending Items */}
      {pendingApprovals.length === 0 && criticalLogs.length === 0 && (
        <Card className="bg-white border-green-200 shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
          <CardContent className="p-10 text-center">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              كل شيء على ما يرام! ✨
            </h3>
            <p className="text-gray-600">
              لا توجد طلبات معلقة أو تنبيهات حرجة. RARE يراقب كل شيء.
            </p>
          </CardContent>
        </Card>
      )}

      <ActionApprovalDialog
        open={approvalDialogOpen}
        onOpenChange={setApprovalDialogOpen}
        approval={selectedApproval}
        onConfirm={handleConfirmApproval}
        isExecuting={approveMutation.isLoading}
      />
    </div>
  );
}