import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, Shield, Calendar, DollarSign } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function PayslipsView({ employee }) {
  const [downloading, setDownloading] = useState(null);

  const { data: salaries = [] } = useQuery({
    queryKey: ['salaries', employee.id],
    queryFn: () => base44.entities.Salary.filter({ 
      company_id: employee.company_id,
      employee_id: employee.id 
    })
  });

  const { data: insuranceRecords = [] } = useQuery({
    queryKey: ['insurance', employee.id],
    queryFn: () => base44.entities.SocialInsurance.filter({ 
      company_id: employee.company_id,
      employee_id: employee.id 
    })
  });

  const downloadPayslip = async (salary) => {
    setDownloading(salary.id);
    try {
      const payslipContent = `
قسيمة راتب - ${salary.month}
==================================

الموظف: ${employee.full_name}
القسم: ${employee.department}
المسمى الوظيفي: ${employee.position}
رقم الموظف: ${employee.employee_number || 'N/A'}

تفاصيل الراتب:
----------------------------------
الراتب الأساسي: ${salary.basic_salary} ${salary.currency}

البدلات:
${salary.allowances ? Object.entries(salary.allowances).map(([key, value]) => 
  `  - ${key}: ${value} ${salary.currency}`).join('\n') : 'لا توجد بدلات'}

المكافآت: ${salary.bonuses || 0} ${salary.currency}
العمل الإضافي: ${salary.overtime_pay || 0} ${salary.currency}

إجمالي الراتب: ${salary.gross_salary} ${salary.currency}

الاستقطاعات:
${salary.deductions ? Object.entries(salary.deductions).map(([key, value]) => 
  `  - ${key}: ${value} ${salary.currency}`).join('\n') : 'لا توجد استقطاعات'}

صافي الراتب: ${salary.net_salary} ${salary.currency}

طريقة الدفع: ${salary.payment_method}
تاريخ الدفع: ${salary.payment_date ? new Date(salary.payment_date).toLocaleDateString('ar') : 'لم يحدد'}
الحالة: ${salary.status}

----------------------------------
تم إنشاء هذه القسيمة بواسطة نظام ZIEN
${new Date().toLocaleDateString('ar')}
      `;

      const blob = new Blob([payslipContent], { type: 'text/plain;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payslip_${salary.month}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

      toast.success("تم تنزيل قسيمة الراتب");
    } catch (error) {
      console.error("Error downloading payslip:", error);
      toast.error("خطأ في تنزيل قسيمة الراتب");
    } finally {
      setDownloading(null);
    }
  };

  const downloadInsuranceReport = async (record) => {
    if (record.report_file_url) {
      window.open(record.report_file_url, '_blank');
      toast.success("تم فتح تقرير التأمين");
    } else {
      toast.error("لا يوجد تقرير متاح");
    }
  };

  return (
    <div className="space-y-6">
      {/* Payslips Section */}
      <div>
        <h3 className="text-2xl font-black text-gray-900 mb-4 flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-500" />
          قسائم الرواتب
        </h3>

        {salaries.length === 0 ? (
          <Card className="bg-gray-50">
            <CardContent className="p-8 text-center text-gray-500">
              لا توجد قسائم رواتب متاحة
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {salaries.sort((a, b) => b.month.localeCompare(a.month)).map((salary, idx) => (
              <motion.div
                key={salary.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-blue-500" />
                        <CardTitle className="text-lg">{salary.month}</CardTitle>
                      </div>
                      <Badge className={`
                        ${salary.status === "مدفوع" ? "bg-green-500" :
                          salary.status === "معلق" ? "bg-yellow-500" :
                          "bg-red-500"}
                        text-white
                      `}>
                        {salary.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                      <span className="text-sm font-semibold text-gray-700">صافي الراتب</span>
                      <span className="text-xl font-black text-green-600">
                        {salary.net_salary?.toLocaleString()} {salary.currency}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="p-2 bg-gray-50 rounded">
                        <p className="text-gray-600">الراتب الأساسي</p>
                        <p className="font-bold">{salary.basic_salary?.toLocaleString()}</p>
                      </div>
                      <div className="p-2 bg-gray-50 rounded">
                        <p className="text-gray-600">الاستقطاعات</p>
                        <p className="font-bold text-red-600">
                          {salary.deductions ? Object.values(salary.deductions).reduce((sum, d) => sum + (d || 0), 0).toLocaleString() : 0}
                        </p>
                      </div>
                    </div>

                    <Button
                      onClick={() => downloadPayslip(salary)}
                      disabled={downloading === salary.id}
                      className="w-full bg-gradient-to-r from-blue-500 to-indigo-600"
                    >
                      <Download className="w-4 h-4 ml-2" />
                      {downloading === salary.id ? "جاري التنزيل..." : "تنزيل القسيمة"}
                    </Button>

                    {salary.payslip_url && (
                      <Button
                        variant="outline"
                        onClick={() => window.open(salary.payslip_url, '_blank')}
                        className="w-full"
                      >
                        <FileText className="w-4 h-4 ml-2" />
                        عرض القسيمة الرسمية
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Insurance Reports Section */}
      <div>
        <h3 className="text-2xl font-black text-gray-900 mb-4 flex items-center gap-2">
          <Shield className="w-6 h-6 text-purple-500" />
          تقارير التأمين الاجتماعي
        </h3>

        {insuranceRecords.length === 0 ? (
          <Card className="bg-gray-50">
            <CardContent className="p-8 text-center text-gray-500">
              لا توجد تقارير تأمين متاحة
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insuranceRecords.sort((a, b) => b.month.localeCompare(a.month)).map((record, idx) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-purple-500" />
                        <CardTitle className="text-lg">{record.month}</CardTitle>
                      </div>
                      <Badge className={`
                        ${record.status === "active" ? "bg-green-500" :
                          record.status === "suspended" ? "bg-yellow-500" :
                          "bg-red-500"}
                        text-white
                      `}>
                        {record.status === "active" ? "نشط" :
                         record.status === "suspended" ? "معلق" : "منتهي"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between p-2 bg-blue-50 rounded">
                        <span className="text-gray-600">رقم التأمين</span>
                        <span className="font-bold">{record.social_insurance_number}</span>
                      </div>
                      <div className="flex justify-between p-2 bg-green-50 rounded">
                        <span className="text-gray-600">مساهمتك (5%)</span>
                        <span className="font-bold text-green-600">
                          {record.employee_contribution?.toLocaleString()} درهم
                        </span>
                      </div>
                      <div className="flex justify-between p-2 bg-orange-50 rounded">
                        <span className="text-gray-600">مساهمة الشركة (12.5%)</span>
                        <span className="font-bold text-orange-600">
                          {record.employer_contribution?.toLocaleString()} درهم
                        </span>
                      </div>
                      <div className="flex justify-between p-2 bg-purple-50 rounded">
                        <span className="text-gray-600">الإجمالي</span>
                        <span className="font-bold text-purple-600">
                          {record.total_contribution?.toLocaleString()} درهم
                        </span>
                      </div>
                    </div>

                    {record.report_file_url && (
                      <Button
                        onClick={() => downloadInsuranceReport(record)}
                        className="w-full bg-gradient-to-r from-purple-500 to-pink-600"
                      >
                        <Download className="w-4 h-4 ml-2" />
                        تنزيل تقرير التأمين
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}