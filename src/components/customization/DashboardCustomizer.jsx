import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Layout, Save, RotateCcw } from "lucide-react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

const DEFAULT_WIDGETS = [
  { id: "revenue", name: "إجمالي الإيرادات", enabled: true },
  { id: "invoices", name: "الفواتير المعلقة", enabled: true },
  { id: "contracts", name: "العقود النشطة", enabled: true },
  { id: "companies", name: "الشركات المسجلة", enabled: true },
  { id: "tasks", name: "المهام", enabled: false },
  { id: "employees", name: "الموظفين", enabled: false },
  { id: "projects", name: "المشاريع", enabled: false },
  { id: "analytics", name: "التحليلات", enabled: false }
];

export default function DashboardCustomizer() {
  const [widgets, setWidgets] = useState(() => {
    const saved = localStorage.getItem('dashboard_widgets');
    return saved ? JSON.parse(saved) : DEFAULT_WIDGETS;
  });

  const handleToggle = (id) => {
    setWidgets(prev => prev.map(w => 
      w.id === id ? { ...w, enabled: !w.enabled } : w
    ));
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(widgets);
    const [reordered] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reordered);

    setWidgets(items);
  };

  const handleSave = () => {
    localStorage.setItem('dashboard_widgets', JSON.stringify(widgets));
    alert("تم حفظ التخصيصات بنجاح!");
    window.location.reload();
  };

  const handleReset = () => {
    setWidgets(DEFAULT_WIDGETS);
    localStorage.removeItem('dashboard_widgets');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Layout className="w-5 h-5 text-purple-600" />
          تخصيص لوحة التحكم
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          قم بترتيب الأدوات وتفعيل/تعطيل العناصر المعروضة في لوحة التحكم
        </p>

        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="widgets">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="space-y-2"
              >
                {widgets.map((widget, index) => (
                  <Draggable key={widget.id} draggableId={widget.id} index={index}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
                      >
                        <Label className="cursor-move">{widget.name}</Label>
                        <Switch
                          checked={widget.enabled}
                          onCheckedChange={() => handleToggle(widget.id)}
                        />
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>

        <div className="flex gap-2 pt-4">
          <Button onClick={handleSave} className="flex-1 bg-purple-600">
            <Save className="w-4 h-4 ml-2" />
            حفظ التغييرات
          </Button>
          <Button onClick={handleReset} variant="outline" className="flex-1">
            <RotateCcw className="w-4 h-4 ml-2" />
            إعادة تعيين
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}