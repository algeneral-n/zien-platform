import React, { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Plus, MoreVertical, Calendar, User, Flag, Clock, 
  Settings2, Palette, GripVertical, Edit2, Trash2, 
  CheckCircle2, Circle, AlertCircle, Timer
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import KanbanTaskCard from "./KanbanTaskCard";
import KanbanColumnSettings from "./KanbanColumnSettings";
import QuickTaskDialog from "./QuickTaskDialog";

// الأعمدة الافتراضية
const DEFAULT_COLUMNS = [
  { id: "pending", title: "معلق", color: "bg-slate-500", icon: Circle, limit: null },
  { id: "in_progress", title: "قيد التنفيذ", color: "bg-blue-500", icon: Timer, limit: 5 },
  { id: "review", title: "مراجعة", color: "bg-yellow-500", icon: AlertCircle, limit: 3 },
  { id: "completed", title: "مكتمل", color: "bg-green-500", icon: CheckCircle2, limit: null },
];

export default function KanbanBoard({ tasks, onTaskUpdate, onTaskCreate, onTaskDelete }) {
  const [columns, setColumns] = useState(DEFAULT_COLUMNS);
  const [tasksByColumn, setTasksByColumn] = useState({});
  const [showSettings, setShowSettings] = useState(false);
  const [showQuickTask, setShowQuickTask] = useState(false);
  const [selectedColumn, setSelectedColumn] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPriority, setFilterPriority] = useState("all");

  // تحميل إعدادات الأعمدة المحفوظة
  useEffect(() => {
    const savedColumns = localStorage.getItem('kanban_columns');
    if (savedColumns) {
      try {
        setColumns(JSON.parse(savedColumns));
      } catch (e) {
        console.log('Using default columns');
      }
    }
  }, []);

  // تنظيم المهام حسب الأعمدة
  useEffect(() => {
    const organized = {};
    columns.forEach(col => {
      organized[col.id] = [];
    });

    const filteredTasks = tasks.filter(task => {
      const matchesSearch = !searchTerm || 
        task.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPriority = filterPriority === "all" || task.priority === filterPriority;
      return matchesSearch && matchesPriority;
    });

    filteredTasks.forEach(task => {
      const status = task.status || "pending";
      if (organized[status]) {
        organized[status].push(task);
      } else {
        organized["pending"].push(task);
      }
    });

    // ترتيب حسب الأولوية
    Object.keys(organized).forEach(key => {
      organized[key].sort((a, b) => {
        const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
        return (priorityOrder[a.priority] || 2) - (priorityOrder[b.priority] || 2);
      });
    });

    setTasksByColumn(organized);
  }, [tasks, columns, searchTerm, filterPriority]);

  // معالجة السحب والإفلات
  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const task = tasks.find(t => t.id === draggableId);
    if (!task) return;

    // التحقق من حد العمود
    const destColumn = columns.find(c => c.id === destination.droppableId);
    if (destColumn?.limit) {
      const destTasks = tasksByColumn[destination.droppableId] || [];
      if (destTasks.length >= destColumn.limit && source.droppableId !== destination.droppableId) {
        toast.error(`العمود "${destColumn.title}" وصل للحد الأقصى (${destColumn.limit} مهام)`);
        return;
      }
    }

    // تحديث الحالة
    const newStatus = destination.droppableId;
    
    // تحديث محلي أولاً للاستجابة السريعة
    const newTasksByColumn = { ...tasksByColumn };
    const sourceList = [...(newTasksByColumn[source.droppableId] || [])];
    const destList = source.droppableId === destination.droppableId 
      ? sourceList 
      : [...(newTasksByColumn[destination.droppableId] || [])];

    const [movedTask] = sourceList.splice(source.index, 1);
    movedTask.status = newStatus;
    destList.splice(destination.index, 0, movedTask);

    newTasksByColumn[source.droppableId] = sourceList;
    newTasksByColumn[destination.droppableId] = destList;
    setTasksByColumn(newTasksByColumn);

    // تحديث في قاعدة البيانات
    try {
      await onTaskUpdate(task.id, { 
        status: newStatus,
        completion_percentage: newStatus === 'completed' ? 100 : 
                              newStatus === 'in_progress' ? 50 : 
                              newStatus === 'review' ? 80 : 0
      });
      
      const statusLabels = { pending: "معلق", in_progress: "قيد التنفيذ", review: "مراجعة", completed: "مكتمل" };
      toast.success(`تم نقل "${task.title}" إلى ${statusLabels[newStatus]}`);
    } catch (error) {
      toast.error("فشل تحديث المهمة");
    }
  };

  // حفظ إعدادات الأعمدة
  const handleSaveColumns = (newColumns) => {
    setColumns(newColumns);
    localStorage.setItem('kanban_columns', JSON.stringify(newColumns));
    setShowSettings(false);
    toast.success("تم حفظ إعدادات الأعمدة");
  };

  // إضافة مهمة سريعة
  const handleQuickTaskCreate = async (taskData) => {
    await onTaskCreate({ ...taskData, status: selectedColumn || "pending" });
    setShowQuickTask(false);
    setSelectedColumn(null);
  };

  const priorityColors = {
    urgent: "bg-red-100 text-red-700 border-red-300",
    high: "bg-orange-100 text-orange-700 border-orange-300",
    medium: "bg-blue-100 text-blue-700 border-blue-300",
    low: "bg-gray-100 text-gray-600 border-gray-300"
  };

  return (
    <div className="h-full flex flex-col">
      {/* شريط الأدوات */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 p-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border-2 border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <Input
            placeholder="بحث في المهام..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-64"
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Flag className="w-4 h-4" />
                الأولوية
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setFilterPriority("all")}>
                الكل
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setFilterPriority("urgent")}>
                <span className="w-2 h-2 rounded-full bg-red-500 mr-2" /> عاجل
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterPriority("high")}>
                <span className="w-2 h-2 rounded-full bg-orange-500 mr-2" /> عالي
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterPriority("medium")}>
                <span className="w-2 h-2 rounded-full bg-blue-500 mr-2" /> متوسط
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterPriority("low")}>
                <span className="w-2 h-2 rounded-full bg-gray-400 mr-2" /> منخفض
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => setShowSettings(true)}
            variant="outline"
            className="gap-2"
          >
            <Settings2 className="w-4 h-4" />
            تخصيص الأعمدة
          </Button>
          <Button
            onClick={() => {
              setSelectedColumn("pending");
              setShowQuickTask(true);
            }}
            className="gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
          >
            <Plus className="w-4 h-4" />
            مهمة جديدة
          </Button>
        </div>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex-1 overflow-x-auto pb-4">
          <div className="flex gap-4 min-w-max h-full">
            {columns.map((column) => {
              const ColumnIcon = column.icon || Circle;
              const columnTasks = tasksByColumn[column.id] || [];
              const isOverLimit = column.limit && columnTasks.length >= column.limit;

              return (
                <div
                  key={column.id}
                  className="w-80 flex-shrink-0 flex flex-col"
                >
                  {/* رأس العمود */}
                  <div className={`rounded-t-2xl p-4 ${column.color} text-white`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ColumnIcon className="w-5 h-5" />
                        <h3 className="font-bold text-lg">{column.title}</h3>
                        <Badge 
                          variant="secondary" 
                          className={`${isOverLimit ? 'bg-red-200 text-red-800' : 'bg-white/20 text-white'}`}
                        >
                          {columnTasks.length}
                          {column.limit && `/${column.limit}`}
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-white hover:bg-white/20 h-8 w-8"
                        onClick={() => {
                          setSelectedColumn(column.id);
                          setShowQuickTask(true);
                        }}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* محتوى العمود */}
                  <Droppable droppableId={column.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 p-3 rounded-b-2xl transition-colors min-h-[400px] ${
                          snapshot.isDraggingOver
                            ? 'bg-blue-50 dark:bg-blue-900/30 border-2 border-dashed border-blue-400'
                            : 'bg-gray-100 dark:bg-gray-800/50'
                        }`}
                      >
                        <AnimatePresence>
                          {columnTasks.map((task, index) => (
                            <Draggable
                              key={task.id}
                              draggableId={task.id}
                              index={index}
                            >
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className="mb-3"
                                >
                                  <KanbanTaskCard
                                    task={task}
                                    isDragging={snapshot.isDragging}
                                    onEdit={(task) => console.log('Edit', task)}
                                    onDelete={onTaskDelete}
                                  />
                                </div>
                              )}
                            </Draggable>
                          ))}
                        </AnimatePresence>
                        {provided.placeholder}

                        {columnTasks.length === 0 && !snapshot.isDraggingOver && (
                          <div className="text-center py-8 text-gray-400">
                            <Circle className="w-12 h-12 mx-auto mb-2 opacity-30" />
                            <p className="text-sm">اسحب المهام هنا</p>
                          </div>
                        )}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </div>
      </DragDropContext>

      {/* نوافذ الحوار */}
      {showSettings && (
        <KanbanColumnSettings
          columns={columns}
          onSave={handleSaveColumns}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showQuickTask && (
        <QuickTaskDialog
          defaultStatus={selectedColumn}
          onSave={handleQuickTaskCreate}
          onClose={() => {
            setShowQuickTask(false);
            setSelectedColumn(null);
          }}
        />
      )}
    </div>
  );
}