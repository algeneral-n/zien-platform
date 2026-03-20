import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Hash, Lock, Users, Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function CreateChannelDialog({ 
  open, 
  onOpenChange, 
  onCreateChannel,
  invoices,
  contracts,
  quotes
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "public",
    linked_entity_type: "none",
    linked_entity_id: "",
    color: "#6366f1"
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await onCreateChannel(formData);
      onOpenChange(false);
      setFormData({
        name: "",
        description: "",
        type: "public",
        linked_entity_type: "none",
        linked_entity_id: "",
        color: "#6366f1"
      });
    } catch (error) {
      console.error("Error creating channel:", error);
      alert("حدث خطأ أثناء إنشاء القناة");
    } finally {
      setLoading(false);
    }
  };

  const colors = [
    { value: "#6366f1", label: "أزرق" },
    { value: "#ec4899", label: "وردي" },
    { value: "#10b981", label: "أخضر" },
    { value: "#f59e0b", label: "برتقالي" },
    { value: "#8b5cf6", label: "بنفسجي" },
    { value: "#ef4444", label: "أحمر" }
  ];

  const getLinkedEntities = () => {
    switch (formData.linked_entity_type) {
      case "invoice":
        return invoices || [];
      case "contract":
        return contracts || [];
      case "quote":
        return quotes || [];
      default:
        return [];
    }
  };

  const linkedEntities = getLinkedEntities();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Hash className="w-6 h-6 text-pink-600" />
            إنشاء قناة جديدة
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {/* Channel Name */}
          <div>
            <Label>اسم القناة *</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="مثال: فريق التطوير"
              required
              className="mt-1"
            />
          </div>

          {/* Description */}
          <div>
            <Label>الوصف</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="وصف مختصر للقناة..."
              rows={3}
              className="mt-1"
            />
          </div>

          {/* Channel Type */}
          <div>
            <Label>نوع القناة</Label>
            <div className="grid grid-cols-2 gap-4 mt-2">
              <button
                type="button"
                onClick={() => setFormData({...formData, type: "public"})}
                className={`flex items-center gap-3 p-4 border-2 rounded-xl transition-all ${
                  formData.type === "public"
                    ? "border-pink-500 bg-pink-50"
                    : "border-gray-200 hover:border-pink-300"
                }`}
              >
                <Hash className="w-5 h-5 text-pink-600" />
                <div className="text-right">
                  <p className="font-semibold">عامة</p>
                  <p className="text-xs text-gray-600">يمكن للجميع الوصول</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFormData({...formData, type: "private"})}
                className={`flex items-center gap-3 p-4 border-2 rounded-xl transition-all ${
                  formData.type === "private"
                    ? "border-pink-500 bg-pink-50"
                    : "border-gray-200 hover:border-pink-300"
                }`}
              >
                <Lock className="w-5 h-5 text-pink-600" />
                <div className="text-right">
                  <p className="font-semibold">خاصة</p>
                  <p className="text-xs text-gray-600">للمدعوين فقط</p>
                </div>
              </button>
            </div>
          </div>

          {/* Link to Entity */}
          <div>
            <Label>ربط بكيان (اختياري)</Label>
            <Select 
              value={formData.linked_entity_type} 
              onValueChange={(value) => setFormData({...formData, linked_entity_type: value, linked_entity_id: ""})}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">بدون ربط</SelectItem>
                <SelectItem value="invoice">فاتورة</SelectItem>
                <SelectItem value="contract">عقد</SelectItem>
                <SelectItem value="quote">عرض سعر</SelectItem>
                <SelectItem value="project">مشروع</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Select Linked Entity */}
          {formData.linked_entity_type !== "none" && formData.linked_entity_type !== "project" && (
            <div>
              <Label>اختر {
                formData.linked_entity_type === "invoice" ? "الفاتورة" :
                formData.linked_entity_type === "contract" ? "العقد" :
                "عرض السعر"
              }</Label>
              <Select 
                value={formData.linked_entity_id} 
                onValueChange={(value) => setFormData({...formData, linked_entity_id: value})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="اختر..." />
                </SelectTrigger>
                <SelectContent>
                  {linkedEntities.map((entity) => (
                    <SelectItem key={entity.id} value={entity.id}>
                      {entity.invoice_number || entity.contract_number || entity.quote_number} - {entity.client_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Color */}
          <div>
            <Label>لون القناة</Label>
            <div className="grid grid-cols-6 gap-2 mt-2">
              {colors.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => setFormData({...formData, color: color.value})}
                  className={`w-full aspect-square rounded-lg transition-all ${
                    formData.color === color.value
                      ? "ring-2 ring-offset-2 ring-pink-500 scale-110"
                      : "hover:scale-105"
                  }`}
                  style={{ backgroundColor: color.value }}
                  title={color.label}
                />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="flex-1"
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              disabled={loading || !formData.name}
              className="flex-1 bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                  جاري الإنشاء...
                </>
              ) : (
                "إنشاء القناة"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}