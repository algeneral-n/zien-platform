import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Crown, AlertTriangle } from "lucide-react";
import { createPageUrl } from "../../utils";

const TIER_LIMITS = {
  free: {
    invoices: 5,
    quotes: 3,
    employees: 3,
    tasks: 10,
    projects: 1,
    ai_requests: 10
  },
  starter: {
    invoices: 50,
    quotes: 30,
    employees: 10,
    tasks: 100,
    projects: 5,
    ai_requests: 100
  },
  business: {
    invoices: 500,
    quotes: 300,
    employees: 50,
    tasks: 1000,
    projects: 20,
    ai_requests: 1000
  },
  pro: {
    invoices: -1,
    quotes: -1,
    employees: -1,
    tasks: -1,
    projects: -1,
    ai_requests: -1
  }
};

export default function UsageIndicator({ feature, compact = false }) {
  const [usage, setUsage] = useState(0);
  const [tier, setTier] = useState('free');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsage();
  }, [feature]);

  const loadUsage = async () => {
    try {
      const subscriptionTier = localStorage.getItem('subscription_tier') || 'free';
      setTier(subscriptionTier);

      const entityMap = {
        invoices: 'Invoice',
        quotes: 'Quote',
        employees: 'Employee',
        tasks: 'Task',
        projects: 'Project'
      };

      if (entityMap[feature]) {
        const data = await base44.entities[entityMap[feature]].list();
        setUsage(data.length);
      }
    } catch (error) {
      console.error("Error loading usage:", error);
    } finally {
      setLoading(false);
    }
  };

  const getLimit = () => {
    const limit = TIER_LIMITS[tier]?.[feature];
    return limit === -1 ? "∞" : limit;
  };

  const getUsagePercent = () => {
    const limit = TIER_LIMITS[tier]?.[feature];
    if (limit === -1) return 0;
    return (usage / limit) * 100;
  };

  const getStatusColor = () => {
    const percent = getUsagePercent();
    if (percent >= 100) return "text-red-600";
    if (percent >= 80) return "text-orange-600";
    return "text-green-600";
  };

  const getProgressColor = () => {
    const percent = getUsagePercent();
    if (percent >= 100) return "bg-red-600";
    if (percent >= 80) return "bg-orange-600";
    return "bg-green-600";
  };

  if (loading) return null;

  const limit = TIER_LIMITS[tier]?.[feature];
  if (limit === -1) return null;

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <Badge variant="outline" className={getStatusColor()}>
          {usage} / {getLimit()}
        </Badge>
        {getUsagePercent() >= 80 && (
          <AlertTriangle className="w-4 h-4 text-orange-600" />
        )}
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-lg p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="text-sm font-medium text-gray-700">الاستخدام الحالي</p>
          <p className={`text-2xl font-bold ${getStatusColor()}`}>
            {usage} / {getLimit()}
          </p>
        </div>
        {getUsagePercent() >= 80 && (
          <Button
            size="sm"
            onClick={() => window.location.href = createPageUrl("Subscriptions")}
            className="bg-gradient-to-r from-orange-500 to-red-500"
          >
            <Crown className="w-4 h-4 ml-2" />
            ترقية
          </Button>
        )}
      </div>
      <Progress 
        value={Math.min(getUsagePercent(), 100)} 
        className="h-3"
        indicatorClassName={getProgressColor()}
      />
      {getUsagePercent() >= 100 && (
        <p className="text-xs text-red-600 mt-2 font-medium">
          ⚠️ وصلت للحد الأقصى! قم بالترقية لمواصلة الاستخدام
        </p>
      )}
      {getUsagePercent() >= 80 && getUsagePercent() < 100 && (
        <p className="text-xs text-orange-600 mt-2 font-medium">
          ⚡ اقتربت من الحد الأقصى
        </p>
      )}
    </div>
  );
}