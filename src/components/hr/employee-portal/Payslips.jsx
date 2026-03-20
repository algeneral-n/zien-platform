import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Download, Eye, Calendar } from "lucide-react";
import { motion } from "framer-motion";

export default function Payslips({ employee, salaries }) {
  const [selectedPayslip, setSelectedPayslip] = useState(null);

  const generatePayslipPDF = (salary) => {
    // In real app, this would generate an actual PDF
    alert(`تحميل كشف راتب ${salary.payment_date}`);
  };

  const avgSalary = salaries.length > 0
    ? salaries.reduce((sum, s) => sum + (s.net_salary || 0), 0) / salaries.length
    : 0;

  const totalEarned = salaries
    .filter(s => s.status === 'مدفوع')
    .reduce((sum, s) => sum + (s.net_salary || 0), 0);

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
          <CardContent className="p-6 text-center">
            <p className="text-sm opacity-90 mb-1">الراتب الحالي</p>
            <p className="text-3xl font-bold">{(employee.salary || 0).toLocaleString()}</p>
            <p className="text-xs opacity-80">AED/شهر</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
          <CardContent className="p-6 text-center">
            <p className="text-sm opacity-90 mb-1">المتوسط</p>
            <p className="text-3xl font-bold">{avgSalary.toLocaleString()}</p>
            <p className="text-xs opacity-80">AED</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
          <CardContent className="p-6 text-center">
            <p className="text-sm opacity-90 mb-1">الإجمالي المدفوع</p>
            <p className="text-3xl font-bold">{(totalEarned / 1000).toFixed(0)}K</p>
            <p className="text-xs opacity-80">AED</p>
          </CardContent>
        </Card>
      </div>

      {/* Payslips List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">كشوف الرواتب</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {salaries.length === 0 ? (
            <p className="text-center text-gray-500 py-8">لا توجد كشوف رواتب</p>
          ) : (
            salaries.map((salary, idx) => (
              <motion.div
                key={salary.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {new Date(salary.payment_date).toLocaleDateString('ar-SA', { 
                          month: 'long', 
                          year: 'numeric' 
                        })}
                      </h4>
                      <p className="text-sm text-gray-600">
                        <Calendar className="w-3 h-3 inline ml-1" />
                        {new Date(salary.payment_date).toLocaleDateString('ar-SA')}
                      </p>
                    </div>
                  </div>
                  <Badge className={
                    salary.status === 'مدفوع' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }>
                    {salary.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-3">
                  <div>
                    <p className="text-xs text-gray-600">الراتب الأساسي</p>
                    <p className="font-bold text-gray-900">{(salary.gross_salary || 0).toLocaleString()} AED</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">الخصومات</p>
                    <p className="font-bold text-red-600">-{(salary.deductions || 0).toLocaleString()} AED</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">الصافي</p>
                    <p className="font-bold text-green-600">{(salary.net_salary || 0).toLocaleString()} AED</p>
                  </div>
                </div>

                {(salary.overtime_pay || salary.bonuses) && (
                  <div className="flex gap-4 mb-3 text-xs">
                    {salary.overtime_pay > 0 && (
                      <div className="flex items-center gap-1 text-blue-600">
                        <span>⏰ إضافي:</span>
                        <span className="font-bold">+{salary.overtime_pay} AED</span>
                      </div>
                    )}
                    {salary.bonuses > 0 && (
                      <div className="flex items-center gap-1 text-purple-600">
                        <span>🎁 مكافآت:</span>
                        <span className="font-bold">+{salary.bonuses} AED</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedPayslip(salary)}
                    className="flex-1"
                  >
                    <Eye className="w-4 h-4 ml-2" />
                    عرض التفاصيل
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => generatePayslipPDF(salary)}
                    className="flex-1"
                  >
                    <Download className="w-4 h-4 ml-2" />
                    تحميل PDF
                  </Button>
                </div>
              </motion.div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}