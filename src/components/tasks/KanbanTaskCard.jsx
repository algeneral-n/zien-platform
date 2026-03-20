import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Calendar, User, Flag, Clock, MoreVertical, 
  Edit2, Trash2, MessageSquare, Paperclip
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion } from "framer-motion";
import { format, isToday, isTomorrow, isPast } from "date-fns";
import { ar } from "date-fns/locale";

export default function KanbanTaskCard({ task, isDragging, onEdit, onDelete }) {
  const priorityConfig = {
    urgent: { color: "bg-red-500", label: "عاجل", border: "border-l-red-500" },
    high: { color: "bg-orange-500", label: "عالي", border: "border-l-orange-500" },
    medium: { color: "bg-blue-500", label: "متوسط", border: "border-l-blue-500" },
    low: { color: "bg-gray-400", label: "منخفض", border: "border-l-gray-400" }
  };

  const priority = priorityConfig[task.priority] || priorityConfig.medium;

  const getDeadlineStatus = () => {
    if (!task.deadline) return null;
    const deadline = new Date(task.deadline);
    
    if (isPast(deadline) && task.status !== 'completed') {
      return { label: "متأخر", color: "bg-red-100 text-red-700" };
    }
    if (isToday(deadline)) {
      return { label: "اليوم", color: "bg-yellow-100 text-yellow-700" };
    }
    if (isTomorrow(deadline)) {
      return { label: "غداً", color: "bg-blue-100 text-blue-700" };
    }
    return { label: format(deadline, "d MMM", { locale: ar }), color: "bg-gray-100 text-gray-600" };
  };

  const deadlineStatus = getDeadlineStatus();

  const categoryColors = {
    development: "bg-purple-100 text-purple-700",
    design: "bg-pink-100 text-pink-700",
    marketing: "bg-green-100 text-green-700",
    sales: "bg-cyan-100 text-cyan-700",
    hr: "bg-orange-100 text-orange-700",
    finance: "bg-emerald-100 text-emerald-700"
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
    >
      <Card
        className={`
          p-4 cursor-grab active:cursor-grabbing
          bg-white dark:bg-gray-800 
          border-l-4 ${priority.border}
          hover:shadow-lg transition-all duration-200
          ${isDragging ? 'shadow-2xl rotate-2 scale-105' : 'shadow-sm'}
        `}
      >
        {/* الرأس */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 dark:text-white line-clamp-2">
              {task.title}
            </h4>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-2">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(task)}>
                <Edit2 className="w-4 h-4 ml-2" />
                تعديل
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete(task.id)}
                className="text-red-600"
              >
                <Trash2 className="w-4 h-4 ml-2" />
                حذف
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* الوصف */}
        {task.description && (
          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">
            {task.description}
          </p>
        )}

        {/* الشارات */}
        <div className="flex flex-wrap gap-2 mb-3">
          {task.category && (
            <Badge className={`text-xs ${categoryColors[task.category] || 'bg-gray-100 text-gray-600'}`}>
              {getCategoryLabel(task.category)}
            </Badge>
          )}
          <Badge className={`text-xs ${priority.color} text-white`}>
            <Flag className="w-3 h-3 ml-1" />
            {priority.label}
          </Badge>
        </div>

        {/* شريط التقدم */}
        {task.completion_percentage > 0 && task.completion_percentage < 100 && (
          <div className="mb-3">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>التقدم</span>
              <span>{task.completion_percentage}%</span>
            </div>
            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all"
                style={{ width: `${task.completion_percentage}%` }}
              />
            </div>
          </div>
        )}

        {/* التذييل */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2">
            {deadlineStatus && (
              <Badge variant="outline" className={`text-xs ${deadlineStatus.color}`}>
                <Calendar className="w-3 h-3 ml-1" />
                {deadlineStatus.label}
              </Badge>
            )}
            {task.estimated_hours && (
              <Badge variant="outline" className="text-xs">
                <Clock className="w-3 h-3 ml-1" />
                {task.estimated_hours}س
              </Badge>
            )}
          </div>

          {task.assigned_to && (
            <Avatar className="h-7 w-7 border-2 border-white shadow-sm">
              <AvatarFallback className="text-xs bg-gradient-to-br from-cyan-500 to-blue-500 text-white">
                {task.assigned_to.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          )}
        </div>
      </Card>
    </motion.div>
  );
}

function getCategoryLabel(category) {
  const labels = {
    development: "تطوير",
    design: "تصميم",
    marketing: "تسويق",
    sales: "مبيعات",
    hr: "موارد بشرية",
    finance: "مالية"
  };
  return labels[category] || category;
}