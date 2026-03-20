import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Settings, Plus, Eye, EyeOff, GripVertical } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function CustomizableDashboard({ user, children }) {
  const [settings, setSettings] = useState(null);
  const [widgets, setWidgets] = useState([]);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    loadSettings();
  }, [user]);

  const loadSettings = async () => {
    try {
      const userSettings = await base44.entities.DashboardSettings.filter({ 
        user_email: user.email 
      });

      if (userSettings.length > 0) {
        setSettings(userSettings[0]);
        setWidgets(userSettings[0].widget_layout || getDefaultWidgets());
      } else {
        const defaultWidgets = getDefaultWidgets();
        const newSettings = await base44.entities.DashboardSettings.create({
          user_email: user.email,
          widget_layout: defaultWidgets,
          quick_actions: ["invoices", "contracts", "payments"],
          theme: "light"
        });
        setSettings(newSettings);
        setWidgets(defaultWidgets);
      }
    } catch (error) {
      console.error('Settings load error:', error);
      setWidgets(getDefaultWidgets());
    }
  };

  const getDefaultWidgets = () => [
    { id: "stats", type: "stats", position: 0, size: "full", visible: true },
    { id: "revenue", type: "chart", position: 1, size: "half", visible: true },
    { id: "invoices", type: "chart", position: 2, size: "half", visible: true },
    { id: "activity", type: "list", position: 3, size: "full", visible: true },
    { id: "ai-insights", type: "ai", position: 4, size: "half", visible: true },
    { id: "quick-actions", type: "actions", position: 5, size: "half", visible: true }
  ];

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const items = Array.from(widgets);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const updatedItems = items.map((item, index) => ({
      ...item,
      position: index
    }));

    setWidgets(updatedItems);
    
    if (settings) {
      await base44.entities.DashboardSettings.update(settings.id, {
        widget_layout: updatedItems
      });
      toast.success('تم حفظ التخطيط');
    }
  };

  const toggleWidgetVisibility = async (widgetId) => {
    const updated = widgets.map(w => 
      w.id === widgetId ? { ...w, visible: !w.visible } : w
    );
    setWidgets(updated);
    
    if (settings) {
      await base44.entities.DashboardSettings.update(settings.id, {
        widget_layout: updated
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">لوحة التحكم المخصصة</h2>
        <div className="flex gap-2">
          <Button
            variant={editMode ? "default" : "outline"}
            onClick={() => setEditMode(!editMode)}
          >
            <Settings className="w-4 h-4 ml-2" />
            {editMode ? 'حفظ' : 'تخصيص'}
          </Button>
        </div>
      </div>

      {editMode && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <p className="text-sm text-blue-800 mb-3">
              اسحب الودجات لإعادة ترتيبها، أو انقر على العين لإخفائها
            </p>
            <div className="flex flex-wrap gap-2">
              {widgets.map(widget => (
                <Badge
                  key={widget.id}
                  className="cursor-pointer"
                  variant={widget.visible ? "default" : "outline"}
                  onClick={() => toggleWidgetVisibility(widget.id)}
                >
                  {widget.visible ? <Eye className="w-3 h-3 ml-1" /> : <EyeOff className="w-3 h-3 ml-1" />}
                  {widget.id}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="dashboard">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="space-y-4"
            >
              {widgets
                .filter(w => w.visible)
                .map((widget, index) => (
                  <Draggable
                    key={widget.id}
                    draggableId={widget.id}
                    index={index}
                    isDragDisabled={!editMode}
                  >
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className="relative"
                      >
                        {editMode && (
                          <div
                            {...provided.dragHandleProps}
                            className="absolute -left-8 top-1/2 -translate-y-1/2 cursor-move"
                          >
                            <GripVertical className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                        <div className={editMode ? 'ring-2 ring-blue-300 rounded-lg' : ''}>
                          {React.Children.toArray(children)[index]}
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}