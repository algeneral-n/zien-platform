import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { User, Save, Bell, DollarSign } from "lucide-react";

export default function UserPreferences() {
  const [user, setUser] = useState(null);
  const [preferences, setPreferences] = useState({
    default_currency: "AED",
    email_notifications: true,
    push_notifications: true,
    sms_notifications: false,
    language: "ar",
    timezone: "Asia/Dubai",
    date_format: "dd/mm/yyyy",
    week_start: "saturday"
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      
      // Load preferences from user data
      if (userData.preferences) {
        setPreferences({ ...preferences, ...userData.preferences });
      }
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const handleSave = async () => {
    try {
      await base44.auth.updateMe({ preferences });
      alert("تم حفظ التفضيلات بنجاح!");
    } catch (error) {
      console.error("Error saving preferences:", error);
      alert("فشل حفظ التفضيلات");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            الملف الشخصي
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>الاسم الكامل</Label>
              <Input value={user?.full_name || ""} disabled className="mt-1" />
            </div>
            <div>
              <Label>البريد الإلكتروني</Label>
              <Input value={user?.email || ""} disabled className="mt-1" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            الإعدادات المالية
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>العملة الافتراضية</Label>
            <Select
              value={preferences.default_currency}
              onValueChange={(value) => setPreferences({ ...preferences, default_currency: value })}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="AED">درهم إماراتي (AED)</SelectItem>
                <SelectItem value="USD">دولار أمريكي (USD)</SelectItem>
                <SelectItem value="EUR">يورو (EUR)</SelectItem>
                <SelectItem value="SAR">ريال سعودي (SAR)</SelectItem>
                <SelectItem value="EGP">جنيه مصري (EGP)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-orange-600" />
            الإشعارات
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>إشعارات البريد الإلكتروني</Label>
            <Switch
              checked={preferences.email_notifications}
              onCheckedChange={(checked) => setPreferences({ ...preferences, email_notifications: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label>الإشعارات الفورية (Push)</Label>
            <Switch
              checked={preferences.push_notifications}
              onCheckedChange={(checked) => setPreferences({ ...preferences, push_notifications: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label>إشعارات SMS</Label>
            <Switch
              checked={preferences.sms_notifications}
              onCheckedChange={(checked) => setPreferences({ ...preferences, sms_notifications: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>الإعدادات الإقليمية</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>تنسيق التاريخ</Label>
              <Select
                value={preferences.date_format}
                onValueChange={(value) => setPreferences({ ...preferences, date_format: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dd/mm/yyyy">DD/MM/YYYY</SelectItem>
                  <SelectItem value="mm/dd/yyyy">MM/DD/YYYY</SelectItem>
                  <SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>بداية الأسبوع</Label>
              <Select
                value={preferences.week_start}
                onValueChange={(value) => setPreferences({ ...preferences, week_start: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="saturday">السبت</SelectItem>
                  <SelectItem value="sunday">الأحد</SelectItem>
                  <SelectItem value="monday">الاثنين</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} className="w-full bg-blue-600">
        <Save className="w-4 h-4 ml-2" />
        حفظ جميع التفضيلات
      </Button>
    </div>
  );
}