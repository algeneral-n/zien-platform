import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, X, User, Phone, Mail, DollarSign, Calendar } from "lucide-react";

export default function CustomFieldsEditor({ contract, onUpdate }) {
  const [paymentTerms, setPaymentTerms] = useState(contract?.payment_terms || {
    payment_method: "تحويل بنكي",
    payment_schedule: "شهري",
    advance_payment: 0,
    payment_due_days: 30,
    late_payment_penalty: 0
  });

  const [contactPersons, setContactPersons] = useState(contract?.contact_persons || []);
  const [customFields, setCustomFields] = useState(contract?.custom_fields || {});

  const addContactPerson = () => {
    setContactPersons([...contactPersons, {
      name: "",
      title: "",
      email: "",
      phone: "",
      role: "جهة اتصال أساسية"
    }]);
  };

  const removeContactPerson = (index) => {
    const updated = contactPersons.filter((_, i) => i !== index);
    setContactPersons(updated);
    updateContract({ contact_persons: updated });
  };

  const updateContactPerson = (index, field, value) => {
    const updated = [...contactPersons];
    updated[index][field] = value;
    setContactPersons(updated);
    updateContract({ contact_persons: updated });
  };

  const updatePaymentTerms = (field, value) => {
    const updated = { ...paymentTerms, [field]: value };
    setPaymentTerms(updated);
    updateContract({ payment_terms: updated });
  };

  const updateContract = (data) => {
    onUpdate({ ...contract, ...data });
  };

  return (
    <div className="space-y-6">
      {/* Payment Terms */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            شروط الدفع التفصيلية
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>طريقة الدفع</Label>
              <Select
                value={paymentTerms.payment_method}
                onValueChange={(value) => updatePaymentTerms('payment_method', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="نقدي">نقدي</SelectItem>
                  <SelectItem value="تحويل بنكي">تحويل بنكي</SelectItem>
                  <SelectItem value="شيك">شيك</SelectItem>
                  <SelectItem value="بطاقة ائتمان">بطاقة ائتمان</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>جدول الدفع</Label>
              <Select
                value={paymentTerms.payment_schedule}
                onValueChange={(value) => updatePaymentTerms('payment_schedule', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="دفعة واحدة">دفعة واحدة</SelectItem>
                  <SelectItem value="شهري">شهري</SelectItem>
                  <SelectItem value="ربع سنوي">ربع سنوي</SelectItem>
                  <SelectItem value="نصف سنوي">نصف سنوي</SelectItem>
                  <SelectItem value="سنوي">سنوي</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>الدفعة المقدمة</Label>
              <Input
                type="number"
                value={paymentTerms.advance_payment || 0}
                onChange={(e) => updatePaymentTerms('advance_payment', parseFloat(e.target.value))}
              />
            </div>

            <div>
              <Label>أيام الاستحقاق</Label>
              <Input
                type="number"
                value={paymentTerms.payment_due_days || 30}
                onChange={(e) => updatePaymentTerms('payment_due_days', parseInt(e.target.value))}
              />
            </div>

            <div>
              <Label>غرامة التأخير (%)</Label>
              <Input
                type="number"
                step="0.1"
                value={paymentTerms.late_payment_penalty || 0}
                onChange={(e) => updatePaymentTerms('late_payment_penalty', parseFloat(e.target.value))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Persons */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center justify-between">
            <span className="flex items-center gap-2">
              <User className="w-5 h-5 text-blue-600" />
              جهات الاتصال
            </span>
            <Button size="sm" onClick={addContactPerson}>
              <Plus className="w-4 h-4 ml-2" />
              إضافة جهة اتصال
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {contactPersons.length === 0 ? (
            <p className="text-center text-gray-500 py-4">
              لم يتم إضافة جهات اتصال بعد
            </p>
          ) : (
            contactPersons.map((person, index) => (
              <Card key={index} className="border-2 border-gray-200">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <h4 className="font-semibold">جهة اتصال {index + 1}</h4>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeContactPerson(index)}
                    >
                      <X className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-3">
                    <div>
                      <Label>الاسم</Label>
                      <Input
                        value={person.name}
                        onChange={(e) => updateContactPerson(index, 'name', e.target.value)}
                        placeholder="الاسم الكامل"
                      />
                    </div>

                    <div>
                      <Label>المسمى الوظيفي</Label>
                      <Input
                        value={person.title}
                        onChange={(e) => updateContactPerson(index, 'title', e.target.value)}
                        placeholder="المدير التنفيذي"
                      />
                    </div>

                    <div>
                      <Label>البريد الإلكتروني</Label>
                      <Input
                        type="email"
                        value={person.email}
                        onChange={(e) => updateContactPerson(index, 'email', e.target.value)}
                        placeholder="email@example.com"
                      />
                    </div>

                    <div>
                      <Label>رقم الهاتف</Label>
                      <Input
                        value={person.phone}
                        onChange={(e) => updateContactPerson(index, 'phone', e.target.value)}
                        placeholder="+971 XX XXX XXXX"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Label>الدور في العقد</Label>
                      <Select
                        value={person.role}
                        onValueChange={(value) => updateContactPerson(index, 'role', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="مدير المشروع">مدير المشروع</SelectItem>
                          <SelectItem value="مسؤول مالي">مسؤول مالي</SelectItem>
                          <SelectItem value="مسؤول تقني">مسؤول تقني</SelectItem>
                          <SelectItem value="جهة اتصال أساسية">جهة اتصال أساسية</SelectItem>
                          <SelectItem value="أخرى">أخرى</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}