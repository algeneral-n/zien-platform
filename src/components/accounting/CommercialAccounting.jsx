import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, TrendingUp, Package, DollarSign, BarChart3 } from "lucide-react";
import { motion } from "framer-motion";

export default function CommercialAccounting({ companyId, invoices, payments, expenses }) {
  const queryClient = useQueryClient();

  const { data: inventory } = useQuery({
    queryKey: ['inventory', companyId],
    queryFn: () => base44.entities.InventoryItem.filter({ company_id: companyId }),
    initialData: []
  });

  // حسابات تجارية
  const totalRevenue = invoices
    .filter(inv => inv.company_id === companyId && inv.status === 'مدفوعة')
    .reduce((sum, inv) => sum + (inv.total_amount || 0), 0);

  const totalExpenses = expenses
    .filter(exp => exp.company_id === companyId)
    .reduce((sum, exp) => sum + (exp.amount || 0), 0);

  const inventoryValue = inventory.reduce((sum, item) => sum + (item.total_value || 0), 0);
  
  const grossProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? ((grossProfit / totalRevenue) * 100).toFixed(2) : 0;

  const lowStockItems = inventory.filter(item => 
    item.min_quantity && item.quantity <= item.min_quantity
  );

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
            <CardContent className="p-6">
              <DollarSign className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">إجمالي المبيعات</p>
              <p className="text-3xl font-bold">{totalRevenue.toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
            <CardContent className="p-6">
              <TrendingUp className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">الربح الإجمالي</p>
              <p className="text-3xl font-bold">{grossProfit.toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
            <CardContent className="p-6">
              <Package className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">قيمة المخزون</p>
              <p className="text-3xl font-bold">{inventoryValue.toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white">
            <CardContent className="p-6">
              <BarChart3 className="w-8 h-8 mb-2" />
              <p className="text-sm opacity-90">هامش الربح</p>
              <p className="text-3xl font-bold">{profitMargin}%</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Inventory Alerts */}
      {lowStockItems.length > 0 && (
        <Card className="border-orange-300 bg-orange-50">
          <CardHeader>
            <CardTitle className="text-orange-800 flex items-center gap-2">
              <Package className="w-5 h-5" />
              تنبيهات المخزون
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {lowStockItems.map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                  <div>
                    <p className="font-semibold">{item.item_name}</p>
                    <p className="text-sm text-gray-600">الكمية: {item.quantity} {item.unit}</p>
                  </div>
                  <Badge className="bg-orange-500 text-white">مخزون منخفض</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}