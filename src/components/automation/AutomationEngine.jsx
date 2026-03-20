import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Zap, Plus, Trash2, Edit, CheckCircle, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export default function AutomationEngine({ companyId }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    trigger_type: "invoice_created",
    conditions: [],
    actions: [{ type: "send_email", config: {} }],
    is_active: true
  });

  const queryClient = useQueryClient();

  const { data: rules = [] } = useQuery({
    queryKey: ['workflow_rules', companyId],
    queryFn: () => base44.entities.WorkflowRule.filter({ company_id: companyId }),
    enabled: !!companyId
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.WorkflowRule.create({
      ...data,
      company_id: companyId
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflow_rules'] });
      toast.success("تم إنشاء سير العمل بنجاح");
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.WorkflowRule.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflow_rules'] });
      toast.success("تم تحديث سير العمل");
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.WorkflowRule.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflow_rules'] });
      toast.success("تم حذف سير العمل");
    }
  });

  const resetForm = () => {
    setFormData({
      name: "",
      trigger_type: "invoice_created",
      conditions: [],
      actions: [{ type: "send_email", config: {} }],
      is_active: true
    });
    setEditingRule(null);
    setDialogOpen(false);
  };

  const handleEdit = (rule) => {
    setEditingRule(rule);
    setFormData({
      name: rule.name,
      trigger_type: rule.trigger_type,
      conditions: rule.conditions || [],
      actions: rule.actions || [],
      is_active: rule.is_active
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editingRule) {
      updateMutation.mutate({ id: editingRule.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const triggerLabels = {
    invoice_created: "إنشاء فاتورة",
    payment_received: "استلام دفعة",
    contract_signed: "توقيع عقد",
    employee_hired: "توظيف موظف",
    project_completed: "إتمام مشروع",
    leave_requested: "طلب إجازة",
    expense_submitted: "تقديم مصروف",
    task_completed: "إتمام مهمة",
    meeting_scheduled: "جدولة اجتماع"
  };

  const actionLabels = {
    send_email: "إرسال بريد إلكتروني",
    send_slack: "إرسال رسالة Slack",
    send_teams: "إرسال رسالة Teams",
    create_task: "إنشاء مهمة",
    update_status: "تحديث الحالة",
    send_notification: "إرسال إشعار",
    approve_auto: "موافقة تلقائية"
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white border-slate-200 shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-6 h-6 text-[#00B4D8]" />
              محرك التشغيل الآلي
            </CardTitle>
            <Button
              onClick={() => setDialogOpen(true)}
              className="bg-[#00B4D8] hover:bg-[#0077B6]"
            >
              <Plus className="w-4 h-4 ml-1" />
              سير عمل جديد
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {rules.length === 0 ? (
              <div className="text-center py-12">
                <Zap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-900 mb-2">لا توجد قواعد تشغيل آلي</h3>
                <p className="text-gray-600 text-sm mb-4">
                  قم بإنشاء قاعدة لأتمتة المهام المتكررة مثل إرسال الإشعارات والموافقات
                </p>
                <Button onClick={() => setDialogOpen(true)} variant="outline">
                  <Plus className="w-4 h-4 ml-1" />
                  إنشاء أول قاعدة
                </Button>
              </div>
            ) : (
              rules.map((rule) => (
                <motion.div
                  key={rule.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg p-4 border border-gray-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-bold text-gray-900">{rule.name}</h4>
                        <Badge className={rule.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
                          {rule.is_active ? 'نشط' : 'متوقف'}
                        </Badge>
                      </div>
                      <div className="space-y-2 text-sm">
                        <p className="text-gray-600">
                          <strong>المحفز:</strong> {triggerLabels[rule.trigger_type]}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {rule.actions?.map((action, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {actionLabels[action.type]}
                            </Badge>
                          ))}
                        </div>
                        {rule.execution_count > 0 && (
                          <p className="text-xs text-gray-500">
                            🔄 تم التنفيذ {rule.execution_count} مرة
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleEdit(rule)}
                      >
                        <Edit className="w-4 h-4 text-blue-600" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => {
                          if (confirm('هل تريد حذف هذا سير العمل؟')) {
                            deleteMutation.mutate(rule.id);
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle>
              {editingRule ? 'تعديل سير العمل' : 'إنشاء سير عمل جديد'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>اسم سير العمل</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="مثال: إشعار عند إنشاء فاتورة"
              />
            </div>

            <div className="space-y-2">
              <Label>المحفز (متى يتم التنفيذ؟)</Label>
              <Select
                value={formData.trigger_type}
                onValueChange={(value) => setFormData({ ...formData, trigger_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(triggerLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>الإجراءات (ماذا يحدث؟)</Label>
              <div className="space-y-2">
                {formData.actions.map((action, i) => (
                  <div key={i} className="flex gap-2">
                    <Select
                      value={action.type}
                      onValueChange={(value) => {
                        const newActions = [...formData.actions];
                        newActions[i] = { ...action, type: value };
                        setFormData({ ...formData, actions: newActions });
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(actionLabels).map(([key, label]) => (
                          <SelectItem key={key} value={key}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        const newActions = formData.actions.filter((_, idx) => idx !== i);
                        setFormData({ ...formData, actions: newActions });
                      }}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setFormData({
                      ...formData,
                      actions: [...formData.actions, { type: "send_email", config: {} }]
                    });
                  }}
                >
                  <Plus className="w-4 h-4 ml-1" />
                  إضافة إجراء
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Label>تفعيل سير العمل</Label>
              <Switch
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={resetForm} variant="outline" className="flex-1">
                إلغاء
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending || !formData.name}
                className="flex-1 bg-[#00B4D8] hover:bg-[#0077B6]"
              >
                {editingRule ? 'تحديث' : 'إنشاء'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}