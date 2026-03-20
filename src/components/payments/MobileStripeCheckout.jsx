import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, Lock, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function MobileStripeCheckout({ amount, planId, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(() => localStorage.getItem('language') || 'ar');
  const [cardData, setCardData] = useState({
    number: "",
    expiry: "",
    cvc: "",
    name: ""
  });

  React.useEffect(() => {
    const handleLanguageChange = () => {
      setCurrentLanguage(localStorage.getItem('language') || 'ar');
    };
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    return parts.length ? parts.join(' ') : value;
  };

  const formatExpiry = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.slice(0, 2) + '/' + v.slice(2, 4);
    }
    return v;
  };

  const handlePayment = async () => {
    if (!cardData.number || !cardData.expiry || !cardData.cvc || !cardData.name) {
      toast.error(currentLanguage === 'ar' ? "الرجاء إكمال جميع الحقول" : "Please complete all fields");
      return;
    }

    if (cardData.number.replace(/\s/g, '').length !== 16) {
      toast.error(currentLanguage === 'ar' ? "رقم البطاقة غير صحيح" : "Invalid card number");
      return;
    }

    setLoading(true);
    try {
      const user = await base44.auth.me();
      
      // Create payment intent
      const response = await base44.functions.invoke('stripeSubscription', {
        action: 'create_payment',
        amount: amount * 100, // Convert to cents
        planId,
        customerEmail: user.email,
        cardData: {
          number: cardData.number.replace(/\s/g, ''),
          exp_month: cardData.expiry.split('/')[0],
          exp_year: '20' + cardData.expiry.split('/')[1],
          cvc: cardData.cvc
        }
      });

      if (response.data.success) {
        toast.success(currentLanguage === 'ar' ? "تمت الدفعة بنجاح!" : "Payment successful!");
        onSuccess?.();
      } else {
        toast.error(response.data.error || (currentLanguage === 'ar' ? "فشلت الدفعة" : "Payment failed"));
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast.error(currentLanguage === 'ar' ? "حدث خطأ في الدفع" : "Payment error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-6 h-6 text-[#00B4D8]" />
          {currentLanguage === 'ar' ? 'الدفع الآمن' : 'Secure Payment'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] rounded-xl p-6 text-white">
          <p className="text-sm opacity-80 mb-2">
            {currentLanguage === 'ar' ? 'المبلغ المطلوب' : 'Amount Due'}
          </p>
          <p className="text-4xl font-bold">${amount}</p>
        </div>

        <div>
          <Label>{currentLanguage === 'ar' ? 'رقم البطاقة' : 'Card Number'}</Label>
          <Input
            value={cardData.number}
            onChange={(e) => setCardData({ ...cardData, number: formatCardNumber(e.target.value) })}
            placeholder="1234 5678 9012 3456"
            maxLength={19}
            className="mt-1"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>{currentLanguage === 'ar' ? 'تاريخ الانتهاء' : 'Expiry Date'}</Label>
            <Input
              value={cardData.expiry}
              onChange={(e) => setCardData({ ...cardData, expiry: formatExpiry(e.target.value) })}
              placeholder="MM/YY"
              maxLength={5}
              className="mt-1"
            />
          </div>
          <div>
            <Label>CVC</Label>
            <Input
              value={cardData.cvc}
              onChange={(e) => setCardData({ ...cardData, cvc: e.target.value.replace(/\D/g, '') })}
              placeholder="123"
              maxLength={3}
              type="password"
              className="mt-1"
            />
          </div>
        </div>

        <div>
          <Label>{currentLanguage === 'ar' ? 'اسم حامل البطاقة' : 'Cardholder Name'}</Label>
          <Input
            value={cardData.name}
            onChange={(e) => setCardData({ ...cardData, name: e.target.value })}
            placeholder={currentLanguage === 'ar' ? "كما يظهر على البطاقة" : "As shown on card"}
            className="mt-1"
          />
        </div>

        <Button
          onClick={handlePayment}
          disabled={loading}
          className="w-full bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white font-bold h-12"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 ml-2 animate-spin" />
              {currentLanguage === 'ar' ? 'جاري المعالجة...' : 'Processing...'}
            </>
          ) : (
            <>
              <Lock className="w-5 h-5 ml-2" />
              {currentLanguage === 'ar' ? `ادفع ${amount}$ بأمان` : `Pay $${amount} Securely`}
            </>
          )}
        </Button>

        <div className="flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <Lock className="w-3 h-3" />
          <span>
            {currentLanguage === 'ar' ? 'دفع آمن ومشفر بواسطة Stripe' : 'Secure encrypted payment by Stripe'}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}