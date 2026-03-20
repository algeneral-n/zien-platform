import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Bell, Settings, Check, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function SmartNotificationCenter({ user }) {
  const [settings, setSettings] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (user?.email) {
      loadSettings();
      scheduleSmartNotifications();
    }
  }, [user]);

  const loadSettings = async () => {
    if (!user?.email) return;
    
    const userSettings = await base44.entities.NotificationSettings.filter({ 
      user_email: user.email 
    });
    
    if (userSettings.length === 0) {
      await initializeDefaultSettings();
    } else {
      setSettings(userSettings);
    }
  };

  const initializeDefaultSettings = async () => {
    if (!user?.email) return;
    
    const defaultTypes = [
      "invoice_due",
      "contract_expiry",
      "payment_received",
      "task_assigned",
      "security_alert",
      "system_update"
    ];

    for (let i = 0; i < defaultTypes.length; i += 2) {
      const batch = defaultTypes.slice(i, i + 2);
      const createdBatch = await Promise.all(batch.map(type =>
        base44.entities.NotificationSettings.create({
          user_email: user.email,
          notification_type: type,
          enabled: true,
          channels: ["app", "email"],
          frequency: "instant"
        })
      ));
      setSettings(prev => [...prev, ...createdBatch]);
      if (i + 2 < defaultTypes.length) {
        await new Promise(res => setTimeout(res, 250));
      }
    }
  };

  const scheduleSmartNotifications = async () => {
    if (!user?.email) return;
    
    // Check for upcoming invoice dues
    const invoices = await base44.entities.Invoice.filter({ 
      status: "معلقة" 
    });
    
    invoices.forEach(async (invoice) => {
      const dueDate = new Date(invoice.due_date);
      const today = new Date();
      const daysUntilDue = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
      
      if (daysUntilDue <= 3 && daysUntilDue >= 0) {
        const notifSetting = settings.find(s => s.notification_type === "invoice_due");
        if (notifSetting?.enabled) {
          await base44.entities.Notification.create({
            user_email: user.email,
            title: "فاتورة تقترب من موعد الاستحقاق",
            message: `فاتورة ${invoice.invoice_number} تستحق خلال ${daysUntilDue} أيام`,
            type: "warning",
            priority: "high"
          });
        }
      }
    });

    // Check for expiring contracts
    const contracts = await base44.entities.Contract.filter({ 
      status: "نشط" 
    });
    
    contracts.forEach(async (contract) => {
      const endDate = new Date(contract.end_date);
      const today = new Date();
      const daysUntilExpiry = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
      
      if (daysUntilExpiry <= 30 && daysUntilExpiry >= 0) {
        const notifSetting = settings.find(s => s.notification_type === "contract_expiry");
        if (notifSetting?.enabled) {
          await base44.entities.Notification.create({
            user_email: user.email,
            title: "عقد يقترب من الانتهاء",
            message: `عقد ${contract.title} ينتهي خلال ${daysUntilExpiry} يوم`,
            type: "info",
            priority: "medium"
          });
        }
      }
    });
  };

  const updateSetting = async (id, updates) => {
    await base44.entities.NotificationSettings.update(id, updates);
    loadSettings();
    toast.success('تم تحديث الإعدادات');
  };

  const notificationTypes = {
    invoice_due: { label: "فواتير مستحقة", icon: "💰" },
    contract_expiry: { label: "انتهاء عقود", icon: "📄" },
    payment_received: { label: "دفعات مستلمة", icon: "✅" },
    task_assigned: { label: "مهام جديدة", icon: "📋" },
    security_alert: { label: "تنبيهات أمنية", icon: "🛡️" },
    system_update: { label: "تحديثات النظام", icon: "🔔" }
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5" />
          {settings.filter(s => s.enabled).length > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-600" />
            إعدادات الإشعارات الذكية
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {settings.map((setting, i) => (
            <motion.div
              key={setting.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">
                        {notificationTypes[setting.notification_type]?.icon}
                      </span>
                      <div>
                        <h4 className="font-semibold">
                          {notificationTypes[setting.notification_type]?.label}
                        </h4>
                        <p className="text-xs text-gray-500">{setting.notification_type}</p>
                      </div>
                    </div>
                    <Switch
                      checked={setting.enabled}
                      onCheckedChange={(checked) =>
                        updateSetting(setting.id, { enabled: checked })
                      }
                    />
                  </div>

                  {setting.enabled && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs mb-2">التردد</Label>
                        <Select
                          value={setting.frequency}
                          onValueChange={(value) =>
                            updateSetting(setting.id, { frequency: value })
                          }
                        >
                          <SelectTrigger className="h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="instant">فوري</SelectItem>
                            <SelectItem value="daily">يومي</SelectItem>
                            <SelectItem value="weekly">أسبوعي</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs mb-2">القنوات</Label>
                        <div className="flex gap-2 flex-wrap">
                          {["app", "email", "push"].map(channel => (
                            <Badge
                              key={channel}
                              variant={setting.channels?.includes(channel) ? "default" : "outline"}
                              className="cursor-pointer text-xs"
                              onClick={() => {
                                const newChannels = setting.channels?.includes(channel)
                                  ? setting.channels.filter(c => c !== channel)
                                  : [...(setting.channels || []), channel];
                                updateSetting(setting.id, { channels: newChannels });
                              }}
                            >
                              {channel}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800 flex items-center gap-2">
            <Check className="w-4 h-4" />
            سيتم إرسال الإشعارات تلقائياً بناءً على نشاط النظام وإعداداتك
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}