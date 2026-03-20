import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Sparkles, Shield, Zap, Lock, Loader2, AlertTriangle
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function FeatureManagement({ tenantId }) {
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const { data: features = [], isLoading } = useQuery({
    queryKey: ['tenant_features', tenantId],
    queryFn: () => base44.entities.TenantFeature.filter({ tenant_id: tenantId }),
    enabled: !!tenantId
  });

  const toggleFeatureMutation = useMutation({
    mutationFn: async ({ feature, newStatus }) => {
      // Check if user has permission
      const isOwner = user?.email === 'algeneral.n.s@gmail.com';
      const isRAREAssistant = user?.role === 'assistant';

      if (!isOwner && !isRAREAssistant) {
        throw new Error('ليس لديك صلاحية لتفعيل الميزات');
      }

      // If sensitive feature and user is assistant, create approval request
      if (feature.is_sensitive && isRAREAssistant && newStatus) {
        await base44.entities.ApprovalRequest.create({
          request_type: 'feature_activation',
          requested_by: user.email,
          requester_role: 'assistant',
          tenant_id: tenantId,
          feature_name: feature.feature_name,
          request_details: {
            feature_id: feature.id,
            current_status: feature.is_active,
            requested_status: newStatus
          },
          priority: 'high'
        });

        // Send notification to owner
        await base44.entities.Notification.create({
          user_email: 'algeneral.n.s@gmail.com',
          title: '🔔 طلب موافقة جديد',
          message: `يطلب RARE تفعيل ميزة ${feature.feature_name}`,
          type: 'info',
          priority: 'urgent'
        });

        return { requiresApproval: true };
      }

      // Owner can activate directly
      await base44.entities.TenantFeature.update(feature.id, {
        ...feature,
        is_active: newStatus,
        activated_by: user.email,
        activation_date: newStatus ? new Date().toISOString() : null
      });

      return { requiresApproval: false };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tenant_features'] });
      if (data.requiresApproval) {
        toast.info('تم إرسال طلب الموافقة للمالك');
      } else {
        toast.success('تم تحديث الميزة بنجاح');
      }
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const featureIcons = {
    advanced_analytics: Sparkles,
    ai_insights: Sparkles,
    multi_agents: Zap,
    custom_integrations: Zap,
    priority_support: Shield,
    api_access: Lock,
    white_label: Shield,
    custom_reports: Sparkles,
    workflow_automation: Zap,
    advanced_security: Shield
  };

  const featureLabels = {
    advanced_analytics: 'تحليلات متقدمة',
    ai_insights: 'رؤى ذكية',
    multi_agents: 'وكلاء متعددون',
    custom_integrations: 'تكاملات مخصصة',
    priority_support: 'دعم أولوية',
    api_access: 'وصول API',
    white_label: 'علامة تجارية',
    custom_reports: 'تقارير مخصصة',
    workflow_automation: 'أتمتة سير العمل',
    advanced_security: 'أمان متقدم'
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Loader2 className="w-12 h-12 text-[#00B4D8] animate-spin mx-auto mb-4" />
          <p className="text-gray-600">جاري تحميل الميزات...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-purple-600" />
          إدارة الميزات
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {features.map((feature) => {
            const Icon = featureIcons[feature.feature_name] || Sparkles;
            return (
              <motion.div
                key={feature.id}
                whileHover={{ scale: 1.02 }}
                className="p-4 bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 mb-1">
                        {featureLabels[feature.feature_name]}
                      </h4>
                      <div className="flex gap-2">
                        <Badge variant="outline" className="text-xs">
                          {feature.subscription_plan}
                        </Badge>
                        {feature.is_sensitive && (
                          <Badge className="bg-orange-100 text-orange-700 text-xs">
                            يتطلب موافقة
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <Switch
                    checked={feature.is_active}
                    onCheckedChange={(checked) =>
                      toggleFeatureMutation.mutate({
                        feature,
                        newStatus: checked
                      })
                    }
                    disabled={toggleFeatureMutation.isPending}
                  />
                </div>
                {feature.usage_limit && (
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-xs text-gray-600">
                      الاستخدام: {feature.usage_count} / {feature.usage_limit}
                    </p>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-pink-600 h-2 rounded-full"
                        style={{
                          width: `${(feature.usage_count / feature.usage_limit) * 100}%`
                        }}
                      />
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}