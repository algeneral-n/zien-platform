import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Lock, Loader2, CheckCircle, Shield, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function EnhancedStripeCheckout({ isOpen, onClose, plan, amount, planId, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [useCheckoutSession, setUseCheckoutSession] = useState(true);
  const [currentLanguage, setCurrentLanguage] = useState(() => localStorage.getItem('language') || 'ar');

  useEffect(() => {
    const handleLanguageChange = () => {
      setCurrentLanguage(localStorage.getItem('language') || 'ar');
    };
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  const handleCheckoutSession = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('enhancedStripe', {
        action: 'create_checkout_session',
        planId: planId,
        billingCycle: 'monthly',
        successUrl: window.location.origin + '/Dashboard?payment=success',
        cancelUrl: window.location.origin + '/Subscriptions?payment=cancelled'
      });

      if (response.data.success && response.data.url) {
        // Redirect to Stripe Checkout
        window.location.href = response.data.url;
      } else {
        toast.error(currentLanguage === 'ar' ? 'فشل إنشاء جلسة الدفع' : 'Failed to create checkout session');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(currentLanguage === 'ar' ? 'حدث خطأ في الدفع' : 'Payment error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentIntent = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('enhancedStripe', {
        action: 'create_payment_intent',
        amount: amount,
        currency: 'AED',
        planId: planId,
        metadata: {
          plan_name: plan
        }
      });

      if (response.data.success) {
        toast.success(currentLanguage === 'ar' ? 'تم إنشاء الدفع بنجاح' : 'Payment created successfully');
        onSuccess?.();
        onClose();
      } else {
        toast.error(response.data.error || (currentLanguage === 'ar' ? 'فشل الدفع' : 'Payment failed'));
      }
    } catch (error) {
      console.error('Payment intent error:', error);
      toast.error(currentLanguage === 'ar' ? 'حدث خطأ في الدفع' : 'Payment error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Shield className="w-6 h-6 text-green-600" />
            {currentLanguage === 'ar' ? 'دفع آمن ومشفر' : 'Secure Encrypted Payment'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Plan Summary */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="border-2 border-[#00B4D8] bg-gradient-to-br from-blue-50 to-cyan-50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <Badge className="mb-2 bg-[#00B4D8]">
                      <Sparkles className="w-3 h-3 ml-1" />
                      {currentLanguage === 'ar' ? 'خطة مميزة' : 'Premium Plan'}
                    </Badge>
                    <p className="text-sm text-gray-600">
                      {currentLanguage === 'ar' ? 'الخطة المختارة' : 'Selected Plan'}
                    </p>
                    <h3 className="text-2xl font-bold text-gray-900">{plan}</h3>
                  </div>
                  <div className="text-left">
                    <p className="text-4xl font-bold text-[#00B4D8]">${amount}</p>
                    <p className="text-sm text-gray-600">
                      {currentLanguage === 'ar' ? 'شهرياً' : 'per month'}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-4 border-t border-blue-200">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>{currentLanguage === 'ar' ? 'تجربة مجانية 14 يوم' : '14-day free trial'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>{currentLanguage === 'ar' ? 'إلغاء في أي وقت' : 'Cancel anytime'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>{currentLanguage === 'ar' ? 'دعم فني 24/7' : '24/7 technical support'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Payment Method Selection */}
          <div className="space-y-3">
            <h4 className="font-bold text-gray-900">
              {currentLanguage === 'ar' ? 'طريقة الدفع' : 'Payment Method'}
            </h4>
            
            <Button
              onClick={handleCheckoutSession}
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white font-bold h-14 text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                  {currentLanguage === 'ar' ? 'جاري التحميل...' : 'Loading...'}
                </>
              ) : (
                <>
                  <CreditCard className="w-5 h-5 ml-2" />
                  {currentLanguage === 'ar' ? `ادفع ${amount}$ بأمان` : `Pay $${amount} Securely`}
                </>
              )}
            </Button>
          </div>

          {/* Security Badges */}
          <div className="space-y-3">
            <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Lock className="w-6 h-6 text-green-600" />
                <div>
                  <p className="font-bold text-green-900">
                    {currentLanguage === 'ar' ? 'تشفير SSL 256-bit' : '256-bit SSL Encryption'}
                  </p>
                  <p className="text-xs text-green-700">
                    {currentLanguage === 'ar' ? 'جميع معلوماتك محمية بأعلى معايير الأمان' : 'All your information is protected with highest security standards'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Shield className="w-6 h-6 text-blue-600" />
                <div>
                  <p className="font-bold text-blue-900">
                    {currentLanguage === 'ar' ? 'معالجة آمنة عبر Stripe' : 'Secure Processing via Stripe'}
                  </p>
                  <p className="text-xs text-blue-700">
                    {currentLanguage === 'ar' ? 'نحن لا نخزن معلومات بطاقتك الائتمانية' : "We don't store your credit card information"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Support Info */}
          <div className="text-center pt-4 border-t">
            <p className="text-xs text-gray-500">
              {currentLanguage === 'ar' 
                ? 'هل تحتاج مساعدة؟ تواصل معنا على' 
                : 'Need help? Contact us at'}{' '}
              <a href="mailto:ZAIN-NADER@OUTLOOK.COM" className="text-[#00B4D8] font-semibold hover:underline">
                ZAIN-NADER@OUTLOOK.COM
              </a>
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}