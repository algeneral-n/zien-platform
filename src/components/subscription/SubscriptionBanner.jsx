import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, ArrowUpRight } from "lucide-react";
import { createPageUrl } from "../../utils";

export default function SubscriptionBanner() {
  const [subscriptionTier, setSubscriptionTier] = useState('free');

  useEffect(() => {
    loadSubscription();
  }, []);

  const loadSubscription = async () => {
    try {
      const userData = await base44.auth.me();
      const companies = await base44.entities.Company.filter({ admin_email: userData.email });
      
      if (companies.length > 0) {
        const tier = companies[0].subscription_tier || 'free';
        setSubscriptionTier(tier);
      }
    } catch (error) {
      console.error("Error loading subscription:", error);
    }
  };

  const getTierInfo = () => {
    const info = {
      'free': {
        name: 'الخطة المجانية',
        color: 'bg-gray-100 text-gray-700',
        message: 'ترقية للوصول لجميع الميزات!'
      },
      'starter': {
        name: 'خطة المبتدئ',
        color: 'bg-blue-100 text-blue-700',
        message: 'استمتع بميزات متقدمة'
      },
      'business': {
        name: 'خطة الأعمال',
        color: 'bg-purple-100 text-purple-700',
        message: 'حل شامل لعملك'
      },
      'pro': {
        name: 'الخطة الاحترافية',
        color: 'bg-yellow-100 text-yellow-700',
        message: 'كل الميزات بلا حدود'
      }
    };

    return info[subscriptionTier] || info.free;
  };

  const tierInfo = getTierInfo();

  if (subscriptionTier === 'pro') {
    return (
      <div className="flex items-center gap-2 mt-2">
        <Badge className={tierInfo.color}>
          <Crown className="w-3 h-3 ml-1" />
          {tierInfo.name}
        </Badge>
        <span className="text-xs text-white/80">✨ {tierInfo.message}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 mt-2 flex-wrap">
      <Badge className={tierInfo.color}>
        {tierInfo.name}
      </Badge>
      <span className="text-xs text-white/80">{tierInfo.message}</span>
      <Button
        onClick={() => window.location.href = createPageUrl("Subscriptions")}
        size="sm"
        variant="outline"
        className="bg-white/20 border-white/30 text-white hover:bg-white/30 h-7 text-xs"
      >
        <Crown className="w-3 h-3 ml-1" />
        ترقية الآن
        <ArrowUpRight className="w-3 h-3 mr-1" />
      </Button>
    </div>
  );
}