import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Plus, Trash2, Save } from "lucide-react";
import { toast } from "sonner";

export default function ContractTemplateBuilder() {
  const [currentLanguage] = useState(() => localStorage.getItem('language') || 'ar');
  const [template, setTemplate] = useState({
    name: "",
    category: "خدمات",
    content: "",
    default_terms: "",
    default_payment_terms: {
      payment_method: "تحويل بنكي",
      payment_schedule: "شهري",
      advance_payment: 0,
      payment_due_days: 30
    },
    placeholders: []
  });

  const [newPlaceholder, setNewPlaceholder] = useState({ key: "", label: "", type: "text" });
  const queryClient = useQueryClient();

  const { data: templates = [] } = useQuery({
    queryKey: ['contract_templates'],
    queryFn: () => base44.entities.ContractTemplate.list()
  });

  const createTemplateMutation = useMutation({
    mutationFn: () => base44.entities.ContractTemplate.create({
      ...template,
      usage_count: 0,
      is_public: true
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contract_templates'] });
      toast.success(currentLanguage === 'ar' ? 'تم حفظ القالب' : 'Template saved');
      setTemplate({
        name: "",
        category: "خدمات",
        content: "",
        default_terms: "",
        default_payment_terms: {
          payment_method: "تحويل بنكي",
          payment_schedule: "شهري",
          advance_payment: 0,
          payment_due_days: 30
        },
        placeholders: []
      });
    }
  });

  const addPlaceholder = () => {
    if (newPlaceholder.key && newPlaceholder.label) {
      setTemplate({
        ...template,
        placeholders: [...template.placeholders, { ...newPlaceholder }]
      });
      setNewPlaceholder({ key: "", label: "", type: "text" });
    }
  };

  const removePlaceholder = (index) => {
    setTemplate({
      ...template,
      placeholders: template.placeholders.filter((_, i) => i !== index)
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-6 h-6 text-purple-600" />
            {currentLanguage === 'ar' ? 'إنشاء قالب عقد جديد' : 'Create New Contract Template'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Template Name */}
          <div>
            <Label>{currentLanguage === 'ar' ? 'اسم القالب' : 'Template Name'}</Label>
            <Input
              value={template.name}
              onChange={(e) => setTemplate({ ...template, name: e.target.value })}
              placeholder={currentLanguage === 'ar' ? "مثال: عقد تقديم خدمات استشارية" : "Example: Consulting Services Contract"}
            />
          </div>

          {/* Category */}
          <div>
            <Label>{currentLanguage === 'ar' ? 'التصنيف' : 'Category'}</Label>
            <Select
              value={template.category}
              onValueChange={(value) => setTemplate({ ...template, category: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="خدمات">{currentLanguage === 'ar' ? 'خدمات' : 'Services'}</SelectItem>
                <SelectItem value="توريد">{currentLanguage === 'ar' ? 'توريد' : 'Supply'}</SelectItem>
                <SelectItem value="استشارات">{currentLanguage === 'ar' ? 'استشارات' : 'Consulting'}</SelectItem>
                <SelectItem value="صيانة">{currentLanguage === 'ar' ? 'صيانة' : 'Maintenance'}</SelectItem>
                <SelectItem value="تطوير برمجيات">{currentLanguage === 'ar' ? 'تطوير برمجيات' : 'Software Development'}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Content */}
          <div>
            <Label>{currentLanguage === 'ar' ? 'محتوى العقد' : 'Contract Content'}</Label>
            <Textarea
              value={template.content}
              onChange={(e) => setTemplate({ ...template, content: e.target.value })}
              placeholder={currentLanguage === 'ar' ? "اكتب محتوى العقد هنا... استخدم {{variable_name}} للمتغيرات" : "Write contract content here... use {{variable_name}} for variables"}
              className="min-h-[200px] font-mono"
            />
            <p className="text-xs text-gray-500 mt-1">
              {currentLanguage === 'ar' 
                ? `استخدم {{client_name}}, {{contract_value}}, {{start_date}} كمتغيرات`
                : 'Use {{client_name}}, {{contract_value}}, {{start_date}} as variables'}
            </p>
          </div>

          {/* Default Terms */}
          <div>
            <Label>{currentLanguage === 'ar' ? 'الشروط الافتراضية' : 'Default Terms'}</Label>
            <Textarea
              value={template.default_terms}
              onChange={(e) => setTemplate({ ...template, default_terms: e.target.value })}
              placeholder={currentLanguage === 'ar' ? "الشروط والأحكام الافتراضية" : "Default terms and conditions"}
              className="min-h-[100px]"
            />
          </div>

          {/* Payment Terms */}
          <div className="border-2 border-dashed border-blue-300 rounded-lg p-4 bg-blue-50/50">
            <h4 className="font-bold text-blue-900 mb-3">
              {currentLanguage === 'ar' ? 'شروط الدفع الافتراضية' : 'Default Payment Terms'}
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{currentLanguage === 'ar' ? 'طريقة الدفع' : 'Payment Method'}</Label>
                <Select
                  value={template.default_payment_terms?.payment_method}
                  onValueChange={(val) => setTemplate({
                    ...template,
                    default_payment_terms: { ...template.default_payment_terms, payment_method: val }
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="نقدي">{currentLanguage === 'ar' ? 'نقدي' : 'Cash'}</SelectItem>
                    <SelectItem value="تحويل بنكي">{currentLanguage === 'ar' ? 'تحويل بنكي' : 'Bank Transfer'}</SelectItem>
                    <SelectItem value="بطاقة ائتمان">{currentLanguage === 'ar' ? 'بطاقة ائتمان' : 'Credit Card'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>{currentLanguage === 'ar' ? 'جدول الدفع' : 'Payment Schedule'}</Label>
                <Select
                  value={template.default_payment_terms?.payment_schedule}
                  onValueChange={(val) => setTemplate({
                    ...template,
                    default_payment_terms: { ...template.default_payment_terms, payment_schedule: val }
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="دفعة واحدة">{currentLanguage === 'ar' ? 'دفعة واحدة' : 'One-time'}</SelectItem>
                    <SelectItem value="شهري">{currentLanguage === 'ar' ? 'شهري' : 'Monthly'}</SelectItem>
                    <SelectItem value="ربع سنوي">{currentLanguage === 'ar' ? 'ربع سنوي' : 'Quarterly'}</SelectItem>
                    <SelectItem value="سنوي">{currentLanguage === 'ar' ? 'سنوي' : 'Yearly'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>{currentLanguage === 'ar' ? 'الدفعة المقدمة (%)' : 'Advance Payment (%)'}</Label>
                <Input
                  type="number"
                  value={template.default_payment_terms?.advance_payment}
                  onChange={(e) => setTemplate({
                    ...template,
                    default_payment_terms: { ...template.default_payment_terms, advance_payment: parseFloat(e.target.value) || 0 }
                  })}
                  min={0}
                  max={100}
                />
              </div>

              <div>
                <Label>{currentLanguage === 'ar' ? 'أيام الاستحقاق' : 'Payment Due Days'}</Label>
                <Input
                  type="number"
                  value={template.default_payment_terms?.payment_due_days}
                  onChange={(e) => setTemplate({
                    ...template,
                    default_payment_terms: { ...template.default_payment_terms, payment_due_days: parseInt(e.target.value) || 30 }
                  })}
                  min={0}
                />
              </div>
            </div>
          </div>

          {/* Placeholders */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
            <h4 className="font-bold text-gray-900 mb-3">
              {currentLanguage === 'ar' ? 'المتغيرات المخصصة' : 'Custom Variables'}
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <Input
                placeholder="المفتاح (مثال: project_name)"
                value={newPlaceholder.key}
                onChange={(e) => setNewPlaceholder({ ...newPlaceholder, key: e.target.value })}
              />
              <Input
                placeholder="التسمية (مثال: اسم المشروع)"
                value={newPlaceholder.label}
                onChange={(e) => setNewPlaceholder({ ...newPlaceholder, label: e.target.value })}
              />
              <div className="flex gap-2">
                <Select
                  value={newPlaceholder.type}
                  onValueChange={(value) => setNewPlaceholder({ ...newPlaceholder, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">نص</SelectItem>
                    <SelectItem value="number">رقم</SelectItem>
                    <SelectItem value="date">تاريخ</SelectItem>
                    <SelectItem value="email">بريد</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={addPlaceholder} size="icon">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {template.placeholders.length > 0 && (
              <div className="space-y-2">
                {template.placeholders.map((ph, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                    <span className="text-sm font-mono">{`{{${ph.key}}}`} - {ph.label} ({ph.type})</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removePlaceholder(idx)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button
            onClick={() => createTemplateMutation.mutate()}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500"
          >
            <Save className="w-5 h-5 ml-2" />
            {currentLanguage === 'ar' ? 'حفظ القالب' : 'Save Template'}
          </Button>
        </CardContent>
      </Card>

      {/* Existing Templates */}
      {templates.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{currentLanguage === 'ar' ? 'القوالب المحفوظة' : 'Saved Templates'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {templates.map((tmpl) => (
                <div key={tmpl.id} className="border-2 border-gray-200 rounded-lg p-4 hover:border-purple-300">
                  <h4 className="font-bold text-gray-900">{tmpl.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{tmpl.category}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {tmpl.placeholders?.length || 0} {currentLanguage === 'ar' ? 'متغير مخصص' : 'custom variables'}
                  </p>
                  {tmpl.default_payment_terms && (
                    <p className="text-xs text-blue-600 mt-1">
                      💳 {tmpl.default_payment_terms.payment_schedule} - {tmpl.default_payment_terms.payment_method}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}