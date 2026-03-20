import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";
import { User, Mail, Phone, MapPin, Edit, Save, X } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function PersonalInfo({ employee, user }) {
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    phone: employee.phone || '',
    address: employee.address || '',
    emergency_contact_name: employee.emergency_contact_name || '',
    emergency_contact_phone: employee.emergency_contact_phone || ''
  });

  const handleSave = async () => {
    try {
      await base44.entities.Employee.update(employee.id, formData);
      setEditing(false);
      toast.success('✅ تم تحديث معلوماتك بنجاح');
    } catch (error) {
      console.error('Update error:', error);
      toast.error('فشل التحديث');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <User className="w-6 h-6 text-blue-600" />
              المعلومات الشخصية
            </CardTitle>
            {!editing ? (
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                <Edit className="w-4 h-4 ml-2" />
                تعديل
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSave} className="bg-green-600">
                  <Save className="w-4 h-4 ml-2" />
                  حفظ
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => {
                    setEditing(false);
                    setFormData({
                      phone: employee.phone || '',
                      address: employee.address || '',
                      emergency_contact_name: employee.emergency_contact_name || '',
                      emergency_contact_phone: employee.emergency_contact_phone || ''
                    });
                  }}
                >
                  <X className="w-4 h-4 ml-2" />
                  إلغاء
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Read-only fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-600">الاسم الكامل</Label>
              <div className="mt-1 p-3 bg-gray-50 rounded-lg">
                <p className="font-semibold">{employee.full_name}</p>
              </div>
            </div>
            <div>
              <Label className="text-gray-600">البريد الإلكتروني</Label>
              <div className="mt-1 p-3 bg-gray-50 rounded-lg flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-500" />
                <p className="font-semibold">{employee.email}</p>
              </div>
            </div>
            <div>
              <Label className="text-gray-600">الوظيفة</Label>
              <div className="mt-1 p-3 bg-gray-50 rounded-lg">
                <p className="font-semibold">{employee.job_title}</p>
              </div>
            </div>
            <div>
              <Label className="text-gray-600">القسم</Label>
              <div className="mt-1 p-3 bg-gray-50 rounded-lg">
                <p className="font-semibold">{employee.department}</p>
              </div>
            </div>
          </div>

          {/* Editable fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>رقم الهاتف</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                disabled={!editing}
                className="mt-1"
              />
            </div>
            <div>
              <Label>العنوان</Label>
              <Input
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                disabled={!editing}
                className="mt-1"
              />
            </div>
            <div>
              <Label>جهة اتصال الطوارئ</Label>
              <Input
                value={formData.emergency_contact_name}
                onChange={(e) => setFormData({...formData, emergency_contact_name: e.target.value})}
                disabled={!editing}
                className="mt-1"
                placeholder="الاسم"
              />
            </div>
            <div>
              <Label>هاتف الطوارئ</Label>
              <Input
                value={formData.emergency_contact_phone}
                onChange={(e) => setFormData({...formData, emergency_contact_phone: e.target.value})}
                disabled={!editing}
                className="mt-1"
                placeholder="رقم الهاتف"
              />
            </div>
          </div>

          {/* Employment Details */}
          <div className="bg-blue-50 rounded-lg p-4 mt-6">
            <h4 className="font-semibold mb-3">تفاصيل التوظيف</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">تاريخ الانضمام</p>
                <p className="font-semibold">
                  {employee.hire_date ? new Date(employee.hire_date).toLocaleDateString('ar-SA') : 'غير محدد'}
                </p>
              </div>
              <div>
                <p className="text-gray-600">الحالة</p>
                <Badge className={
                  employee.status === 'نشط' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }>
                  {employee.status}
                </Badge>
              </div>
              <div>
                <p className="text-gray-600">نوع العقد</p>
                <p className="font-semibold">{employee.contract_type || 'دوام كامل'}</p>
              </div>
              <div>
                <p className="text-gray-600">المدير المباشر</p>
                <p className="font-semibold">{employee.manager || 'غير محدد'}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}