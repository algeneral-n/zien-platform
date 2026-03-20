import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Building2, Crown, Users, CheckCircle, ArrowRight, ArrowLeft, Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function TenantOnboardingWizard({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    // Company Details
    name: "",
    name_en: "",
    email: "",
    phone: "",
    city: "",
    country: "الإمارات العربية المتحدة",
    currency: "AED",
    
    // Subscription
    subscription_tier: "free",
    
    // Users to invite
    users: []
  });

  const createCompanyMutation = useMutation({
    mutationFn: async (data) => {
      const user = await base44.auth.me();
      
      // Create company
      const company = await base44.entities.Company.create({
        name: data.name,
        name_en: data.name_en,
        email: data.email,
        phone: data.phone,
        city: data.city,
        country: data.country,
        currency: data.currency,
        admin_email: user.email,
        subscription_tier: data.subscription_tier,
        subscription_status: 'trial',
        status: 'نشط',
        trial_end_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
      });

      // Initialize features based on subscription
      const features = getFeaturesByTier(data.subscription_tier);
      for (const feature of features) {
        await base44.entities.TenantFeature.create({
          tenant_id: company.id,
          feature_name: feature.name,
          is_active: feature.active,
          is_sensitive: feature.sensitive,
          subscription_plan: data.subscription_tier
        });
      }

      // Send welcome invitations
      for (const inviteUser of data.users) {
        await base44.integrations.Core.SendEmail({
          to: inviteUser.email,
          subject: `دعوة للانضمام إلى ${data.name} على منصة ZIEN`,
          body: `مرحباً ${inviteUser.name},

تمت دعوتك للانضمام إلى شركة ${data.name} على منصة ZIEN لإدارة الأعمال.

الدور المخصص: ${inviteUser.role === 'admin' ? 'إداري' : inviteUser.role === 'manager' ? 'مدير' : 'موظف'}

للبدء، يرجى التسجيل على:
https://zien.base44.com

مع تحياتي،
فريق ZIEN`
        });
      }

      return company;
    },
    onSuccess: (company) => {
      toast.success('تم إنشاء شركتك بنجاح!');
      if (onComplete) onComplete(company);
    }
  });

  const getFeaturesByTier = (tier) => {
    const features = {
      free: [
        { name: 'advanced_analytics', active: false, sensitive: false }
      ],
      starter: [
        { name: 'advanced_analytics', active: true, sensitive: false },
        { name: 'priority_support', active: true, sensitive: false }
      ],
      business: [
        { name: 'advanced_analytics', active: true, sensitive: false },
        { name: 'ai_insights', active: true, sensitive: true },
        { name: 'multi_agents', active: true, sensitive: true },
        { name: 'priority_support', active: true, sensitive: false }
      ],
      professional: [
        { name: 'advanced_analytics', active: true, sensitive: false },
        { name: 'ai_insights', active: true, sensitive: true },
        { name: 'multi_agents', active: true, sensitive: true },
        { name: 'custom_integrations', active: true, sensitive: true },
        { name: 'api_access', active: true, sensitive: true },
        { name: 'priority_support', active: true, sensitive: false }
      ]
    };
    return features[tier] || features.free;
  };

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
      color: "from-[#00B4D8] to-[#0077B6]",
      features: ["3 شركات", "50 فاتورة/شهر", "تحليلات متقدمة", "دعم أولوية"]
    },
    {
      tier: "business",
      name: "الأعمال",
      price: 100,
      color: "from-purple-500 to-pink-600",
      features: ["10 شركات", "200 فاتورة/شهر", "AI كامل", "3 وكلاء ذكيين"]
    },
    {
      tier: "professional",
      name: "احترافي",
      price: 200,
      color: "from-orange-500 to-red-500",
      features: ["غير محدود", "AI Pro", "دعم 24/7", "تكاملات مخصصة"]
    }
  ];

  const steps = [
    {
      title: "معلومات الشركة",
      icon: Building2,
      component: (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1 block">
                اسم الشركة (عربي) *
              </label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="مثال: شركة المستقبل"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1 block">
                اسم الشركة (English) *
              </label>
              <Input
                value={formData.name_en}
                onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                placeholder="Example: Future Company"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1 block">
                البريد الإلكتروني *
              </label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="info@company.com"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1 block">
                رقم الهاتف
              </label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+971 50 123 4567"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1 block">
                المدينة
              </label>
              <Input
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="أبوظبي"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1 block">
                الدولة
              </label>
              <Select
                value={formData.country}
                onValueChange={(value) => setFormData({ ...formData, country: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="الإمارات العربية المتحدة">الإمارات</SelectItem>
                  <SelectItem value="السعودية">السعودية</SelectItem>
                  <SelectItem value="مصر">مصر</SelectItem>
                  <SelectItem value="الأردن">الأردن</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1 block">
                العملة
              </label>
              <Select
                value={formData.currency}
                onValueChange={(value) => setFormData({ ...formData, currency: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AED">AED - درهم</SelectItem>
                  <SelectItem value="SAR">SAR - ريال</SelectItem>
                  <SelectItem value="USD">USD - دولار</SelectItem>
                  <SelectItem value="EUR">EUR - يورو</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "اختر الخطة",
      icon: Crown,
      component: (
        <div className="space-y-4">
          <p className="text-center text-gray-600 mb-6">
            ابدأ بفترة تجريبية مجانية لمدة 14 يوم - بدون بطاقة ائتمان
          </p>
          <div className="grid grid-cols-2 gap-4">
            {subscriptionPlans.map((plan) => (
              <motion.div
                key={plan.tier}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Card
                  className={`cursor-pointer border-2 transition-all ${
                    formData.subscription_tier === plan.tier
                      ? 'border-[#00B4D8] shadow-lg'
                      : 'border-gray-200'
                  }`}
                  onClick={() => setFormData({ ...formData, subscription_tier: plan.tier })}
                >
                  <CardContent className="p-4">
                    <div className={`w-12 h-12 bg-gradient-to-br ${plan.color} rounded-xl flex items-center justify-center mb-3`}>
                      <Crown className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{plan.name}</h3>
                    <p className="text-2xl font-bold text-[#00B4D8] mb-3">
                      {plan.price === 0 ? 'مجاني' : `${plan.price} AED/شهر`}
                    </p>
                    <ul className="space-y-1">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="text-sm text-gray-600 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-green-500" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )
    },
    {
      title: "دعوة الفريق",
      icon: Users,
      component: (
        <div className="space-y-4">
          <p className="text-gray-600 mb-4">
            ادعُ أعضاء فريقك (يمكن تخطي هذه الخطوة)
          </p>
          {formData.users.map((user, idx) => (
            <div key={idx} className="grid grid-cols-3 gap-3 p-3 bg-gray-50 rounded-lg">
              <Input
                placeholder="الاسم"
                value={user.name}
                onChange={(e) => {
                  const newUsers = [...formData.users];
                  newUsers[idx].name = e.target.value;
                  setFormData({ ...formData, users: newUsers });
                }}
              />
              <Input
                placeholder="البريد"
                value={user.email}
                onChange={(e) => {
                  const newUsers = [...formData.users];
                  newUsers[idx].email = e.target.value;
                  setFormData({ ...formData, users: newUsers });
                }}
              />
              <Select
                value={user.role}
                onValueChange={(value) => {
                  const newUsers = [...formData.users];
                  newUsers[idx].role = value;
                  setFormData({ ...formData, users: newUsers });
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">موظف</SelectItem>
                  <SelectItem value="manager">مدير</SelectItem>
                  <SelectItem value="admin">إداري</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ))}
          <Button
            variant="outline"
            onClick={() => setFormData({
              ...formData,
              users: [...formData.users, { name: "", email: "", role: "user" }]
            })}
            className="w-full"
          >
            + إضافة عضو آخر
          </Button>
        </div>
      )
    }
  ];

  const canProceed = () => {
    if (currentStep === 0) {
      return formData.name && formData.name_en && formData.email;
    }
    return true;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="border-2 border-[#00B4D8]/30">
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <CardTitle className="text-2xl">إعداد شركتك الجديدة</CardTitle>
            <Badge className="bg-[#00B4D8]">
              {currentStep + 1} / {steps.length}
            </Badge>
          </div>
          <div className="flex gap-2">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={idx} className="flex-1">
                  <div className={`h-2 rounded-full ${
                    idx <= currentStep ? 'bg-[#00B4D8]' : 'bg-gray-200'
                  }`} />
                  <div className="flex items-center gap-2 mt-2">
                    <Icon className={`w-4 h-4 ${
                      idx <= currentStep ? 'text-[#00B4D8]' : 'text-gray-400'
                    }`} />
                    <span className={`text-xs ${
                      idx <= currentStep ? 'text-[#00B4D8] font-semibold' : 'text-gray-400'
                    }`}>
                      {step.title}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardHeader>
        <CardContent>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="min-h-[400px]"
            >
              {steps[currentStep].component}
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-between mt-8 pt-6 border-t">
            <Button
              variant="outline"
              onClick={() => setCurrentStep(currentStep - 1)}
              disabled={currentStep === 0}
            >
              <ArrowRight className="w-4 h-4 ml-2" />
              السابق
            </Button>
            {currentStep < steps.length - 1 ? (
              <Button
                onClick={() => setCurrentStep(currentStep + 1)}
                disabled={!canProceed()}
                className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6]"
              >
                التالي
                <ArrowLeft className="w-4 h-4 mr-2" />
              </Button>
            ) : (
              <Button
                onClick={() => createCompanyMutation.mutate(formData)}
                disabled={!canProceed() || createCompanyMutation.isPending}
                className="bg-gradient-to-r from-green-500 to-emerald-600"
              >
                <Sparkles className="w-4 h-4 ml-2" />
                إنشاء الشركة
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}