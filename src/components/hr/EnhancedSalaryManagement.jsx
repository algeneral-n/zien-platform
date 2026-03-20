import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DollarSign, Download, Calculator, FileText, Plus } from "lucide-react";
import { toast } from "sonner";

export default function EnhancedSalaryManagement({ companyId, employees }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const queryClient = useQueryClient();

  const { data: salaries = [] } = useQuery({
    queryKey: ['salaries', companyId],
    queryFn: () => base44.entities.Salary.filter({ company_id: companyId }, '-month'),
    enabled: !!companyId
  });

  const [formData, setFormData] = useState({
    employee_id: "",
    month: "",
    basic_salary: 0,
    allowances: {
      housing: 0,
      transportation: 0,
      food: 0,
      travel: 0,
      accommodation: 0
    },
    bonuses: 0,
    overtime_pay: 0
  });

  const calculateSalaryMutation = useMutation({
    mutationFn: async (data) => {
      const employee = employees.find(e => e.id === data.employee_id);
      
      // حساب إجمالي البدلات
      const totalAllowances = Object.values(data.allowances).reduce((sum, val) => sum + val, 0);
      
      // حساب الراتب الإجمالي
      const grossSalary = data.basic_salary + totalAllowances + data.bonuses + data.overtime_pay;
      
      // حساب الضرائب والاستقطاعات
      const socialInsurance = grossSalary * 0.05; // 5% تأمينات اجتماعية
      const pension = grossSalary * 0.05; // 5% معاش
      const medicalInsurance = 500; // 500 درهم تأمين طبي
      
      const deductions = {
        tax: 0, // الإمارات لا يوجد ضريبة دخل
        social_insurance: socialInsurance,
        pension: pension,
        medical_insurance: medicalInsurance,
        advance_payment: 0,
        other: 0
      };
      
      const totalDeductions = Object.values(deductions).reduce((sum, val) => sum + val, 0);
      const netSalary = grossSalary - totalDeductions;

      return await base44.entities.Salary.create({
        company_id: companyId,
        employee_id: data.employee_id,
        employee_name: employee?.full_name || "",
        month: data.month,
        basic_salary: data.basic_salary,
        allowances: data.allowances,
        bonuses: data.bonuses,
        overtime_pay: data.overtime_pay,
        deductions: deductions,
        gross_salary: grossSalary,
        net_salary: netSalary,
        status: "معلق"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['salaries']);
      toast.success("تم حساب الراتب بنجاح");
      setDialogOpen(false);
      resetForm();
    }
  });

  const generatePayslipMutation = useMutation({
    mutationFn: async (salaryId) => {
      const salary = salaries.find(s => s.id === salaryId);
      
      // محاكاة إنشاء قسيمة راتب PDF
      const payslipUrl = `https://storage.zien.ae/payslips/${salaryId}.pdf`;
      
      await base44.entities.Salary.update(salaryId, {
        payslip_url: payslipUrl
      });
      
      return payslipUrl;
    },
    onSuccess: (url) => {
      queryClient.invalidateQueries(['salaries']);
      toast.success("تم إنشاء قسيمة الراتب");
      window.open(url, '_blank');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    calculateSalaryMutation.mutate(formData);
  };

  const resetForm = () => {
    setFormData({
      employee_id: "",
      month: "",
      basic_salary: 0,
      allowances: {
        housing: 0,
        transportation: 0,
        food: 0,
        travel: 0,
        accommodation: 0
      },
      bonuses: 0,
      overtime_pay: 0
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            إدارة الرواتب المتقدمة
          </CardTitle>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-green-600 to-emerald-600">
                <Plus className="w-4 h-4 ml-2" />
                احتساب راتب
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>احتساب راتب شهري</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>الموظف</Label>
                    <Select value={formData.employee_id} onValueChange={(v) => {
                      const emp = employees.find(e => e.id === v);
                      setFormData({ 
                        ...formData, 
                        employee_id: v,
                        basic_salary: emp?.salary || 0
                      });
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر موظف" />
                      </SelectTrigger>
                      <SelectContent>
                        {employees.map(emp => (
                          <SelectItem key={emp.id} value={emp.id}>{emp.full_name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>الشهر</Label>
                    <Input
                      type="month"
                      value={formData.month}
                      onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label>الراتب الأساسي</Label>
                  <Input
                    type="number"
                    value={formData.basic_salary}
                    onChange={(e) => setFormData({ ...formData, basic_salary: Number(e.target.value) })}
                    required
                  />
                </div>

                <div className="border rounded-lg p-4 bg-blue-50">
                  <h4 className="font-semibold mb-3">البدلات</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">بدل سكن</Label>
                      <Input
                        type="number"
                        value={formData.allowances.housing}
                        onChange={(e) => setFormData({
                          ...formData,
                          allowances: { ...formData.allowances, housing: Number(e.target.value) }
                        })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">بدل مواصلات</Label>
                      <Input
                        type="number"
                        value={formData.allowances.transportation}
                        onChange={(e) => setFormData({
                          ...formData,
                          allowances: { ...formData.allowances, transportation: Number(e.target.value) }
                        })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">بدل طعام</Label>
                      <Input
                        type="number"
                        value={formData.allowances.food}
                        onChange={(e) => setFormData({
                          ...formData,
                          allowances: { ...formData.allowances, food: Number(e.target.value) }
                        })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">بدل سفر</Label>
                      <Input
                        type="number"
                        value={formData.allowances.travel}
                        onChange={(e) => setFormData({
                          ...formData,
                          allowances: { ...formData.allowances, travel: Number(e.target.value) }
                        })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">بدل إقامة</Label>
                      <Input
                        type="number"
                        value={formData.allowances.accommodation}
                        onChange={(e) => setFormData({
                          ...formData,
                          allowances: { ...formData.allowances, accommodation: Number(e.target.value) }
                        })}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>المكافآت</Label>
                    <Input
                      type="number"
                      value={formData.bonuses}
                      onChange={(e) => setFormData({ ...formData, bonuses: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>أجر العمل الإضافي</Label>
                    <Input
                      type="number"
                      value={formData.overtime_pay}
                      onChange={(e) => setFormData({ ...formData, overtime_pay: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full bg-gradient-to-r from-green-600 to-emerald-600">
                  <Calculator className="w-4 h-4 ml-2" />
                  احتساب الراتب (مع الضرائب والاستقطاعات)
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {salaries.slice(0, 10).map(salary => (
              <div key={salary.id} className="p-4 bg-gray-50 rounded-lg hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-bold">{salary.employee_name}</h4>
                    <p className="text-sm text-gray-600">{salary.month}</p>
                  </div>
                  <Badge className={
                    salary.status === 'مدفوع' ? 'bg-green-600' :
                    salary.status === 'متأخر' ? 'bg-red-600' :
                    'bg-orange-600'
                  }>
                    {salary.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-3">
                  <div>
                    <p className="text-gray-600">الأساسي</p>
                    <p className="font-bold">{salary.basic_salary?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">البدلات</p>
                    <p className="font-bold text-green-600">
                      +{Object.values(salary.allowances || {}).reduce((s, v) => s + v, 0).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">الاستقطاعات</p>
                    <p className="font-bold text-red-600">
                      -{Object.values(salary.deductions || {}).reduce((s, v) => s + v, 0).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">الصافي</p>
                    <p className="font-bold text-blue-600">{salary.net_salary?.toLocaleString()}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => generatePayslipMutation.mutate(salary.id)}
                    disabled={generatePayslipMutation.isPending}
                  >
                    <Download className="w-3 h-3 ml-1" />
                    تحميل قسيمة
                  </Button>
                  {salary.payslip_url && (
                    <Button size="sm" variant="outline" asChild>
                      <a href={salary.payslip_url} target="_blank" rel="noopener noreferrer">
                        <FileText className="w-3 h-3 ml-1" />
                        عرض القسيمة
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}