import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Calculator, AlertCircle, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function TaxManagement({ companyId, invoices, expenses }) {
  const { data: taxReturns } = useQuery({
    queryKey: ['tax_returns', companyId],
    queryFn: () => base44.entities.TaxReturn.filter({ company_id: companyId }, '-period_end'),
    initialData: []
  });

  const calculateVATMutation = useMutation({
    mutationFn: async () => {
      const now = new Date();
      const lastQuarter = new Date();
      lastQuarter.setMonth(now.getMonth() - 3);

      const quarterInvoices = invoices.filter(inv => 
        inv.company_id === companyId && 
        new Date(inv.issue_date) >= lastQuarter
      );

      const totalSales = quarterInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
      const taxRate = 0.05; // 5% VAT
      const outputTax = totalSales * taxRate;

      const quarterExpenses = expenses.filter(exp => 
        exp.company_id === companyId && 
        new Date(exp.expense_date) >= lastQuarter
      );

      const totalPurchases = quarterExpenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
      const inputTax = totalPurchases * taxRate;

      const netTax = outputTax - inputTax;

      return await base44.entities.TaxReturn.create({
        company_id: companyId,
        tax_period: `Q${Math.ceil((now.getMonth() + 1) / 3)} ${now.getFullYear()}`,
        tax_type: "vat",
        period_start: lastQuarter.toISOString().split('T')[0],
        period_end: now.toISOString().split('T')[0],
        total_sales: totalSales,
        taxable_sales: totalSales,
        output_tax: outputTax,
        total_purchases: totalPurchases,
        input_tax: inputTax,
        net_tax: netTax,
        status: "draft"
      });
    },
    onSuccess: () => {
      toast.success("تم حساب ضريبة القيمة المضافة");
    }
  });

  const pendingReturns = taxReturns.filter(t => t.status === 'draft' || t.status === 'submitted');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5" />
          إدارة الضرائب
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          onClick={() => calculateVATMutation.mutate()}
          disabled={calculateVATMutation.isPending}
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-600"
        >
          <Calculator className="w-4 h-4 ml-2" />
          {calculateVATMutation.isPending ? 'جاري الحساب...' : 'حساب ضريبة القيمة المضافة'}
        </Button>

        {pendingReturns.length > 0 && (
          <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              <p className="font-bold text-orange-800">إقرارات ضريبية معلقة</p>
            </div>
            <p className="text-sm text-orange-700">{pendingReturns.length} إقرار يحتاج إلى تقديم</p>
          </div>
        )}

        {taxReturns.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">آخر الإقرارات</h4>
            {taxReturns.slice(0, 3).map(ret => (
              <div key={ret.id} className="p-3 bg-gray-50 rounded-lg flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{ret.tax_period}</p>
                  <p className="text-xs text-gray-600">صافي الضريبة: {ret.net_tax?.toLocaleString()} درهم</p>
                </div>
                <Badge className={
                  ret.status === 'paid' ? 'bg-green-100 text-green-800' :
                  ret.status === 'approved' ? 'bg-blue-100 text-blue-800' :
                  'bg-orange-100 text-orange-800'
                }>
                  {ret.status === 'paid' ? 'مدفوع' :
                   ret.status === 'approved' ? 'موافق عليه' :
                   ret.status === 'submitted' ? 'مقدم' : 'مسودة'}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}