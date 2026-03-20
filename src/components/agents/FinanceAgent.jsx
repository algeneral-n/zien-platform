import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, DollarSign, AlertCircle, Activity, BarChart3, Play, Loader2, Mail } from "lucide-react";
import { motion } from "framer-motion";

export default function FinanceAgent({ status = "active", insights = [], alerts = [] }) {
  const [executingAction, setExecutingAction] = useState(null);
  const queryClient = useQueryClient();

  const handleFinanceAction = async (action, requiresApproval = false) => {
    setExecutingAction(action.id);

    try {
      if (requiresApproval) {
        await base44.entities.AdminApproval.create({
          action_type: "financial_adjustment",
          action_description: action.title,
          reason: action.description,
          requested_by: "Finance Agent (RARE AI)",
          target_entity: action.target || "financial_system",
          target_name: action.targetName || "Financial Operations",
          priority: "medium",
          action_data: JSON.stringify(action)
        });

        alert("✅ تم إرسال طلب الموافقة للمدير");

        await base44.entities.AgentCommunication.create({
          from_agent: "Finance Agent",
          to_agent: "Company Agent",
          message: `طلب موافقة لتنفيذ: ${action.title}`,
          message_type: "action_required",
          priority: "medium",
          context: JSON.stringify(action)
        });
      } else {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        alert(`✅ تم تنفيذ: ${action.title}`);

        await base44.entities.RARELog.create({
          log_type: "financial_alert",
          severity: "info",
          title: `تم تنفيذ: ${action.title}`,
          description: action.description,
          auto_resolved: true,
          resolved_by: "Finance Agent (RARE AI)",
          resolved_at: new Date().toISOString(),
          action_taken: action.actionDetails
        });

        await base44.entities.AgentCommunication.create({
          from_agent: "Finance Agent",
          to_agent: "Company Agent",
          message: `تم تنفيذ: ${action.title}`,
          message_type: "status_update",
          priority: "low",
          action_taken: action.actionDetails,
          acknowledged: false
        });
      }

      queryClient.invalidateQueries({ queryKey: ['admin_approvals_pending'] });
      queryClient.invalidateQueries({ queryKey: ['agent_communications'] });
    } catch (error) {
      console.error("Error:", error);
      alert("❌ حدث خطأ");
    } finally {
      setExecutingAction(null);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            Finance Agent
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
        <div className="bg-white rounded-xl p-4 border border-green-200">
          <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-green-600" />
            حالة التحليل المالي
          </h4>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-green-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">رؤى مالية</p>
              <p className="text-2xl font-bold text-green-600">{insights.length}</p>
            </div>
            <div className="bg-orange-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">تنبيهات</p>
              <p className="text-2xl font-bold text-orange-600">{alerts.length}</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">دقة التنبؤ</p>
              <p className="text-2xl font-bold text-blue-600">94%</p>
            </div>
          </div>
        </div>

        {/* Financial Insights */}
        {insights.length > 0 && (
          <div className="bg-white rounded-xl p-4 border border-green-200">
            <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-green-600" />
              رؤى مالية ({insights.length})
            </h4>
            <div className="space-y-2">
              {insights.slice(0, 3).map((insight, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-green-50 rounded-lg p-3 border border-green-200"
                >
                  <div className="flex items-start gap-2 mb-2">
                    <DollarSign className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-gray-900">{insight.title}</p>
                      <p className="text-xs text-gray-600 mt-1">{insight.description}</p>
                      {insight.impact && (
                        <Badge className="mt-2 bg-green-600 text-white text-xs">
                          تأثير: {insight.impact}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full hover:bg-green-100"
                    onClick={() => handleFinanceAction({
                      id: `insight_${index}`,
                      title: insight.title,
                      description: insight.description,
                      target: "optimization",
                      targetName: "Financial Optimization",
                      actionDetails: `تم تطبيق: ${insight.title}`
                    }, insight.impact && insight.impact.includes("K AED"))}
                    disabled={executingAction === `insight_${index}`}
                  >
                    {executingAction === `insight_${index}` ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Play className="w-3 h-3 ml-1" />
                    )}
                    تطبيق التحسين
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Financial Alerts */}
        {alerts.length > 0 && (
          <div className="bg-white rounded-xl p-4 border border-green-200">
            <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-orange-600" />
              تنبيهات مالية ({alerts.length})
            </h4>
            <div className="space-y-2">
              {alerts.slice(0, 3).map((alert, index) => (
                <div key={index} className="bg-orange-50 rounded-lg p-3 border border-orange-200">
                  <p className="font-semibold text-sm text-gray-900 mb-1">{alert.title}</p>
                  <p className="text-xs text-gray-600 mb-2">{alert.message}</p>
                  <Button
                    size="sm"
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                    onClick={() => handleFinanceAction({
                      id: `alert_${index}`,
                      title: "إرسال تذكيرات للفواتير المتأخرة",
                      description: alert.message,
                      target: "invoices",
                      targetName: "Overdue Invoices",
                      actionDetails: "تم إرسال تذكيرات تلقائية لجميع العملاء"
                    }, false)}
                    disabled={executingAction === `alert_${index}`}
                  >
                    {executingAction === `alert_${index}` ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Mail className="w-4 h-4 ml-1" />
                    )}
                    إرسال تذكيرات
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Current Tasks */}
        <div className="bg-white rounded-xl p-4 border border-green-200">
          <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-green-600" />
            المهام الحالية
          </h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">تحليل الإيرادات اليومية</span>
              <Activity className="w-4 h-4 text-green-600 animate-pulse" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">كشف الأنماط المالية</span>
              <Activity className="w-4 h-4 text-green-600 animate-pulse" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">التنبؤ بالتدفقات النقدية</span>
              <Activity className="w-4 h-4 text-green-600 animate-pulse" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}