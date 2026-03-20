import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bot, Send } from "lucide-react";

export default function RAREApprovalDialog({ open, onOpenChange }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    action_type: "",
    action_description: "",
    reason: "",
    target_entity: "",
    target_name: "",
    priority: "medium"
  });

  const createApprovalMutation = useMutation({
    mutationFn: (data) => base44.entities.AdminApproval.create({
      ...data,
      requested_by: "RARE AI System",
      status: "pending"
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin_approvals_pending'] });
      onOpenChange(false);
      resetForm();
      alert("✅ تم إرسال الطلب للمدير للموافقة");
    }
  });

  const resetForm = () => {
    setFormData({
      action_type: "",
      action_description: "",
      reason: "",
      target_entity: "",
      target_name: "",
      priority: "medium"
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createApprovalMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Bot className="w-6 h-6 text-purple-600" />
            طلب موافقة من المدير
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 mb-4">
            <p className="text-sm text-purple-900">
              <Bot className="w-4 h-4 inline ml-1" />
              <strong>RARE يحتاج موافقتك:</strong> هذا الإجراء حساس ويتطلب موافقة المدير قبل التنفيذ.
            </p>
          </div>

          <div>
            <Label>نوع العملية *</Label>
            <Select
              value={formData.action_type}
              onValueChange={(value) => setFormData({ ...formData, action_type: value })}
              required
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="اختر نوع العملية" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="delete_company">حذف شركة</SelectItem>
                <SelectItem value="suspend_company">تعليق شركة</SelectItem>
                <SelectItem value="delete_user">حذف مستخدم</SelectItem>
                <SelectItem value="change_permissions">تغيير صلاحيات</SelectItem>
                <SelectItem value="system_update">تحديث النظام</SelectItem>
                <SelectItem value="security_action">إجراء أمني</SelectItem>
                <SelectItem value="data_modification">تعديل بيانات</SelectItem>
                <SelectItem value="financial_adjustment">تعديل مالي</SelectItem>
                <SelectItem value="bulk_operation">عملية جماعية</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>وصف العملية *</Label>
            <Textarea
              value={formData.action_description}
              onChange={(e) => setFormData({ ...formData, action_description: e.target.value })}
              placeholder="ماذا تريد أن تفعل؟"
              className="mt-1"
              required
              rows={3}
            />
          </div>

          <div>
            <Label>السبب *</Label>
            <Textarea
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="لماذا هذا الإجراء ضروري؟"
              className="mt-1"
              required
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>معرّف الهدف</Label>
              <input
                type="text"
                value={formData.target_entity}
                onChange={(e) => setFormData({ ...formData, target_entity: e.target.value })}
                placeholder="مثال: company_123"
                className="mt-1 w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <Label>اسم الهدف</Label>
              <input
                type="text"
                value={formData.target_name}
                onChange={(e) => setFormData({ ...formData, target_name: e.target.value })}
                placeholder="مثال: شركة ABC"
                className="mt-1 w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>

          <div>
            <Label>الأولوية</Label>
            <Select
              value={formData.priority}
              onValueChange={(value) => setFormData({ ...formData, priority: value })}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">منخفض</SelectItem>
                <SelectItem value="medium">متوسط</SelectItem>
                <SelectItem value="high">عالي</SelectItem>
                <SelectItem value="critical">حرج</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={createApprovalMutation.isLoading}
              className="flex-1 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700"
            >
              <Send className="w-4 h-4 ml-1" />
              إرسال للمدير
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                resetForm();
              }}
              className="flex-1"
            >
              إلغاء
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}