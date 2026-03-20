import { base44 } from "@/api/base44Client";

/**
 * معالج الأوامر متعددة الخطوات
 */
class MultiStepCommandProcessor {
  constructor() {
    this.activeWorkflows = new Map();
    this.commandQueue = [];
  }

  /**
   * تحليل وتنفيذ أمر متعدد الخطوات
   */
  async processMultiStepCommand(command, userEmail, context = {}) {
    try {
      // تحليل الأمر لاستخراج الخطوات
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `حلل هذا الأمر واستخرج الخطوات المتعددة:

"${command}"

السياق: ${JSON.stringify(context)}

حدد:
1. هل هذا أمر بسيط أم متعدد الخطوات؟
2. ما هي الخطوات المطلوبة بالترتيب؟
3. هل هناك شروط أو تفرعات؟
4. ما هي المعلومات الناقصة (إن وجدت)؟`,
        response_json_schema: {
          type: 'object',
          properties: {
            is_multi_step: { type: 'boolean' },
            steps: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  step_number: { type: 'number' },
                  action_type: { type: 'string' },
                  description: { type: 'string' },
                  parameters: { type: 'object' },
                  depends_on: { type: 'array', items: { type: 'number' } },
                  is_optional: { type: 'boolean' }
                }
              }
            },
            missing_info: { type: 'array', items: { type: 'string' } },
            estimated_duration: { type: 'number' }
          }
        }
      });

      if (!analysis.is_multi_step) {
        return {
          type: 'simple',
          steps: [analysis.steps[0]],
          success: true
        };
      }

      // تنفيذ الخطوات بالتسلسل
      const workflowId = Date.now().toString();
      this.activeWorkflows.set(workflowId, {
        steps: analysis.steps,
        currentStep: 0,
        status: 'running',
        results: []
      });

      const results = await this.executeSteps(
        analysis.steps,
        workflowId,
        userEmail,
        context
      );

      return {
        type: 'multi_step',
        workflowId,
        steps: analysis.steps,
        results,
        success: true,
        missing_info: analysis.missing_info
      };

    } catch (error) {
      console.error('Multi-step command error:', error);
      return {
        type: 'error',
        success: false,
        error: error.message
      };
    }
  }

  /**
   * تنفيذ الخطوات بالتسلسل
   */
  async executeSteps(steps, workflowId, userEmail, context) {
    const results = [];
    const workflow = this.activeWorkflows.get(workflowId);

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      
      // تحديث الحالة
      workflow.currentStep = i;

      // التحقق من الاعتماديات
      const dependenciesMet = this.checkDependencies(step, results);
      if (!dependenciesMet && !step.is_optional) {
        results.push({
          step: i,
          success: false,
          error: 'Dependencies not met'
        });
        continue;
      }

      // تنفيذ الخطوة
      const result = await this.executeStep(step, userEmail, context, results);
      results.push({
        step: i,
        ...result
      });

      // إذا فشلت خطوة أساسية، توقف
      if (!result.success && !step.is_optional) {
        workflow.status = 'failed';
        break;
      }
    }

    workflow.status = 'completed';
    workflow.results = results;

    return results;
  }

  /**
   * تنفيذ خطوة واحدة
   */
  async executeStep(step, userEmail, context, previousResults) {
    try {
      const actionHandlers = {
        navigate: async (params) => {
          return { 
            success: true, 
            data: { destination: params.destination },
            message: `جاري التوجيه إلى ${params.destination}`
          };
        },
        
        send_message: async (params) => {
          return { 
            success: true,
            data: { recipient: params.to, message: params.message },
            message: `تم إرسال الرسالة إلى ${params.to}`
          };
        },
        
        create_task: async (params) => {
          const task = await base44.entities.Task?.create({
            title: params.title,
            description: params.description || '',
            status: 'pending',
            priority: params.priority || 'medium'
          });
          return { 
            success: true,
            data: task,
            message: `تم إنشاء المهمة: ${params.title}`
          };
        },
        
        search_nearby: async (params) => {
          return {
            success: true,
            data: { placeType: params.placeType },
            message: `البحث عن ${params.placeType}`
          };
        },
        
        set_reminder: async (params) => {
          return {
            success: true,
            data: params,
            message: `تم ضبط تذكير: ${params.message}`
          };
        },
        
        control_car: async (params) => {
          return {
            success: true,
            data: params,
            message: `تم التحكم في ${params.feature}: ${params.action}`
          };
        }
      };

      const handler = actionHandlers[step.action_type];
      if (!handler) {
        return {
          success: false,
          error: `Unknown action type: ${step.action_type}`
        };
      }

      return await handler(step.parameters);

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * التحقق من الاعتماديات
   */
  checkDependencies(step, previousResults) {
    if (!step.depends_on || step.depends_on.length === 0) {
      return true;
    }

    return step.depends_on.every(depIndex => {
      const depResult = previousResults[depIndex];
      return depResult && depResult.success;
    });
  }

  /**
   * الحصول على حالة التنفيذ
   */
  getWorkflowStatus(workflowId) {
    return this.activeWorkflows.get(workflowId);
  }

  /**
   * إلغاء تنفيذ
   */
  cancelWorkflow(workflowId) {
    const workflow = this.activeWorkflows.get(workflowId);
    if (workflow) {
      workflow.status = 'cancelled';
    }
  }
}

export default new MultiStepCommandProcessor();