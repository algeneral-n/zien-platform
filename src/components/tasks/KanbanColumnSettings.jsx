import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Plus, Trash2, GripVertical, Palette, Circle, Timer, 
  CheckCircle2, AlertCircle, XCircle, Eye, Archive
} from "lucide-react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

const AVAILABLE_COLORS = [
  { id: "slate", class: "bg-slate-500", label: "رمادي" },
  { id: "blue", class: "bg-blue-500", label: "أزرق" },
  { id: "cyan", class: "bg-cyan-500", label: "سماوي" },
  { id: "green", class: "bg-green-500", label: "أخضر" },
  { id: "yellow", class: "bg-yellow-500", label: "أصفر" },
  { id: "orange", class: "bg-orange-500", label: "برتقالي" },
  { id: "red", class: "bg-red-500", label: "أحمر" },
  { id: "purple", class: "bg-purple-500", label: "بنفسجي" },
  { id: "pink", class: "bg-pink-500", label: "وردي" },
];

const AVAILABLE_ICONS = [
  { id: "circle", component: Circle, label: "دائرة" },
  { id: "timer", component: Timer, label: "مؤقت" },
  { id: "check", component: CheckCircle2, label: "اكتمال" },
  { id: "alert", component: AlertCircle, label: "تنبيه" },
  { id: "x", component: XCircle, label: "إلغاء" },
  { id: "eye", component: Eye, label: "مراجعة" },
  { id: "archive", component: Archive, label: "أرشيف" },
];

export default function KanbanColumnSettings({ columns, onSave, onClose }) {
  const [editedColumns, setEditedColumns] = useState([...columns]);
  const [showColorPicker, setShowColorPicker] = useState(null);
  const [showIconPicker, setShowIconPicker] = useState(null);

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    
    const items = Array.from(editedColumns);
    const [reordered] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reordered);
    
    setEditedColumns(items);
  };

  const addColumn = () => {
    const newColumn = {
      id: `custom_${Date.now()}`,
      title: "عمود جديد",
      color: "bg-slate-500",
      icon: Circle,
      limit: null
    };
    setEditedColumns([...editedColumns, newColumn]);
  };

  const updateColumn = (index, field, value) => {
    const updated = [...editedColumns];
    updated[index] = { ...updated[index], [field]: value };
    setEditedColumns(updated);
  };

  const removeColumn = (index) => {
    if (editedColumns.length <= 2) {
      alert("يجب أن يكون هناك عمودين على الأقل");
      return;
    }
    setEditedColumns(editedColumns.filter((_, i) => i !== index));
  };

  const getIconComponent = (iconId) => {
    const found = AVAILABLE_ICONS.find(i => i.id === iconId);
    return found?.component || Circle;
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">تخصيص أعمدة Kanban</DialogTitle>
        </DialogHeader>

        <div className="py-4">
          <p className="text-sm text-gray-500 mb-4">
            قم بتخصيص الأعمدة حسب سير عمل فريقك. يمكنك إضافة، حذف، وإعادة ترتيب الأعمدة.
          </p>

          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="columns">
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="space-y-3"
                >
                  {editedColumns.map((column, index) => {
                    const IconComponent = column.icon || Circle;
                    
                    return (
                      <Draggable
                        key={column.id}
                        draggableId={column.id}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`
                              flex items-center gap-3 p-4 rounded-xl border-2
                              ${snapshot.isDragging ? 'border-blue-400 shadow-lg' : 'border-gray-200'}
                              bg-white dark:bg-gray-800
                            `}
                          >
                            <div
                              {...provided.dragHandleProps}
                              className="cursor-grab active:cursor-grabbing"
                            >
                              <GripVertical className="w-5 h-5 text-gray-400" />
                            </div>

                            {/* اللون */}
                            <div className="relative">
                              <button
                                onClick={() => setShowColorPicker(showColorPicker === index ? null : index)}
                                className={`w-10 h-10 rounded-lg ${column.color} flex items-center justify-center`}
                              >
                                <IconComponent className="w-5 h-5 text-white" />
                              </button>
                              
                              {showColorPicker === index && (
                                <div className="absolute top-12 right-0 z-50 p-3 bg-white dark:bg-gray-800 rounded-xl shadow-xl border-2 border-gray-200">
                                  <div className="grid grid-cols-3 gap-2">
                                    {AVAILABLE_COLORS.map((color) => (
                                      <button
                                        key={color.id}
                                        onClick={() => {
                                          updateColumn(index, 'color', color.class);
                                          setShowColorPicker(null);
                                        }}
                                        className={`w-8 h-8 rounded-lg ${color.class} hover:scale-110 transition-transform`}
                                        title={color.label}
                                      />
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* الأيقونة */}
                            <div className="relative">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => setShowIconPicker(showIconPicker === index ? null : index)}
                              >
                                <IconComponent className="w-4 h-4" />
                              </Button>
                              
                              {showIconPicker === index && (
                                <div className="absolute top-12 right-0 z-50 p-3 bg-white dark:bg-gray-800 rounded-xl shadow-xl border-2 border-gray-200">
                                  <div className="grid grid-cols-4 gap-2">
                                    {AVAILABLE_ICONS.map((icon) => {
                                      const Icon = icon.component;
                                      return (
                                        <button
                                          key={icon.id}
                                          onClick={() => {
                                            updateColumn(index, 'icon', icon.component);
                                            setShowIconPicker(null);
                                          }}
                                          className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center"
                                          title={icon.label}
                                        >
                                          <Icon className="w-4 h-4" />
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* العنوان */}
                            <div className="flex-1">
                              <Input
                                value={column.title}
                                onChange={(e) => updateColumn(index, 'title', e.target.value)}
                                placeholder="اسم العمود"
                                className="font-medium"
                              />
                            </div>

                            {/* الحد الأقصى */}
                            <div className="w-24">
                              <Input
                                type="number"
                                value={column.limit || ''}
                                onChange={(e) => updateColumn(index, 'limit', e.target.value ? parseInt(e.target.value) : null)}
                                placeholder="لا حد"
                                min="1"
                                className="text-center"
                              />
                              <span className="text-xs text-gray-400 block text-center mt-1">الحد الأقصى</span>
                            </div>

                            {/* حذف */}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeColumn(index)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </Draggable>
                    );
                  })}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>

          <Button
            onClick={addColumn}
            variant="outline"
            className="w-full mt-4 border-dashed border-2"
          >
            <Plus className="w-4 h-4 ml-2" />
            إضافة عمود جديد
          </Button>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            إلغاء
          </Button>
          <Button 
            onClick={() => onSave(editedColumns)}
            className="bg-gradient-to-r from-cyan-500 to-blue-600"
          >
            حفظ التغييرات
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}