import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import EnhancedStripeCheckout from "../components/payments/EnhancedStripeCheckout";
import { Badge } from "@/components/ui/badge";
import { 
  Check, 
  X, 
  Crown, 
  Sparkles, 
  Zap, 
  Rocket,
  CreditCard,
  Shield,
  Star
} from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "../utils";
import { getTranslation, getCurrentLanguage } from "../components/utils/translations";
import MobileStripeCheckout from "../components/payments/MobileStripeCheckout";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function Subscriptions() {
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [user, setUser] = useState(null);
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [enhancedCheckoutOpen, setEnhancedCheckoutOpen] = useState(false);
  
  const t = (key, replacements = {}) => {
    let text = getTranslation(key, currentLanguage);
    Object.keys(replacements).forEach(key => {
      text = text.replace(`{${key}}`, replacements[key]);
    });
    return text;
  };

  React.useEffect(() => {
    loadUser();
    
    const handleLanguageChange = () => {
      setCurrentLanguage(getCurrentLanguage());
    };
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const getLocalizedPlans = () => [
    {
      id: "starter",
      name: "Starter",
      nameLocal: currentLanguage === 'ar' || currentLanguage === 'ur' ? "مبتدئ" : "Starter",
      icon: Zap,
      price: { monthly: 300, yearly: 3000 },
      color: "from-[#00B4D8] to-[#0077B6]",
      trialDays: 30,
      features: [
        { textKey: "oneCompany", included: true },
        { textKey: "maxUsers", count: 10, included: true },
        { textKey: "unlimitedInvoices", included: true },
        { textKey: "unlimitedQuotes", included: true },
        { textKey: "unlimitedContracts", included: true },
        { textKey: "advancedReports", included: true },
        { textKey: "rareLimited", included: true },
        { textKey: "prioritySupport", included: true },
        { textKey: "allIntegrations", included: true }
      ],
      limitsKey: "suitableSmallBusiness",
      popular: false,
      installments: { count: 3, monthly: 1000 }
    },
    {
      id: "business",
      name: "Business",
      nameLocal: currentLanguage === 'ar' || currentLanguage === 'ur' ? "أعمال" : "Business",
      icon: Crown,
      price: { monthly: 1000, yearly: 10000 },
      color: "from-purple-500 to-pink-600",
      trialDays: 30,
      features: [
        { textKey: "oneCompany", included: true },
        { textKey: "maxUsers", count: 50, included: true },
        { textKey: "unlimitedInvoices", included: true },
        { textKey: "unlimitedQuotes", included: true },
        { textKey: "unlimitedContracts", included: true },
        { textKey: "professionalReportsAnalytics", included: true },
        { textKey: "rareAIFull", included: true },
        { textKey: "allIntegrations", included: true },
        { textKey: "vipSupport", included: true }
      ],
      limitsKey: "idealMediumBusiness",
      popular: true,
      installments: { count: 3, monthly: 3334 }
    },
    {
      id: "pro",
      name: "Pro",
      nameLocal: currentLanguage === 'ar' || currentLanguage === 'ur' ? "احترافي" : "Pro",
      icon: Rocket,
      price: { monthly: 5000, yearly: 50000 },
      color: "from-orange-500 to-red-600",
      trialDays: 30,
      features: [
        { textKey: "oneCompany", included: true },
        { textKey: "unlimitedUsers", included: true },
        { textKey: "unlimitedInvoices", included: true },
        { textKey: "unlimitedQuotes", included: true },
        { textKey: "unlimitedContracts", included: true },
        { textKey: "advancedAnalyticsAI", included: true },
        { textKey: "rareAIPro", included: true },
        { textKey: "customIntegrations", included: true },
        { textKey: "support247", included: true }
      ],
      limitsKey: "everythingUnlimited",
      popular: false,
      installments: { count: 3, monthly: 16667 }
    }
  ];

  const plans = getLocalizedPlans();

  const handleSubscribe = (planId) => {
    const plan = plans.find(p => p.id === planId);
    const price = billingCycle === "yearly" ? plan.price.yearly : plan.price.monthly;
    
    setSelectedPlan({ ...plan, price, billing: billingCycle });
    setEnhancedCheckoutOpen(true);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white 3d-mode:text-indigo-100 mb-4">
                {t('choosePlan')}
              </h1>
              <Badge className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 text-lg mb-6">
                <Sparkles className="w-5 h-5 ml-2" />
                {currentLanguage === 'ar' || currentLanguage === 'ur' ? '🎉 فترة تجريبية 30 يوم مجاناً - بدون بطاقة ائتمان!' : '🎉 30 Days Free Trial - No Credit Card Required!'}
              </Badge>
              <p className="text-lg text-gray-600 dark:text-gray-300 3d-mode:text-indigo-200 mb-8">
                {currentLanguage === 'ar' || currentLanguage === 'ur' ? 'جرب المنصة بالكامل قبل الدفع - إلغاء في أي وقت' : 'Try the full platform before paying - Cancel anytime'}
              </p>

        {/* Billing Toggle */}
        <div className="inline-flex items-center gap-3 bg-white border-2 border-[#00B4D8]/30 rounded-full p-2 shadow-lg">
          <button
            onClick={() => setBillingCycle("monthly")}
            className={`px-6 py-2 rounded-full font-semibold transition-all ${
              billingCycle === "monthly"
                ? "bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white shadow-md"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {t('monthly')}
          </button>
          <button
            onClick={() => setBillingCycle("yearly")}
            className={`px-6 py-2 rounded-full font-semibold transition-all flex items-center gap-2 ${
              billingCycle === "yearly"
                ? "bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white shadow-md"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {t('yearly')}
            <Badge className="bg-green-500 text-white text-xs">{t('savePercent', { percent: '17' })}</Badge>
          </button>
        </div>
      </motion.div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan, index) => {
          const Icon = plan.icon;
          const price = billingCycle === "yearly" ? plan.price.yearly : plan.price.monthly;
          
          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                  <Badge className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-4 py-1 shadow-lg">
                    <Star className={`w-3 h-3 ${currentLanguage === 'ar' || currentLanguage === 'ur' ? 'ml-1' : 'mr-1'} inline`} />
                    {t('mostPopularBadge')}
                  </Badge>
                </div>
              )}
              
              <Card className={`h-full ${plan.popular ? 'border-4 border-purple-500 shadow-2xl scale-105' : 'border-2 border-gray-200'} hover:shadow-2xl transition-all duration-300`}>
                <CardHeader>
                  <div className={`w-16 h-16 bg-gradient-to-br ${plan.color} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-center">
                    <h3 className="text-2xl font-bold text-gray-900">{plan.nameLocal}</h3>
                    <p className="text-sm text-gray-500 font-normal">{plan.name}</p>
                  </CardTitle>
                  
                  <div className="text-center mt-4">
                    <Badge className="bg-green-500 text-white mb-3">
                      {currentLanguage === 'ar' || currentLanguage === 'ur' ? `✨ تجربة ${plan.trialDays} يوم مجاناً` : `✨ ${plan.trialDays} Days Free Trial`}
                    </Badge>
                    <div className="flex items-baseline justify-center gap-2">
                      <span className="text-4xl font-bold text-gray-900">{price}</span>
                      <span className="text-gray-600">{currentLanguage === 'ar' || currentLanguage === 'ur' ? 'درهم' : 'AED'}</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {billingCycle === "monthly" ? t('perMonth') : t('perYear')}
                    </p>
                    <p className="text-xs text-green-600 font-semibold mt-1">
                      {currentLanguage === 'ar' || currentLanguage === 'ur' ? 'الدفع بعد انتهاء الفترة التجريبية' : 'Pay after trial ends'}
                    </p>
                    {billingCycle === "yearly" && price > 0 && (
                      <>
                        <p className="text-xs text-green-600 font-semibold mt-2">
                          {currentLanguage === 'ar' || currentLanguage === 'ur' 
                            ? `وفّر ${((plan.price.monthly * 12) - plan.price.yearly).toLocaleString()} درهم` 
                            : `Save ${((plan.price.monthly * 12) - plan.price.yearly).toLocaleString()} AED`}
                        </p>
                        {plan.installments && (
                          <p className="text-xs text-blue-600 font-semibold mt-1">
                            {currentLanguage === 'ar' || currentLanguage === 'ur'
                              ? `أو ${plan.installments.count} أقساط × ${plan.installments.monthly.toLocaleString()} درهم`
                              : `Or ${plan.installments.count} installments × ${plan.installments.monthly.toLocaleString()} AED`}
                          </p>
                        )}
                      </>
                    )}
                    <p className="text-xs text-gray-500 mt-2">{t(plan.limitsKey)}</p>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Features List */}
                  <ul className="space-y-3">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        {feature.included ? (
                          <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        ) : (
                          <X className="w-5 h-5 text-gray-300 flex-shrink-0 mt-0.5" />
                        )}
                        <span className={`text-sm ${feature.included ? 'text-gray-700' : 'text-gray-400'}`}>
                          {t(feature.textKey, { count: feature.count })}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Subscribe Button */}
                  <Button
                    onClick={() => handleSubscribe(plan.id)}
                    className={`w-full mt-6 ${
                      plan.popular
                        ? "bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
                        : `bg-gradient-to-r ${plan.color} hover:opacity-90`
                    } text-white shadow-lg text-lg py-6`}
                  >
                    {currentLanguage === 'ar' || currentLanguage === 'ur' ? `🚀 ابدأ التجربة ${plan.trialDays} يوم مجاناً` : `🚀 Start ${plan.trialDays} Days Free Trial`}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Trust Badges */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="bg-white/80 backdrop-blur-xl border-2 border-[#00B4D8]/20 rounded-3xl p-8 mt-12"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div>
            <Shield className="w-12 h-12 text-[#00B4D8] mx-auto mb-3" />
            <h4 className="font-bold text-gray-900 mb-2">{t('securePayment')}</h4>
            <p className="text-sm text-gray-600">{t('securePaymentDesc')}</p>
          </div>
          <div>
            <Star className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
            <h4 className="font-bold text-gray-900 mb-2">{t('moneyBackGuarantee')}</h4>
            <p className="text-sm text-gray-600">{t('moneyBackDesc')}</p>
          </div>
          <div>
            <Zap className="w-12 h-12 text-purple-500 mx-auto mb-3" />
            <h4 className="font-bold text-gray-900 mb-2">{t('instantActivation')}</h4>
            <p className="text-sm text-gray-600">{t('instantActivationDesc')}</p>
          </div>
        </div>
      </motion.div>

      {/* FAQ */}
      <div className="text-center mt-12">
        <p className="text-gray-600">
          {t('haveQuestions')}{" "}
          <a href="mailto:support@zien.ae" className="text-[#00B4D8] font-bold hover:underline">
            {t('contactUsLink')}
          </a>
        </p>
      </div>

      {/* Enhanced Stripe Checkout Dialog */}
      {enhancedCheckoutOpen && selectedPlan && (
        <EnhancedStripeCheckout
          isOpen={enhancedCheckoutOpen}
          onClose={() => setEnhancedCheckoutOpen(false)}
          plan={selectedPlan.nameLocal}
          amount={selectedPlan.price}
          planId={selectedPlan.id}
          onSuccess={() => {
            setEnhancedCheckoutOpen(false);
            window.location.href = createPageUrl("Dashboard");
          }}
        />
      )}
    </div>
  );
}