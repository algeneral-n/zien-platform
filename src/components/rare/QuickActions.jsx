import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  Send, 
  FileSignature, 
  BarChart3, 
  Users, 
  Calculator,
  Zap,
  Plus
} from "lucide-react";
import { motion } from "framer-motion";

export default function QuickActions({ onExecuteAction }) {
  const actions = [
    {
      id: "create_invoice",
      icon: FileText,
      label: "إنشاء فاتورة",
      description: "فاتورة جديدة بالذكاء الاصطناعي",
      color: "from-[#00B4D8] to-[#0077B6]",
      command: "create_invoice_ai"
    },
    {
      id: "send_reminders",
      icon: Send,
      label: "إرسال تذكيرات",
      description: "للفواتير المتأخرة",
      color: "from-[#0077B6] to-[#03045E]",
      command: "send_bulk_reminders"
    },
    {
      id: "generate_report",
      icon: BarChart3,
      label: "تقرير مالي",
      description: "تقرير شامل فوري",
      color: "from-[#00B4D8] to-[#0077B6]",
      command: "generate_financial_report"
    },
    {
      id: "contract_review",
      icon: FileSignature,
      label: "مراجعة عقود",
      description: "العقود القريبة من الانتهاء",
      color: "from-[#0077B6] to-[#03045E]",
      command: "review_expiring_contracts"
    },
    {
      id: "client_analysis",
      icon: Users,
      label: "تحليل عملاء",
      description: "رؤى عن أداء العملاء",
      color: "from-[#00B4D8] to-[#0077B6]",
      command: "analyze_clients"
    },
    {
      id: "reconcile_payments",
      icon: Calculator,
      label: "مطابقة مدفوعات",
      description: "مطابقة تلقائية ذكية",
      color: "from-[#0077B6] to-[#03045E]",
      command: "auto_reconcile_payments"
    }
  ];

  return (
    <Card className="bg-white/95 backdrop-blur-xl border-[#00B4D8]/20 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-[#03045E]">
          <Zap className="w-6 h-6 text-[#00B4D8]" />
          إجراءات سريعة
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {actions.map((action, index) => (
            <motion.button
              key={action.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => onExecuteAction(action.command)}
              className="group"
            >
              <div className={`p-4 bg-gradient-to-br ${action.color} rounded-xl hover:shadow-2xl hover:shadow-[#00B4D8]/40 transition-all duration-300 text-white h-full flex flex-col items-center justify-center text-center gap-2 group-hover:scale-105`}>
                <div className="w-12 h-12 bg-white/20 backdrop-blur-xl rounded-xl flex items-center justify-center mb-2 group-hover:bg-white/30 transition-all">
                  <action.icon className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-bold text-sm">{action.label}</h4>
                <p className="text-xs text-white/80">{action.description}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}