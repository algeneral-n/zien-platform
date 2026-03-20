import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { base44 } from "@/api/base44Client";
import { Calendar, Mail, Plus, Clock, FileText } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function ScheduledReportsManager({ companyId }) {
  const [showForm, setShowForm] = useState(false);
  const [schedules, setSchedules] = useState([]);
  const [formData, setFormData] = useState({
    report_type: "attendance",
    frequency: "weekly",
    recipients: "",
    next_send: ""
  });

  const createSchedule = async () => {
    if (!formData.recipients || !formData.next_send) {
      toast.error('يرجى ملء جميع الحقول');
      return;
    }

    const newSchedule = {
      id: Date.now(),
      company_id: companyId,
      ...formData,
      status: 'active',
      created_at: new Date()
    };

    setSchedules([...schedules, newSchedule]);
    toast.success('تم جدولة التقرير بنجاح');
    setShowForm(false);
  };

  const sendReportNow = async (schedule) => {
    try {
      const reportContent = `
تقرير ${schedule.report_type === 'attendance' ? 'الحضور' : 
        schedule.report_type === 'performance' ? 'الأداء' : 'الرواتب'}

الشركة: ${companyId}
التاريخ: ${new Date().toLocaleDateString('ar-SA')}
الفترة: ${schedule.frequency}
      `;

      await base44.integrations.Core.SendEmail({
        to: schedule.recipients,
        subject: `تقرير HR - ${schedule.report_type}`,
        body: reportContent
      });

      toast.success('تم إرسال التقرير بنجاح');
    } catch (error) {
      toast.error('فشل إرسال التقرير');
    }
  };

  const reportTypes = [
    { value: 'attendance', label: 'تقرير الحضور' },
    { value: 'performance', label: 'تقرير الأداء' },
    { value: 'payroll', label: 'تقرير الرواتب' },
    { value: 'training', label: 'تقرير التدريب' }
  ];

  const frequencies = [
    { value: 'daily', label: 'يومي' },
    { value: 'weekly', label: 'أسبوعي' },
    { value: 'monthly', label: 'شهري' },
    { value: 'quarterly', label: 'ربع سنوي' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          التقارير المجدولة
        </h3>
        <Button onClick={() => setShowForm(true)} size="sm" className="bg-blue-600">
          <Plus className="w-4 h-4 ml-2" />
          جدولة تقرير
        </Button>
      </div>

      {/* Scheduled Reports List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {schedules.map((schedule) => (
          <motion.div
            key={schedule.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">
                    {reportTypes.find(r => r.value === schedule.report_type)?.label}
                  </h4>
                  <Badge className="bg-green-100 text-green-700">
                    {schedule.status === 'active' ? 'نشط' : 'متوقف'}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-600">
                      {frequencies.find(f => f.value === schedule.frequency)?.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-600">{schedule.recipients}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-600">
                      الإرسال التالي: {new Date(schedule.next_send).toLocaleDateString('ar-SA')}
                    </span>
                  </div>
                </div>

                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full"
                  onClick={() => sendReportNow(schedule)}
                >
                  <Mail className="w-4 h-4 ml-2" />
                  إرسال الآن
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Create Schedule Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>جدولة تقرير جديد</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>نوع التقرير</Label>
              <Select value={formData.report_type} onValueChange={(val) => setFormData({...formData, report_type: val})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {reportTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>التكرار</Label>
              <Select value={formData.frequency} onValueChange={(val) => setFormData({...formData, frequency: val})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {frequencies.map(freq => (
                    <SelectItem key={freq.value} value={freq.value}>
                      {freq.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>المستلمون (البريد الإلكتروني)</Label>
              <Input
                type="email"
                value={formData.recipients}
                onChange={(e) => setFormData({...formData, recipients: e.target.value})}
                placeholder="email@example.com"
              />
            </div>

            <div>
              <Label>تاريخ الإرسال الأول</Label>
              <Input
                type="date"
                value={formData.next_send}
                onChange={(e) => setFormData({...formData, next_send: e.target.value})}
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowForm(false)}>
                إلغاء
              </Button>
              <Button onClick={createSchedule}>
                جدولة التقرير
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}