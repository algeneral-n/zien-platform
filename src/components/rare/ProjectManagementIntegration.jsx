import { base44 } from "@/api/base44Client";

/**
 * تكامل إدارة المشاريع - إنشاء وتتبع المهام والمشاريع
 */
class ProjectManagementIntegration {
  constructor() {
    this.platformType = 'internal'; // internal, asana, trello
  }

  /**
   * الحصول على المهام النشطة
   */
  async getActiveTasks(userEmail) {
    try {
      const tasks = await base44.entities.Task?.filter(
        { created_by: userEmail, status: { $in: ['pending', 'in_progress'] } },
        '-created_date',
        20
      ).catch(() => []);

      return tasks || [];
    } catch (error) {
      console.error('Get tasks error:', error);
      return [];
    }
  }

  /**
   * إنشاء مهمة جديدة
   */
  async createTask(taskData, userEmail) {
    try {
      const task = await base44.entities.Task.create({
        title: taskData.title,
        description: taskData.description || '',
        status: 'pending',
        priority: taskData.priority || 'medium',
        due_date: taskData.due_date || null,
        assigned_to: taskData.assigned_to || userEmail,
        project_id: taskData.project_id || null
      });

      return { success: true, task };
    } catch (error) {
      console.error('Create task error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * تحديث حالة المهمة
   */
  async updateTaskStatus(taskId, newStatus) {
    try {
      await base44.entities.Task.update(taskId, {
        status: newStatus,
        updated_date: new Date().toISOString()
      });

      return { success: true };
    } catch (error) {
      console.error('Update task error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * تحليل تقدم المشروع
   */
  async analyzeProjectProgress(projectId, language = 'ar') {
    try {
      const tasks = await base44.entities.Task?.filter(
        { project_id: projectId }
      ).catch(() => []);

      if (!tasks || tasks.length === 0) {
        return {
          summary: language === 'ar' ? 'لا توجد مهام' : 'No tasks',
          progress: 0
        };
      }

      const completed = tasks.filter(t => t.status === 'completed').length;
      const inProgress = tasks.filter(t => t.status === 'in_progress').length;
      const pending = tasks.filter(t => t.status === 'pending').length;

      const progressPercent = (completed / tasks.length) * 100;

      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `حلل تقدم المشروع باللغة ${language === 'ar' ? 'العربية' : 'الإنجليزية'}:

إجمالي المهام: ${tasks.length}
مكتملة: ${completed}
قيد التنفيذ: ${inProgress}
معلقة: ${pending}

قدم:
- نسبة الإنجاز
- المهام المتأخرة
- التحديات المحتملة
- توصيات للتسريع`,
        response_json_schema: {
          type: 'object',
          properties: {
            progress_percentage: { type: 'number' },
            overdue_tasks: { type: 'number' },
            challenges: { type: 'array', items: { type: 'string' } },
            recommendations: { type: 'array', items: { type: 'string' } },
            summary: { type: 'string' }
          }
        }
      });

      return {
        ...analysis,
        total: tasks.length,
        completed,
        inProgress,
        pending
      };

    } catch (error) {
      console.error('Project analysis error:', error);
      return { summary: 'حدث خطأ', progress: 0 };
    }
  }

  /**
   * اقتراح مهام تلقائية بناءً على السياق
   */
  async suggestTasks(context, userEmail, language = 'ar') {
    try {
      const suggestions = await base44.integrations.Core.InvokeLLM({
        prompt: `اقترح مهام ذكية بناءً على السياق باللغة ${language === 'ar' ? 'العربية' : 'الإنجليزية'}:

${JSON.stringify(context, null, 2)}

قدم 5 مهام مقترحة مع:
- العنوان
- الوصف
- الأولوية
- الموعد المقترح`,
        response_json_schema: {
          type: 'object',
          properties: {
            suggestions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  description: { type: 'string' },
                  priority: { type: 'string' },
                  due_date: { type: 'string' },
                  reason: { type: 'string' }
                }
              }
            }
          }
        }
      });

      return suggestions.suggestions || [];
    } catch (error) {
      console.error('Task suggestions error:', error);
      return [];
    }
  }

  /**
   * الحصول على ملخص المهام اليومي
   */
  async getDailySummary(userEmail, language = 'ar') {
    try {
      const tasks = await this.getActiveTasks(userEmail);
      const today = new Date().toDateString();
      
      const todayTasks = tasks.filter(t => 
        t.due_date && new Date(t.due_date).toDateString() === today
      );

      return {
        total_active: tasks.length,
        due_today: todayTasks.length,
        high_priority: tasks.filter(t => t.priority === 'high').length,
        summary: language === 'ar' 
          ? `لديك ${tasks.length} مهمة نشطة، ${todayTasks.length} منها تستحق اليوم`
          : `You have ${tasks.length} active tasks, ${todayTasks.length} due today`
      };

    } catch (error) {
      console.error('Daily summary error:', error);
      return { total_active: 0, due_today: 0 };
    }
  }
}

export default new ProjectManagementIntegration();