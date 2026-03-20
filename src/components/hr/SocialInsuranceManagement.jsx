import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  FileText, 
  Download, 
  Upload, 
  Calendar,
  DollarSign,
  Users,
  CheckCircle,
  AlertCircle,
  Plus,
  History
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function SocialInsuranceManagement({ companyId }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const queryClient = useQueryClient();

  const { data: employees = [] } = useQuery({
    queryKey: ['employees', companyId],
    queryFn: () => base44.entities.Employee.filter({ company_id: companyId })
  });

  const { data: insuranceRecords = [] } = useQuery({
    queryKey: ['insurance', companyId],
    queryFn: () => base44.entities.SocialInsurance.filter({ company_id: companyId })
  });

  const createInsuranceMutation = useMutation({
    mutationFn: (data) => base44.entities.SocialInsurance.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['insurance']);
      toast.success("تم إنشاء سجل التأمين الاجتماعي");
      setDialogOpen(false);
    }
  });

  const generateReportMutation = useMutation({
    mutationFn: async (month) => {
      const monthRecords = insuranceRecords.filter(r => r.month === month);
      
      const reportData = {
        month,
        total_employees: monthRecords.length,
        total_employee_contributions: monthRecords.reduce((sum, r) => sum + (r.employee_contribution || 0), 0),
        total_employer_contributions: monthRecords.reduce((sum, r) => sum + (r.employer_contribution || 0), 0),
        total_contributions: monthRecords.reduce((sum, r) => sum + (r.total_contribution || 0), 0),
        records: monthRecords.map(r => ({
          employee_name: r.employee_name,
          social_insurance_number: r.social_insurance_number,
          basic_salary: r.basic_salary,
          employee_contribution: r.employee_contribution,
          employer_contribution: r.employer_contribution,
          total_contribution: r.total_contribution
        }))
      };

      // توليد ملف التقرير
      const reportContent = `
تقرير التأمين الاجتماعي - ${month}
=====================================

إجمالي الموظفين: ${reportData.total_employees}
إجمالي مساهمات الموظفين: ${reportData.total_employee_contributions.toFixed(2)} درهم
إجمالي مساهمات صاحب العمل: ${reportData.total_employer_contributions.toFixed(2)} درهم
الإجمالي الكلي: ${reportData.total_contributions.toFixed(2)} درهم

تفاصيل الموظفين:
${reportData.records.map((r, i) => `
${i + 1}. ${r.employee_name}
   رقم التأمين: ${r.social_insurance_number}
   الراتب الأساسي: ${r.basic_salary} درهم
   مساهمة الموظف (5%): ${r.employee_contribution} درهم
   مساهمة صاحب العمل (12.5%): ${r.employer_contribution} درهم
   الإجمالي: ${r.total_contribution} درهم
`).join('\n')}
      `;

      // رفع الملف
      const blob = new Blob([reportContent], { type: 'text/plain' });
      const file = new File([blob], `insurance_report_${month}.txt`, { type: 'text/plain' });
      
      const { file_url } = await base44.integrations.Core.UploadFile({ file });

      // تحديث السجلات بالتقرير
      for (const record of monthRecords) {
        await base44.entities.SocialInsurance.update(record.id, {
          report_submitted: true,
          report_file_url: file_url
        });
      }

      return { file_url, reportData };
    },
    onSuccess: ({ file_url }) => {
      queryClient.invalidateQueries(['insurance']);
      toast.success("تم إنشاء تقرير التأمين الاجتماعي");
      window.open(file_url, '_blank');
    }
  });

  const handleCreateInsurance = async (formData) => {
    const employee = employees.find(e => e.id === formData.employee_id);
    
    const employeeContribution = formData.basic_salary * (formData.contribution_percentage / 100);
    const employerContribution = formData.basic_salary * (formData.employer_percentage / 100);
    const totalContribution = employeeContribution + employerContribution;

    await createInsuranceMutation.mutateAsync({
      company_id: companyId,
      employee_id: formData.employee_id,
      employee_name: employee.full_name,
      social_insurance_number: formData.social_insurance_number,
      registration_date: formData.registration_date,
      basic_salary: formData.basic_salary,
      contribution_percentage: formData.contribution_percentage,
      employer_percentage: formData.employer_percentage,
      employee_contribution: employeeContribution,
      employer_contribution: employerContribution,
      total_contribution: totalContribution,
      month: formData.month,
      status: "active"
    });
  };

  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthlyRecords = insuranceRecords.filter(r => r.month === currentMonth);
  
  const stats = {
    totalEmployees: monthlyRecords.length,
    totalEmployeeContributions: monthlyRecords.reduce((sum, r) => sum + (r.employee_contribution || 0), 0),
    totalEmployerContributions: monthlyRecords.reduce((sum, r) => sum + (r.employer_contribution || 0), 0),
    totalContributions: monthlyRecords.reduce((sum, r) => sum + (r.total_contribution || 0), 0)
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-gray-900">إدارة التأمين الاجتماعي</h2>
            <p className="text-gray-600">تتبع وإدارة اشتراكات التأمين الاجتماعي</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button
            onClick={() => generateReportMutation.mutate(currentMonth)}
            className="bg-gradient-to-r from-green-500 to-emerald-600"
            disabled={generateReportMutation.isPending || monthlyRecords.length === 0}
          >
            <FileText className="w-4 h-4 ml-2" />
            {generateReportMutation.isPending ? "جاري الإنشاء..." : "إنشاء تقرير شهري"}
          </Button>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-500 to-indigo-600">
                <Plus className="w-4 h-4 ml-2" />
                إضافة سجل جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>إضافة سجل تأمين اجتماعي</DialogTitle>
              </DialogHeader>
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                handleCreateInsurance({
                  employee_id: formData.get('employee_id'),
                  social_insurance_number: formData.get('social_insurance_number'),
                  registration_date: formData.get('registration_date'),
                  basic_salary: parseFloat(formData.get('basic_salary')),
                  contribution_percentage: parseFloat(formData.get('contribution_percentage')),
                  employer_percentage: parseFloat(formData.get('employer_percentage')),
                  month: formData.get('month')
                });
              }} className="space-y-4">
                <div>
                  <Label>الموظف</Label>
                  <Select name="employee_id" required>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الموظف" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map(emp => (
                        <SelectItem key={emp.id} value={emp.id}>
                          {emp.full_name} - {emp.department}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>رقم التأمين الاجتماعي</Label>
                  <Input name="social_insurance_number" required />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>تاريخ التسجيل</Label>
                    <Input name="registration_date" type="date" required />
                  </div>
                  <div>
                    <Label>الشهر</Label>
                    <Input name="month" type="month" defaultValue={currentMonth} required />
                  </div>
                </div>

                <div>
                  <Label>الراتب الأساسي (درهم)</Label>
                  <Input name="basic_salary" type="number" step="0.01" required />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>نسبة اشتراك الموظف (%)</Label>
                    <Input name="contribution_percentage" type="number" step="0.01" defaultValue="5" required />
                  </div>
                  <div>
                    <Label>نسبة اشتراك صاحب العمل (%)</Label>
                    <Input name="employer_percentage" type="number" step="0.01" defaultValue="12.5" required />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    إلغاء
                  </Button>
                  <Button type="submit">
                    حفظ
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">إجمالي الموظفين</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Users className="w-8 h-8 text-blue-500" />
              <span className="text-3xl font-bold">{stats.totalEmployees}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">مساهمات الموظفين (5%)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <DollarSign className="w-8 h-8 text-green-500" />
              <span className="text-2xl font-bold">{stats.totalEmployeeContributions.toFixed(2)}</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">درهم</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">مساهمات صاحب العمل (12.5%)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <DollarSign className="w-8 h-8 text-orange-500" />
              <span className="text-2xl font-bold">{stats.totalEmployerContributions.toFixed(2)}</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">درهم</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">الإجمالي الكلي</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <DollarSign className="w-8 h-8 text-purple-500" />
              <span className="text-2xl font-bold">{stats.totalContributions.toFixed(2)}</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">درهم</p>
          </CardContent>
        </Card>
      </div>

      {/* Records Table */}
      <Card>
        <CardHeader>
          <CardTitle>سجلات التأمين - {currentMonth}</CardTitle>
        </CardHeader>
        <CardContent>
          {monthlyRecords.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              لا توجد سجلات لهذا الشهر
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-3 font-semibold">الموظف</th>
                    <th className="text-right p-3 font-semibold">رقم التأمين</th>
                    <th className="text-right p-3 font-semibold">الراتب الأساسي</th>
                    <th className="text-right p-3 font-semibold">مساهمة الموظف</th>
                    <th className="text-right p-3 font-semibold">مساهمة صاحب العمل</th>
                    <th className="text-right p-3 font-semibold">الإجمالي</th>
                    <th className="text-right p-3 font-semibold">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyRecords.map((record) => (
                    <tr key={record.id} className="border-b hover:bg-gray-50">
                      <td className="p-3">{record.employee_name}</td>
                      <td className="p-3">{record.social_insurance_number}</td>
                      <td className="p-3">{record.basic_salary?.toFixed(2)} درهم</td>
                      <td className="p-3 text-green-600 font-semibold">
                        {record.employee_contribution?.toFixed(2)} درهم
                      </td>
                      <td className="p-3 text-orange-600 font-semibold">
                        {record.employer_contribution?.toFixed(2)} درهم
                      </td>
                      <td className="p-3 font-bold">
                        {record.total_contribution?.toFixed(2)} درهم
                      </td>
                      <td className="p-3">
                        <Badge className={
                          record.status === "active" ? "bg-green-500" :
                          record.status === "suspended" ? "bg-yellow-500" :
                          "bg-red-500"
                        }>
                          {record.status === "active" ? "نشط" :
                           record.status === "suspended" ? "معلق" : "منتهي"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}