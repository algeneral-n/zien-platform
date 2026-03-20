import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";
import { Calendar, Plus, Clock, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function LeaveTracker({ employee, leaveRequests }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    leave_type: 'سنوية',
    start_date: '',
    end_date: '',
    reason: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await base44.entities.LeaveRequest.create({
        company_id: employee.company_id,
        employee_id: employee.id,
        leave_type: formData.leave_type,
        start_date: formData.start_date,
        end_date: formData.end_date,
        reason: formData.reason,
        status: 'معلق'
      });

      setDialogOpen(false);
      setFormData({
        leave_type: 'سنوية',
        start_date: '',
        end_date: '',
        reason: ''
      });
      toast.success('✅ تم إرسال طلب الإجازة');
      window.location.reload();
    } catch (error) {
      console.error('Submit error:', error);
      toast.error('فشل إرسال الطلب');
    }
  };

  const totalDays = leaveRequests
    .filter(l => l.status === 'موافق')
    .reduce((sum, l) => {
      const days = Math.ceil((new Date(l.end_date) - new Date(l.start_date)) / (1000 * 60 * 60 * 24)) + 1;
      return sum + days;
    }, 0);

  return (
    <div className="space-y-6">
      {/* Leave Balance */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
          <CardContent className="p-6 text-center">
            <p className="text-sm opacity-90 mb-1">الرصيد المتبقي</p>
            <p className="text-4xl font-bold">{30 - totalDays}</p>
            <p className="text-xs opacity-80">يوم</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
          <CardContent className="p-6 text-center">
            <p className="text-sm opacity-90 mb-1">مستخدم</p>
            <p className="text-4xl font-bold">{totalDays}</p>
            <p className="text-xs opacity-80">يوم</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white">
          <CardContent className="p-6 text-center">
            <p className="text-sm opacity-90 mb-1">معلق</p>
            <p className="text-4xl font-bold">
              {leaveRequests.filter(l => l.status === 'معلق').length}
            </p>
            <p className="text-xs opacity-80">طلب</p>
          </CardContent>
        </Card>
      </div>

      {/* New Request Button */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button className="w-full bg-gradient-to-r from-green-500 to-emerald-600">
            <Plus className="w-5 h-5 ml-2" />
            طلب إجازة جديد
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>طلب إجازة جديد</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <Label>نوع الإجازة</Label>
              <select
                value={formData.leave_type}
                onChange={(e) => setFormData({...formData, leave_type: e.target.value})}
                className="w-full mt-1 px-3 py-2 border rounded-md"
              >
                <option value="سنوية">إجازة سنوية</option>
                <option value="مرضية">إجازة مرضية</option>
                <option value="طارئة">إجازة طارئة</option>
                <option value="بدون راتب">بدون راتب</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>من تاريخ</Label>
                <Input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label>إلى تاريخ</Label>
                <Input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                  required
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label>السبب</Label>
              <Textarea
                value={formData.reason}
                onChange={(e) => setFormData({...formData, reason: e.target.value})}
                className="mt-1"
                rows={3}
                placeholder="اذكر سبب الإجازة..."
              />
            </div>

            <Button type="submit" className="w-full bg-green-600">
              إرسال الطلب
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Requests History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">سجل الطلبات</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {leaveRequests.length === 0 ? (
            <p className="text-center text-gray-500 py-8">لا توجد طلبات</p>
          ) : (
            leaveRequests.map((request, idx) => (
              <motion.div
                key={request.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-gray-50 rounded-lg p-4 border border-gray-200"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold">{request.leave_type}</h4>
                    <p className="text-sm text-gray-600">
                      {new Date(request.start_date).toLocaleDateString('ar-SA')} - {new Date(request.end_date).toLocaleDateString('ar-SA')}
                    </p>
                  </div>
                  <Badge className={
                    request.status === 'موافق' ? 'bg-green-100 text-green-700' :
                    request.status === 'مرفوض' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }>
                    {request.status === 'موافق' ? <CheckCircle className="w-3 h-3 ml-1" /> :
                     request.status === 'مرفوض' ? <XCircle className="w-3 h-3 ml-1" /> :
                     <Clock className="w-3 h-3 ml-1" />}
                    {request.status}
                  </Badge>
                </div>
                
                {request.reason && (
                  <p className="text-sm text-gray-600 mt-2">{request.reason}</p>
                )}
                
                {request.manager_notes && (
                  <div className="mt-2 bg-blue-50 rounded p-2">
                    <p className="text-xs text-blue-700">
                      <strong>ملاحظات المدير:</strong> {request.manager_notes}
                    </p>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}