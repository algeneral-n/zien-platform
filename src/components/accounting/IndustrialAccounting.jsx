import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Factory, TrendingDown, Package, Settings } from "lucide-react";
import { motion } from "framer-motion";

export default function IndustrialAccounting({ companyId, expenses }) {
  const { data: inventory } = useQuery({
    queryKey: ['inventory', companyId],
    queryFn: () => base44.entities.InventoryItem.filter({ company_id: companyId }),
    initialData: []
  });

  const rawMaterials = inventory.filter(i => i.category === 'raw_materials');
  const finishedGoods = inventory.filter(i => i.category === 'finished_goods');
  const wip = inventory.filter(i => i.category === 'work_in_progress');

  const rawMaterialsValue = rawMaterials.reduce((sum, i) => sum + (i.total_value || 0), 0);
  const finishedGoodsValue = finishedGoods.reduce((sum, i) => sum + (i.total_value || 0), 0);
  const wipValue = wip.reduce((sum, i) => sum + (i.total_value || 0), 0);

  const directCosts = expenses.filter(e => 
    e.company_id === companyId && ['salaries', 'supplies'].includes(e.category)
  ).reduce((sum, e) => sum + e.amount, 0);

  const overheadCosts = expenses.filter(e => 
    e.company_id === companyId && ['rent', 'utilities', 'software'].includes(e.category)
  ).reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
            <CardContent className="p-6">
              <Package className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">المواد الخام</p>
              <p className="text-3xl font-bold">{rawMaterialsValue.toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
            <CardContent className="p-6">
              <Settings className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">تحت التشغيل</p>
              <p className="text-3xl font-bold">{wipValue.toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-gradient-to-br from-green-500 to-teal-600 text-white">
            <CardContent className="p-6">
              <Factory className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">البضائع تامة الصنع</p>
              <p className="text-3xl font-bold">{finishedGoodsValue.toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-gradient-to-br from-purple-500 to-violet-600 text-white">
            <CardContent className="p-6">
              <TrendingDown className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">التكاليف الصناعية</p>
              <p className="text-3xl font-bold">{(directCosts + overheadCosts).toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>تحليل التكاليف الصناعية</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <span className="font-semibold">التكاليف المباشرة</span>
              <span className="text-xl font-bold text-blue-600">{directCosts.toLocaleString()} درهم</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
              <span className="font-semibold">التكاليف غير المباشرة</span>
              <span className="text-xl font-bold text-orange-600">{overheadCosts.toLocaleString()} درهم</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <span className="font-semibold">إجمالي التكاليف</span>
              <span className="text-xl font-bold text-green-600">{(directCosts + overheadCosts).toLocaleString()} درهم</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}