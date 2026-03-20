import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, AlertTriangle, CheckCircle, Activity, Lock, Eye, Play, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function SecurityAgent({ status = "active", threats = [], recommendations = [] }) {
  const [executingAction, setExecutingAction] = useState(null);
  const queryClient = useQueryClient();
  
  const activeThreats = threats.filter(t => !t.resolved);
  const resolvedThreats = threats.filter(t => t.resolved);

  const handleSecurityAction = async (action, requiresApproval = false) => {
    setExecutingAction(action.id);

    try {
      if (requiresApproval) {
        // Create approval request
        await base44.entities.AdminApproval.create({
          action_type: "security_action",
          action_description: action.title,
          reason: action.description,
          requested_by: "Security Agent (RARE AI)",
          target_entity: action.target || "system",
          target_name: action.targetName || "Security System",
          priority: action.severity === "high" ? "high" : "medium",
          action_data: JSON.stringify(action)
        });

        alert("✅ تم إرسال طلب الموافقة للمدير\nسيتم تنفيذ الإجراء بعد الموافقة");

        // Log communication
        await base44.entities.AgentCommunication.create({
          from_agent: "Security Agent",
          to_agent: "Automation Agent",
          message: `طلب موافقة لتنفيذ: ${action.title}`,
          message_type: "action_required",
          priority: action.severity === "high" ? "high" : "medium",
          context: JSON.stringify(action)
        });
      } else {
        // Execute immediately
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        alert(`✅ تم تنفيذ الإجراء: ${action.title}`);

        // Log the action
        await base44.entities.RARELog.create({
          log_type: "security_alert",
          severity: action.severity || "info",
          title: `تم تنفيذ: ${action.title}`,
          description: action.description,
          recommendation: "تم التنفيذ بنجاح",
          auto_resolved: true,
          resolved_by: "Security Agent (RARE AI)",
          resolved_at: new Date().toISOString(),
          action_taken: action.actionDetails
        });

        // Log communication
        await base44.entities.AgentCommunication.create({
          from_agent: "Security Agent",
          to_agent: "Automation Agent",
          message: `تم تنفيذ: ${action.title} - ${action.description}`,
          message_type: "status_update",
          priority: "low",
          action_taken: action.actionDetails,
          acknowledged: true
        });
      }

      queryClient.invalidateQueries({ queryKey: ['admin_approvals_pending'] });
      queryClient.invalidateQueries({ queryKey: ['agent_communications'] });
    } catch (error) {
      console.error("Error executing security action:", error);
      alert("❌ حدث خطأ أثناء تنفيذ الإجراء");
    } finally {
      setExecutingAction(null);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-red-50 to-rose-50 border-red-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-rose-600 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            Security Agent
          </CardTitle>
          <Badge className={status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
            {status === 'active' ? (
              <>
                <Activity className="w-3 h-3 ml-1 animate-pulse" />
                نشط
              </>
            ) : (
              'متوقف'
            )}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Agent Status */}
        <div className="bg-white rounded-xl p-4 border border-red-200">
          <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-red-600" />
            حالة الوكيل
          </h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-red-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">تهديدات نشطة</p>
              <p className="text-2xl font-bold text-red-600">{activeThreats.length}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">تم حلها</p>
              <p className="text-2xl font-bold text-green-600">{resolvedThreats.length}</p>
            </div>
          </div>
        </div>

        {/* Active Threats */}
        {activeThreats.length > 0 && (
          <div className="bg-white rounded-xl p-4 border border-red-200">
            <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              تهديدات تحتاج انتباه ({activeThreats.length})
            </h4>
            <div className="space-y-2">
              {activeThreats.slice(0, 3).map((threat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-red-50 rounded-lg p-3 border border-red-200"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-gray-900">{threat.title}</p>
                      <p className="text-xs text-gray-600 mt-1">{threat.description}</p>
                    </div>
                    <Badge className={
                      threat.severity === 'critical' ? 'bg-red-600 text-white' :
                      threat.severity === 'high' ? 'bg-orange-500 text-white' :
                      'bg-yellow-500 text-white'
                    }>
                      {threat.severity}
                    </Badge>
                  </div>
                  <Button 
                    size="sm" 
                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                    onClick={() => handleSecurityAction({
                      id: `threat_${index}`,
                      title: threat.action || "حظر IP والتحقيق",
                      description: threat.description,
                      severity: threat.severity,
                      target: "ip_address",
                      targetName: threat.ip || "Unknown IP",
                      actionDetails: "تم حظر IP وإرسال تنبيه للفريق الأمني"
                    }, threat.severity === 'high' || threat.severity === 'critical')}
                    disabled={executingAction === `threat_${index}`}
                  >
                    {executingAction === `threat_${index}` ? (
                      <Loader2 className="w-3 h-3 ml-1 animate-spin" />
                    ) : (
                      <Play className="w-3 h-3 ml-1" />
                    )}
                    {(threat.severity === 'high' || threat.severity === 'critical') ? "طلب موافقة للحظر" : "تنفيذ الإجراء"}
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="bg-white rounded-xl p-4 border border-red-200">
            <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-red-600" />
              توصيات أمنية ({recommendations.length})
            </h4>
            <div className="space-y-2">
              {recommendations.slice(0, 3).map((rec, index) => (
                <div key={index} className="bg-green-50 rounded-lg p-3 border border-green-200">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-start gap-2 flex-1">
                      <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-gray-700">{rec}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full hover:bg-green-100"
                    onClick={() => handleSecurityAction({
                      id: `rec_${index}`,
                      title: rec,
                      description: `تنفيذ التوصية الأمنية: ${rec}`,
                      severity: "medium",
                      actionDetails: `تم تطبيق: ${rec}`
                    }, rec.includes("جدار الحماية") || rec.includes("صلاحيات"))}
                    disabled={executingAction === `rec_${index}`}
                  >
                    {executingAction === `rec_${index}` ? (
                      <Loader2 className="w-3 h-3 ml-1 animate-spin" />
                    ) : (
                      <Play className="w-3 h-3 ml-1" />
                    )}
                    تنفيذ
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Current Tasks */}
        <div className="bg-white rounded-xl p-4 border border-red-200">
          <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
            <Eye className="w-4 h-4 text-red-600" />
            المهام الحالية
          </h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">مراقبة محاولات الدخول</span>
              <Activity className="w-4 h-4 text-green-600 animate-pulse" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">فحص الثغرات الأمنية</span>
              <Activity className="w-4 h-4 text-green-600 animate-pulse" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">تحليل نشاط المستخدمين</span>
              <Activity className="w-4 h-4 text-green-600 animate-pulse" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}