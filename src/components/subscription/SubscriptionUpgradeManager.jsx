import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Crown, ArrowUp, ArrowDown, Plus, Zap, CheckCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import StripeCheckout from "../payments/StripeCheckout";

export default function SubscriptionUpgradeManager({ company, subscription }) {
  const queryClient = useQueryClient();
  const [selectedAddons, setSelectedAddons] = useState(subscription?.addons || []);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);

  const plans = [
    { tier: "free", name: "مجاني", price: 0, color: "from-gray-400 to-gray-600" },
    { tier: "starter", name: "المبتدئ", price: 50, color: "from-blue-500 to-cyan-500" },
    { tier: "business", name: "الأعمال", price: 100, color: "from-purple-500 to-pink-500" },
    { tier: "professional", name: "احترافي", price: 200, color: "from-orange-500 to-red-500" }
  ];

  const addons = [
    { name: "extra_invoices_50", label: "+50 فاتورة", price: 20, icon: Plus },
    { name: "extra_invoices_100", label: "+100 فاتورة", price: 35, icon: Plus },
    { name: "extra_agents_1", label: "+1 وكيل ذكي", price: 30, icon: Zap },
    { name: "extra_agents_3", label: "+3 وكلاء", price: 75, icon: Zap },
    { name: "priority_support", label: "دعم أولوية", price: 40, icon: CheckCircle },
    { name: "white_label", label: "علامة بيضاء", price: 100, icon: Crown }
  ];

  const upgradePlanMutation = useMutation({
    mutationFn: async (newTier) => {
      await base44.entities.Company.update(company.id, {
        ...company,
        subscription_tier: newTier,
        subscription_status: 'active'
      });

      if (subscription) {
        await base44.entities.TenantSubscription.update(subscription.id, {
          ...subscription,
          current_plan: newTier
        });
      }

      // Send notification
      await base44.entities.InAppNotification.create({
        user_email: company.admin_email,
        title: '🎉 تم ترقية اشتراكك',
        message: `تم ترقية خطتك إلى ${plans.find(p => p.tier === newTier)?.name}`,
        type: 'success',
        priority: 'high'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success('تم تحديث الاشتراك بنجاح');
    }
  });

  const toggleAddonMutation = useMutation({
    mutationFn: async (addonName) => {
      const hasAddon = selectedAddons.some(a => a.addon_name === addonName);
      let newAddons;

      if (hasAddon) {
        newAddons = selectedAddons.filter(a => a.addon_name !== addonName);
      } else {
        newAddons = [...selectedAddons, {
          addon_name: addonName,
          activated_date: new Date().toISOString()
        }];
      }

      if (subscription) {
        await base44.entities.TenantSubscription.update(subscription.id, {
          ...subscription,
          addons: newAddons
        });
      }

      setSelectedAddons(newAddons);
    },
    onSuccess: () => {
      toast.success('تم تحديث الإضافات');
    }
  });

  const currentPlanIndex = plans.findIndex(p => p.tier === company?.subscription_tier);

  return (
    <div className="space-y-6">
      {/* Current Plan */}
      <Card className="border-2 border-[#00B4D8]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="w-6 h-6 text-[#00B4D8]" />
            خطتك الحالية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">
                {plans.find(p => p.tier === company?.subscription_tier)?.name}
              </h3>
              <p className="text-lg text-[#00B4D8] font-semibold">
                {plans.find(p => p.tier === company?.subscription_tier)?.price} AED/شهر
              </p>
            </div>
            <Badge className="bg-green-100 text-green-700">نشط</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Upgrade/Downgrade Options */}
      <Card>
        <CardHeader>
          <CardTitle>ترقية أو تخفيض الخطة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {plans.map((plan, idx) => {
              const Icon = idx > currentPlanIndex ? ArrowUp : idx < currentPlanIndex ? ArrowDown : CheckCircle;
              const isCurrentPlan = plan.tier === company?.subscription_tier;
              
              return (
                <motion.div
                  key={plan.tier}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Card
                    className={`cursor-pointer border-2 transition-all ${
                      isCurrentPlan ? 'border-[#00B4D8] bg-blue-50' : 'border-gray-200'
                    }`}
                    onClick={() => !isCurrentPlan && upgradePlanMutation.mutate(plan.tier)}
                  >
                    <CardContent className="p-4">
                      <div className={`w-10 h-10 bg-gradient-to-br ${plan.color} rounded-lg flex items-center justify-center mb-2`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <h4 className="font-bold text-gray-900 text-sm">{plan.name}</h4>
                      <p className="text-[#00B4D8] font-semibold">{plan.price} AED</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Add-ons */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-6 h-6" />
            الإضافات المتاحة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {addons.map((addon) => {
              const Icon = addon.icon;
              const isActive = selectedAddons.some(a => a.addon_name === addon.name);
              
              return (
                <div
                  key={addon.name}
                  className="p-4 bg-gray-50 border-2 border-gray-200 rounded-xl"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">{addon.label}</h4>
                        <p className="text-purple-600 font-semibold text-sm">+{addon.price} AED/شهر</p>
                      </div>
                    </div>
                    <Switch
                      checked={isActive}
                      onCheckedChange={() => toggleAddonMutation.mutate(addon.name)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Total Cost */}
      <Card className="border-2 border-green-200 bg-green-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">التكلفة الشهرية الإجمالية</p>
              <h3 className="text-3xl font-bold text-green-600">
                {(plans.find(p => p.tier === company?.subscription_tier)?.price || 0) +
                 selectedAddons.reduce((sum, a) => {
                   const addon = addons.find(ad => ad.name === a.addon_name);
                   return sum + (addon?.price || 0);
                 }, 0)} AED
              </h3>
            </div>
            <Button 
              className="bg-gradient-to-r from-green-500 to-emerald-600"
              onClick={() => {
                setSelectedPlan(company?.subscription_tier);
                setCheckoutOpen(true);
              }}
            >
              تأكيد التغييرات
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stripe Checkout */}
      {checkoutOpen && (
        <StripeCheckout
          isOpen={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          plan={selectedPlan}
          amount={(plans.find(p => p.tier === selectedPlan)?.price || 0) +
                 selectedAddons.reduce((sum, a) => {
                   const addon = addons.find(ad => ad.name === a.addon_name);
                   return sum + (addon?.price || 0);
                 }, 0)}
          companyId={company?.id}
          addons={selectedAddons}
        />
      )}
    </div>
  );
}