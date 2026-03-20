import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Palette, Type, Image as ImageIcon, Save, Eye } from "lucide-react";
import { motion } from "framer-motion";

export default function TemplateCustomizer({ template, type, onSave, onPreview }) {
  const [customization, setCustomization] = useState({
    template_name: `نموذج ${type} مخصص`,
    primary_color: "#00B4D8",
    secondary_color: "#0077B6",
    accent_color: "#03045E",
    font_family: "default",
    show_logo: true,
    show_tax_number: true,
    header_text: "",
    footer_text: "",
    language: "ar"
  });

  const handleSave = () => {
    onSave(customization);
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white border-blue-200 shadow-xl">
        <CardHeader className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-t-xl">
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-6 h-6" />
            تخصيص النموذج
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          {/* Name */}
          <div>
            <Label>اسم النموذج</Label>
            <Input
              value={customization.template_name}
              onChange={(e) => setCustomization({ ...customization, template_name: e.target.value })}
              className="mt-1"
            />
          </div>

          {/* Colors */}
          <div>
            <Label className="text-lg font-bold mb-3 block">الألوان</Label>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>اللون الأساسي</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    type="color"
                    value={customization.primary_color}
                    onChange={(e) => setCustomization({ ...customization, primary_color: e.target.value })}
                    className="w-16 h-10"
                  />
                  <Input
                    value={customization.primary_color}
                    onChange={(e) => setCustomization({ ...customization, primary_color: e.target.value })}
                    className="flex-1"
                  />
                </div>
              </div>

              <div>
                <Label>اللون الثانوي</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    type="color"
                    value={customization.secondary_color}
                    onChange={(e) => setCustomization({ ...customization, secondary_color: e.target.value })}
                    className="w-16 h-10"
                  />
                  <Input
                    value={customization.secondary_color}
                    onChange={(e) => setCustomization({ ...customization, secondary_color: e.target.value })}
                    className="flex-1"
                  />
                </div>
              </div>

              <div>
                <Label>لون التمييز</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    type="color"
                    value={customization.accent_color}
                    onChange={(e) => setCustomization({ ...customization, accent_color: e.target.value })}
                    className="w-16 h-10"
                  />
                  <Input
                    value={customization.accent_color}
                    onChange={(e) => setCustomization({ ...customization, accent_color: e.target.value })}
                    className="flex-1"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Font */}
          <div>
            <Label>نوع الخط</Label>
            <Select value={customization.font_family} onValueChange={(value) => setCustomization({ ...customization, font_family: value })}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">افتراضي</SelectItem>
                <SelectItem value="serif">Serif (رسمي)</SelectItem>
                <SelectItem value="sans">Sans Serif (عصري)</SelectItem>
                <SelectItem value="modern">Modern (حديث)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Language */}
          <div>
            <Label>اللغة</Label>
            <Select value={customization.language} onValueChange={(value) => setCustomization({ ...customization, language: value })}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ar">عربي</SelectItem>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="both">ثنائي اللغة</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Options */}
          <div className="space-y-4">
            <Label className="text-lg font-bold">خيارات العرض</Label>
            
            <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-blue-600" />
                <Label>إظهار الشعار</Label>
              </div>
              <Switch
                checked={customization.show_logo}
                onCheckedChange={(checked) => setCustomization({ ...customization, show_logo: checked })}
              />
            </div>

            <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <Type className="w-5 h-5 text-blue-600" />
                <Label>إظهار الرقم الضريبي</Label>
              </div>
              <Switch
                checked={customization.show_tax_number}
                onCheckedChange={(checked) => setCustomization({ ...customization, show_tax_number: checked })}
              />
            </div>
          </div>

          {/* Custom Text */}
          <div>
            <Label>نص الترويسة المخصص</Label>
            <Textarea
              value={customization.header_text}
              onChange={(e) => setCustomization({ ...customization, header_text: e.target.value })}
              className="mt-1"
              rows={2}
              placeholder="شكراً لتعاملكم معنا..."
            />
          </div>

          <div>
            <Label>نص التذييل المخصص</Label>
            <Textarea
              value={customization.footer_text}
              onChange={(e) => setCustomization({ ...customization, footer_text: e.target.value })}
              className="mt-1"
              rows={2}
              placeholder="نتطلع للعمل معكم..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={() => onPreview(customization)}
              variant="outline"
              className="flex-1 border-blue-300 hover:bg-blue-50"
            >
              <Eye className="w-5 h-5 ml-2" />
              معاينة
            </Button>
            <Button
              onClick={handleSave}
              className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700"
            >
              <Save className="w-5 h-5 ml-2" />
              حفظ النموذج
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Preview Card */}
      <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
        <CardContent className="p-6">
          <h3 className="font-bold text-blue-900 mb-3">💡 نصائح التخصيص:</h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li>• اختر ألواناً متناسقة مع هوية شركتك</li>
            <li>• استخدم خطوطاً واضحة وسهلة القراءة</li>
            <li>• تأكد من إضافة معلومات الاتصال الكاملة</li>
            <li>• يمكنك حفظ عدة نماذج مخصصة</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}