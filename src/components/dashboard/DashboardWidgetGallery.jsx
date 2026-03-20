import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart3, TrendingUp, DollarSign, FileText, Users, 
  Calendar, Target, Activity, Plus, CheckCircle 
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export default function DashboardWidgetGallery({ user }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const availableWidgets = [
    { id: "revenue_chart", name: "مخطط الإيرادات", icon: BarChart3, color: "from-blue-500 to-cyan-500", type: "chart" },
    { id: "expenses_chart", name: "مخطط المصروفات", icon: TrendingUp, color: "from-red-500 to-orange-500", type: "chart" },
    { id: "payment_status", name: "حالة المدفوعات", icon: DollarSign, color: "from-green-500 to-emerald-500", type: "stats" },
    { id: "invoice_summary", name: "ملخص الفواتير", icon: FileText, color: "from-purple-500 to-pink-500", type: "stats" },
    { id: "client_activity", name: "نشاط العملاء", icon: Users, color: "from-indigo-500 to-purple-500", type: "list" },
    { id: "upcoming_deadlines", name: "المواعيد القادمة", icon: Calendar, color: "from-orange-500 to-amber-500", type: "list" },
    { id: "goals_tracker", name: "متتبع الأهداف", icon: Target, color: "from-cyan-500 to-blue-500", type: "chart" },
    { id: "recent_activity", name: "النشاط الأخير", icon: Activity, color: "from-pink-500 to-rose-500", type: "list" }
  ];

  const addWidgetMutation = useMutation({
    mutationFn: async (widgetId) => {
      const settings = await base44.entities.DashboardSettings.filter({ user_email: user.email });
      
      if (settings.length > 0) {
        const currentLayout = settings[0].widget_layout || [];
        const newWidget = {
          id: widgetId,
          type: availableWidgets.find(w => w.id === widgetId)?.type || "stats",
          position: currentLayout.length,
          size: "half",
          visible: true
        };
        
        await base44.entities.DashboardSettings.update(settings[0].id, {
          widget_layout: [...currentLayout, newWidget]
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard_settings'] });
      toast.success("تمت إضافة الودجت");
      setDialogOpen(false);
    }
  });

  return (
    <>
      <Card className="mt-6 border-2 border-dashed border-blue-300 hover:border-blue-500 transition-colors">
        <CardContent className="p-8 text-center">
          <Plus className="w-12 h-12 text-blue-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-gray-900 mb-2">إضافة ودجت جديد</h3>
          <p className="text-gray-600 text-sm mb-4">
            خصص لوحة التحكم بإضافة الودجات التي تحتاجها
          </p>
          <Button
            onClick={() => setDialogOpen(true)}
            className="bg-[#00B4D8] hover:bg-[#0077B6]"
          >
            <Plus className="w-4 h-4 ml-1" />
            تصفح الودجات
          </Button>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl" dir="rtl">
          <DialogHeader>
            <DialogTitle>معرض الودجات</DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto p-4">
            {availableWidgets.map((widget, i) => {
              const Icon = widget.icon;
              return (
                <motion.div
                  key={widget.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => addWidgetMutation.mutate(widget.id)}
                  className="cursor-pointer"
                >
                  <Card className="hover:shadow-xl transition-all hover:scale-105">
                    <CardContent className="p-4">
                      <div className={`w-12 h-12 bg-gradient-to-br ${widget.color} rounded-xl flex items-center justify-center mb-3 mx-auto`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <h4 className="text-sm font-bold text-center text-gray-900">
                        {widget.name}
                      </h4>
                      <Badge className="mt-2 w-full justify-center" variant="outline">
                        {widget.type}
                      </Badge>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
            💡 انقر على أي ودجت لإضافته إلى لوحة التحكم
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}