import { base44 } from "@/api/base44Client";

class RAREPermissionManager {
  // Check if RARE can perform an action
  static async canPerformAction(actionType, user) {
    const isOwner = user?.email === 'algeneral.n.s@gmail.com';
    const isRAREAssistant = user?.role === 'assistant' || user?.email?.includes('rare');

    // Owner can do anything
    if (isOwner) return { allowed: true, requiresApproval: false };

    // RARE assistant actions
    if (isRAREAssistant) {
      const sensitiveActions = [
        'delete_company',
        'delete_user',
        'change_subscription',
        'access_financial_data',
        'modify_security_settings',
        'grant_admin_access'
      ];

      if (sensitiveActions.includes(actionType)) {
        return { allowed: false, requiresApproval: true };
      }

      return { allowed: true, requiresApproval: false };
    }

    return { allowed: false, requiresApproval: false };
  }

  // Create approval request for RARE
  static async requestApproval(actionType, requestedBy, details) {
    try {
      const approval = await base44.entities.ApprovalRequest.create({
        request_type: actionType,
        requested_by: requestedBy,
        requester_role: 'assistant',
        tenant_id: details.tenant_id || 'system',
        feature_name: details.feature_name,
        request_details: details,
        priority: details.priority || 'high'
      });

      // Send notification to owner
      await base44.entities.Notification.create({
        user_email: 'algeneral.n.s@gmail.com',
        title: '🔔 طلب موافقة من RARE',
        message: `يطلب RARE موافقتك على: ${this.getActionLabel(actionType)}`,
        type: 'info',
        priority: 'urgent',
        action_url: '/ApprovalCenter'
      });

      return { success: true, approvalId: approval.id };
    } catch (error) {
      console.error('Failed to create approval request:', error);
      return { success: false, error: error.message };
    }
  }

  // Get human-readable action label
  static getActionLabel(actionType) {
    const labels = {
      feature_activation: 'تفعيل ميزة متقدمة',
      integration_activation: 'تفعيل تكامل جديد',
      subscription_change: 'تغيير خطة الاشتراك',
      data_access: 'الوصول لبيانات حساسة',
      user_deletion: 'حذف مستخدم',
      company_deletion: 'حذف شركة',
      delete_company: 'حذف شركة',
      delete_user: 'حذف مستخدم',
      change_subscription: 'تغيير الاشتراك',
      access_financial_data: 'الوصول للبيانات المالية',
      modify_security_settings: 'تعديل إعدادات الأمان',
      grant_admin_access: 'منح صلاحيات المدير'
    };
    return labels[actionType] || actionType;
  }

  // Check feature availability for tenant
  static async isFeatureActive(tenantId, featureName) {
    try {
      const features = await base44.entities.TenantFeature.filter({
        tenant_id: tenantId,
        feature_name: featureName,
        is_active: true
      });
      return features.length > 0;
    } catch (error) {
      console.error('Feature check failed:', error);
      return false;
    }
  }

  // Check if user can access feature
  static async canAccessFeature(user, featureName) {
    // Owner has access to everything
    if (user?.email === 'algeneral.n.s@gmail.com') return true;

    // Get user's company
    const companies = await base44.entities.Company.filter({ admin_email: user.email });
    if (companies.length === 0) return false;

    const tenantId = companies[0].id;
    return this.isFeatureActive(tenantId, featureName);
  }
}

export default RAREPermissionManager;