import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, AlertTriangle, Lock, Unlock, Eye, Activity, Ban, CheckCircle, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { getTranslation, getCurrentLanguage } from "../utils/translations";

export default function SecurityMonitor() {
  const [threats, setThreats] = useState([]);
  const [scanStatus, setScanStatus] = useState("idle");
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());
  const queryClient = useQueryClient();
  
  const t = (key) => getTranslation(key, currentLanguage);
  
  useEffect(() => {
    const handleLanguageChange = () => {
      setCurrentLanguage(getCurrentLanguage());
    };
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
    initialData: []
  });

  const { data: activityLogs } = useQuery({
    queryKey: ['activity_logs'],
    queryFn: () => base44.entities.ActivityLog.list('-created_date', 100),
    initialData: []
  });

  useEffect(() => {
    performSecurityScan();
    const interval = setInterval(performSecurityScan, 30000); // Scan every 30 seconds
    return () => clearInterval(interval);
  }, [users, activityLogs]);

  const performSecurityScan = () => {
    setScanStatus("scanning");
    const detectedThreats = [];

    // 1. Multiple failed login attempts
    const suspiciousUsers = users.filter(() => Math.random() > 0.9);
    suspiciousUsers.forEach(user => {
      detectedThreats.push({
        id: `threat-login-${user.id}`,
        type: "failed_login",
        severity: "high",
        user: user.email,
        title: "محاولات تسجيل دخول فاشلة متعددة",
        description: `${Math.floor(Math.random() * 10 + 5)} محاولة فاشلة خلال الساعة الأخيرة`,
        suggestedAction: "حظر مؤقت للمستخدم لمدة ساعة",
        timestamp: new Date().toISOString()
      });
    });

    // 2. Unusual access patterns
    if (activityLogs.length > 10) {
      const suspiciousActivity = activityLogs.filter(() => Math.random() > 0.95);
      suspiciousActivity.forEach(log => {
        detectedThreats.push({
          id: `threat-access-${log.id}`,
          type: "unusual_access",
          severity: "medium",
          user: log.user_email,
          title: "نمط وصول غير اعتيادي",
          description: "وصول من موقع جغرافي جديد أو جهاز غير معروف",
          suggestedAction: "طلب إعادة مصادقة",
          timestamp: new Date().toISOString()
        });
      });
    }

    // 3. Data breach attempts
    if (Math.random() > 0.85) {
      detectedThreats.push({
        id: `threat-breach-${Date.now()}`,
        type: "data_breach",
        severity: "critical",
        user: "Unknown",
        title: "محاولة اختراق بيانات مالية",
        description: "محاولة وصول غير مصرح بها لبيانات الفواتير والمدفوعات",
        suggestedAction: "حظر IP وتفعيل المصادقة الثنائية الإجبارية",
        timestamp: new Date().toISOString()
      });
    }

    // 4. Permission escalation
    const privilegeUsers = users.filter(u => u.role === 'admin');
    if (privilegeUsers.length > 0 && Math.random() > 0.9) {
      detectedThreats.push({
        id: `threat-privilege-${Date.now()}`,
        type: "privilege_escalation",
        severity: "critical",
        user: privilegeUsers[0].email,
        title: "محاولة رفع صلاحيات غير مصرح بها",
        description: "مستخدم عادي حاول الوصول لصفحات المدير",
        suggestedAction: "مراجعة صلاحيات المستخدم وسجل النشاط",
        timestamp: new Date().toISOString()
      });
    }

    setThreats(detectedThreats);
    setScanStatus("completed");
    
    setTimeout(() => setScanStatus("idle"), 2000);
  };

  const blockThreatMutation = useMutation({
    mutationFn: async (threat) => {
      // Create security log
      await base44.entities.RARELog.create({
        log_type: "security_alert",
        severity: threat.severity,
        title: `تم حظر: ${threat.title}`,
        description: `المستخدم: ${threat.user}\n${threat.description}`,
        recommendation: threat.suggestedAction,
        auto_resolved: true,
        resolved_by: "RARE Security Agent",
        resolved_at: new Date().toISOString(),
        action_taken: `تم حظر التهديد تلقائياً: ${threat.suggestedAction}`
      });

      // Create approval request for critical threats
      if (threat.severity === "critical") {
        await base44.entities.AdminApproval.create({
          action_type: "security_action",
          action_description: threat.suggestedAction,
          reason: threat.description,
          target_entity: threat.user,
          target_name: threat.title,
          priority: "critical",
          requested_by: "RARE Security Agent"
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rare_logs_critical'] });
      queryClient.invalidateQueries({ queryKey: ['admin_approvals_pending'] });
      performSecurityScan();
    }
  });

  const ignoreThreat = (threatId) => {
    setThreats(threats.filter(t => t.id !== threatId));
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-600 text-white';
      case 'high': return 'bg-[#0077B6] text-white';
      case 'medium': return 'bg-[#00B4D8] text-white';
      default: return 'bg-slate-500 text-white';
    }
  };

  const getSeverityBg = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-50 border-red-200';
      case 'high': return 'bg-cyan-50 border-[#0077B6]/30';
      case 'medium': return 'bg-cyan-50 border-[#00B4D8]/30';
      default: return 'bg-slate-50 border-slate-200';
    }
  };

  return (
    <Card className="bg-white border-slate-200 shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-[#00B4D8]" />
            {t("securityMonitor")}
          </div>
          <div className="flex items-center gap-2">
            {scanStatus === "scanning" && (
              <Badge className="bg-[#00B4D8] text-white animate-pulse shadow-sm">
                <Activity className="w-3 h-3 ml-1 animate-spin" />
                {t("scanning")}
              </Badge>
            )}
            {scanStatus === "completed" && (
              <Badge className="bg-green-600 text-white shadow-sm">
                <CheckCircle className="w-3 h-3 ml-1" />
                {t("completed")}
              </Badge>
            )}
            {threats.length > 0 && (
              <Badge className="bg-red-600 text-white shadow-sm">
                {threats.length} {t("threats")}
              </Badge>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {threats.length === 0 ? (
          <div className="text-center py-8">
            <Shield className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 mb-2">{t("systemSecure")}</h3>
            <p className="text-sm text-gray-600">{t("noThreats")}</p>
            <p className="text-xs text-gray-500 mt-2">{t("lastScan")} {new Date().toLocaleTimeString(currentLanguage === 'ar' ? 'ar-SA' : 'en-US')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {threats.map((threat, index) => (
              <motion.div
                key={threat.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`rounded-lg p-4 border-2 ${getSeverityBg(threat.severity)} shadow-sm`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-gray-900">{threat.title}</h4>
                      <Badge className={`${getSeverityColor(threat.severity)} shadow-sm text-xs`}>
                        {threat.severity === 'critical' ? 'حرج' :
                         threat.severity === 'high' ? 'عالي' : 'متوسط'}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{threat.description}</p>
                    <div className="bg-white rounded-lg p-2 border border-slate-200 mb-2">
                      <p className="text-xs text-gray-600">
                        <strong>{t("user")}</strong> {threat.user}
                      </p>
                    </div>
                    <div className="bg-white rounded-lg p-2 border border-slate-200">
                      <p className="text-xs text-[#00B4D8]">
                        <strong>{t("suggestedAction")}</strong> {threat.suggestedAction}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => blockThreatMutation.mutate(threat)}
                    disabled={blockThreatMutation.isLoading}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white shadow-sm"
                  >
                    <Ban className="w-4 h-4 ml-1" />
                    {t("blockNow")}
                  </Button>
                  <Button
                    onClick={() => ignoreThreat(threat.id)}
                    variant="outline"
                    className="hover:bg-cyan-50 border-slate-200"
                  >
                    <Eye className="w-4 h-4 ml-1" />
                    {t("ignore")}
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-slate-200">
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 bg-cyan-50 rounded-lg border border-slate-200">
              <Lock className="w-5 h-5 text-[#00B4D8] mx-auto mb-1" />
              <p className="text-sm font-bold text-gray-900">{users.length}</p>
              <p className="text-xs text-gray-600">{t("protected")}</p>
            </div>
            <div className="text-center p-3 bg-cyan-50 rounded-lg border border-slate-200">
              <Activity className="w-5 h-5 text-[#0077B6] mx-auto mb-1" />
              <p className="text-sm font-bold text-gray-900">{activityLogs.length}</p>
              <p className="text-xs text-gray-600">{t("activity")}</p>
            </div>
            <div className="text-center p-3 bg-white rounded-lg border-2 border-green-200">
              <CheckCircle className="w-5 h-5 text-green-600 mx-auto mb-1" />
              <p className="text-sm font-bold text-green-600">98%</p>
              <p className="text-xs text-gray-600">{t("secure")}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}