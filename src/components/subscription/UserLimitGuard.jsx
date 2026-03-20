import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, Users, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "../../utils";

/**
 * User Limit Guard - يمنع إضافة مستخدمين أكثر من حد الاشتراك
 * الحدود حسب الخطة:
 * - Free: 1 مستخدم
 * - Starter: 5 مستخدمين
 * - Business: 25 مستخدم
 * - Pro: غير محدود
 */

const PLAN_LIMITS = {
  free: 1,
  starter: 10,
  business: 50,
  pro: Infinity
};

export default function UserLimitGuard({ company, currentUsersCount, onLimitReached, children }) {
  const [limitReached, setLimitReached] = useState(false);
  const subscriptionTier = company?.subscription_tier || "free";
  const maxUsers = PLAN_LIMITS[subscriptionTier] || 1;
  const usersRemaining = maxUsers === Infinity ? Infinity : maxUsers - currentUsersCount;

  useEffect(() => {
    if (currentUsersCount >= maxUsers) {
      setLimitReached(true);
      if (onLimitReached) onLimitReached();
    } else {
      setLimitReached(false);
    }
  }, [currentUsersCount, maxUsers]);

  if (limitReached) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-300">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-10 h-10 text-white" />
            </div>
            
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              وصلت للحد الأقصى من المستخدمين
            </h3>
            
            <p className="text-gray-700 mb-4">
              خطتك الحالية <Badge className="bg-orange-500 text-white mx-1">{subscriptionTier.toUpperCase()}</Badge> 
              تسمح بـ <strong>{maxUsers}</strong> مستخدم فقط
            </p>

            <div className="bg-white border border-orange-200 rounded-xl p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">المستخدمين الحاليين</span>
                <Badge className="bg-red-500 text-white">{currentUsersCount} / {maxUsers}</Badge>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full"
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            <p className="text-sm text-gray-600 mb-4">
              قم بالترقية لخطة أعلى لإضافة المزيد من المستخدمين
            </p>

            <div className="space-y-2">
              <Button
                onClick={() => window.location.href = createPageUrl("Subscriptions")}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500"
              >
                <Crown className="w-5 h-5 ml-2" />
                ترقية الاشتراك
              </Button>
              <Button
                variant="outline"
                onClick={() => window.history.back()}
                className="w-full"
              >
                رجوع
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  // Show usage indicator when close to limit
  if (maxUsers !== Infinity && usersRemaining <= 2) {
    return (
      <div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-600" />
            <p className="text-sm text-yellow-900">
              <strong>تحذير:</strong> لديك {usersRemaining} مستخدم متبقي فقط من أصل {maxUsers}
            </p>
          </div>
        </div>
        {children}
      </div>
    );
  }

  return <>{children}</>;
}

export { PLAN_LIMITS };