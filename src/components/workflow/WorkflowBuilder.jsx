import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Zap, Plus, Trash2, Play, Pause, Settings } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function WorkflowBuilder() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    trigger_type: "ticket_created",
    conditions: {},
    actions: [],
    is_active: true,
    priority: 1
  });

  const queryClient = useQueryClient();

  const { data: rules = [] } = useQuery({
    queryKey: ['workflow_rules'],
    queryFn: () => base44.entities.WorkflowRule.list('-priority')
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.WorkflowRule.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['workflow_rules']);
      setDialogOpen(false);
      resetForm();
      toast.success('تم إنشاء القاعدة');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.WorkflowRule.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['workflow_rules']);
      toast.success('تم تحديث القاعدة');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.WorkflowRule.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['workflow_rules']);
      toast.success('تم حذف القاعدة');
    }
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      trigger_type: "ticket_created",
      conditions: {},
      actions: [],
      is_active: true,
      priority: 1
    });
    setEditingRule(null);
  };

  const addAction = () => {
    setFormData({
      ...formData,
      actions: [...formData.actions, { type: "assign", parameters: {} }]
    });
  };

  const removeAction = (index) => {
    setFormData({
      ...formData,
      actions: formData.actions.filter((_, i) => i !== index)
    });
  };

  const updateAction = (index, field, value) => {
    const newActions = [...formData.actions];
    newActions[index][field] = value;
    setFormData({ ...formData, actions: newActions });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingRule) {
      updateMutation.mutate({ id: editingRule.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const toggleActive = (rule) => {
    updateMutation.mutate({
      id: rule.id,
      data: { is_active: !rule.is_active }
    });
  };

  return (
    <Card className="border-2 border-purple-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-6 h-6 text-purple-600" />
            أتمتة التذاكر - Workflow Builder
          </CardTitle>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-purple-600">
                <Plus className="w-4 h-4 ml-2" />
                قاعدة جديدة
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>إنشاء قاعدة أتمتة</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div>
                  <Label>اسم القاعدة *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                    placeholder="مثال: توجيه التذاكر التقنية"
                  />
                </div>

                <div>
                  <Label>الوصف</Label>
                  <Input
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="وصف مختصر للقاعدة"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>المحفز</Label>
                    <Select value={formData.trigger_type} onValueChange={(v) => setFormData({...formData, trigger_type: v})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ticket_created">إنشاء تذكرة</SelectItem>
                        <SelectItem value="ticket_updated">تحديث تذكرة</SelectItem>
                        <SelectItem value="keyword_match">كلمة مفتاحية</SelectItem>
                        <SelectItem value="priority_change">تغيير الأولوية</SelectItem>
                        <SelectItem value="time_based">زمني</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>الأولوية</Label>
                    <Input
                      type="number"
                      value={formData.priority}
                      onChange={(e) => setFormData({...formData, priority: parseInt(e.target.value)})}
                      min="1"
                    />
                  </div>
                </div>

                <div>
                  <Label className="mb-2 block">الإجراءات</Label>
                  {formData.actions.map((action, index) => (
                    <div key={index} className="flex gap-2 mb-2 p-3 bg-gray-50 rounded-lg">
                      <Select 
                        value={action.type} 
                        onValueChange={(v) => updateAction(index, 'type', v)}
                      >
                        <SelectTrigger className="flex-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="assign">تعيين لموظف</SelectItem>
                          <SelectItem value="escalate">تصعيد</SelectItem>
                          <SelectItem value="send_response">إرسال رد</SelectItem>
                          <SelectItem value="change_status">تغيير الحالة</SelectItem>
                          <SelectItem value="change_priority">تغيير الأولوية</SelectItem>
                          <SelectItem value="notify">إشعار</SelectItem>
                          <SelectItem value="auto_close">إغلاق تلقائي</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        placeholder="المعامل"
                        value={action.parameters?.value || ''}
                        onChange={(e) => updateAction(index, 'parameters', { value: e.target.value })}
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeAction(index)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={addAction} className="w-full">
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة إجراء
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData({...formData, is_active: checked})}
                  />
                  <Label>تفعيل القاعدة</Label>
                </div>

                <Button type="submit" className="w-full bg-purple-600">
                  حفظ القاعدة
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {rules.map((rule, index) => (
            <motion.div
              key={rule.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-purple-300 transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900">{rule.name}</h3>
                  <Badge className={rule.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}>
                    {rule.is_active ? <Play className="w-3 h-3 ml-1" /> : <Pause className="w-3 h-3 ml-1" />}
                    {rule.is_active ? "نشطة" : "متوقفة"}
                  </Badge>
                  <Badge variant="outline">#{rule.priority}</Badge>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toggleActive(rule)}
                  >
                    {rule.is_active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteMutation.mutate(rule.id)}
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-2">{rule.description}</p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Badge variant="outline">{rule.trigger_type}</Badge>
                <span>•</span>
                <span>{rule.actions?.length || 0} إجراء</span>
                <span>•</span>
                <span>نُفذت {rule.execution_count || 0} مرة</span>
              </div>
            </motion.div>
          ))}

          {rules.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <Zap className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>لا توجد قواعد أتمتة</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}