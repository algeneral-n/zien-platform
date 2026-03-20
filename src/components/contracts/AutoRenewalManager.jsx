import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Repeat, Calendar, DollarSign, FileText, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function AutoRenewalManager({ contract }) {
  const [renewalSettings, setRenewalSettings] = useState({
    auto_renew: contract?.auto_renew || false,
    renewal_duration_months: 12,
    auto_generate_invoice: true,
    notify_days_before: 30,
    price_increase_percentage: 0
  });

  const queryClient = useQueryClient();

  const updateRenewalMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.Contract.update(contract.id, {
        auto_renew: renewalSettings.auto_renew,
        renewal_terms: JSON.stringify(renewalSettings)
      });

      // Schedule renewal if enabled
      if (renewalSettings.auto_renew) {
        const renewalDate = new Date(contract.end_date);
        renewalDate.setDate(renewalDate.getDate() - renewalSettings.notify_days_before);

        await base44.asServiceRole.entities.ContractRenewal.create({
          contract_id: contract.id,
          scheduled_date: renewalDate.toISOString(),
          renewal_duration_months: renewalSettings.renewal_duration_months,
          new_value: contract.contract_value * (1 + renewalSettings.price_increase_percentage / 100),
          auto_generate_invoice: renewalSettings.auto_generate_invoice,
          status: 'scheduled'
        });

        // Auto-create invoice if enabled
        if (renewalSettings.auto_generate_invoice) {
          const newEndDate = new Date(contract.end_date);
          newEndDate.setMonth(newEndDate.getMonth() + renewalSettings.renewal_duration_months);

          await base44.asServiceRole.entities.Invoice.create({
            company_id: contract.company_id,
            invoice_number: `INV-RNW-${Date.now()}`,
            client_name: contract.client_name,
            client_email: contract.client_email,
            issue_date: contract.end_date,
            due_date: newEndDate.toISOString().split('T')[0],
            items: [{
              description: `تجديد عقد: ${contract.title}`,
              quantity: 1,
              unit_price: contract.contract_value * (1 + renewalSettings.price_increase_percentage / 100),
              total: contract.contract_value * (1 + renewalSettings.price_increase_percentage / 100)
            }],
            subtotal: contract.contract_value * (1 + renewalSettings.price_increase_percentage / 100),
            tax_rate: 5,
            tax_amount: (contract.contract_value * (1 + renewalSettings.price_increase_percentage / 100)) * 0.05,
            total_amount: (contract.contract_value * (1 + renewalSettings.price_increase_percentage / 100)) * 1.05,
            currency: contract.currency,
            status: 'مسودة',
            notes: `فاتورة تجديد تلقائية للعقد ${contract.contract_number}`
          });
        }
      }

      return contract;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      toast.success('تم تحديث إعدادات التجديد');
    },
    onError: () => {
      toast.error('فشل تحديث الإعدادات');
    }
  });

  return (
    <Card className="border-2 border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Repeat className="w-6 h-6 text-purple-600" />
          إعدادات التجديد التلقائي
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Auto Renew Toggle */}
        <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
          <div>
            <p className="font-semibold text-gray-900">تفعيل التجديد التلقائي</p>
            <p className="text-sm text-gray-600">سيتم تجديد العقد تلقائياً قبل انتهائه</p>
          </div>
          <Switch
            checked={renewalSettings.auto_renew}
            onCheckedChange={(checked) => 
              setRenewalSettings({ ...renewalSettings, auto_renew: checked })
            }
          />
        </div>

        {renewalSettings.auto_renew && (
          <div className="space-y-4">
            {/* Renewal Duration */}
            <div>
              <Label>مدة التجديد (بالأشهر)</Label>
              <Input
                type="number"
                value={renewalSettings.renewal_duration_months}
                onChange={(e) => setRenewalSettings({ 
                  ...renewalSettings, 
                  renewal_duration_months: parseInt(e.target.value) || 12 
                })}
                className="mt-1"
              />
            </div>

            {/* Notification Days */}
            <div>
              <Label>التنبيه قبل الانتهاء بـ (يوم)</Label>
              <Input
                type="number"
                value={renewalSettings.notify_days_before}
                onChange={(e) => setRenewalSettings({ 
                  ...renewalSettings, 
                  notify_days_before: parseInt(e.target.value) || 30 
                })}
                className="mt-1"
              />
            </div>

            {/* Price Increase */}
            <div>
              <Label>نسبة زيادة السعر (%)</Label>
              <Input
                type="number"
                value={renewalSettings.price_increase_percentage}
                onChange={(e) => setRenewalSettings({ 
                  ...renewalSettings, 
                  price_increase_percentage: parseFloat(e.target.value) || 0 
                })}
                className="mt-1"
              />
              {renewalSettings.price_increase_percentage > 0 && (
                <p className="text-sm text-gray-600 mt-1">
                  القيمة الجديدة: {(contract.contract_value * (1 + renewalSettings.price_increase_percentage / 100)).toLocaleString()} {contract.currency}
                </p>
              )}
            </div>

            {/* Auto Generate Invoice */}
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <p className="font-semibold text-gray-900">إنشاء فاتورة تلقائياً</p>
                <p className="text-sm text-gray-600">سيتم إنشاء فاتورة للتجديد تلقائياً</p>
              </div>
              <Switch
                checked={renewalSettings.auto_generate_invoice}
                onCheckedChange={(checked) => 
                  setRenewalSettings({ ...renewalSettings, auto_generate_invoice: checked })
                }
              />
            </div>

            {/* Preview */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-bold text-green-900 mb-3 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                ملخص التجديد التلقائي
              </h4>
              <div className="space-y-2 text-sm text-green-800">
                <p>• التجديد لمدة: {renewalSettings.renewal_duration_months} شهر</p>
                <p>• التنبيه قبل: {renewalSettings.notify_days_before} يوم</p>
                <p>• القيمة الجديدة: {(contract.contract_value * (1 + renewalSettings.price_increase_percentage / 100)).toLocaleString()} {contract.currency}</p>
                <p>• {renewalSettings.auto_generate_invoice ? '✓' : '✗'} إنشاء فاتورة تلقائية</p>
              </div>
            </div>
          </div>
        )}

        <Button
          onClick={() => updateRenewalMutation.mutate()}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500"
        >
          <Repeat className="w-5 h-5 ml-2" />
          حفظ الإعدادات
        </Button>
      </CardContent>
    </Card>
  );
}