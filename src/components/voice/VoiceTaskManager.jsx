import React from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";

// محرك إدارة المهام والمشاريع عبر الأوامر الصوتية
const VoiceTaskManager = {
  // تحليل الأمر الصوتي واستخراج المعلومات
  parseTaskCommand: async (text) => {
    const lowerText = text.toLowerCase();
    const arabicText = text;

    // أنماط الأوامر المدعومة
    const patterns = {
      // إنشاء مهمة
      createTask: /أنشئ|انشئ|اضف|أضف|سجل|عمل|create|add|new/i,
      // تحديث حالة
      updateStatus: /حدث|غير|انقل|حرك|حول|update|change|move|mark/i,
      // تعيين لموظف
      assignTo: /عين|كلف|اسند|وزع|assign|delegate/i,
      // تحديد موعد
      setDeadline: /موعد|تاريخ|حدد|deadline|due|schedule/i,
      // استعلام عن المهام
      queryTasks: /اعرض|عرض|كم|ما هي|show|list|how many|what/i,
      // إكمال مهمة
      completeTask: /أكمل|انهي|اتمم|complete|finish|done/i,
      // حذف مهمة
      deleteTask: /احذف|الغي|ازل|delete|remove|cancel/i,
    };

    // استخراج المعلومات من النص
    const extractedData = {
      intent: null,
      taskTitle: null,
      assignee: null,
      deadline: null,
      priority: null,
      status: null,
      projectName: null,
      category: null,
    };

    // تحديد نوع الأمر
    if (patterns.createTask.test(arabicText)) {
      extractedData.intent = "create_task";
    } else if (patterns.completeTask.test(arabicText)) {
      extractedData.intent = "complete_task";
    } else if (patterns.updateStatus.test(arabicText)) {
      extractedData.intent = "update_status";
    } else if (patterns.assignTo.test(arabicText)) {
      extractedData.intent = "assign_task";
    } else if (patterns.setDeadline.test(arabicText)) {
      extractedData.intent = "set_deadline";
    } else if (patterns.queryTasks.test(arabicText)) {
      extractedData.intent = "query_tasks";
    } else if (patterns.deleteTask.test(arabicText)) {
      extractedData.intent = "delete_task";
    }

    // استخراج الأولوية
    if (/عاجل|urgent|فوري|ضروري|critical/i.test(arabicText)) {
      extractedData.priority = "urgent";
    } else if (/عالي|high|مهم|important/i.test(arabicText)) {
      extractedData.priority = "high";
    } else if (/متوسط|medium|عادي|normal/i.test(arabicText)) {
      extractedData.priority = "medium";
    } else if (/منخفض|low|بسيط|simple/i.test(arabicText)) {
      extractedData.priority = "low";
    }

    // استخراج الحالة
    if (/معلق|pending|جديد|new/i.test(arabicText)) {
      extractedData.status = "pending";
    } else if (/قيد التنفيذ|in progress|جاري|working/i.test(arabicText)) {
      extractedData.status = "in_progress";
    } else if (/مكتمل|completed|done|منتهي|finished/i.test(arabicText)) {
      extractedData.status = "completed";
    }

    // استخراج الفئة
    if (/تطوير|development|برمجة|coding/i.test(arabicText)) {
      extractedData.category = "development";
    } else if (/تصميم|design/i.test(arabicText)) {
      extractedData.category = "design";
    } else if (/تسويق|marketing/i.test(arabicText)) {
      extractedData.category = "marketing";
    } else if (/مبيعات|sales/i.test(arabicText)) {
      extractedData.category = "sales";
    } else if (/موارد بشرية|hr/i.test(arabicText)) {
      extractedData.category = "hr";
    } else if (/مالية|finance/i.test(arabicText)) {
      extractedData.category = "finance";
    }

    // استخراج التاريخ
    const datePatterns = {
      today: /اليوم|today/i,
      tomorrow: /غدا|غداً|tomorrow/i,
      nextWeek: /الأسبوع القادم|next week/i,
      specific: /(\d{1,2})[\/\-](\d{1,2})[\/\-]?(\d{2,4})?/,
    };

    const today = new Date();
    if (datePatterns.today.test(arabicText)) {
      extractedData.deadline = today.toISOString().split('T')[0];
    } else if (datePatterns.tomorrow.test(arabicText)) {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      extractedData.deadline = tomorrow.toISOString().split('T')[0];
    } else if (datePatterns.nextWeek.test(arabicText)) {
      const nextWeek = new Date(today);
      nextWeek.setDate(nextWeek.getDate() + 7);
      extractedData.deadline = nextWeek.toISOString().split('T')[0];
    }

    // استخراج اسم الشخص المكلف (بعد كلمات معينة)
    const assigneeMatch = arabicText.match(/(?:عين|كلف|اسند|ل|إلى|assign to|delegate to)\s+(\S+)/i);
    if (assigneeMatch) {
      extractedData.assignee = assigneeMatch[1];
    }

    return extractedData;
  },

  // تنفيذ الأمر الصوتي
  executeCommand: async (parsedData, originalText) => {
    const user = await base44.auth.me();
    
    switch (parsedData.intent) {
      case "create_task":
        return await VoiceTaskManager.createTask(parsedData, originalText, user);
      case "complete_task":
        return await VoiceTaskManager.completeTask(parsedData, originalText, user);
      case "update_status":
        return await VoiceTaskManager.updateTaskStatus(parsedData, originalText, user);
      case "assign_task":
        return await VoiceTaskManager.assignTask(parsedData, originalText, user);
      case "set_deadline":
        return await VoiceTaskManager.setDeadline(parsedData, originalText, user);
      case "query_tasks":
        return await VoiceTaskManager.queryTasks(parsedData, user);
      case "delete_task":
        return await VoiceTaskManager.deleteTask(parsedData, originalText, user);
      default:
        return {
          success: false,
          message: "لم أفهم الأمر. جرب: 'أنشئ مهمة جديدة' أو 'عرض المهام المعلقة'",
          action: null
        };
    }
  },

  // إنشاء مهمة جديدة
  createTask: async (data, originalText, user) => {
    try {
      // استخدام الذكاء الاصطناعي لاستخراج تفاصيل المهمة
      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: `استخرج تفاصيل المهمة من النص التالي:
"${originalText}"

أعد البيانات بتنسيق JSON فقط:
{
  "title": "عنوان المهمة",
  "description": "وصف المهمة إن وجد",
  "priority": "low|medium|high|urgent",
  "category": "development|design|marketing|sales|hr|finance",
  "deadline": "YYYY-MM-DD أو null",
  "assignee": "اسم الشخص أو null"
}`,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            priority: { type: "string" },
            category: { type: "string" },
            deadline: { type: "string" },
            assignee: { type: "string" }
          }
        }
      });

      const taskData = {
        title: aiResponse.title || "مهمة جديدة",
        description: aiResponse.description || "",
        status: "pending",
        priority: aiResponse.priority || data.priority || "medium",
        category: aiResponse.category || data.category || "development",
        deadline: aiResponse.deadline || data.deadline || null,
        assigned_to: aiResponse.assignee || data.assignee || user.email,
        completion_percentage: 0,
        estimated_hours: 2
      };

      const newTask = await base44.entities.Task.create(taskData);

      const confirmMessage = `✅ تم إنشاء المهمة بنجاح!
📋 العنوان: ${taskData.title}
⚡ الأولوية: ${getPriorityLabel(taskData.priority)}
📅 الموعد: ${taskData.deadline || 'غير محدد'}
👤 المكلف: ${taskData.assigned_to}`;

      return {
        success: true,
        message: confirmMessage,
        action: "task_created",
        data: newTask
      };
    } catch (error) {
      console.error("Error creating task:", error);
      return {
        success: false,
        message: "عذراً، حدث خطأ في إنشاء المهمة. حاول مرة أخرى.",
        action: null
      };
    }
  },

  // إكمال مهمة
  completeTask: async (data, originalText, user) => {
    try {
      // البحث عن المهمة
      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: `استخرج اسم أو وصف المهمة المراد إكمالها من النص:
"${originalText}"

أعد JSON فقط:
{"task_identifier": "اسم أو وصف المهمة"}`,
        response_json_schema: {
          type: "object",
          properties: {
            task_identifier: { type: "string" }
          }
        }
      });

      const tasks = await base44.entities.Task.filter({
        assigned_to: user.email,
        status: { $ne: "completed" }
      });

      // البحث عن المهمة الأقرب للوصف
      const matchedTask = tasks.find(t => 
        t.title.includes(aiResponse.task_identifier) ||
        aiResponse.task_identifier.includes(t.title)
      ) || tasks[0];

      if (matchedTask) {
        await base44.entities.Task.update(matchedTask.id, {
          status: "completed",
          completion_percentage: 100
        });

        return {
          success: true,
          message: `✅ تم إكمال المهمة "${matchedTask.title}" بنجاح! 🎉`,
          action: "task_completed",
          data: matchedTask
        };
      }

      return {
        success: false,
        message: "لم أجد مهمة مطابقة. جرب تحديد اسم المهمة بوضوح.",
        action: null
      };
    } catch (error) {
      console.error("Error completing task:", error);
      return {
        success: false,
        message: "عذراً، حدث خطأ. حاول مرة أخرى.",
        action: null
      };
    }
  },

  // تحديث حالة المهمة
  updateTaskStatus: async (data, originalText, user) => {
    try {
      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: `استخرج اسم المهمة والحالة الجديدة من النص:
"${originalText}"

أعد JSON فقط:
{
  "task_identifier": "اسم المهمة",
  "new_status": "pending|in_progress|completed|cancelled"
}`,
        response_json_schema: {
          type: "object",
          properties: {
            task_identifier: { type: "string" },
            new_status: { type: "string" }
          }
        }
      });

      const tasks = await base44.entities.Task.filter({
        assigned_to: user.email
      });

      const matchedTask = tasks.find(t => 
        t.title.toLowerCase().includes(aiResponse.task_identifier.toLowerCase())
      );

      if (matchedTask) {
        await base44.entities.Task.update(matchedTask.id, {
          status: aiResponse.new_status || data.status || "in_progress"
        });

        const statusLabel = getStatusLabel(aiResponse.new_status || data.status);
        return {
          success: true,
          message: `✅ تم تحديث المهمة "${matchedTask.title}" إلى: ${statusLabel}`,
          action: "status_updated",
          data: matchedTask
        };
      }

      return {
        success: false,
        message: "لم أجد المهمة المطلوبة.",
        action: null
      };
    } catch (error) {
      return {
        success: false,
        message: "عذراً، حدث خطأ في التحديث.",
        action: null
      };
    }
  },

  // تعيين مهمة لموظف
  assignTask: async (data, originalText, user) => {
    try {
      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: `استخرج اسم المهمة واسم الموظف من النص:
"${originalText}"

أعد JSON فقط:
{
  "task_identifier": "اسم المهمة",
  "assignee_name": "اسم الموظف"
}`,
        response_json_schema: {
          type: "object",
          properties: {
            task_identifier: { type: "string" },
            assignee_name: { type: "string" }
          }
        }
      });

      // البحث عن المهمة
      const tasks = await base44.entities.Task.list();
      const matchedTask = tasks.find(t => 
        t.title.toLowerCase().includes(aiResponse.task_identifier.toLowerCase())
      );

      // البحث عن الموظف
      const employees = await base44.entities.Employee.filter({
        full_name: { $regex: aiResponse.assignee_name }
      });

      if (matchedTask && employees.length > 0) {
        await base44.entities.Task.update(matchedTask.id, {
          assigned_to: employees[0].email || aiResponse.assignee_name
        });

        return {
          success: true,
          message: `✅ تم تعيين المهمة "${matchedTask.title}" إلى ${aiResponse.assignee_name}`,
          action: "task_assigned",
          data: { task: matchedTask, assignee: employees[0] }
        };
      }

      return {
        success: false,
        message: "لم أجد المهمة أو الموظف المطلوب.",
        action: null
      };
    } catch (error) {
      return {
        success: false,
        message: "عذراً، حدث خطأ في التعيين.",
        action: null
      };
    }
  },

  // تحديد موعد التسليم
  setDeadline: async (data, originalText, user) => {
    try {
      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: `استخرج اسم المهمة وتاريخ التسليم من النص:
"${originalText}"

التاريخ اليوم: ${new Date().toISOString().split('T')[0]}

أعد JSON فقط:
{
  "task_identifier": "اسم المهمة",
  "deadline": "YYYY-MM-DD"
}`,
        response_json_schema: {
          type: "object",
          properties: {
            task_identifier: { type: "string" },
            deadline: { type: "string" }
          }
        }
      });

      const tasks = await base44.entities.Task.filter({
        assigned_to: user.email
      });

      const matchedTask = tasks.find(t => 
        t.title.toLowerCase().includes(aiResponse.task_identifier.toLowerCase())
      );

      if (matchedTask && aiResponse.deadline) {
        await base44.entities.Task.update(matchedTask.id, {
          deadline: aiResponse.deadline
        });

        return {
          success: true,
          message: `✅ تم تحديد موعد تسليم "${matchedTask.title}" في ${aiResponse.deadline}`,
          action: "deadline_set",
          data: matchedTask
        };
      }

      return {
        success: false,
        message: "لم أتمكن من تحديد المهمة أو التاريخ.",
        action: null
      };
    } catch (error) {
      return {
        success: false,
        message: "عذراً، حدث خطأ.",
        action: null
      };
    }
  },

  // استعلام عن المهام
  queryTasks: async (data, user) => {
    try {
      const filter = { assigned_to: user.email };
      
      if (data.status) {
        filter.status = data.status;
      }
      if (data.priority) {
        filter.priority = data.priority;
      }

      const tasks = await base44.entities.Task.filter(filter, '-created_date', 10);

      if (tasks.length === 0) {
        return {
          success: true,
          message: "🎉 لا توجد مهام مطابقة! أحسنت!",
          action: "query_result",
          data: []
        };
      }

      const statusCounts = {
        pending: tasks.filter(t => t.status === 'pending').length,
        in_progress: tasks.filter(t => t.status === 'in_progress').length,
        completed: tasks.filter(t => t.status === 'completed').length
      };

      const taskList = tasks.slice(0, 5).map((t, i) => 
        `${i + 1}. ${t.title} (${getStatusLabel(t.status)})`
      ).join('\n');

      const message = `📋 لديك ${tasks.length} مهمة:
• معلقة: ${statusCounts.pending}
• قيد التنفيذ: ${statusCounts.in_progress}
• مكتملة: ${statusCounts.completed}

آخر المهام:
${taskList}`;

      return {
        success: true,
        message,
        action: "query_result",
        data: tasks
      };
    } catch (error) {
      return {
        success: false,
        message: "عذراً، حدث خطأ في جلب المهام.",
        action: null
      };
    }
  },

  // حذف مهمة
  deleteTask: async (data, originalText, user) => {
    try {
      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: `استخرج اسم المهمة المراد حذفها:
"${originalText}"

أعد JSON فقط:
{"task_identifier": "اسم المهمة"}`,
        response_json_schema: {
          type: "object",
          properties: {
            task_identifier: { type: "string" }
          }
        }
      });

      const tasks = await base44.entities.Task.filter({
        assigned_to: user.email
      });

      const matchedTask = tasks.find(t => 
        t.title.toLowerCase().includes(aiResponse.task_identifier.toLowerCase())
      );

      if (matchedTask) {
        await base44.entities.Task.delete(matchedTask.id);
        return {
          success: true,
          message: `🗑️ تم حذف المهمة "${matchedTask.title}"`,
          action: "task_deleted",
          data: matchedTask
        };
      }

      return {
        success: false,
        message: "لم أجد المهمة المطلوبة للحذف.",
        action: null
      };
    } catch (error) {
      return {
        success: false,
        message: "عذراً، حدث خطأ في الحذف.",
        action: null
      };
    }
  }
};

// دوال مساعدة
function getPriorityLabel(priority) {
  const labels = {
    low: "منخفضة",
    medium: "متوسطة",
    high: "عالية",
    urgent: "عاجلة"
  };
  return labels[priority] || priority;
}

function getStatusLabel(status) {
  const labels = {
    pending: "معلقة",
    in_progress: "قيد التنفيذ",
    completed: "مكتملة",
    cancelled: "ملغاة"
  };
  return labels[status] || status;
}

export default VoiceTaskManager;