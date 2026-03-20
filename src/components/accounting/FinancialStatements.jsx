import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Download, TrendingUp, DollarSign } from "lucide-react";
import { toast } from "sonner";

export default function FinancialStatements({ companyId, invoices, payments, expenses }) {
  const [statementType, setStatementType] = useState("income_statement");
  const [period, setPeriod] = useState("monthly");

  const generateStatementMutation = useMutation({
    mutationFn: async (type) => {
      const now = new Date();
      let startDate = new Date();
      
      if (period === 'monthly') startDate.setMonth(now.getMonth() - 1);
      else if (period === 'quarterly') startDate.setMonth(now.getMonth() - 3);
      else if (period === 'yearly') startDate.setFullYear(now.getFullYear() - 1);

      const periodInvoices = invoices.filter(inv => 
        inv.company_id === companyId && 
        new Date(inv.issue_date) >= startDate
      );

      const periodExpenses = expenses.filter(exp => 
        exp.company_id === companyId && 
        new Date(exp.expense_date) >= startDate
      );

      const revenue = periodInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
      const totalExpenses = periodExpenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
      const netIncome = revenue - totalExpenses;

      const statementData = {
        company_id: companyId,
        statement_type: type,
        period_start: startDate.toISOString().split('T')[0],
        period_end: now.toISOString().split('T')[0],
        fiscal_year: now.getFullYear().toString(),
        data: {
          revenue,
          operating_expenses: totalExpenses,
          net_income: netIncome,
          gross_profit: revenue * 0.6
        }
      };

      return await base44.entities.FinancialStatement.create(statementData);
    },
    onSuccess: () => {
      toast.success("تم إنشاء القائمة المالية بنجاح");
    }
  });

  const handleDownload = () => {
    generateStatementMutation.mutate(statementType);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          القوائم المالية
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-2 block">نوع القائمة</label>
            <Select value={statementType} onValueChange={setStatementType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income_statement">قائمة الدخل</SelectItem>
                <SelectItem value="balance_sheet">الميزانية العمومية</SelectItem>
                <SelectItem value="cash_flow">قائمة التدفقات النقدية</SelectItem>
                <SelectItem value="trial_balance">ميزان المراجعة</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">الفترة</label>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">شهري</SelectItem>
                <SelectItem value="quarterly">ربع سنوي</SelectItem>
                <SelectItem value="yearly">سنوي</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          onClick={handleDownload}
          disabled={generateStatementMutation.isPending}
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-600"
        >
          <Download className="w-4 h-4 ml-2" />
          {generateStatementMutation.isPending ? 'جاري الإنشاء...' : 'إنشاء وتحميل القائمة'}
        </Button>
      </CardContent>
    </Card>
  );
}