import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Shield, AlertTriangle, Database, DollarSign, Settings, 
  XCircle, CheckCircle, Lock, Loader2 
} from "lucide-react";

export default function ActionApprovalDialog({ 
  open, 
  onOpenChange, 
  approval, 
  onConfirm, 
  isExecuting 
}) {
  const [confirmText, setConfirmText] = useState("");
  const requiresStrictConfirmation = ["critical", "high"].includes(approval?.priority);
  const expectedConfirmText = "تأكيد التنفيذ";
  
  const canConfirm = !requiresStrictConfirmation || confirmText === expectedConfirmText;

  if (!approval) return null;

  const getActionIcon = () => {
    switch (approval.action_type) {
      case "security_action": return <Shield className="w-6 h-6" />;
      case "data_modification": return <Database className="w-6 h-6" />;
      case "financial_adjustment": return <DollarSign className="w-6 h-6" />;
      case "system_update": return <Settings className="w-6 h-6" />;
      default: return <AlertTriangle className="w-6 h-6" />;
    }
  };

  const getActionColor = () => {
    switch (approval.priority) {
      case "critical": return "from-red-500 to-rose-600";
      case "high": return "from-orange-500 to-amber-600";
      case "medium": return "from-yellow-500 to-orange-500";
      default: return "from-blue-500 to-cyan-600";
    }
  };

  const getRiskLevel = () => {
    switch (approval.priority) {
      case "critical": return {
        label: "خطورة عالية جداً",
        description: "هذا الإجراء قد يؤثر بشكل كبير على النظام ولا يمكن التراجع عنه",
        color: "text-red-600 bg-red-50 border-red-300"
      };
      case "high": return {
        label: "خطورة عالية",
        description: "هذا الإجراء قد يؤثر على عمليات النظام ويحتاج مراجعة دقيقة",
        color: "text-orange-600 bg-orange-50 border-orange-300"
      };
      case "medium": return {
        label: "خطورة متوسطة",
        description: "هذا الإجراء آمن نسبياً ولكن يحتاج موافقتك",
        color: "text-yellow-600 bg-yellow-50 border-yellow-300"
      };
      default: return {
        label: "خطورة منخفضة",
        description: "هذا الإجراء آمن ويمكن التراجع عنه",
        color: "text-blue-600 bg-blue-50 border-blue-300"
      };
    }
  };

  const getActionWarnings = () => {
    const warnings = [];
    
    if (approval.action_type === "security_action") {
      warnings.push("⚠️ قد يؤثر على وصول المستخدمين");
      warnings.push("🔒 تأكد من صحة العنوان المستهدف");
      if (approval.action_description?.includes("حظر")) {
        warnings.push("🚫 الحظر قد يكون دائماً - تحقق جيداً");
      }
    }
    
    if (approval.action_type === "data_modification") {
      warnings.push("💾 قد يغير هيكل البيانات");
      warnings.push("⏱️ قد يستغرق وقتاً حسب حجم البيانات");
      warnings.push("🔄 تأكد من وجود نسخة احتياطية");
    }
    
    if (approval.action_type === "financial_adjustment") {
      warnings.push("💰 قد يؤثر على الحسابات المالية");
      warnings.push("📊 تأكد من مراجعة الأرقام");
    }

    if (approval.action_type === "bulk_operation") {
      warnings.push("📦 سيؤثر على عدة سجلات");
      warnings.push("⚡ لا يمكن التراجع بسهولة");
    }

    return warnings;
  };

  const parseActionData = () => {
    try {
      return JSON.parse(approval.action_data || "{}");
    } catch {
      return {};
    }
  };

  const riskLevel = getRiskLevel();
  const warnings = getActionWarnings();
  const actionData = parseActionData();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className={`w-14 h-14 bg-gradient-to-br ${getActionColor()} rounded-2xl flex items-center justify-center text-white shadow-lg`}>
              {getActionIcon()}
            </div>
            <div className="flex-1">
              <DialogTitle className="text-xl mb-1">
                تأكيد تنفيذ الإجراء الحساس
              </DialogTitle>
              <DialogDescription>
                مراجعة نهائية قبل التنفيذ - تأكد من صحة جميع التفاصيل
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Risk Alert */}
          <Alert className={`border-2 ${riskLevel.color}`}>
            <AlertTriangle className="h-5 w-5" />
            <AlertDescription className="mt-2">
              <p className="font-bold text-base mb-1">{riskLevel.label}</p>
              <p className="text-sm">{riskLevel.description}</p>
            </AlertDescription>
          </Alert>

          {/* Action Details */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <div>
              <p className="text-xs text-gray-500 mb-1">نوع الإجراء</p>
              <Badge className={`bg-gradient-to-r ${getActionColor()} text-white`}>
                {approval.action_type.replace(/_/g, ' ')}
              </Badge>
            </div>

            <div>
              <p className="text-xs text-gray-500 mb-1">الوصف</p>
              <p className="text-sm font-semibold text-gray-900">{approval.action_description}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500 mb-1">السبب</p>
              <p className="text-sm text-gray-700">{approval.reason}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-gray-500 mb-1">الهدف</p>
                <p className="text-sm font-medium text-gray-900">{approval.target_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">طلب بواسطة</p>
                <p className="text-sm font-medium text-gray-900">{approval.requested_by}</p>
              </div>
            </div>

            <div>
              <p className="text-xs text-gray-500 mb-1">الأولوية</p>
              <Badge className={
                approval.priority === 'critical' ? 'bg-red-600 text-white' :
                approval.priority === 'high' ? 'bg-orange-600 text-white' :
                approval.priority === 'medium' ? 'bg-yellow-600 text-white' :
                'bg-blue-600 text-white'
              }>
                {approval.priority === 'critical' ? 'حرج' :
                 approval.priority === 'high' ? 'عالي' :
                 approval.priority === 'medium' ? 'متوسط' : 'منخفض'}
              </Badge>
            </div>
          </div>

          {/* Technical Details */}
          {Object.keys(actionData).length > 0 && (
            <details className="bg-gray-50 rounded-xl p-4">
              <summary className="text-sm font-semibold text-gray-900 cursor-pointer hover:text-gray-700">
                📋 التفاصيل التقنية (اضغط للعرض)
              </summary>
              <pre className="mt-3 text-xs bg-white p-3 rounded border overflow-x-auto">
                {JSON.stringify(actionData, null, 2)}
              </pre>
            </details>
          )}

          {/* Warnings */}
          {warnings.length > 0 && (
            <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4">
              <p className="font-bold text-amber-900 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                تحذيرات هامة
              </p>
              <ul className="space-y-1">
                {warnings.map((warning, index) => (
                  <li key={index} className="text-sm text-amber-800">
                    {warning}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Confirmation Input for High Risk Actions */}
          {requiresStrictConfirmation && (
            <div className="bg-red-50 border-2 border-red-300 rounded-xl p-4">
              <div className="flex items-start gap-3 mb-3">
                <Lock className="w-5 h-5 text-red-600 mt-0.5" />
                <div>
                  <p className="font-bold text-red-900 mb-1">تأكيد صارم مطلوب</p>
                  <p className="text-sm text-red-800">
                    هذا إجراء حرج. اكتب <span className="font-mono bg-red-200 px-2 py-0.5 rounded">{expectedConfirmText}</span> للمتابعة
                  </p>
                </div>
              </div>
              <Input
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="اكتب كلمة التأكيد هنا..."
                className="border-red-300 focus:border-red-500"
                disabled={isExecuting}
              />
            </div>
          )}

          {/* Action Timeline */}
          <div className="bg-blue-50 rounded-xl p-4">
            <p className="text-xs text-blue-900 font-semibold mb-2">📅 الجدول الزمني</p>
            <div className="space-y-2 text-xs text-blue-800">
              <div className="flex items-center justify-between">
                <span>تم الطلب:</span>
                <span className="font-medium">{new Date(approval.created_date).toLocaleString('ar-SA')}</span>
              </div>
              {canConfirm && !isExecuting && (
                <div className="flex items-center justify-between text-green-700">
                  <span>سيتم التنفيذ:</span>
                  <span className="font-medium">فوراً بعد التأكيد ✓</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isExecuting}
            className="flex-1"
          >
            <XCircle className="w-4 h-4 ml-2" />
            إلغاء
          </Button>
          <Button
            onClick={() => onConfirm(approval)}
            disabled={!canConfirm || isExecuting}
            className={`flex-1 ${
              approval.priority === 'critical' || approval.priority === 'high'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-green-600 hover:bg-green-700'
            } text-white`}
          >
            {isExecuting ? (
              <>
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                جاري التنفيذ...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4 ml-2" />
                تأكيد وتنفيذ الآن
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}