import { base44 } from "@/api/base44Client";

/**
 * Activity Logger Utility
 * Automatically logs user actions throughout the app
 */

export const ActivityLogger = {
  /**
   * Log user action
   */
  async log(action_type, entity_type, entity_id, description, metadata = {}) {
    try {
      const user = await base44.auth.me();
      
      // Get device and location info
      const deviceInfo = navigator.userAgent;
      const location = await this.getLocation();
      
      await base44.entities.ActivityLog.create({
        user_email: user.email,
        user_name: user.full_name || user.email,
        action_type,
        entity_type,
        entity_id,
        entity_name: metadata.entity_name || entity_id,
        description,
        device_info: deviceInfo,
        location: location,
        status: "success",
        metadata: {
          ...metadata,
          timestamp: new Date().toISOString(),
          user_role: user.role
        }
      });
    } catch (error) {
      console.error("Error logging activity:", error);
      // Don't throw - logging shouldn't break the app
    }
  },

  /**
   * Get approximate location (city/country)
   */
  async getLocation() {
    try {
      // Using IP geolocation API
      const response = await fetch('https://ipapi.co/json/');
      const data = await response.json();
      return `${data.city}, ${data.country_name}`;
    } catch (error) {
      return "Unknown Location";
    }
  },

  /**
   * Quick log methods for common actions
   */
  login: (metadata) => ActivityLogger.log("login", "user", null, "تسجيل دخول ناجح", metadata),
  logout: (metadata) => ActivityLogger.log("logout", "user", null, "تسجيل خروج", metadata),
  
  create: (entity_type, entity_id, entity_name) => 
    ActivityLogger.log("create", entity_type, entity_id, `تم إنشاء ${entity_type} جديد`, { entity_name }),
  
  update: (entity_type, entity_id, entity_name, changes) => 
    ActivityLogger.log("update", entity_type, entity_id, `تم تحديث ${entity_type}`, { entity_name, changes }),
  
  delete: (entity_type, entity_id, entity_name) => 
    ActivityLogger.log("delete", entity_type, entity_id, `تم حذف ${entity_type}`, { entity_name }),
  
  view: (entity_type, entity_id, entity_name) => 
    ActivityLogger.log("view", entity_type, entity_id, `تم عرض ${entity_type}`, { entity_name }),
  
  export: (entity_type, format, count) => 
    ActivityLogger.log("export", entity_type, null, `تم تصدير ${count} ${entity_type}`, { format, count }),
  
  share: (entity_type, entity_id, recipient) => 
    ActivityLogger.log("share", entity_type, entity_id, `تم مشاركة ${entity_type}`, { recipient }),
  
  approve: (entity_type, entity_id, entity_name) => 
    ActivityLogger.log("approve", entity_type, entity_id, `تم الموافقة على ${entity_type}`, { entity_name }),
  
  reject: (entity_type, entity_id, entity_name, reason) => 
    ActivityLogger.log("reject", entity_type, entity_id, `تم رفض ${entity_type}`, { entity_name, reason }),
  
  aiQuery: (query, result) => 
    ActivityLogger.log("ai_query", "ai", null, "استعلام AI", { query, result_preview: result?.substring(0, 100) }),
  
  generateReport: (report_type, params) => 
    ActivityLogger.log("generate_report", "report", null, `تم إنشاء تقرير ${report_type}`, params),
};

export default ActivityLogger;