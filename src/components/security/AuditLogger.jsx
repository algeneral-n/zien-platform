import { base44 } from "@/api/base44Client";

export const AuditLogger = {
  log: async (actionType, entityType = null, entityId = null, changes = null) => {
    try {
      const user = await base44.auth.me();
      
      await base44.entities.AuditLog.create({
        user_email: user.email,
        action_type: actionType,
        entity_type: entityType,
        entity_id: entityId,
        changes: changes,
        severity: actionType === 'delete' ? 'critical' : actionType === 'update' ? 'warning' : 'info'
      });
    } catch (error) {
      console.error('Audit log failed:', error);
    }
  },

  logCreate: async (entityType, entityId, data) => {
    await AuditLogger.log('create', entityType, entityId, { created: data });
  },

  logUpdate: async (entityType, entityId, before, after) => {
    await AuditLogger.log('update', entityType, entityId, { before, after });
  },

  logDelete: async (entityType, entityId) => {
    await AuditLogger.log('delete', entityType, entityId);
  },

  logLogin: async () => {
    await AuditLogger.log('login');
  },

  logSettingsChange: async (changes) => {
    await AuditLogger.log('settings_change', null, null, changes);
  }
};