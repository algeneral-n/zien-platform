import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Shield, AlertTriangle, CheckCircle, Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";

/**
 * RARE Security Monitor - مراقب الأمان الذكي
 * يراقب جميع العمليات الحساسة في نظام Multi-Tenant
 * ويسجل أي محاولات وصول غير مصرح بها
 */

export default function RARESecurityMonitor({ userId, companyId, action, entityType }) {
  const [monitored, setMonitored] = useState(false);

  useEffect(() => {
    if (userId && action) {
      monitorAction();
    }
  }, [userId, action, entityType]);

  const monitorAction = async () => {
    try {
      // Log the action for RARE monitoring
      await base44.entities.ActivityLog.create({
        user_email: userId,
        company_id: companyId || "system",
        action_type: action,
        entity_type: entityType || "unknown",
        timestamp: new Date().toISOString(),
        security_level: "monitored",
        monitored_by: "RARE AI"
      });

      setMonitored(true);

      // Check for suspicious activity
      const recentLogs = await base44.entities.ActivityLog.filter({
        user_email: userId,
        created_date: { $gte: new Date(Date.now() - 5 * 60 * 1000).toISOString() }
      });

      // If more than 20 actions in 5 minutes, flag as suspicious
      if (recentLogs.length > 20) {
        await base44.entities.RARELog.create({
          log_type: "security_alert",
          severity: "high",
          title: "نشاط مشبوه مكتشف",
          description: `المستخدم ${userId} قام بـ ${recentLogs.length} عملية في آخر 5 دقائق`,
          affected_entity: userId,
          requires_action: true,
          recommendation: "مراجعة نشاط المستخدم والتأكد من عدم وجود اختراق أمني"
        });
      }
    } catch (error) {
      console.error("RARE monitoring error:", error);
    }
  };

  return null; // Invisible component - works in background
}

export { RARESecurityMonitor };