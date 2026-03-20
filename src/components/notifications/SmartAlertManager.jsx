import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Bell, Plus, Trash2, Edit, Save, Settings as SettingsIcon,
  Mail, Smartphone, AlertCircle, CheckCircle, Clock
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function SmartAlertManager({ user }) {
  const queryClient = useQueryClient();
  const [editingAlert, setEditingAlert] = useState(null);
  const [newAlert, setNewAlert] = useState({
    trigger_type: '',
    trigger_conditions: {},
    notification_channels: ['app'],
    priority: 'medium',
    enabled: true
  });

  // Fetch user's alert configurations
  const { data: alertConfigs = [] } = useQuery({
    queryKey: ['alert_configs', user?.email],
    queryFn: () => base44.entities.AlertConfiguration.filter(
      { user_email: user.email },
      '-created_date'
    ),
    enabled: !!user
  });

  const createAlertMutation = useMutation({
    mutationFn: async (alertData) => {
      await base44.entities.AlertConfiguration.create({
        user_email: user.email,
        ...alertData
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alert_configs'] });
      toast.success('تم إنشاء التنبيه بنجاح');
      setNewAlert({
        trigger_type: '',
        trigger_conditions: {},
        notification_channels: ['app'],
        priority: 'medium',
        enabled: true
      });
    }
  });

  const updateAlertMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      await base44.entities.AlertConfiguration.update(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alert_configs'] });
      toast.success('تم تحديث التنبيه');
      setEditingAlert(null);
    }
  });

  const deleteAlertMutation = useMutation({
    mutationFn: async (id) => {
      await base44.entities.AlertConfiguration.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alert_configs'] });
      toast.success('تم حذف التنبيه');
    }
  });

  const triggerTypes = [
    { value: 'invoice_due', label: 'فاتورة مستحقة', icon: Clock },
    { value: 'contract_expiry', label: 'انتهاء عقد', icon: AlertCircle },
    { value: 'task_completed', label: 'إنجاز مهمة', icon: CheckCircle },
    { value: 'payment_received', label: 'استلام دفعة', icon: CheckCircle },
    { value: 'new_message', label: 'رسالة جديدة', icon: Mail },
    { value: 'low_balance', label: 'رصيد منخفض', icon: AlertCircle }
  ];

  const handleCreateAlert = () => {
    if (!newAlert.trigger_type) {
      toast.error('الرجاء اختيار نوع التنبيه');
      return;
    }
    createAlertMutation.mutate(newAlert);
  };

  const handleToggleAlert = (alert) => {
    updateAlertMutation.mutate({
      id: alert.id,
      data: { ...alert, enabled: !alert.enabled }
    });
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-700';
      case 'high': return 'bg-orange-100 text-orange-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'low': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl">
              <Bell className="w-8 h-8" />
              نظام التنبيهات الذكي
            </CardTitle>
            <p className="text-blue-100">
              تخصيص وإدارة التنبيهات التلقائية حسب احتياجاتك
            </p>
          </CardHeader>
        </Card>
      </motion.div>

      {/* Create New Alert */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              إنشاء تنبيه جديد
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Trigger Type */}
              <div>
                <Label>نوع التنبيه</Label>
                <Select
                  value={newAlert.trigger_type}
                  onValueChange={(value) => setNewAlert({ ...newAlert, trigger_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر نوع التنبيه" />
                  </SelectTrigger>
                  <SelectContent>
                    {triggerTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Priority */}
              <div>
                <Label>الأولوية</Label>
                <Select
                  value={newAlert.priority}
                  onValueChange={(value) => setNewAlert({ ...newAlert, priority: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">منخفضة</SelectItem>
                    <SelectItem value="medium">متوسطة</SelectItem>
                    <SelectItem value="high">عالية</SelectItem>
                    <SelectItem value="critical">حرجة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Notification Channels */}
            <div>
              <Label className="mb-3 block">قنوات الإشعار</Label>
              <div className="flex flex-wrap gap-4">
                {[
                  { value: 'app', label: 'داخل التطبيق', icon: Bell },
                  { value: 'email', label: 'بريد إلكتروني', icon: Mail },
                  { value: 'sms', label: 'رسالة نصية', icon: Smartphone }
                ].map((channel) => {
                  const Icon = channel.icon;
                  const isSelected = newAlert.notification_channels.includes(channel.value);
                  return (
                    <motion.button
                      key={channel.value}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        const channels = isSelected
                          ? newAlert.notification_channels.filter(c => c !== channel.value)
                          : [...newAlert.notification_channels, channel.value];
                        setNewAlert({ ...newAlert, notification_channels: channels });
                      }}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-colors ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {channel.label}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <Button
              onClick={handleCreateAlert}
              disabled={createAlertMutation.isPending}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600"
            >
              <Plus className="w-4 h-4 ml-2" />
              إنشاء التنبيه
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      {/* Active Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <SettingsIcon className="w-5 h-5" />
              التنبيهات النشطة
            </span>
            <Badge className="bg-blue-100 text-blue-700">
              {alertConfigs.filter(a => a.enabled).length} نشط
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {alertConfigs.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">لا توجد تنبيهات محفوظة</p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {alertConfigs.map((alert, index) => {
                  const triggerType = triggerTypes.find(t => t.value === alert.trigger_type);
                  const Icon = triggerType?.icon || Bell;

                  return (
                    <motion.div
                      key={alert.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: 1.02 }}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        alert.enabled ? 'border-blue-200 bg-blue-50/50' : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            alert.enabled ? 'bg-blue-100' : 'bg-gray-200'
                          }`}>
                            <Icon className={`w-5 h-5 ${alert.enabled ? 'text-blue-600' : 'text-gray-500'}`} />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 mb-1">
                              {triggerType?.label || alert.trigger_type}
                            </h4>
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <Badge className={getPriorityColor(alert.priority)}>
                                {alert.priority}
                              </Badge>
                              {alert.notification_channels.map((channel) => (
                                <Badge key={channel} variant="outline" className="text-xs">
                                  {channel === 'app' ? '📱' : channel === 'email' ? '📧' : '💬'} {channel}
                                </Badge>
                              ))}
                            </div>
                            <p className="text-xs text-gray-500">
                              تم الإنشاء: {new Date(alert.created_date).toLocaleDateString('ar-SA')}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Switch
                            checked={alert.enabled}
                            onCheckedChange={() => handleToggleAlert(alert)}
                          />
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteAlertMutation.mutate(alert.id)}
                            disabled={deleteAlertMutation.isPending}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border-2 border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900">
                <p className="font-semibold mb-1">💡 نصيحة:</p>
                <p>يمكنك تخصيص التنبيهات لتلقي إشعارات فورية عند حدوث أحداث مهمة في نظامك. اختر القنوات المناسبة لك (داخل التطبيق، بريد إلكتروني، أو رسالة نصية).</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}