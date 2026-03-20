import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, Crown, Zap, TrendingUp, Shield, Users } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "../../utils";

export default function SubscriptionGuard({ children, requiredTier = 'starter' }) {
  const [user, setUser] = useState(null);
  const [subscriptionTier, setSubscriptionTier] = useState('free');
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAccess();
  }, []);

  const checkAccess = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);

      // Admins have full access
      if (userData.role === 'admin') {
        setHasAccess(true);
        setLoading(false);
        return;
      }

      // Check user's company subscription
      const companies = await base44.entities.Company.filter({ admin_email: userData.email });
      
      if (companies.length > 0) {
        const company = companies[0];
        const tier = company.subscription_tier || 'free';
        setSubscriptionTier(tier);

        // Check if user has required access level
        const tierLevels = {
          'free': 0,
          'starter': 1,
          'business': 2,
          'pro': 3
        };

        const userLevel = tierLevels[tier];
        const requiredLevel = tierLevels[requiredTier];

        setHasAccess(userLevel >= requiredLevel);
      } else {
        // No company found, assume free tier
        setHasAccess(false);
      }
    } catch (error) {
      console.error("Error checking access:", error);
      setHasAccess(false);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#00B4D8] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-2xl"
        >
          <Card className="border-2 border-[#00B4D8]/30 shadow-2xl">
            <CardHeader className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white">
              <div className="flex items-center justify-center mb-4">
                <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                  <Lock className="w-10 h-10 text-white" />
                </div>
              </div>
              <CardTitle className="text-center text-2xl">
                هذه الميزة غير متاحة في خطتك الحالية
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="text-center space-y-6">
                <div className="flex items-center justify-center gap-4">
                  <Badge className="bg-gray-100 text-gray-700 px-4 py-2">
                    خطتك الحالية: {getTierName(subscriptionTier)}
                  </Badge>
                  <Badge className="bg-green-100 text-green-700 px-4 py-2">
                    مطلوب: {getTierName(requiredTier)}
                  </Badge>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                  <h3 className="font-bold text-lg text-gray-900 mb-4 flex items-center justify-center gap-2">
                    <Crown className="w-6 h-6 text-yellow-600" />
                    لماذا الترقية؟
                  </h3>
                  <ul className="space-y-3 text-right">
                    <li className="flex items-center gap-3">
                      <Zap className="w-5 h-5 text-yellow-600" />
                      <span>وصول غير محدود لجميع الميزات</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                      <span>تقارير متقدمة مدعومة بالذكاء الاصطناعي</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <Shield className="w-5 h-5 text-blue-600" />
                      <span>دعم فني ذو أولوية</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <Users className="w-5 h-5 text-purple-600" />
                      <span>عدد غير محدود من المستخدمين</span>
                    </li>
                  </ul>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    onClick={() => window.location.href = createPageUrl("Subscriptions")}
                    className="flex-1 bg-gradient-to-r from-[#00B4D8] to-[#0077B6] hover:from-[#0077B6] hover:to-[#03045E] text-white shadow-lg"
                  >
                    <Crown className="w-5 h-5 ml-2" />
                    ترقية الآن
                  </Button>
                  <Button
                    onClick={() => window.location.href = createPageUrl("Dashboard")}
                    variant="outline"
                    className="flex-1 border-[#00B4D8]/30 hover:bg-[#00B4D8]/10"
                  >
                    العودة للوحة التحكم
                  </Button>
                </div>

                <p className="text-sm text-gray-600">
                  💡 جميع الخطط تأتي بفترة تجريبية مجانية لمدة 14 يوماً
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return children;
}

function getTierName(tier) {
  const names = {
    'free': 'مجاني',
    'starter': 'المبتدئ',
    'business': 'الأعمال',
    'pro': 'المحترف'
  };
  return names[tier] || tier;
}