import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HardHat, TrendingUp, DollarSign, BarChart3, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function ContractingAccounting({ companyId }) {
  const { data: projects } = useQuery({
    queryKey: ['project_accounting', companyId],
    queryFn: () => base44.entities.ProjectAccounting.filter({ company_id: companyId }),
    initialData: []
  });

  const activeProjects = projects.filter(p => p.status === 'in_progress');
  const totalContractValue = projects.reduce((sum, p) => sum + (p.contract_value || 0), 0);
  const totalCosts = projects.reduce((sum, p) => sum + (p.total_costs || 0), 0);
  const totalInvoiced = projects.reduce((sum, p) => sum + (p.invoiced_amount || 0), 0);
  const totalReceived = projects.reduce((sum, p) => sum + (p.received_amount || 0), 0);

  const avgProfitMargin = projects.length > 0 
    ? projects.reduce((sum, p) => sum + (p.profit_margin || 0), 0) / projects.length 
    : 0;

  const overBudgetProjects = projects.filter(p => p.total_costs > p.contract_value * 0.9);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
            <CardContent className="p-6">
              <HardHat className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">مشاريع نشطة</p>
              <p className="text-3xl font-bold">{activeProjects.length}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
            <CardContent className="p-6">
              <DollarSign className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">قيمة العقود</p>
              <p className="text-3xl font-bold">{totalContractValue.toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
            <CardContent className="p-6">
              <TrendingUp className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">هامش الربح المتوسط</p>
              <p className="text-3xl font-bold">{avgProfitMargin.toFixed(1)}%</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white">
            <CardContent className="p-6">
              <BarChart3 className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">المحصل</p>
              <p className="text-3xl font-bold">{totalReceived.toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Projects Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardHat className="w-5 h-5" />
            المشاريع النشطة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {activeProjects.slice(0, 5).map(project => (
              <div key={project.id} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-bold">{project.project_name}</h4>
                    <p className="text-sm text-gray-600">{project.client_name}</p>
                  </div>
                  <Badge className="bg-blue-600 text-white">
                    {project.completion_percentage || 0}% مكتمل
                  </Badge>
                </div>
                <div className="grid grid-cols-3 gap-3 text-sm mt-3">
                  <div>
                    <p className="text-gray-600">قيمة العقد</p>
                    <p className="font-bold">{project.contract_value?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">التكاليف</p>
                    <p className="font-bold">{project.total_costs?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">الربح</p>
                    <p className="font-bold text-green-600">
                      {((project.contract_value || 0) - (project.total_costs || 0)).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Budget Alerts */}
      {overBudgetProjects.length > 0 && (
        <Card className="border-red-300 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              تنبيهات الميزانية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {overBudgetProjects.map(project => (
                <div key={project.id} className="p-3 bg-white rounded-lg">
                  <p className="font-semibold">{project.project_name}</p>
                  <p className="text-sm text-red-600">التكاليف تتجاوز 90% من الميزانية</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}