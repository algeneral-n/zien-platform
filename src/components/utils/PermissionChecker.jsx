import { base44 } from "@/api/base44Client";

export const PermissionChecker = {
  hasPermission: async (permissionId) => {
    try {
      const user = await base44.auth.me();
      
      // Admins have all permissions
      if (user.role === 'admin') return true;
      
      // Check all user's assigned roles
      if (user.role_ids && user.role_ids.length > 0) {
        const roles = await base44.entities.Role.list();
        const userRoles = roles.filter(r => user.role_ids.includes(r.id));
        
        // User has permission if ANY of their roles has it
        return userRoles.some(role => role.permissions?.includes(permissionId));
      }
      
      return false;
    } catch (error) {
      return false;
    }
  },

  checkAndLog: async (permissionId, entityType, action) => {
    const hasAccess = await PermissionChecker.hasPermission(permissionId);
    
    if (!hasAccess) {
      const { AuditLogger } = await import("../security/AuditLogger");
      await AuditLogger.log('permission_denied', entityType, null, {
        permission: permissionId,
        action: action
      });
    }
    
    return hasAccess;
  }
};