import { base44 } from "@/api/base44Client";

/**
 * Approval Manager - نظام مركزي لإدارة موافقات الوكلاء الذكيين
 * 
 * هذا النظام يوفر واجهة موحدة لإنشاء ومراقبة طلبات الموافقة
 * من جميع الوكلاء الذكيين في منصة RARE
 */

export const ApprovalManager = {
  /**
   * معايير تحديد ما إذا كان الإجراء يحتاج موافقة
   */
  requiresApproval: {
    // الإجراءات الأمنية
    security: (severity, actionType) => {
      return ['high', 'critical'].includes(severity) || 
             ['block_ip', 'suspend_user', 'modify_permissions', 'delete_data'].includes(actionType);
    },

    // الإجراءات المالية
    finance: (amount, actionType) => {
      return amount > 10000 || 
             ['bulk_reminder', 'write_off', 'financial_adjustment'].includes(actionType);
    },

    // تعديلات البيانات
    data: (recordCount, actionType) => {
      return recordCount > 50 || 
             ['create_index', 'modify_schema', 'delete_records', 'migrate_data'].includes(actionType);
    },

    // إجراءات الشركات
    company: (impact, actionType) => {
      return ['high', 'critical'].includes(impact) || 
             ['suspend_company', 'modify_contract', 'bulk_operation'].includes(actionType);
    }
  },

  /**
   * إنشاء طلب موافقة جديد
   */
  createApprovalRequest: async (params) => {
    const {
      agentName,
      actionType,
      actionDescription,
      reason,
      targetEntity,
      targetName,
      actionData,
      priority,
      severity,
      estimatedImpact,
      reversible
    } = params;

    try {
      const approval = await base44.entities.AdminApproval.create({
        action_type: actionType,
        action_description: actionDescription,
        requested_by: agentName,
        reason: reason,
        target_entity: targetEntity,
        target_name: targetName,
        action_data: JSON.stringify(actionData || {}),
        status: 'pending',
        priority: priority || 'medium'
      });

      await base44.entities.RARELog.create({
        log_type: ApprovalManager._getLogType(actionType),
        severity: severity || priority || 'medium',
        title: `طلب موافقة: ${actionDescription}`,
        description: `${agentName} يطلب موافقة على: ${actionDescription}. السبب: ${reason}`,
        recommendation: `مراجعة الطلب والموافقة أو الرفض من لوحة إدارة الموافقات`,
        affected_entity: targetEntity,
        affected_entity_name: targetName,
        data: JSON.stringify({
          approval_id: approval.id,
          estimated_impact: estimatedImpact,
          reversible: reversible,
          action_data: actionData
        }),
        requires_action: true,
        auto_resolved: false
      });

      await base44.entities.AgentCommunication.create({
        from_agent: agentName,
        to_agent: 'Automation Agent',
        message: `طلب موافقة جديد: ${actionDescription}. الأولوية: ${priority || 'medium'}`,
        message_type: 'action_required',
        priority: priority || 'medium',
        context: JSON.stringify({
          approval_id: approval.id,
          action_type: actionType,
          target: targetName
        }),
        acknowledged: false
      });

      console.log(`[ApprovalManager] طلب موافقة تم إنشاؤه: ${approval.id}`);
      
      return {
        success: true,
        approval_id: approval.id,
        message: `تم إنشاء طلب الموافقة بنجاح. في انتظار مراجعة المدير.`
      };

    } catch (error) {
      console.error('[ApprovalManager] خطأ في إنشاء طلب الموافقة:', error);
      
      await base44.entities.RARELog.create({
        log_type: 'system_health',
        severity: 'high',
        title: 'فشل إنشاء طلب موافقة',
        description: `فشل ${agentName} في إنشاء طلب موافقة: ${error.message}`,
        recommendation: 'مراجعة سجلات النظام والتحقق من الاتصال بقاعدة البيانات',
        requires_action: true
      });

      return {
        success: false,
        error: error.message,
        message: 'حدث خطأ أثناء إنشاء طلب الموافقة'
      };
    }
  },

  /**
   * تنفيذ إجراء مباشر (بدون موافقة)
   */
  executeDirectAction: async (params) => {
    const {
      agentName,
      actionType,
      actionDescription,
      targetEntity,
      targetName,
      actionData,
      executeFunction
    } = params;

    try {
      const result = await executeFunction();

      await ApprovalManager.logActionExecution({
        agentName,
        actionType,
        actionDescription,
        targetEntity,
        targetName,
        status: 'success',
        result,
        approved_by: 'auto_approved'
      });

      return {
        success: true,
        result,
        message: 'تم تنفيذ الإجراء بنجاح'
      };

    } catch (error) {
      await ApprovalManager.logActionExecution({
        agentName,
        actionType,
        actionDescription,
        targetEntity,
        targetName,
        status: 'failed',
        error: error.message
      });

      return {
        success: false,
        error: error.message,
        message: 'فشل تنفيذ الإجراء'
      };
    }
  },

  /**
   * تسجيل تنفيذ إجراء
   */
  logActionExecution: async (params) => {
    const {
      agentName,
      actionType,
      actionDescription,
      targetEntity,
      targetName,
      status,
      result,
      error,
      approved_by
    } = params;

    try {
      await base44.entities.RARELog.create({
        log_type: ApprovalManager._getLogType(actionType),
        severity: status === 'failed' ? 'high' : 'info',
        title: status === 'success' 
          ? `✓ تم تنفيذ: ${actionDescription}`
          : `✗ فشل تنفيذ: ${actionDescription}`,
        description: status === 'success'
          ? `${agentName} نفذ بنجاح: ${actionDescription}`
          : `${agentName} فشل في تنفيذ: ${actionDescription}. الخطأ: ${error}`,
        affected_entity: targetEntity,
        affected_entity_name: targetName,
        data: JSON.stringify({
          result,
          error,
          approved_by,
          executed_at: new Date().toISOString()
        }),
        auto_resolved: status === 'success',
        resolved_by: approved_by || agentName,
        resolved_at: status === 'success' ? new Date().toISOString() : null,
        action_taken: actionDescription
      });

      await base44.entities.AgentCommunication.create({
        from_agent: agentName,
        to_agent: 'Automation Agent',
        message: status === 'success'
          ? `✓ تم تنفيذ: ${actionDescription}`
          : `✗ فشل: ${actionDescription} - ${error}`,
        message_type: 'status_update',
        priority: status === 'failed' ? 'high' : 'low',
        action_taken: actionDescription,
        acknowledged: true
      });

    } catch (logError) {
      console.error('[ApprovalManager] خطأ في تسجيل التنفيذ:', logError);
    }
  },

  /**
   * دالة مساعدة لتحديد نوع السجل
   */
  _getLogType: (actionType) => {
    if (actionType.includes('security') || actionType.includes('block') || actionType.includes('suspend')) {
      return 'security_alert';
    }
    if (actionType.includes('financial') || actionType.includes('payment') || actionType.includes('invoice')) {
      return 'financial_alert';
    }
    if (actionType.includes('data') || actionType.includes('database') || actionType.includes('index')) {
      return 'performance_issue';
    }
    if (actionType.includes('company') || actionType.includes('contract')) {
      return 'company_analysis';
    }
    return 'system_health';
  },

  /**
   * إحصائيات طلبات الموافقة
   */
  getApprovalStats: async () => {
    try {
      const allApprovals = await base44.entities.AdminApproval.list('-created_date', 100);
      
      return {
        total: allApprovals.length,
        pending: allApprovals.filter(a => a.status === 'pending').length,
        approved: allApprovals.filter(a => a.status === 'approved').length,
        rejected: allApprovals.filter(a => a.status === 'rejected').length,
        executed: allApprovals.filter(a => a.status === 'executed').length,
        by_priority: {
          critical: allApprovals.filter(a => a.priority === 'critical').length,
          high: allApprovals.filter(a => a.priority === 'high').length,
          medium: allApprovals.filter(a => a.priority === 'medium').length,
          low: allApprovals.filter(a => a.priority === 'low').length
        }
      };
    } catch (error) {
      console.error('[ApprovalManager] خطأ في جلب الإحصائيات:', error);
      return null;
    }
  }
};

export default ApprovalManager;