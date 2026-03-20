import { base44 } from "@/api/base44Client";

export const WorkflowExecutor = {
  async executeWorkflows(ticket, triggerType) {
    try {
      const rules = await base44.entities.WorkflowRule.filter({
        is_active: true,
        trigger_type: triggerType
      }, 'priority');

      for (const rule of rules) {
        const shouldExecute = await this.evaluateConditions(ticket, rule.conditions);
        
        if (shouldExecute) {
          await this.executeActions(ticket, rule.actions);
          
          // Increment execution count
          await base44.entities.WorkflowRule.update(rule.id, {
            execution_count: (rule.execution_count || 0) + 1
          });
        }
      }
    } catch (error) {
      console.error('Workflow execution error:', error);
    }
  },

  async evaluateConditions(ticket, conditions) {
    if (!conditions || Object.keys(conditions).length === 0) return true;

    // Evaluate keyword match
    if (conditions.keywords) {
      const text = `${ticket.subject} ${ticket.description}`.toLowerCase();
      return conditions.keywords.some(keyword => text.includes(keyword.toLowerCase()));
    }

    // Evaluate category match
    if (conditions.category && ticket.category !== conditions.category) {
      return false;
    }

    // Evaluate priority match
    if (conditions.priority && ticket.priority !== conditions.priority) {
      return false;
    }

    return true;
  },

  async executeActions(ticket, actions) {
    for (const action of actions) {
      try {
        switch (action.type) {
          case 'assign':
            await base44.entities.SupportTicket.update(ticket.id, {
              assigned_to: action.parameters.value
            });
            break;

          case 'escalate':
            await base44.entities.SupportTicket.update(ticket.id, {
              escalated: true,
              escalation_reason: action.parameters.value || 'تصعيد تلقائي من Workflow'
            });
            break;

          case 'send_response':
            await base44.integrations.Core.SendEmail({
              to: ticket.user_email,
              subject: `رد تلقائي: ${ticket.subject}`,
              body: action.parameters.value
            });
            break;

          case 'change_status':
            await base44.entities.SupportTicket.update(ticket.id, {
              status: action.parameters.value
            });
            break;

          case 'change_priority':
            await base44.entities.SupportTicket.update(ticket.id, {
              priority: action.parameters.value
            });
            break;

          case 'notify':
            await base44.integrations.Core.SendEmail({
              to: action.parameters.value,
              subject: `إشعار تذكرة: ${ticket.subject}`,
              body: `تذكرة جديدة تحتاج انتباهك: ${ticket.description}`
            });
            break;

          case 'auto_close':
            await base44.entities.SupportTicket.update(ticket.id, {
              status: 'closed',
              resolved_date: new Date().toISOString()
            });
            break;
        }
      } catch (error) {
        console.error(`Action execution error (${action.type}):`, error);
      }
    }
  }
};