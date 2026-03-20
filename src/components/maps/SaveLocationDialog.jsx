import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Home, Briefcase, Star, MapPin, ShoppingCart, Hospital, School } from "lucide-react";
import { useLanguage } from "../hooks/useLanguage";

export default function SaveLocationDialog({ isOpen, onClose, onSave, location, defaultLabel = "" }) {
  const { t, isRTL } = useLanguage();
  const [formData, setFormData] = useState({
    label: defaultLabel,
    custom_label: "",
    description: "",
    category: "other",
    color: "#00B4D8",
    icon: "📍"
  });

  const categories = [
    { value: "home", label: isRTL ? "المنزل" : "Home", icon: Home, color: "#4CAF50" },
    { value: "work", label: isRTL ? "العمل" : "Work", icon: Briefcase, color: "#2196F3" },
    { value: "favorite", label: isRTL ? "المفضلة" : "Favorite", icon: Star, color: "#FFD700" },
    { value: "restaurant", label: isRTL ? "مطعم" : "Restaurant", icon: "🍽️", color: "#FF5722" },
    { value: "shopping", label: isRTL ? "تسوق" : "Shopping", icon: ShoppingCart, color: "#9C27B0" },
    { value: "hospital", label: isRTL ? "مستشفى" : "Hospital", icon: Hospital, color: "#F44336" },
    { value: "school", label: isRTL ? "مدرسة" : "School", icon: School, color: "#FFC107" },
    { value: "other", label: isRTL ? "أخرى" : "Other", icon: MapPin, color: "#607D8B" }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    const selectedCategory = categories.find(c => c.category === formData.category);
    onSave({
      ...formData,
      ...location,
      color: selectedCategory?.color || formData.color
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            {isRTL ? "حفظ الموقع" : "Save Location"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>{isRTL ? "التصنيف" : "Category"}</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData({ ...formData, category: value })}
            >
              <SelectTrigger className="min-h-[52px] text-base">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <SelectItem key={cat.value} value={cat.value} className="text-base py-3">
                      <div className="flex items-center gap-2">
                        {typeof Icon === 'string' ? (
                          <span className="text-xl">{Icon}</span>
                        ) : (
                          <Icon className="w-5 h-5" style={{ color: cat.color }} />
                        )}
                        <span>{cat.label}</span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>{isRTL ? "اسم الموقع" : "Location Name"}</Label>
            <Input
              value={formData.label}
              onChange={(e) => setFormData({ ...formData, label: e.target.value })}
              placeholder={isRTL ? "مثال: منزل أحمد" : "Example: Ahmed's Home"}
              required
              className="min-h-[52px] text-base"
            />
          </div>

          <div>
            <Label>{isRTL ? "ملاحظات إضافية" : "Additional Notes"}</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder={isRTL ? "أضف وصفاً أو ملاحظات..." : "Add description or notes..."}
              className="min-h-[80px] text-base resize-none"
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={onClose} className="min-h-[52px] flex-1 sm:flex-none">
              {isRTL ? "إلغاء" : "Cancel"}
            </Button>
            <Button type="submit" className="bg-[#00B4D8] min-h-[52px] flex-1 sm:flex-none">
              {isRTL ? "حفظ الموقع" : "Save Location"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}