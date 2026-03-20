import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Settings, FileText, DollarSign, CreditCard, 
  Folder, MessageSquare, Save, RotateCcw,
  GripVertical, Mail, Smartphone, Bell
} from "lucide-react";
import { toast } from "sonner";
import { motion, Reorder } from "framer-motion";

const moduleIcons = {
  contracts: FileText,
  invoices: DollarSign,
  payments: CreditCard,
  projects: Folder,
  documents: FileText,
  messages: MessageSquare
};

const moduleLabels = {
  contracts: "العقود",
  invoices: "الفواتير",
  payments: "المدفوعات",
  projects: "المشاريع",
  documents: "المستندات",
  messages: "الرسائل"
};

export default function PortalCustomization({ clientEmail, onClose }) {
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPreferences();
  }, [clientEmail]);

  const loadPreferences = async () => {
    try {
      const prefs = await base44.entities.ClientPortalPreferences.filter({
        client_email: clientEmail
      });

      if (prefs.length > 0) {
        setPreferences(prefs[0]);
      } else {
        // Create default preferences
        const defaultPrefs = {
          client_email: clientEmail,
          visible_modules: ["contracts", "invoices", "payments", "projects", "documents", "messages"],
          module_order: ["contracts", "invoices", "payments", "projects", "documents", "messages"],
          notification_preferences: {
            email_notifications: true,
            sms_notifications: false,
            app_notifications: true,
            invoice_reminders: true,
            contract_expiry: true,
            payment_confirmations: true,
            project_updates: true,
            new_messages: true
          },
          dashboard_layout: "grid",
          theme: "light"
        };
        
        const created = await base44.entities.ClientPortalPreferences.create(defaultPrefs);
        setPreferences(created);
      }
    } catch (error) {
      console.error("Error loading preferences:", error);
      toast.error("فشل تحميل التفضيلات");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await base44.entities.ClientPortalPreferences.update(preferences.id, preferences);
      toast.success("تم حفظ التفضيلات بنجاح");
      if (onClose) onClose();
    } catch (error) {
      console.error("Error saving preferences:", error);
      toast.error("فشل حفظ التفضيلات");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!confirm("هل تريد إعادة التفضيلات للوضع الافتراضي؟")) return;

    const defaultPrefs = {
      ...preferences,
      visible_modules: ["contracts", "invoices", "payments", "projects", "documents", "messages"],
      module_order: ["contracts", "invoices", "payments", "projects", "documents", "messages"],
      notification_preferences: {
        email_notifications: true,
        sms_notifications: false,
        app_notifications: true,
        invoice_reminders: true,
        contract_expiry: true,
        payment_confirmations: true,
        project_updates: true,
        new_messages: true
      }
    };

    setPreferences(defaultPrefs);
    toast.success("تم إعادة التفضيلات للوضع الافتراضي");
  };

  const toggleModule = (module) => {
    const isVisible = preferences.visible_modules.includes(module);
    
    if (isVisible) {
      setPreferences({
        ...preferences,
        visible_modules: preferences.visible_modules.filter(m => m !== module)
      });
    } else {
      setPreferences({
        ...preferences,
        visible_modules: [...preferences.visible_modules, module]
      });
    }
  };

  const updateNotificationPreference = (key, value) => {
    setPreferences({
      ...preferences,
      notification_preferences: {
        ...preferences.notification_preferences,
        [key]: value
      }
    });
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Settings className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-600">جاري التحميل...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Visible Modules */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-600" />
            الوحدات المرئية
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {Object.keys(moduleLabels).map((module) => {
            const Icon = moduleIcons[module];
            const isVisible = preferences.visible_modules.includes(module);
            
            return (
              <div key={module} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 text-blue-600" />
                  <span className="font-medium">{moduleLabels[module]}</span>
                </div>
                <Switch
                  checked={isVisible}
                  onCheckedChange={() => toggleModule(module)}
                />
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Module Order */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GripVertical className="w-5 h-5 text-blue-600" />
            ترتيب الوحدات
          </CardTitle>
          <p className="text-sm text-gray-600">اسحب لإعادة الترتيب</p>
        </CardHeader>
        <CardContent>
          <Reorder.Group
            axis="y"
            values={preferences.module_order}
            onReorder={(newOrder) => setPreferences({ ...preferences, module_order: newOrder })}
            className="space-y-2"
          >
            {preferences.module_order.map((module) => {
              const Icon = moduleIcons[module];
              return (
                <Reorder.Item key={module} value={module}>
                  <motion.div
                    className="flex items-center gap-3 p-3 bg-white border-2 border-gray-200 rounded-lg cursor-move hover:border-blue-400 transition-all"
                    whileHover={{ scale: 1.02 }}
                  >
                    <GripVertical className="w-4 h-4 text-gray-400" />
                    <Icon className="w-5 h-5 text-blue-600" />
                    <span className="font-medium">{moduleLabels[module]}</span>
                  </motion.div>
                </Reorder.Item>
              );
            })}
          </Reorder.Group>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-600" />
            تفضيلات الإشعارات
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Notification Channels */}
          <div className="space-y-3">
            <Label className="text-sm font-bold text-gray-700">قنوات الإشعارات:</Label>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-blue-600" />
                <span>إشعارات البريد الإلكتروني</span>
              </div>
              <Switch
                checked={preferences.notification_preferences.email_notifications}
                onCheckedChange={(val) => updateNotificationPreference('email_notifications', val)}
              />
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Smartphone className="w-5 h-5 text-green-600" />
                <span>إشعارات الرسائل النصية</span>
              </div>
              <Switch
                checked={preferences.notification_preferences.sms_notifications}
                onCheckedChange={(val) => updateNotificationPreference('sms_notifications', val)}
              />
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-purple-600" />
                <span>إشعارات التطبيق</span>
              </div>
              <Switch
                checked={preferences.notification_preferences.app_notifications}
                onCheckedChange={(val) => updateNotificationPreference('app_notifications', val)}
              />
            </div>
          </div>

          {/* Notification Types */}
          <div className="space-y-3 pt-4 border-t">
            <Label className="text-sm font-bold text-gray-700">أنواع الإشعارات:</Label>
            {[
              { key: 'invoice_reminders', label: 'تذكير الفواتير', icon: DollarSign },
              { key: 'contract_expiry', label: 'انتهاء العقود', icon: FileText },
              { key: 'payment_confirmations', label: 'تأكيدات الدفع', icon: CreditCard },
              { key: 'project_updates', label: 'تحديثات المشاريع', icon: Folder },
              { key: 'new_messages', label: 'رسائل جديدة', icon: MessageSquare }
            ].map(({ key, label, icon: Icon }) => (
              <div key={key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-gray-600" />
                  <span className="text-sm">{label}</span>
                </div>
                <Switch
                  checked={preferences.notification_preferences[key]}
                  onCheckedChange={(val) => updateNotificationPreference(key, val)}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
        >
          <Save className="w-4 h-4 ml-2" />
          {saving ? "جاري الحفظ..." : "حفظ التفضيلات"}
        </Button>
        <Button
          onClick={handleReset}
          variant="outline"
          className="flex-1"
        >
          <RotateCcw className="w-4 h-4 ml-2" />
          إعادة للافتراضي
        </Button>
      </div>
    </div>
  );
}