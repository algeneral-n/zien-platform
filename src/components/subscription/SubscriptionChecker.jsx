import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "../../utils";

const TIER_FEATURES = {
  free: {
    max_invoices: 5,
    max_quotes: 3,
    max_employees: 3,
    max_tasks: 10,
    max_projects: 1,
    max_ai_requests: 10,
    features: ["dashboard", "subscriptions", "about", "settings"]
  },
  starter: {
    max_invoices: 50,
    max_quotes: 30,
    max_employees: 10,
    max_tasks: 100,
    max_projects: 5,
    max_ai_requests: 100,
    features: ["invoices", "quotes", "tasks", "payments", "chat"]
  },
  business: {
    max_invoices: 500,
    max_quotes: 300,
    max_employees: 50,
    max_tasks: 1000,
    max_projects: 20,
    max_ai_requests: 1000,
    features: ["all"]
  },
  pro: {
    max_invoices: -1,
    max_quotes: -1,
    max_employees: -1,
    max_tasks: -1,
    max_projects: -1,
    max_ai_requests: -1,
    features: ["all"]
  }
};

export const canUseFeature = (feature, tier = 'free') => {
  if (!tier || tier === 'free') {
    return TIER_FEATURES.free.features.includes(feature);
  }
  
  const tierConfig = TIER_FEATURES[tier];
  if (!tierConfig) return false;
  
  return tierConfig.features.includes("all") || tierConfig.features.includes(feature);
};

export const checkUsageLimit = async (entityType, tier = 'free') => {
  const limits = TIER_FEATURES[tier];
  const limitKey = `max_${entityType}`;
  const limit = limits[limitKey];
  
  if (limit === -1) return { allowed: true, usage: 0, limit: -1 };
  
  try {
    const entityMap = {
      invoices: 'Invoice',
      quotes: 'Quote',
      employees: 'Employee',
      tasks: 'Task',
      projects: 'Project'
    };
    
    const data = await base44.entities[entityMap[entityType]]?.list() || [];
    const usage = data.length;
    
    return {
      allowed: usage < limit,
      usage,
      limit,
      remaining: limit - usage
    };
  } catch (error) {
    console.error("Error checking usage:", error);
    return { allowed: false, usage: 0, limit };
  }
};

export default function SubscriptionChecker({ children, feature, requiredTier = "starter" }) {
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAccess();
  }, []);

  const checkAccess = async () => {
    try {
      const user = await base44.auth.me();
      
      // Super admin has full access
      if (user.email === "algeneral.n.s@gmail.com") {
        setHasAccess(true);
        setLoading(false);
        return;
      }

      const tier = localStorage.getItem('subscription_tier') || 'free';
      const allowed = canUseFeature(feature, tier);
      
      setHasAccess(allowed);
      
      if (!allowed) {
        setTimeout(() => {
          window.location.href = createPageUrl('Subscriptions');
        }, 2000);
      }
    } catch (error) {
      console.error("Error checking access:", error);
      setHasAccess(false);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  if (!hasAccess) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <h2 className="text-2xl font-bold mb-4">Upgrade Required</h2>
        <p className="text-gray-600">This feature requires a {requiredTier} plan or higher.</p>
      </div>
    );
  }

  return children;
}