import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Zap, 
  Play, 
  Plus, 
  Trash2, 
  Calendar,
  Loader2,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function TaskAutomation({ onExecuteTask }) {
  const [tasks, setTasks] = useState([
    {
      id: "task_1",
      name: "تذكير الفواتير المتأخرة",
      description: "إرسال تذكير يومي للفواتير المتأخرة",
      schedule: "daily",
      active: true,
      lastRun: new Date().toISOString()
    },
    {
      id: "task_2",
      name: "مراجعة العقود",
      description: "التحقق من العقود المنتهية شهرياً",
      schedule: "monthly",
      active: true,
      lastRun: null
    }
  ]);

  const [showNewTask, setShowNewTask] = useState(false);
  const [newTask, setNewTask] = useState({
    name: "",
    description: "",
    schedule: "daily",
    command: ""
  });

  const scheduleOptions = [
    { value: "hourly", label: "كل ساعة" },
    { value: "daily", label: "يومياً" },
    { value: "weekly", label: "أسبوعياً" },
    { value: "monthly", label: "شهرياً" }
  ];

  const handleAddTask = () => {
    const task = {
      id: `task_${Date.now()}`,
      ...newTask,
      active: true,
      lastRun: null
    };
    
    setTasks([...tasks, task]);
    setShowNewTask(false);
    setNewTask({ name: "", description: "", schedule: "daily", command: "" });
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, active: !t.active } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const runTaskNow = (task) => {
    if (onExecuteTask) {
      onExecuteTask(task.command || 'manual_task', { task });
    }
    
    setTasks(tasks.map(t => 
      t.id === task.id ? { ...t, lastRun: new Date().toISOString() } : t
    ));
  };

  return (
    <Card className="bg-white/95 backdrop-blur-xl border-[#00B4D8]/20 shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-[#03045E]">
            <Zap className="w-6 h-6 text-[#00B4D8]" />
            المهام التلقائية
            <Badge className="bg-[#00B4D8] text-white">
              {tasks.filter(t => t.active).length} نشط
            </Badge>
          </CardTitle>
          <Button
            size="sm"
            onClick={() => setShowNewTask(!showNewTask)}
            className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] hover:from-[#0077B6] hover:to-[#03045E] text-white shadow-lg shadow-[#00B4D8]/30"
          >
            <Plus className="w-4 h-4 ml-1" />
            مهمة جديدة
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* New Task Form */}
        <AnimatePresence>
          {showNewTask && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 p-4 bg-gradient-to-r from-[#00B4D8]/5 to-[#0077B6]/10 rounded-xl border border-[#00B4D8]/30"
            >
              <div className="space-y-3">
                <div>
                  <Label className="text-[#03045E]">اسم المهمة</Label>
                  <Input
                    value={newTask.name}
                    onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                    placeholder="مثال: إرسال تقارير أسبوعية"
                    className="mt-1 border-[#00B4D8]/30"
                  />
                </div>
                <div>
                  <Label className="text-[#03045E]">الوصف</Label>
                  <Textarea
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    placeholder="وصف المهمة..."
                    className="mt-1 border-[#00B4D8]/30"
                    rows={2}
                  />
                </div>
                <div>
                  <Label className="text-[#03045E]">الجدولة</Label>
                  <Select value={newTask.schedule} onValueChange={(v) => setNewTask({ ...newTask, schedule: v })}>
                    <SelectTrigger className="mt-1 border-[#00B4D8]/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {scheduleOptions.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleAddTask}
                    disabled={!newTask.name}
                    className="flex-1 bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white"
                  >
                    حفظ المهمة
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowNewTask(false)}
                    className="flex-1 border-[#00B4D8]/30"
                  >
                    إلغاء
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tasks List */}
        <div className="space-y-3">
          <AnimatePresence>
            {tasks.map((task, index) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.05 }}
                className={`p-4 rounded-xl border-2 ${
                  task.active 
                    ? 'bg-gradient-to-r from-[#00B4D8]/5 to-[#0077B6]/10 border-[#00B4D8]/30' 
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-bold text-[#03045E]">{task.name}</h4>
                      {task.active ? (
                        <Badge className="bg-green-100 text-green-700 text-xs">
                          <CheckCircle className="w-3 h-3 ml-1" />
                          نشط
                        </Badge>
                      ) : (
                        <Badge className="bg-gray-200 text-gray-700 text-xs">
                          متوقف
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{task.description}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {scheduleOptions.find(s => s.value === task.schedule)?.label}
                      </span>
                      {task.lastRun && (
                        <span>
                          آخر تشغيل: {new Date(task.lastRun).toLocaleString('ar-SA')}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => runTaskNow(task)}
                      className="border-[#00B4D8]/30 hover:bg-[#00B4D8]/10"
                    >
                      <Play className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleTask(task.id)}
                      className="border-[#00B4D8]/30 hover:bg-[#00B4D8]/10"
                    >
                      {task.active ? '⏸' : '▶'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => deleteTask(task.id)}
                      className="border-red-300 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
}