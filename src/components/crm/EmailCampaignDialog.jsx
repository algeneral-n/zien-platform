import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Mail, Users, Calendar, Send, Save, Brain } from "lucide-react";
import { toast } from "sonner";
import AIEmailContentSuggester from "./AIEmailContentSuggester";

export default function EmailCampaignDialog({ open, onOpenChange, companyId }) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    campaign_name: "",
    subject: "",
    body: "",
    from_name: "",
    from_email: "",
    target_segment: {
      status: [],
      subscription_tier: [],
      priority: []
    },
    scheduled_date: "",
    status: "draft"
  });

  const { data: templates } = useQuery({
    queryKey: ['email_templates', companyId],
    queryFn: () => base44.entities.EmailTemplate.filter({ company_id: companyId }),
    initialData: []
  });

  const { data: contacts } = useQuery({
    queryKey: ['crm_contacts', companyId],
    queryFn: () => base44.entities.CRMContact.filter({ company_id: companyId }),
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.EmailCampaign.create(data),
    onSuccess: async (campaign) => {
      queryClient.invalidateQueries({ queryKey: ['email_campaigns'] });
      
      // إنشاء تفاعل لكل عميل في الشريحة
      const targetedContacts = getTargetedContacts();
      for (const contact of targetedContacts) {
        await base44.entities.CRMInteraction.create({
          company_id: companyId,
          contact_id: contact.id,
          contact_name: contact.client_name,
          interaction_type: "email",
          subject: formData.subject,
          description: `حملة بريدية: ${formData.campaign_name}`,
          interaction_date: new Date().toISOString(),
          outcome: "successful",
          performed_by: "email_campaign"
        });
      }
      
      toast.success(formData.status === 'scheduled' ? "تم جدولة الحملة بنجاح" : "تم حفظ الحملة كمسودة");
      onOpenChange(false);
      resetForm();
    }
  });

  const resetForm = () => {
    setFormData({
      campaign_name: "",
      subject: "",
      body: "",
      from_name: "",
      from_email: "",
      target_segment: { status: [], subscription_tier: [], priority: [] },
      scheduled_date: "",
      status: "draft"
    });
    setStep(1);
  };

  const handleTemplateSelect = (templateId) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setFormData({
        ...formData,
        subject: template.subject || formData.subject,
        body: template.body
      });
    }
  };

  const getTargetedContacts = () => {
    return contacts.filter(contact => {
      const statusMatch = formData.target_segment.status.length === 0 || 
                         formData.target_segment.status.includes(contact.status);
      const tierMatch = formData.target_segment.subscription_tier.length === 0 || 
                       formData.target_segment.subscription_tier.includes(contact.subscription_tier);
      const priorityMatch = formData.target_segment.priority.length === 0 || 
                           formData.target_segment.priority.includes(contact.priority);
      return statusMatch && tierMatch && priorityMatch;
    });
  };

  const handleSegmentToggle = (type, value) => {
    const current = formData.target_segment[type] || [];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    setFormData({
      ...formData,
      target_segment: {
        ...formData.target_segment,
        [type]: updated
      }
    });
  };

  const handleSave = (status) => {
    const targetedContacts = getTargetedContacts();
    createMutation.mutate({
      ...formData,
      company_id: companyId,
      status,
      recipients_count: targetedContacts.length
    });
  };

  const targetedCount = getTargetedContacts().length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Mail className="w-6 h-6 text-purple-600" />
            حملة بريد إلكتروني جديدة
          </DialogTitle>
        </DialogHeader>

        <div className="mt-6">
          {/* Steps Indicator */}
          <div className="flex items-center justify-center gap-4 mb-8">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  step >= s ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  {s}
                </div>
                {s < 3 && <div className={`w-16 h-1 ${step > s ? 'bg-purple-600' : 'bg-gray-200'}`} />}
              </div>
            ))}
          </div>

          {/* Step 1: Campaign Details */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold mb-4">تفاصيل الحملة</h3>
              
              <div>
                <Label>اسم الحملة *</Label>
                <Input
                  value={formData.campaign_name}
                  onChange={(e) => setFormData({ ...formData, campaign_name: e.target.value })}
                  placeholder="مثال: حملة العروض الشتوية"
                />
              </div>

              <div>
                <Label>اختر قالب (اختياري)</Label>
                <Select onValueChange={handleTemplateSelect}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر قالب جاهز" />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.map(template => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.template_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>اسم المرسل</Label>
                  <Input
                    value={formData.from_name}
                    onChange={(e) => setFormData({ ...formData, from_name: e.target.value })}
                    placeholder="اسم الشركة"
                  />
                </div>
                <div>
                  <Label>بريد المرسل</Label>
                  <Input
                    type="email"
                    value={formData.from_email}
                    onChange={(e) => setFormData({ ...formData, from_email: e.target.value })}
                    placeholder="info@company.com"
                  />
                </div>
              </div>

              <div>
                <Label>عنوان البريد *</Label>
                <Input
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="عنوان جذاب للبريد"
                />
              </div>

              <div>
                <Label>محتوى البريد *</Label>
                <Textarea
                  value={formData.body}
                  onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                  rows={10}
                  placeholder="اكتب محتوى البريد الإلكتروني..."
                />
                <p className="text-xs text-gray-500 mt-1">
                  يمكنك استخدام: {`{{name}}`}, {`{{company}}`}, {`{{email}}`}
                </p>
              </div>

              {/* AI Suggestions */}
              <div className="p-4 bg-purple-50 rounded-lg">
                <AIEmailContentSuggester
                  contactData={{ client_name: "العميل", status: "lead" }}
                  onApplySuggestion={(suggestion) => {
                    setFormData({
                      ...formData,
                      subject: suggestion.subject,
                      body: suggestion.body
                    });
                  }}
                />
              </div>
            </div>
          )}

          {/* Step 2: Target Segment */}
          {step === 2 && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold mb-4">اختيار الشريحة المستهدفة</h3>
              
              <div>
                <Label className="mb-3 block">حالة العميل</Label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: 'lead', label: 'عميل محتمل' },
                    { value: 'prospect', label: 'مهتم' },
                    { value: 'customer', label: 'عميل' },
                    { value: 'inactive', label: 'غير نشط' }
                  ].map(status => (
                    <Badge
                      key={status.value}
                      onClick={() => handleSegmentToggle('status', status.value)}
                      className={`cursor-pointer ${
                        formData.target_segment.status.includes(status.value)
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {status.label}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-3 block">خطة الاشتراك</Label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: 'starter', label: 'مبتدئ' },
                    { value: 'business', label: 'أعمال' },
                    { value: 'pro', label: 'احترافي' },
                    { value: 'none', label: 'بدون اشتراك' }
                  ].map(tier => (
                    <Badge
                      key={tier.value}
                      onClick={() => handleSegmentToggle('subscription_tier', tier.value)}
                      className={`cursor-pointer ${
                        formData.target_segment.subscription_tier.includes(tier.value)
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {tier.label}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-3 block">الأولوية</Label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: 'urgent', label: 'عاجلة' },
                    { value: 'high', label: 'عالية' },
                    { value: 'medium', label: 'متوسطة' },
                    { value: 'low', label: 'منخفضة' }
                  ].map(priority => (
                    <Badge
                      key={priority.value}
                      onClick={() => handleSegmentToggle('priority', priority.value)}
                      className={`cursor-pointer ${
                        formData.target_segment.priority.includes(priority.value)
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {priority.label}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  <span className="font-bold">المستلمون المستهدفون</span>
                </div>
                <p className="text-2xl font-bold text-blue-600">{targetedCount} عميل</p>
              </div>
            </div>
          )}

          {/* Step 3: Schedule */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold mb-4">جدولة الحملة</h3>
              
              <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg">
                <Calendar className="w-12 h-12 text-purple-600 mb-4" />
                <h4 className="text-lg font-bold mb-2">متى تريد إرسال الحملة؟</h4>
                
                <div className="space-y-3 mt-4">
                  <div>
                    <Label>تاريخ ووقت الإرسال (اختياري)</Label>
                    <Input
                      type="datetime-local"
                      value={formData.scheduled_date}
                      onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                    />
                    <p className="text-xs text-gray-600 mt-1">
                      اترك فارغاً لحفظها كمسودة
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg space-y-2 text-sm">
                <p><strong>اسم الحملة:</strong> {formData.campaign_name}</p>
                <p><strong>العنوان:</strong> {formData.subject}</p>
                <p><strong>المستلمون:</strong> {targetedCount} عميل</p>
                <p><strong>الحالة:</strong> {formData.scheduled_date ? 'مجدولة' : 'مسودة'}</p>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={() => step > 1 ? setStep(step - 1) : onOpenChange(false)}
            >
              {step > 1 ? 'السابق' : 'إلغاء'}
            </Button>
            
            <div className="flex gap-2">
              {step === 3 && (
                <>
                  <Button
                    variant="outline"
                    onClick={() => handleSave('draft')}
                    disabled={createMutation.isPending}
                  >
                    <Save className="w-4 h-4 ml-2" />
                    حفظ كمسودة
                  </Button>
                  <Button
                    onClick={() => handleSave(formData.scheduled_date ? 'scheduled' : 'sent')}
                    disabled={createMutation.isPending}
                    className="bg-gradient-to-r from-purple-500 to-pink-600"
                  >
                    <Send className="w-4 h-4 ml-2" />
                    {formData.scheduled_date ? 'جدولة' : 'إرسال'}
                  </Button>
                </>
              )}
              {step < 3 && (
                <Button
                  onClick={() => setStep(step + 1)}
                  disabled={
                    (step === 1 && (!formData.campaign_name || !formData.subject || !formData.body)) ||
                    (step === 2 && targetedCount === 0)
                  }
                  className="bg-gradient-to-r from-purple-500 to-pink-600"
                >
                  التالي
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}