import React from "react";
import AIEmailSender from "../components/email/AIEmailSender";
import { Mail } from "lucide-react";
import { useLanguage } from "../components/hooks/useLanguage";

export default function EmailMarketing() {
  const { t, isRTL } = useLanguage();
  
  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
        <Mail className="w-10 h-10 text-blue-600" />
        <div className={isRTL ? 'text-right' : 'text-left'}>
          <h1 className="text-3xl font-bold text-gray-900">{t('emailMarketingTitle') || 'التسويق عبر البريد الإلكتروني'}</h1>
          <p className="text-gray-600">{t('emailMarketingDescription') || 'أرسل رسائل احترافية بالذكاء الاصطناعي'}</p>
        </div>
      </div>
      
      <AIEmailSender />
    </div>
  );
}