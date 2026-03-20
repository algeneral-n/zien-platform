import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, Crown } from "lucide-react";
import { createPageUrl } from "../../utils";

const TIER_LIMITS = {
  free: {
    invoices: 5,
    quotes: 3,
    employees: 3,
    tasks: 10,
    projects: 1
  },
  starter: {
    invoices: 50,
    quotes: 30,
    employees: 10,
    tasks: 100,
    projects: 5
  },
  business: {
    invoices: 500,
    quotes: 300,
    employees: 50,
    tasks: 1000,
    projects: 20
  },
  pro: {
    invoices: -1, // unlimited
    quotes: -1,
    employees: -1,
    tasks: -1,
    projects: -1
  }
};

export default function UsageLimiter({ feature, currentCount, children, onLimitReached }) {
  const [tier, setTier] = useState('free');
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    const subscriptionTier = localStorage.getItem('subscription_tier') || 'free';
    setTier(subscriptionTier);
    checkLimit(subscriptionTier);
  }, [currentCount, feature]);

  const checkLimit = (subscriptionTier) => {
    const limit = TIER_LIMITS[subscriptionTier]?.[feature];
    
    if (limit === -1) return; // unlimited
    if (!limit) return; // feature not restricted
    
    const usagePercent = (currentCount / limit) * 100;
    
    if (currentCount >= limit) {
      setShowWarning(true);
      if (onLimitReached) onLimitReached();
    } else if (usagePercent >= 80) {
      setShowWarning(true);
    } else {
      setShowWarning(false);
    }
  };

  const getLimit = () => {
    const limit = TIER_LIMITS[tier]?.[feature];
    return limit === -1 ? "∞" : limit;
  };

  const isAtLimit = () => {
    const limit = TIER_LIMITS[tier]?.[feature];
    return limit !== -1 && currentCount >= limit;
  };

  return (
    <div>
      {showWarning && (
        <Card className="mb-4 border-2 border-orange-300 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="font-bold text-orange-900">
                    {isAtLimit() ? "وصلت للحد الأقصى!" : "اقتربت من الحد الأقصى"}
                  </p>
                  <p className="text-sm text-orange-700">
                    {currentCount} / {getLimit()} {feature}
                  </p>
                  <Progress value={(currentCount / TIER_LIMITS[tier]?.[feature]) * 100} className="h-2 mt-2" />
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => window.location.href = createPageUrl("Subscriptions")}
                className="bg-gradient-to-r from-orange-500 to-red-500"
              >
                <Crown className="w-4 h-4 ml-2" />
                ترقية الباقة
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      
      {!isAtLimit() ? children : (
        <Card className="border-2 border-red-300 bg-red-50">
          <CardContent className="p-12 text-center">
            <AlertCircle className="w-20 h-20 text-red-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-red-900 mb-2">وصلت للحد الأقصى</h3>
            <p className="text-red-700 mb-6">
              لقد استخدمت {currentCount} من {getLimit()} {feature} المتاحة في باقة {tier}
            </p>
            <Button
              onClick={() => window.location.href = createPageUrl("Subscriptions")}
              className="bg-gradient-to-r from-red-500 to-orange-500 text-white px-8"
            >
              <Crown className="w-5 h-5 ml-2" />
              ترقية الباقة الآن
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}