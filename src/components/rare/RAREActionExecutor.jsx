import { base44 } from "@/api/base44Client";
import { toast } from "sonner";

export default class RAREActionExecutor {
  
  static async executeAction(actionData) {
    const { action, entity_type, parameters } = actionData;

    try {
      switch (action) {
        case 'create_task':
          return await this.createTask(parameters);
        
        case 'create_invoice':
          return await this.createInvoice(parameters);
        
        case 'create_contract':
          return await this.createContract(parameters);
        
        case 'update_task':
          return await this.updateTask(parameters);
        
        case 'update_invoice':
          return await this.updateInvoice(parameters);
        
        case 'send_email':
          return await this.sendEmail(parameters);
        
        case 'create_reminder':
          return await this.createReminder(parameters);
        
        case 'bulk_update':
          return await this.bulkUpdate(entity_type, parameters);
        
        default:
          return {
            success: false,
            message: `الإجراء ${action} غير مدعوم حالياً`
          };
      }
    } catch (error) {
      console.error('Action execution error:', error);
      return {
        success: false,
        message: 'فشل تنفيذ الإجراء',
        error: error.message
      };
    }
  }

  static async createTask(params) {
    const task = await base44.entities.Task.create({
      title: params.title || 'مهمة من RARE',
      description: params.description || '',
      status: params.status || 'pending',
      priority: params.priority || 'medium',
      due_date: params.due_date || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      assigned_to: params.assigned_to || null,
      company_id: params.company_id || null
    });

    toast.success(`✅ تم إنشاء المهمة: ${task.title}`);

    return {
      success: true,
      message: `تم إنشاء المهمة "${task.title}" بنجاح`,
      data: task
    };
  }

  static async createInvoice(params) {
    if (!params.company_id || !params.client_name) {
      return {
        success: false,
        message: 'يجب تحديد الشركة واسم العميل'
      };
    }

    const invoice = await base44.entities.Invoice.create({
      company_id: params.company_id,
      invoice_number: params.invoice_number || `INV-${Date.now()}`,
      client_name: params.client_name,
      client_email: params.client_email || '',
      issue_date: params.issue_date || new Date().toISOString().split('T')[0],
      due_date: params.due_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      items: params.items || [],
      status: 'مسودة',
      currency: params.currency || 'AED'
    });

    toast.success(`✅ تم إنشاء الفاتورة: ${invoice.invoice_number}`);

    return {
      success: true,
      message: `تم إنشاء الفاتورة "${invoice.invoice_number}" بنجاح`,
      data: invoice
    };
  }

  static async createContract(params) {
    const contract = await base44.entities.Contract.create({
      company_id: params.company_id,
      contract_number: params.contract_number || `CON-${Date.now()}`,
      title: params.title || 'عقد جديد',
      client_name: params.client_name,
      client_email: params.client_email || '',
      start_date: params.start_date || new Date().toISOString().split('T')[0],
      end_date: params.end_date,
      contract_value: params.contract_value || 0,
      status: 'مسودة'
    });

    toast.success(`✅ تم إنشاء العقد: ${contract.contract_number}`);

    return {
      success: true,
      message: `تم إنشاء العقد "${contract.contract_number}" بنجاح`,
      data: contract
    };
  }

  static async updateTask(params) {
    if (!params.task_id) {
      return { success: false, message: 'يجب تحديد معرف المهمة' };
    }

    const task = await base44.entities.Task.update(params.task_id, params.updates);
    
    toast.success('✅ تم تحديث المهمة');

    return {
      success: true,
      message: 'تم تحديث المهمة بنجاح',
      data: task
    };
  }

  static async updateInvoice(params) {
    if (!params.invoice_id) {
      return { success: false, message: 'يجب تحديد معرف الفاتورة' };
    }

    const invoice = await base44.entities.Invoice.update(params.invoice_id, params.updates);
    
    toast.success('✅ تم تحديث الفاتورة');

    return {
      success: true,
      message: 'تم تحديث الفاتورة بنجاح',
      data: invoice
    };
  }

  static async sendEmail(params) {
    if (!params.to || !params.subject || !params.body) {
      return {
        success: false,
        message: 'يجب تحديد المستلم والموضوع والمحتوى'
      };
    }

    await base44.integrations.Core.SendEmail({
      to: params.to,
      subject: params.subject,
      body: params.body,
      from_name: params.from_name || 'ZIEN Platform'
    });

    toast.success('✅ تم إرسال البريد الإلكتروني');

    return {
      success: true,
      message: `تم إرسال البريد إلى ${params.to}`
    };
  }

  static async createReminder(params) {
    const reminder = await base44.entities.Reminder.create({
      title: params.title || 'تذكير من RARE',
      description: params.description || '',
      reminder_date: params.reminder_date || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      type: params.type || 'general',
      priority: params.priority || 'medium'
    });

    toast.success('⏰ تم إنشاء التذكير');

    return {
      success: true,
      message: 'تم إنشاء التذكير بنجاح',
      data: reminder
    };
  }

  static async bulkUpdate(entityType, params) {
    const { filter, updates } = params;

    let count = 0;
    
    switch (entityType) {
      case 'Task':
        const tasks = await base44.entities.Task.filter(filter);
        for (const task of tasks) {
          await base44.entities.Task.update(task.id, updates);
          count++;
        }
        break;
      
      case 'Invoice':
        const invoices = await base44.entities.Invoice.filter(filter);
        for (const invoice of invoices) {
          await base44.entities.Invoice.update(invoice.id, updates);
          count++;
        }
        break;
      
      default:
        return {
          success: false,
          message: 'نوع الكيان غير مدعوم للتحديث الجماعي'
        };
    }

    toast.success(`✅ تم تحديث ${count} سجل`);

    return {
      success: true,
      message: `تم تحديث ${count} سجل بنجاح`,
      count
    };
  }
}