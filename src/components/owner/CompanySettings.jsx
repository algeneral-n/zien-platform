import React, { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { 
  Settings, Building2, Globe, Mail, Phone, MapPin,
  CreditCard, Shield, Bell, Save, Upload
} from "lucide-react";
import { toast } from "sonner";

export default function CompanySettings({ company, language = 'ar', onUpdate }) {
  const [formData, setFormData] = useState({
    name: '',
    name_en: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: 'UAE',
    currency: 'AED',
    tax_number: '',
    trade_license: '',
    website: '',
    notes: ''
  });

  const [notifications, setNotifications] = useState({
    email_invoices: true,
    email_payments: true,
    email_contracts: true,
    push_notifications: true,
    weekly_reports: false
  });

  const isRTL = language === 'ar';

  useEffect(() => {
    if (company) {
      setFormData({
        name: company.name || '',
        name_en: company.name_en || '',
        email: company.email || '',
        phone: company.phone || '',
        address: company.address || '',
        city: company.city || '',
        country: company.country || 'UAE',
        currency: company.currency || 'AED',
        tax_number: company.tax_number || '',
        trade_license: company.trade_license || '',
        website: company.website || '',
        notes: company.notes || ''
      });
    }
  }, [company]);

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      return base44.entities.Company.update(company.id, data);
    },
    onSuccess: () => {
      toast.success(isRTL ? 'تم حفظ الإعدادات بنجاح' : 'Settings saved successfully');
      if (onUpdate) onUpdate();
    },
    onError: () => {
      toast.error(isRTL ? 'فشل في حفظ الإعدادات' : 'Failed to save settings');
    }
  });

  const handleSave = () => {
    updateMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-cyan-400" />
          {isRTL ? 'إعدادات الشركة' : 'Company Settings'}
        </h2>
        <Button onClick={handleSave} className="bg-gradient-to-r from-cyan-500 to-blue-600" disabled={updateMutation.isPending}>
          <Save className="w-4 h-4 mr-2" />
          {updateMutation.isPending ? (isRTL ? 'جاري الحفظ...' : 'Saving...') : (isRTL ? 'حفظ التغييرات' : 'Save Changes')}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Basic Info */}
        <Card className="bg-gray-800/50 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-cyan-400" />
              {isRTL ? 'المعلومات الأساسية' : 'Basic Information'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-gray-400">{isRTL ? 'اسم الشركة (عربي)' : 'Company Name (Arabic)'}</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1 bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div>
              <Label className="text-gray-400">{isRTL ? 'اسم الشركة (إنجليزي)' : 'Company Name (English)'}</Label>
              <Input
                value={formData.name_en}
                onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                className="mt-1 bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-400">{isRTL ? 'البريد الإلكتروني' : 'Email'}</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1 bg-gray-700 border-gray-600 text-white"
                />
              </div>
              <div>
                <Label className="text-gray-400">{isRTL ? 'الهاتف' : 'Phone'}</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="mt-1 bg-gray-700 border-gray-600 text-white"
                />
              </div>
            </div>
            <div>
              <Label className="text-gray-400">{isRTL ? 'الموقع الإلكتروني' : 'Website'}</Label>
              <Input
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                className="mt-1 bg-gray-700 border-gray-600 text-white"
                placeholder="https://example.com"
              />
            </div>
          </CardContent>
        </Card>

        {/* Address */}
        <Card className="bg-gray-800/50 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-cyan-400" />
              {isRTL ? 'العنوان' : 'Address'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-gray-400">{isRTL ? 'العنوان' : 'Address'}</Label>
              <Textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="mt-1 bg-gray-700 border-gray-600 text-white"
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-400">{isRTL ? 'المدينة' : 'City'}</Label>
                <Input
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="mt-1 bg-gray-700 border-gray-600 text-white"
                />
              </div>
              <div>
                <Label className="text-gray-400">{isRTL ? 'الدولة' : 'Country'}</Label>
                <Select value={formData.country} onValueChange={(value) => setFormData({ ...formData, country: value })}>
                  <SelectTrigger className="mt-1 bg-gray-700 border-gray-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UAE">UAE</SelectItem>
                    <SelectItem value="KSA">Saudi Arabia</SelectItem>
                    <SelectItem value="Kuwait">Kuwait</SelectItem>
                    <SelectItem value="Qatar">Qatar</SelectItem>
                    <SelectItem value="Bahrain">Bahrain</SelectItem>
                    <SelectItem value="Oman">Oman</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Financial */}
        <Card className="bg-gray-800/50 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-cyan-400" />
              {isRTL ? 'المعلومات المالية' : 'Financial Information'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-gray-400">{isRTL ? 'الرقم الضريبي' : 'Tax Number'}</Label>
              <Input
                value={formData.tax_number}
                onChange={(e) => setFormData({ ...formData, tax_number: e.target.value })}
                className="mt-1 bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div>
              <Label className="text-gray-400">{isRTL ? 'رقم الرخصة التجارية' : 'Trade License'}</Label>
              <Input
                value={formData.trade_license}
                onChange={(e) => setFormData({ ...formData, trade_license: e.target.value })}
                className="mt-1 bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div>
              <Label className="text-gray-400">{isRTL ? 'العملة' : 'Currency'}</Label>
              <Select value={formData.currency} onValueChange={(value) => setFormData({ ...formData, currency: value })}>
                <SelectTrigger className="mt-1 bg-gray-700 border-gray-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AED">AED - درهم إماراتي</SelectItem>
                  <SelectItem value="SAR">SAR - ريال سعودي</SelectItem>
                  <SelectItem value="USD">USD - دولار أمريكي</SelectItem>
                  <SelectItem value="EUR">EUR - يورو</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="bg-gray-800/50 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Bell className="w-5 h-5 text-cyan-400" />
              {isRTL ? 'الإشعارات' : 'Notifications'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white">{isRTL ? 'إشعارات الفواتير' : 'Invoice Notifications'}</p>
                <p className="text-gray-400 text-xs">{isRTL ? 'استلام بريد عند إنشاء فاتورة' : 'Receive email on invoice creation'}</p>
              </div>
              <Switch
                checked={notifications.email_invoices}
                onCheckedChange={(checked) => setNotifications({ ...notifications, email_invoices: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white">{isRTL ? 'إشعارات المدفوعات' : 'Payment Notifications'}</p>
                <p className="text-gray-400 text-xs">{isRTL ? 'استلام بريد عند استلام دفعة' : 'Receive email on payment received'}</p>
              </div>
              <Switch
                checked={notifications.email_payments}
                onCheckedChange={(checked) => setNotifications({ ...notifications, email_payments: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white">{isRTL ? 'إشعارات العقود' : 'Contract Notifications'}</p>
                <p className="text-gray-400 text-xs">{isRTL ? 'تنبيهات انتهاء العقود' : 'Contract expiry alerts'}</p>
              </div>
              <Switch
                checked={notifications.email_contracts}
                onCheckedChange={(checked) => setNotifications({ ...notifications, email_contracts: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white">{isRTL ? 'التقارير الأسبوعية' : 'Weekly Reports'}</p>
                <p className="text-gray-400 text-xs">{isRTL ? 'استلام تقرير أسبوعي بالإحصائيات' : 'Receive weekly stats report'}</p>
              </div>
              <Switch
                checked={notifications.weekly_reports}
                onCheckedChange={(checked) => setNotifications({ ...notifications, weekly_reports: checked })}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notes */}
      <Card className="bg-gray-800/50 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">{isRTL ? 'ملاحظات إضافية' : 'Additional Notes'}</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="bg-gray-700 border-gray-600 text-white"
            rows={4}
            placeholder={isRTL ? 'أضف ملاحظات...' : 'Add notes...'}
          />
        </CardContent>
      </Card>
    </div>
  );
}