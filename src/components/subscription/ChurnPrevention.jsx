import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  AlertTriangle, Shield, Send, Sparkles, 
  Phone, Mail, Gift, Zap, CheckCircle
} from "lucide-react";
import { motion } from "framer-motion";

export default function ChurnPrevention({ companies, recommendations }) {
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [customMessage, setCustomMessage] = useState("");
  const [sending, setSending] = useState(false);

  const queryClient = useQueryClient();

  const highRiskCompanies = recommendations
    .filter(r => r.churn_risk === "high" && r.status === "pending")
    .map(r => ({
      ...companies.find(c => c.id === r.company_id),
      recommendation: r
    }))
    .filter(c => c.id);

  const sendRetentionEmail = async (company, offerType) => {
    setSending(true);
    try {
      let emailBody = "";
      
      if (offerType === "discount") {
        emailBody = `عزيزي ${company.name}،

لاحظنا أنك من عملائنا المميزين، ونود أن نقدم لك عرضاً خاصاً:

🎁 **خصم ${company.recommendation.suggested_discount}% على الترقية!**

نحن نقدر تعاملك معنا ونريد مساعدتك للاستفادة من جميع ميزاتنا.

${customMessage}

للاستفادة من العرض، تواصل معنا الآن!

مع التحية،
فريق ZIEN`;
      } else if (offerType === "support") {
        emailBody = `عزيزي ${company.name}،

نريد التأكد من حصولك على أفضل تجربة ممكنة مع منصة ZIEN.

📞 **دعم مخصص مجاني**
✅ جلسة تدريب شخصية
✅ استشارة مجانية لتحسين العمليات

${customMessage}

فريق ZIEN في خدمتك دائماً!`;
      }

      await base44.integrations.Core.SendEmail({
        to: company.email,
        subject: "عرض خاص من ZIEN Platform 🎁",
        body: emailBody
      });

      // Update recommendation status
      await base44.entities.SubscriptionRecommendation.update(
        company.recommendation.id,
        { 
          ...company.recommendation, 
          status: "contacted",
          contacted_at: new Date().toISOString()
        }
      );

      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
      alert("تم إرسال البريد بنجاح!");
      setSelectedCompany(null);
      setCustomMessage("");
    } catch (error) {
      alert("فشل الإرسال");
    } finally {
      setSending(false);
    }
  };

  return (
    <Card className="bg-white/80 backdrop-blur-xl border-red-200 shadow-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-900">
          <AlertTriangle className="w-6 h-6" />
          منع الإلغاء - عملاء في خطر ({highRiskCompanies.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {highRiskCompanies.length === 0 ? (
          <div className="text-center py-12">
            <Shield className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <p className="text-lg font-semibold text-green-700">لا توجد مخاطر إلغاء! 🎉</p>
            <p className="text-sm text-gray-600 mt-2">جميع العملاء في وضع آمن</p>
          </div>
        ) : (
          <div className="space-y-4">
            {highRiskCompanies.map((company, index) => (
              <motion.div
                key={company.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-5 bg-red-50 border-2 border-red-300 rounded-xl"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="font-bold text-xl text-red-900">{company.name}</h4>
                    <Badge className="mt-2 bg-red-500 text-white">
                      خطر عالي
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-600">المستوى الحالي</p>
                    <p className="text-lg font-bold text-gray-900">{company.subscription_tier}</p>
                  </div>
                </div>

                {company.recommendation.churn_indicators?.length > 0 && (
                  <div className="bg-white rounded-lg p-4 mb-4">
                    <p className="text-xs font-semibold text-red-900 mb-2">المؤشرات:</p>
                    <ul className="space-y-1">
                      {company.recommendation.churn_indicators.map((indicator, i) => (
                        <li key={i} className="text-sm text-red-700 flex items-start gap-2">
                          <span>⚠️</span>
                          <span>{indicator}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedCompany?.id === company.id ? (
                  <div className="space-y-4 bg-white p-4 rounded-lg">
                    <Textarea
                      value={customMessage}
                      onChange={(e) => setCustomMessage(e.target.value)}
                      placeholder="أضف رسالة شخصية (اختياري)..."
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => sendRetentionEmail(company, "discount")}
                        disabled={sending}
                        className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600"
                      >
                        <Gift className="w-4 h-4 ml-2" />
                        عرض خصم
                      </Button>
                      <Button
                        onClick={() => sendRetentionEmail(company, "support")}
                        disabled={sending}
                        className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600"
                      >
                        <Phone className="w-4 h-4 ml-2" />
                        دعم مخصص
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setSelectedCompany(null)}
                      >
                        إلغاء
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      onClick={() => setSelectedCompany(company)}
                      className="flex-1 bg-gradient-to-r from-red-600 to-rose-600"
                    >
                      <Zap className="w-4 h-4 ml-2" />
                      تنفيذ خطة الحفاظ
                    </Button>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}