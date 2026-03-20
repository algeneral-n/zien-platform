import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Crown, Zap, TrendingUp, DollarSign, Calendar
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function SubscriptionManager({ companies }) {
  const queryClient = useQueryClient();

  const updateSubscriptionMutation = useMutation({
    mutationFn: async ({ companyId, newTier, company }) => {
      await base44.entities.Company.update(companyId, {
        ...company,
        subscription_tier: newTier,
        subscription_status: 'active',
        subscription_start_date: new Date().toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all_companies'] });
      toast.success('تم تحديث الاشتراك بنجاح');
    }
  });

  const subscriptionPlans = [
    {
      tier: "free",
      name: "مجاني",
      price: 0,
      color: "from-gray-400 to-gray-600",
      features: ["شركة واحدة", "5 فواتير/شهر", "تقارير أساسية"]
    },
    {
      tier: "starter",
      name: "المبتدئ",
      price: 50,
      color: "from-blue-500 to-cyan-500",
      features: ["3 شركات", "50 فاتورة/شهر", "تحليلات متقدمة"]
    },
    {
      tier: "business",
      name: "الأعمال",
      price: 100,
      color: "from-purple-500 to-pink-500",
      features: ["10 شركات", "200 فاتورة/شهر", "AI كامل"]
    },
    {
      tier: "professional",
      name: "احترافي",
      price: 200,
      color: "from-orange-500 to-red-500",
      features: ["غير محدود", "AI Pro", "دعم 24/7"]
    }
  ];

  const tierStats = subscriptionPlans.map(plan => ({
    ...plan,
    count: companies.filter(c => c.subscription_tier === plan.tier).length,
    revenue: companies.filter(c => c.subscription_tier === plan.tier).length * plan.price
  }));

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {tierStats.map((stat) => (
          <motion.div
            key={stat.tier}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="border-2 border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-sm text-gray-600">{stat.name}</p>
                    <h3 className="text-2xl font-bold text-gray-900">{stat.count}</h3>
                  </div>
                  <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center`}>
                    <Crown className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div className="text-xs text-gray-600">
                  <p className="font-semibold">الإيرادات الشهرية:</p>
                  <p className="text-lg font-bold text-green-600">{stat.revenue} AED</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Companies List with Subscription Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="w-6 h-6" />
            إدارة اشتراكات الشركات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {companies.map((company) => (
              <div
                key={company.id}
                className="p-4 bg-gradient-to-r from-gray-50 to-white border-2 border-gray-200 rounded-xl"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900 mb-1">{company.name}</h4>
                    <p className="text-sm text-gray-600 mb-2">{company.admin_email}</p>
                    <div className="flex gap-2 items-center">
                      <Badge className="bg-purple-100 text-purple-700">
                        {company.subscription_tier}
                      </Badge>
                      {company.subscription_status && (
                        <Badge variant="outline">
                          {company.subscription_status}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select
                      value={company.subscription_tier}
                      onValueChange={(value) =>
                        updateSubscriptionMutation.mutate({
                          companyId: company.id,
                          newTier: value,
                          company
                        })
                      }
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="free">مجاني</SelectItem>
                        <SelectItem value="starter">مبتدئ</SelectItem>
                        <SelectItem value="business">أعمال</SelectItem>
                        <SelectItem value="professional">احترافي</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}