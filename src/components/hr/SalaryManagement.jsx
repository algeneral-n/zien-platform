import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Plus, Eye, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SalaryManagement({ companyId, employees }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [selectedEmployee, setSelectedEmployee] = useState("");
  
  const [formData, setFormData] = useState({
    basic_salary: 0,
    allowances: 0,
    bonuses: 0,
    overtime_pay: 0,
    deductions: 0
  });

  const queryClient = useQueryClient();

  const { data: salaries } = useQuery({
    queryKey: ['salaries', companyId, selectedMonth],
    queryFn: () => base44.entities.Salary.filter({ 
      company_id: companyId,
      month: selectedMonth
    }),
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Salary.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salaries'] });
      setDialogOpen(false);
      resetForm();
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const employee = employees.find(e => e.id === selectedEmployee);
    if (!employee) return;

    const netSalary = formData.basic_salary + formData.allowances + formData.bonuses + formData.overtime_pay - formData.deductions;

    createMutation.mutate({
      company_id: companyId,
      employee_id: employee.id,
      employee_name: employee.full_name,
      month: selectedMonth,
      ...formData,
      net_salary: netSalary,
      currency: employee.currency || "AED",
      status: "معلق"
    });
  };

  const resetForm = () => {
    setFormData({
      basic_salary: 0,
      allowances: 0,
      bonuses: 0,
      overtime_pay: 0,
      deductions: 0
    });
    setSelectedEmployee("");
  };

  return (
    <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-2xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-green-600" />
            إدارة الرواتب
          </CardTitle>
          <div className="flex items-center gap-3">
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="border rounded-lg px-3 py-2"
            />
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-green-600 to-emerald-600">
                  <Plus className="w-4 h-4 ml-2" />
                  إصدار راتب
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>إصدار راتب جديد</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                  <div>
                    <Label>الموظف *</Label>
                    <select
                      value={selectedEmployee}
                      onChange={(e) => {
                        setSelectedEmployee(e.target.value);
                        const emp = employees.find(emp => emp.id === e.target.value);
                        if (emp) {
                          setFormData({ ...formData, basic_salary: emp.salary || 0 });
                        }
                      }}
                      required
                      className="w-full mt-1 border rounded-lg px-3 py-2"
                    >
                      <option value="">اختر موظف</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>
                          {emp.full_name} - {emp.position}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>الراتب الأساسي</Label>
                      <Input
                        type="number"
                        value={formData.basic_salary}
                        onChange={(e) => setFormData({ ...formData, basic_salary: parseFloat(e.target.value) || 0 })}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>البدلات</Label>
                      <Input
                        type="number"
                        value={formData.allowances}
                        onChange={(e) => setFormData({ ...formData, allowances: parseFloat(e.target.value) || 0 })}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>المكافآت</Label>
                      <Input
                        type="number"
                        value={formData.bonuses}
                        onChange={(e) => setFormData({ ...formData, bonuses: parseFloat(e.target.value) || 0 })}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>الخصومات</Label>
                      <Input
                        type="number"
                        value={formData.deductions}
                        onChange={(e) => setFormData({ ...formData, deductions: parseFloat(e.target.value) || 0 })}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span>صافي الراتب:</span>
                      <span className="text-green-600">
                        {(formData.basic_salary + formData.allowances + formData.bonuses + formData.overtime_pay - formData.deductions).toLocaleString()} AED
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button type="submit" className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600">
                      إصدار الراتب
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="flex-1">
                      إلغاء
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <AnimatePresence>
            {salaries.map((salary, index) => (
              <motion.div
                key={salary.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border-2 border-green-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-lg">{salary.employee_name}</p>
                    <p className="text-sm text-gray-600">الشهر: {salary.month}</p>
                  </div>
                  <div className="text-left">
                    <p className="text-2xl font-bold text-green-600">
                      {salary.net_salary?.toLocaleString()} {salary.currency}
                    </p>
                    <Badge className={
                      salary.status === "مدفوع" ? "bg-green-500 text-white" :
                      salary.status === "متأخر" ? "bg-red-500 text-white" :
                      "bg-yellow-500 text-white"
                    }>
                      {salary.status}
                    </Badge>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
}