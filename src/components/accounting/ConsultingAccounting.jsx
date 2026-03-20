import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Briefcase, Clock, DollarSign, FileText } from "lucide-react";
import { motion } from "framer-motion";

export default function ConsultingAccounting({ companyId }) {
  const { data: timesheets } = useQuery({
    queryKey: ['timesheets', companyId],
    queryFn: () => base44.entities.ConsultingTimesheet.filter({ company_id: companyId }),
    initialData: []
  });

  const totalHours = timesheets.reduce((sum, t) => sum + (t.hours_worked || 0), 0);
  const totalRevenue = timesheets.reduce((sum, t) => sum + (t.total_amount || 0), 0);
  const billableHours = timesheets.filter(t => t.billable).reduce((sum, t) => sum + t.hours_worked, 0);
  const unbilledAmount = timesheets.filter(t => !t.invoiced && t.billable).reduce((sum, t) => sum + t.total_amount, 0);

  const avgHourlyRate = totalHours > 0 ? (totalRevenue / totalHours).toFixed(2) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
            <CardContent className="p-6">
              <Clock className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">إجمالي الساعات</p>
              <p className="text-3xl font-bold">{totalHours}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
            <CardContent className="p-6">
              <Briefcase className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">الساعات القابلة للفوترة</p>
              <p className="text-3xl font-bold">{billableHours}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
            <CardContent className="p-6">
              <DollarSign className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">متوسط سعر الساعة</p>
              <p className="text-3xl font-bold">{avgHourlyRate}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
            <CardContent className="p-6">
              <FileText className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">غير مفوتر</p>
              <p className="text-3xl font-bold">{unbilledAmount.toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}