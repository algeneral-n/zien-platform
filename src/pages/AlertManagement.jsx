import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Bell, Plus, Trash2, Edit, Shield, TrendingUp, Database, AlertTriangle, Mail, Smartphone } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { GamificationHelper } from "../components/gamification/EnhancedGamification";
import { AgentCollaboration } from "../components/agents/AgentCollaborationEngine";

export default function AlertManagement() {
  const [user, setUser] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [editingAlert, setEditingAlert] = useState(null);
  const [formData, setFormData] = useState({
    alert_type: "security_threats",
    threshold: 5,
    comparison: "greater_than",
    notification_channels: ["app"],
    is_active: true
  });

  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const { data: alerts = [] } = useQuery({
    queryKey: ['alert_configurations'],
    queryFn: () => base44.entities.AlertConfiguration.list(),
    enabled: !!user
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.AlertConfiguration.create(data),
    onSuccess: async () => {
      queryClient.invalidateQueries(['alert_configurations']);
      setShowDialog(false);
      resetForm();
      toast.success("تم إنشاء التنبيه بنجاح");
      
      // Award points for creating alert
      if (user) {
        await GamificationHelper.awardPoints(user.email, 15, 'alert_created');
      }
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.AlertConfiguration.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['alert_configurations']);
      setShowDialog(false);
      setEditingAlert(null);
      resetForm();
      toast.success("تم تحديث التنبيه بنجاح");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.AlertConfiguration.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['alert_configurations']);
      toast.success("تم حذف التنبيه بنجاح");
    }
  });

  const resetForm = () => {
    setFormData({
      alert_type: "security_threats",
      threshold: 5,
      comparison: "greater_than",
      notification_channels: ["app"],
      is_active: true
    });
  };

  const handleSubmit = () => {
    if (!user) return;
    
    const data = { ...formData, user_email: user.email };
    
    if (editingAlert) {
      updateMutation.mutate({ id: editingAlert.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (alert) => {
    setEditingAlert(alert);
    setFormData({
      alert_type: alert.alert_type,
      threshold: alert.threshold,
      comparison: alert.comparison,
      notification_channels: alert.notification_channels,
      is_active: alert.is_active
    });
    setShowDialog(true);
  };

  const toggleChannel = (channel) => {
    const channels = formData.notification_channels.includes(channel)
      ? formData.notification_channels.filter(c => c !== channel)
      : [...formData.notification_channels, channel];
    setFormData({ ...formData, notification_channels: channels });
  };

  const alertTypes = [
    { value: "security_threats", label: "تهديدات أمنية", icon: Shield, color: "red" },
    { value: "financial_anomaly", label: "شذوذ مالي", icon: TrendingUp, color: "orange" },
    { value: "data_quality", label: "جودة البيانات", icon: Database, color: "blue" },
    { value: "outstanding_payments", label: "مدفوعات معلقة", icon: AlertTriangle, color: "yellow" }
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-orange-500 to-amber-600 rounded-3xl p-8 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
              <Bell className="w-10 h-10 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">إدارة التنبيهات</h1>
              <p className="text-lg text-white/90">تخصيص التنبيهات والإشعارات</p>
            </div>
          </div>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button onClick={resetForm} className="bg-white text-orange-600 hover:bg-orange-50">
                <Plus className="w-4 h-4 ml-2" />
                تنبيه جديد
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingAlert ? 'تعديل التنبيه' : 'إنشاء تنبيه جديد'}</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4 mt-4">
                <div>
                  <label className="text-sm font-semibold mb-2 block">نوع التنبيه</label>
                  <Select value={formData.alert_type} onValueChange={(v) => setFormData({...formData, alert_type: v})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {alertTypes.map(type => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-semibold mb-2 block">العتبة</label>
                  <Input
                    type="number"
                    value={formData.threshold}
                    onChange={(e) => setFormData({...formData, threshold: parseFloat(e.target.value)})}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold mb-2 block">المقارنة</label>
                  <Select value={formData.comparison} onValueChange={(v) => setFormData({...formData, comparison: v})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="greater_than">أكبر من</SelectItem>
                      <SelectItem value="less_than">أقل من</SelectItem>
                      <SelectItem value="equals">يساوي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-semibold mb-2 block">قنوات الإشعار</label>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 p-3 border rounded-lg">
                      <Switch
                        checked={formData.notification_channels.includes('app')}
                        onCheckedChange={() => toggleChannel('app')}
                      />
                      <Bell className="w-4 h-4" />
                      <span className="text-sm">إشعارات التطبيق</span>
                    </div>
                    <div className="flex items-center gap-2 p-3 border rounded-lg">
                      <Switch
                        checked={formData.notification_channels.includes('email')}
                        onCheckedChange={() => toggleChannel('email')}
                      />
                      <Mail className="w-4 h-4" />
                      <span className="text-sm">البريد الإلكتروني</span>
                    </div>
                    <div className="flex items-center gap-2 p-3 border rounded-lg">
                      <Switch
                        checked={formData.notification_channels.includes('push')}
                        onCheckedChange={() => toggleChannel('push')}
                      />
                      <Smartphone className="w-4 h-4" />
                      <span className="text-sm">إشعارات الدفع</span>
                    </div>
                  </div>
                </div>

                <Button onClick={handleSubmit} className="w-full">
                  {editingAlert ? 'تحديث' : 'إنشاء'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {alerts.map((alert, index) => {
          const type = alertTypes.find(t => t.value === alert.alert_type);
          const Icon = type?.icon || Bell;
          
          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`hover:shadow-xl transition-all ${!alert.is_active && 'opacity-60'}`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 bg-gradient-to-br from-${type?.color}-500 to-${type?.color}-600 rounded-xl flex items-center justify-center`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{type?.label}</CardTitle>
                        <p className="text-sm text-gray-500">
                          {alert.comparison === 'greater_than' ? '>' : alert.comparison === 'less_than' ? '<' : '='} {alert.threshold}
                        </p>
                      </div>
                    </div>
                    <Badge className={alert.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
                      {alert.is_active ? 'نشط' : 'متوقف'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {alert.notification_channels.map(channel => (
                      <Badge key={channel} variant="outline">
                        {channel === 'app' && <Bell className="w-3 h-3 ml-1" />}
                        {channel === 'email' && <Mail className="w-3 h-3 ml-1" />}
                        {channel === 'push' && <Smartphone className="w-3 h-3 ml-1" />}
                        {channel}
                      </Badge>
                    ))}
                  </div>
                  
                  {alert.last_triggered && (
                    <p className="text-xs text-gray-500 mb-4">
                      آخر تفعيل: {new Date(alert.last_triggered).toLocaleString('ar-SA')}
                    </p>
                  )}
                  
                  <div className="flex gap-2">
                    <Button onClick={() => handleEdit(alert)} variant="outline" size="sm" className="flex-1">
                      <Edit className="w-4 h-4 ml-1" />
                      تعديل
                    </Button>
                    <Button onClick={() => deleteMutation.mutate(alert.id)} variant="outline" size="sm" className="text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {alerts.length === 0 && (
        <Card className="text-center py-12">
          <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-600 mb-2">لا توجد تنبيهات</h3>
          <p className="text-gray-500 mb-4">قم بإنشاء تنبيه جديد للبدء</p>
        </Card>
      )}
    </div>
  );
}