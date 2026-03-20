import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Zap, 
  FileText, 
  FileSignature, 
  CreditCard, 
  Users, 
  MessageSquare,
  Plus,
  ArrowRight,
  TrendingUp
} from "lucide-react";
import { motion } from "framer-motion";

export default function QuickAccessPanel({ user }) {
  const [recentItems, setRecentItems] = useState({
    invoices: [],
    contracts: [],
    payments: []
  });

  useEffect(() => {
    loadRecentItems();
  }, [user]);

  const loadRecentItems = async () => {
    const [invoices, contracts, payments] = await Promise.all([
      base44.entities.Invoice.list('-created_date', 3),
      base44.entities.Contract.list('-created_date', 3),
      base44.entities.Payment.list('-created_date', 3)
    ]);

    setRecentItems({ invoices, contracts, payments });
  };

  const quickActions = [
    {
      title: "فاتورة جديدة",
      icon: FileText,
      color: "from-blue-500 to-cyan-500",
      page: "Invoices",
      action: "create"
    },
    {
      title: "عقد جديد",
      icon: FileSignature,
      color: "from-purple-500 to-pink-500",
      page: "Contracts",
      action: "create"
    },
    {
      title: "تسجيل دفعة",
      icon: CreditCard,
      color: "from-green-500 to-emerald-500",
      page: "Payments",
      action: "create"
    },
    {
      title: "عميل جديد",
      icon: Users,
      color: "from-orange-500 to-red-500",
      page: "CRM",
      action: "create"
    }
  ];

  return (
    <div className="space-y-4">
      {/* Quick Actions */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Zap className="w-5 h-5 text-blue-600" />
            إجراءات سريعة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {quickActions.map((action, i) => {
              const Icon = action.icon;
              return (
                <motion.div
                  key={action.title}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link to={createPageUrl(action.page)}>
                    <Card className="hover:shadow-xl transition-all cursor-pointer group">
                      <CardContent className="p-4">
                        <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                          {action.title}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity Quick Access */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Recent Invoices */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                آخر الفواتير
              </CardTitle>
              <Link to={createPageUrl('Invoices')}>
                <Button variant="ghost" size="sm">
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentItems.invoices.slice(0, 3).map((inv, i) => (
              <motion.div
                key={inv.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-gray-900">#{inv.invoice_number}</p>
                    <p className="text-xs text-gray-600">{inv.client_name}</p>
                  </div>
                  <Badge className={
                    inv.status === "مدفوعة" ? "bg-green-100 text-green-700" :
                    inv.status === "معلقة" ? "bg-blue-100 text-blue-700" :
                    "bg-red-100 text-red-700"
                  }>
                    {inv.status}
                  </Badge>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Contracts */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <FileSignature className="w-4 h-4 text-purple-600" />
                آخر العقود
              </CardTitle>
              <Link to={createPageUrl('Contracts')}>
                <Button variant="ghost" size="sm">
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentItems.contracts.slice(0, 3).map((con, i) => (
              <motion.div
                key={con.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-gray-900">{con.title}</p>
                    <p className="text-xs text-gray-600">{con.client_name}</p>
                  </div>
                  <Badge className={
                    con.status === "نشط" ? "bg-green-100 text-green-700" :
                    "bg-gray-100 text-gray-700"
                  }>
                    {con.status}
                  </Badge>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Payments */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-green-600" />
                آخر الدفعات
              </CardTitle>
              <Link to={createPageUrl('Payments')}>
                <Button variant="ghost" size="sm">
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentItems.payments.slice(0, 3).map((pay, i) => (
              <motion.div
                key={pay.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-gray-900">
                      {pay.amount?.toLocaleString()} {pay.currency}
                    </p>
                    <p className="text-xs text-gray-600">{pay.payment_method}</p>
                  </div>
                  <Badge className="bg-green-100 text-green-700">
                    {pay.status}
                  </Badge>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}