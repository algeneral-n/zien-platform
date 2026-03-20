import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Send, 
  Plus, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Calendar,
  DollarSign,
  Plane,
  Coffee,
  FileText
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function RequestsManager({ employee }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: requests = [] } = useQuery({
    queryKey: ['requests', employee.id],
    queryFn: () => base44.entities.EmployeeRequest.filter({ 
      company_id: employee.company_id,
      employee_id: employee.id 
    })
  });

  const createRequestMutation = useMutation({
    mutationFn: async (data) => {
      // تحديد مستويات الموافقة بناءً على نوع الطلب
      let approvers = [];
      
      if (data.request_type === "leave" && data.days_count <= 3) {
        // إجازة قصيرة - موافقة تلقائية
        data.status = "approved";
        data.auto_approved = true;
        data.auto_approval_reason = "إجازة قصيرة (3 أيام أو أقل) - موافقة تلقائية";
      } else if (data.request_type === "travel_allowance" && data.amount <= 500) {
        // بدل سفر صغير - موافقة تلقائية
        data.status = "approved";
        data.auto_approved = true;
        data.auto_approval_reason = "بدل سفر أقل من 500 درهم - موافقة تلقائية";
      } else {
        // يحتاج موافقة يدوية
        approvers = [
          { level: 1, approver_id: "manager", approver_name: "المدير المباشر", status: "pending" }
        ];
        
        if (data.amount > 5000 || (data.request_type === "leave" && data.days_count > 7)) {
          approvers.push(
            { level: 2, approver_id: "hr", approver_name: "قسم الموارد البشرية", status: "pending" }
          );
        }
        
        data.approvers = approvers;
        data.status = "pending";
      }

      data.submitted_date = new Date().toISOString();
      
      return base44.entities.EmployeeRequest.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['requests']);
      toast.success("تم إرسال الطلب بنجاح");
      setDialogOpen(false);
    },
    onError: () => {
      toast.error("خطأ في إرسال الطلب");
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const requestData = {
      company_id: employee.company_id,
      employee_id: employee.id,
      employee_name: employee.full_name,
      request_type: formData.get('request_type'),
      title: formData.get('title'),
      description: formData.get('description'),
      amount: formData.get('amount') ? parseFloat(formData.get('amount')) : null,
      start_date: formData.get('start_date') || null,
      end_date: formData.get('end_date') || null,
      days_count: formData.get('days_count') ? parseInt(formData.get('days_count')) : null,
      destination: formData.get('destination') || null,
      purpose: formData.get('purpose') || null,
      priority: formData.get('priority') || "normal"
    };

    createRequestMutation.mutate(requestData);
  };

  const getRequestIcon = (type) => {
    switch (type) {
      case "leave": return <Coffee className="w-5 h-5" />;
      case "travel_allowance": return <Plane className="w-5 h-5" />;
      case "accommodation_allowance": return <DollarSign className="w-5 h-5" />;
      case "advance_payment": return <DollarSign className="w-5 h-5" />;
      case "overtime": return <Clock className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  const getRequestTypeLabel = (type) => {
    const labels = {
      leave: "إجازة",
      travel_allowance: "بدل سفر",
      accommodation_allowance: "بدل سكن",
      advance_payment: "سلفة",
      overtime: "عمل إضافي",
      certificate: "شهادة",
      other: "أخرى"
    };
    return labels[type] || type;
  };

  const getStatusBadge = (request) => {
    if (request.status === "approved") {
      return (
        <Badge className="bg-green-500 text-white">
          <CheckCircle className="w-3 h-3 ml-1" />
          {request.auto_approved ? "موافق تلقائياً" : "موافق"}
        </Badge>
      );
    } else if (request.status === "rejected") {
      return (
        <Badge className="bg-red-500 text-white">
          <XCircle className="w-3 h-3 ml-1" />
          مرفوض
        </Badge>
      );
    } else if (request.status === "under_review") {
      return (
        <Badge className="bg-blue-500 text-white">
          <Clock className="w-3 h-3 ml-1" />
          قيد المراجعة
        </Badge>
      );
    } else if (request.status === "cancelled") {
      return (
        <Badge className="bg-gray-500 text-white">
          <XCircle className="w-3 h-3 ml-1" />
          ملغي
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-yellow-500 text-white">
          <AlertCircle className="w-3 h-3 ml-1" />
          قيد الانتظار
        </Badge>
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-black text-gray-900">طلباتي</h3>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-500 to-indigo-600">
              <Plus className="w-4 h-4 ml-2" />
              طلب جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>تقديم طلب جديد</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="request_type">نوع الطلب</Label>
                <Select name="request_type" required>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر نوع الطلب" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="leave">إجازة</SelectItem>
                    <SelectItem value="travel_allowance">بدل سفر</SelectItem>
                    <SelectItem value="accommodation_allowance">بدل سكن</SelectItem>
                    <SelectItem value="advance_payment">سلفة</SelectItem>
                    <SelectItem value="overtime">عمل إضافي</SelectItem>
                    <SelectItem value="certificate">شهادة</SelectItem>
                    <SelectItem value="other">أخرى</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="title">عنوان الطلب</Label>
                <Input id="title" name="title" required />
              </div>

              <div>
                <Label htmlFor="description">التفاصيل</Label>
                <Textarea id="description" name="description" rows={3} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start_date">تاريخ البدء</Label>
                  <Input id="start_date" name="start_date" type="date" />
                </div>
                <div>
                  <Label htmlFor="end_date">تاريخ الانتهاء</Label>
                  <Input id="end_date" name="end_date" type="date" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="days_count">عدد الأيام</Label>
                  <Input id="days_count" name="days_count" type="number" min="1" />
                </div>
                <div>
                  <Label htmlFor="amount">المبلغ (درهم)</Label>
                  <Input id="amount" name="amount" type="number" step="0.01" />
                </div>
              </div>

              <div>
                <Label htmlFor="destination">الوجهة / الغرض</Label>
                <Input id="destination" name="destination" />
              </div>

              <div>
                <Label htmlFor="purpose">الغرض</Label>
                <Textarea id="purpose" name="purpose" rows={2} />
              </div>

              <div>
                <Label htmlFor="priority">الأولوية</Label>
                <Select name="priority" defaultValue="normal">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">منخفضة</SelectItem>
                    <SelectItem value="normal">عادية</SelectItem>
                    <SelectItem value="high">عالية</SelectItem>
                    <SelectItem value="urgent">عاجلة</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>ملاحظة:</strong> الطلبات التالية تتم الموافقة عليها تلقائياً:
                </p>
                <ul className="text-xs text-blue-700 mt-2 mr-4 space-y-1">
                  <li>• إجازات 3 أيام أو أقل</li>
                  <li>• بدلات سفر أقل من 500 درهم</li>
                </ul>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button 
                  type="submit" 
                  disabled={createRequestMutation.isPending}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600"
                >
                  <Send className="w-4 h-4 ml-2" />
                  {createRequestMutation.isPending ? "جاري الإرسال..." : "إرسال الطلب"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Requests List */}
      {requests.length === 0 ? (
        <Card className="bg-gray-50">
          <CardContent className="p-8 text-center text-gray-500">
            لم تقدم أي طلبات بعد
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {requests.sort((a, b) => new Date(b.submitted_date) - new Date(a.submitted_date)).map((request, idx) => (
            <motion.div
              key={request.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white">
                        {getRequestIcon(request.request_type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-gray-900">{request.title}</h4>
                          <Badge variant="outline">{getRequestTypeLabel(request.request_type)}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{request.description}</p>
                        
                        <div className="flex flex-wrap gap-3 text-xs text-gray-600">
                          {request.start_date && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(request.start_date).toLocaleDateString('ar')}
                              {request.end_date && ` - ${new Date(request.end_date).toLocaleDateString('ar')}`}
                            </span>
                          )}
                          {request.days_count && (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {request.days_count} يوم
                            </span>
                          )}
                          {request.amount && (
                            <span className="flex items-center gap-1">
                              <DollarSign className="w-3 h-3" />
                              {request.amount.toLocaleString()} درهم
                            </span>
                          )}
                        </div>

                        {request.auto_approved && request.auto_approval_reason && (
                          <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded text-xs text-green-800">
                            ✓ {request.auto_approval_reason}
                          </div>
                        )}

                        {request.rejection_reason && (
                          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-800">
                            ✗ سبب الرفض: {request.rejection_reason}
                          </div>
                        )}

                        {request.approvers && request.approvers.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {request.approvers.map((approver, i) => (
                              <div key={i} className="flex items-center gap-2 text-xs">
                                {approver.status === "approved" ? (
                                  <CheckCircle className="w-3 h-3 text-green-500" />
                                ) : approver.status === "rejected" ? (
                                  <XCircle className="w-3 h-3 text-red-500" />
                                ) : (
                                  <Clock className="w-3 h-3 text-yellow-500" />
                                )}
                                <span className="text-gray-600">
                                  {approver.approver_name}: {
                                    approver.status === "approved" ? "وافق" :
                                    approver.status === "rejected" ? "رفض" : "قيد الانتظار"
                                  }
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {getStatusBadge(request)}
                      <span className="text-xs text-gray-500">
                        {new Date(request.submitted_date).toLocaleDateString('ar')}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}