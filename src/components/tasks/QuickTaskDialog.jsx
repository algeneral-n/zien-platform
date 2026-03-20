import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Flag, Clock, User, Zap } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

export default function QuickTaskDialog({ defaultStatus, onSave, onClose }) {
  const [task, setTask] = useState({
    title: "",
    description: "",
    priority: "medium",
    category: "development",
    deadline: null,
    estimated_hours: 2,
    assigned_to: ""
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    if (!task.title.trim()) {
      alert("يرجى إدخال عنوان المهمة");
      return;
    }

    setIsLoading(true);
    try {
      await onSave({
        ...task,
        status: defaultStatus || "pending",
        completion_percentage: 0
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Zap className="w-5 h-5 text-yellow-500" />
            مهمة جديدة
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* العنوان */}
          <div>
            <Label className="text-sm font-medium">العنوان *</Label>
            <Input
              value={task.title}
              onChange={(e) => setTask({ ...task, title: e.target.value })}
              placeholder="عنوان المهمة..."
              className="mt-1"
              autoFocus
            />
          </div>

          {/* الوصف */}
          <div>
            <Label className="text-sm font-medium">الوصف</Label>
            <Textarea
              value={task.description}
              onChange={(e) => setTask({ ...task, description: e.target.value })}
              placeholder="وصف المهمة (اختياري)..."
              className="mt-1 h-20"
            />
          </div>

          {/* الأولوية والفئة */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium flex items-center gap-1">
                <Flag className="w-4 h-4" />
                الأولوية
              </Label>
              <Select
                value={task.priority}
                onValueChange={(value) => setTask({ ...task, priority: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="urgent">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-red-500" />
                      عاجل
                    </span>
                  </SelectItem>
                  <SelectItem value="high">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-orange-500" />
                      عالي
                    </span>
                  </SelectItem>
                  <SelectItem value="medium">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                      متوسط
                    </span>
                  </SelectItem>
                  <SelectItem value="low">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-gray-400" />
                      منخفض
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium">الفئة</Label>
              <Select
                value={task.category}
                onValueChange={(value) => setTask({ ...task, category: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="development">تطوير</SelectItem>
                  <SelectItem value="design">تصميم</SelectItem>
                  <SelectItem value="marketing">تسويق</SelectItem>
                  <SelectItem value="sales">مبيعات</SelectItem>
                  <SelectItem value="hr">موارد بشرية</SelectItem>
                  <SelectItem value="finance">مالية</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* التاريخ والساعات */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium flex items-center gap-1">
                <CalendarIcon className="w-4 h-4" />
                موعد التسليم
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full mt-1 justify-start text-right"
                  >
                    {task.deadline ? (
                      format(new Date(task.deadline), "d MMMM yyyy", { locale: ar })
                    ) : (
                      <span className="text-gray-400">اختر تاريخ</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={task.deadline ? new Date(task.deadline) : undefined}
                    onSelect={(date) => setTask({ ...task, deadline: date?.toISOString().split('T')[0] })}
                    locale={ar}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label className="text-sm font-medium flex items-center gap-1">
                <Clock className="w-4 h-4" />
                الساعات المقدرة
              </Label>
              <Input
                type="number"
                value={task.estimated_hours}
                onChange={(e) => setTask({ ...task, estimated_hours: parseInt(e.target.value) || 0 })}
                min="1"
                className="mt-1"
              />
            </div>
          </div>

          {/* المكلف */}
          <div>
            <Label className="text-sm font-medium flex items-center gap-1">
              <User className="w-4 h-4" />
              المكلف بالمهمة
            </Label>
            <Input
              value={task.assigned_to}
              onChange={(e) => setTask({ ...task, assigned_to: e.target.value })}
              placeholder="البريد الإلكتروني للمكلف..."
              className="mt-1"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            إلغاء
          </Button>
          <Button 
            onClick={handleSave}
            disabled={isLoading || !task.title.trim()}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
          >
            {isLoading ? "جاري الإنشاء..." : "إنشاء المهمة"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}