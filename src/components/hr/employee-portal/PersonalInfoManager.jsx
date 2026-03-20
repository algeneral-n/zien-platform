import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Phone, Mail, MapPin, AlertCircle, Save, Edit2 } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function PersonalInfoManager({ employee, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    phone: employee.phone || '',
    address: employee.address || '',
    emergency_contact: employee.emergency_contact || {
      name: '',
      phone: '',
      relationship: ''
    }
  });

  const queryClient = useQueryClient();

  const updateEmployeeMutation = useMutation({
    mutationFn: (data) => base44.entities.Employee.update(employee.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['employees']);
      toast.success("تم تحديث المعلومات بنجاح");
      setEditing(false);
      if (onUpdate) onUpdate();
    },
    onError: () => {
      toast.error("خطأ في تحديث المعلومات");
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateEmployeeMutation.mutate(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleEmergencyContactChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      emergency_contact: {
        ...prev.emergency_contact,
        [field]: value
      }
    }));
  };

  return (
    <div className="space-y-6">
      {/* Personal Information */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-blue-500" />
              المعلومات الشخصية
            </CardTitle>
            {!editing && (
              <Button
                variant="outline"
                onClick={() => setEditing(true)}
                size="sm"
              >
                <Edit2 className="w-4 h-4 ml-2" />
                تعديل
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Read-only Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <Label className="text-gray-600">الاسم الكامل</Label>
                <p className="font-bold text-gray-900">{employee.full_name}</p>
              </div>
              <div>
                <Label className="text-gray-600">البريد الإلكتروني</Label>
                <p className="font-bold text-gray-900 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-500" />
                  {employee.email}
                </p>
              </div>
              <div>
                <Label className="text-gray-600">القسم</Label>
                <p className="font-bold text-gray-900">{employee.department}</p>
              </div>
              <div>
                <Label className="text-gray-600">المسمى الوظيفي</Label>
                <p className="font-bold text-gray-900">{employee.position}</p>
              </div>
              <div>
                <Label className="text-gray-600">رقم الهوية الوطنية</Label>
                <p className="font-bold text-gray-900">{employee.national_id || 'غير محدد'}</p>
              </div>
              <div>
                <Label className="text-gray-600">رقم الحساب البنكي</Label>
                <p className="font-bold text-gray-900">{employee.bank_account || 'غير محدد'}</p>
              </div>
            </div>

            {/* Editable Fields */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="phone">رقم الهاتف</Label>
                <div className="relative">
                  <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    disabled={!editing}
                    className="pr-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">العنوان</Label>
                <div className="relative">
                  <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    disabled={!editing}
                    className="pr-10"
                  />
                </div>
              </div>
            </div>

            {editing && (
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditing(false);
                    setFormData({
                      phone: employee.phone || '',
                      address: employee.address || '',
                      emergency_contact: employee.emergency_contact || {
                        name: '',
                        phone: '',
                        relationship: ''
                      }
                    });
                  }}
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={updateEmployeeMutation.isPending}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600"
                >
                  <Save className="w-4 h-4 ml-2" />
                  {updateEmployeeMutation.isPending ? "جاري الحفظ..." : "حفظ التغييرات"}
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Emergency Contact */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            جهة الاتصال في حالات الطوارئ
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="emergency_name">الاسم</Label>
              <Input
                id="emergency_name"
                value={formData.emergency_contact.name}
                onChange={(e) => handleEmergencyContactChange('name', e.target.value)}
                disabled={!editing}
              />
            </div>

            <div>
              <Label htmlFor="emergency_phone">رقم الهاتف</Label>
              <Input
                id="emergency_phone"
                type="tel"
                value={formData.emergency_contact.phone}
                onChange={(e) => handleEmergencyContactChange('phone', e.target.value)}
                disabled={!editing}
              />
            </div>

            <div>
              <Label htmlFor="emergency_relationship">صلة القرابة</Label>
              <Input
                id="emergency_relationship"
                value={formData.emergency_contact.relationship}
                onChange={(e) => handleEmergencyContactChange('relationship', e.target.value)}
                disabled={!editing}
                placeholder="مثل: أب، أم، أخ، زوج/ة"
              />
            </div>

            {editing && (
              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={updateEmployeeMutation.isPending}
                  className="bg-gradient-to-r from-red-500 to-orange-600"
                >
                  <Save className="w-4 h-4 ml-2" />
                  {updateEmployeeMutation.isPending ? "جاري الحفظ..." : "حفظ جهة الاتصال"}
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Skills */}
      {employee.skills && employee.skills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>المهارات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {employee.skills.map((skill, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="px-3 py-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-full text-sm font-semibold"
                >
                  {skill}
                </motion.span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}