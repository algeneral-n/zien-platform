import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings, Link as LinkIcon, CheckCircle, AlertCircle, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function PaymentGatewayIntegration({ companies, paymentMethods }) {
  const [selectedGateway, setSelectedGateway] = useState("stripe");
  
  const gateways = [
    {
      id: "stripe",
      name: "Stripe",
      icon: "💳",
      description: "بوابة دفع عالمية مع دعم متعدد العملات",
      features: ["بطاقات ائتمانية", "Apple Pay", "Google Pay", "تحويلات بنكية"],
      status: "متاح",
      setupGuide: "احصل على API Key من لوحة تحكم Stripe"
    },
    {
      id: "paypal",
      name: "PayPal",
      icon: "🅿️",
      description: "منصة الدفع الإلكتروني الأكثر شهرة",
      features: ["حسابات PayPal", "بطاقات", "تحويلات"],
      status: "متاح",
      setupGuide: "احصل على Client ID و Secret من حساب PayPal Developer"
    },
    {
      id: "telr",
      name: "Telr",
      icon: "🏦",
      description: "بوابة دفع إماراتية",
      features: ["بطاقات محلية", "Apple Pay", "مدى"],
      status: "متاح",
      setupGuide: "احصل على Merchant ID و API Key من Telr"
    },
    {
      id: "network",
      name: "Network International",
      icon: "🔗",
      description: "حلول دفع للشرق الأوسط",
      features: ["بطاقات", "تقسيط", "محافظ رقمية"],
      status: "متاح",
      setupGuide: "تواصل مع Network للحصول على بيانات الاعتماد"
    }
  ];

  const activeGateways = paymentMethods
    .filter(m => m.gateway_name)
    .map(m => m.gateway_name)
    .filter((v, i, a) => a.indexOf(v) === i);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Settings className="w-7 h-7 text-cyan-400" />
          بوابات الدفع
        </h2>
        <p className="text-gray-400 mt-1">ربط وإدارة بوابات الدفع الإلكتروني</p>
      </div>

      {/* Active Gateways */}
      {activeGateways.length > 0 && (
        <Card className="bg-gradient-to-br from-green-900/50 to-emerald-900/50 backdrop-blur-xl border-green-500/30">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              البوابات المفعلة ({activeGateways.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {activeGateways.map((gateway, index) => (
                <Badge key={index} className="bg-green-500/20 text-green-400 border-green-500/30 px-4 py-2">
                  <Zap className="w-3 h-3 ml-1" />
                  {gateway}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Gateway Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {gateways.map((gateway, index) => {
          const isConnected = activeGateways.includes(gateway.name.toLowerCase());
          
          return (
            <motion.div
              key={gateway.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="bg-slate-900/50 backdrop-blur-xl border-cyan-500/30 hover:shadow-xl hover:shadow-cyan-500/20 transition-all">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-4xl">{gateway.icon}</div>
                      <div>
                        <CardTitle className="text-white">{gateway.name}</CardTitle>
                        <p className="text-xs text-gray-400 mt-1">{gateway.description}</p>
                      </div>
                    </div>
                    <Badge className={isConnected ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}>
                      {isConnected ? "متصل" : "غير متصل"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-300 mb-2">الميزات:</h4>
                      <div className="flex flex-wrap gap-2">
                        {gateway.features.map((feature, i) => (
                          <Badge key={i} variant="outline" className="text-xs border-cyan-500/30 text-cyan-400">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-800/50 rounded-lg p-3 border border-cyan-500/20">
                      <p className="text-xs text-gray-400">
                        <strong className="text-cyan-400">دليل الإعداد:</strong> {gateway.setupGuide}
                      </p>
                    </div>

                    <Button
                      variant="outline"
                      className="w-full hover:bg-cyan-500/10 hover:border-cyan-500/30"
                      onClick={() => {
                        alert(`🔧 لربط ${gateway.name}:\n\n1. احصل على API Keys من ${gateway.name}\n2. أضف طريقة دفع جديدة\n3. اختر ${gateway.name} كبوابة\n4. أدخل بيانات الاعتماد\n\nللأمان: البيانات تُخزن مشفرة`);
                      }}
                    >
                      <LinkIcon className="w-4 h-4 ml-2" />
                      {isConnected ? "إعادة ضبط الاتصال" : "ربط البوابة"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Security Notice */}
      <Card className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 backdrop-blur-xl border-purple-500/30">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-lg font-bold text-white mb-2">ملاحظة أمنية هامة</h3>
              <p className="text-sm text-gray-300">
                جميع بيانات الاعتماد للبوابات يتم تخزينها مشفرة. لا تشارك مفاتيح API مع أي شخص.
                استخدم وضع الاختبار (Sandbox) أثناء التطوير قبل التفعيل الفعلي.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}