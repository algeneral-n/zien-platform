import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Phone, Mail, MessageSquare, Calendar, StickyNote, CheckSquare, Plus, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

const interactionIcons = {
  call: Phone,
  email: Mail,
  meeting: Calendar,
  message: MessageSquare,
  note: StickyNote,
  task: CheckSquare
};

const interactionColors = {
  call: "bg-blue-100 text-blue-800",
  email: "bg-green-100 text-green-800",
  meeting: "bg-purple-100 text-purple-800",
  message: "bg-cyan-100 text-cyan-800",
  note: "bg-yellow-100 text-yellow-800",
  task: "bg-orange-100 text-orange-800"
};

export default function InteractionHistory({ contactId, contactName, companyId }) {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    interaction_type: "call",
    subject: "",
    description: "",
    outcome: "successful",
    follow_up_required: false
  });

  const { data: interactions, isLoading } = useQuery({
    queryKey: ['crm_interactions', contactId],
    queryFn: () => base44.entities.CRMInteraction.filter({ contact_id: contactId }, '-interaction_date'),
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CRMInteraction.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm_interactions'] });
      queryClient.invalidateQueries({ queryKey: ['crm_contacts'] });
      toast.success("تم إضافة التفاعل بنجاح");
      setShowForm(false);
      setFormData({
        interaction_type: "call",
        subject: "",
        description: "",
        outcome: "successful",
        follow_up_required: false
      });
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      company_id: companyId,
      contact_id: contactId,
      contact_name: contactName,
      interaction_date: new Date().toISOString(),
      performed_by: "current_user"
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold">سجل التواصل</h3>
        <Button
          onClick={() => setShowForm(!showForm)}
          size="sm"
          className="bg-gradient-to-r from-purple-500 to-pink-600"
        >
          <Plus className="w-4 h-4 ml-2" />
          إضافة تفاعل
        </Button>
      </div>

      {showForm && (
        <Card className="bg-blue-50/50">
          <CardContent className="p-4">
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Select
                  value={formData.interaction_type}
                  onValueChange={(value) => setFormData({ ...formData, interaction_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="call">مكالمة هاتفية</SelectItem>
                    <SelectItem value="email">بريد إلكتروني</SelectItem>
                    <SelectItem value="meeting">اجتماع</SelectItem>
                    <SelectItem value="message">رسالة</SelectItem>
                    <SelectItem value="note">ملاحظة</SelectItem>
                    <SelectItem value="task">مهمة</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={formData.outcome}
                  onValueChange={(value) => setFormData({ ...formData, outcome: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="successful">ناجح</SelectItem>
                    <SelectItem value="pending">معلق</SelectItem>
                    <SelectItem value="failed">فشل</SelectItem>
                    <SelectItem value="follow_up_needed">يحتاج متابعة</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Input
                placeholder="الموضوع"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                required
              />

              <Textarea
                placeholder="التفاصيل..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.follow_up_required}
                  onChange={(e) => setFormData({ ...formData, follow_up_required: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm">يحتاج متابعة</span>
              </div>

              <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={createMutation.isPending}>
                  حفظ
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setShowForm(false)}>
                  إلغاء
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-4 border-b-4 border-purple-500"></div>
          </div>
        ) : interactions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            لا يوجد تفاعلات مسجلة
          </div>
        ) : (
          interactions.map((interaction, index) => {
            const Icon = interactionIcons[interaction.interaction_type];
            return (
              <motion.div
                key={interaction.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${interactionColors[interaction.interaction_type]}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-semibold">{interaction.subject}</h4>
                          <Badge variant="outline" className="text-xs">
                            {interaction.outcome === 'successful' ? 'ناجح' :
                             interaction.outcome === 'pending' ? 'معلق' :
                             interaction.outcome === 'failed' ? 'فشل' : 'يحتاج متابعة'}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{interaction.description}</p>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          {new Date(interaction.interaction_date).toLocaleString('ar-SA')}
                        </div>
                        {interaction.follow_up_required && (
                          <Badge className="mt-2 bg-orange-100 text-orange-800 text-xs">
                            يحتاج متابعة
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}