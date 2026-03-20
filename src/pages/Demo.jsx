import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, PlayCircle, Sparkles, Building2, FileText, Users, BarChart3, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import I18nLanguageSwitcher from "../components/i18n/LanguageSwitcher";
import { useLanguage } from "../components/hooks/useLanguage";

/**
 * صفحة الديمو - تجربة المنصة كزائر
 * بدون تسجيل دخول - عرض توضيحي فقط
 */
export default function Demo() {
  const { currentLang: currentLanguage, isRTL } = useLanguage();
  const [demoCompany, setDemoCompany] = useState(null);
  const [demoData, setDemoData] = useState(null);

  useEffect(() => {
    loadDemoData();
  }, []);

  const loadDemoData = async () => {
    try {
      // بيانات تجريبية ثابتة
      const company = {
        name: "شركة التجربة النموذجية",
        name_en: "Demo Company LLC",
        status: "نشط",
        subscription_tier: "business",
        admin_email: "demo@zien.ae"
      };

      const data = {
        invoices: [
          { id: 1, invoice_number: "INV-001", client_name: "عميل تجريبي 1", total_amount: 15000, status: "مدفوعة" },
          { id: 2, invoice_number: "INV-002", client_name: "عميل تجريبي 2", total_amount: 25000, status: "معلقة" },
          { id: 3, invoice_number: "INV-003", client_name: "عميل تجريبي 3", total_amount: 18000, status: "مدفوعة" }
        ],
        users: [
          { id: 1, full_name: "أحمد محمد", email: "ahmed@demo.ae", department_role: "manager" },
          { id: 2, full_name: "سارة علي", email: "sara@demo.ae", department_role: "accountant" },
          { id: 3, full_name: "خالد حسن", email: "khalid@demo.ae", department_role: "employee" }
        ],
        stats: {
          totalRevenue: 58000,
          totalInvoices: 3,
          totalUsers: 3,
          activeContracts: 2
        }
      };

      setDemoCompany(company);
      setDemoData(data);
    } catch (error) {
      console.error("Error loading demo:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-sky-100 p-4" dir={isRTL ? "rtl" : "ltr"}>
      {/* Language Switcher */}
      <div className="fixed top-4 left-4 z-50">
        <I18nLanguageSwitcher />
      </div>

      {/* Navigation Header */}
      <div className="max-w-6xl mx-auto mb-6">
        <div className="flex items-center gap-3">
          <Link to={createPageUrl("Landing")}>
            <Button variant="ghost" size="sm">
              <ArrowRight className={`w-4 h-4 ${isRTL ? '' : 'rotate-180'} ${isRTL ? 'ml-2' : 'mr-2'}`} />
              {currentLanguage === 'ar' ? 'الرئيسية' : 'Home'}
            </Button>
          </Link>
          <Link to={createPageUrl("About")}>
            <Button variant="ghost" size="sm">
              {currentLanguage === 'ar' ? 'من نحن' : 'About'}
            </Button>
          </Link>
          <Link to={createPageUrl("WhyUs")}>
            <Button variant="ghost" size="sm">
              {currentLanguage === 'ar' ? 'لماذا نحن' : 'Why Us'}
            </Button>
          </Link>
        </div>
      </div>

      {/* Header */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white rounded-xl p-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Eye className="w-12 h-12" />
            <h1 className="text-4xl font-bold">
              {currentLanguage === 'ar' ? 'نسخة تجريبية - ZIEN' : 'ZIEN Demo'}
            </h1>
          </div>
          <p className="text-lg opacity-90 mb-4">
            {currentLanguage === 'ar' ? 'استكشف المنصة بدون تسجيل' : 'Explore without signing up'}
          </p>
          <Badge className="bg-white/20 text-white px-4 py-2">
            <PlayCircle className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
            {currentLanguage === 'ar' ? 'وضع العرض التوضيحي' : 'Demo Mode'}
          </Badge>
        </div>
      </div>

      {/* Demo Stats */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-white">
            <CardContent className="p-6">
              <FileText className="w-10 h-10 text-blue-600 mb-3" />
              <h3 className="text-3xl font-bold">{demoData?.stats.totalInvoices || 0}</h3>
              <p className="text-sm text-gray-600">فواتير</p>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-6">
              <Users className="w-10 h-10 text-purple-600 mb-3" />
              <h3 className="text-3xl font-bold">{demoData?.stats.totalUsers || 0}</h3>
              <p className="text-sm text-gray-600">مستخدمين</p>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-6">
              <BarChart3 className="w-10 h-10 text-green-600 mb-3" />
              <h3 className="text-3xl font-bold">{demoData?.stats.totalRevenue.toLocaleString()}</h3>
              <p className="text-sm text-gray-600">إيرادات (د.إ)</p>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-6">
              <Building2 className="w-10 h-10 text-orange-600 mb-3" />
              <h3 className="text-3xl font-bold">{demoData?.stats.activeContracts || 0}</h3>
              <p className="text-sm text-gray-600">عقود نشطة</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Sample Invoices */}
      <div className="max-w-6xl mx-auto mb-8">
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-bold">نماذج من الفواتير</h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {demoData?.invoices.map(inv => (
              <div key={inv.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-bold">{inv.invoice_number}</p>
                  <p className="text-sm text-gray-600">{inv.client_name}</p>
                </div>
                <div className="text-left">
                  <p className="text-xl font-bold text-blue-600">{inv.total_amount.toLocaleString()} د.إ</p>
                  <Badge className={inv.status === "مدفوعة" ? "bg-green-500" : "bg-yellow-500"}>
                    {inv.status}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* CTA */}
      <div className="max-w-6xl mx-auto">
        <Card className="bg-gradient-to-r from-purple-500 to-pink-600 text-white border-0">
          <CardContent className="p-8 text-center">
            <Sparkles className="w-16 h-16 mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-4">أعجبتك المنصة؟</h2>
            <p className="text-lg opacity-90 mb-6">سجل شركتك الآن وابدأ رحلتك الرقمية</p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={createPageUrl("RegisterCompany")}>
                <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100">
                  <Building2 className="w-5 h-5 ml-2" />
                  سجل شركتك
                </Button>
              </Link>
              <Link to={createPageUrl("About")}>
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                  معرفة المزيد
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Disclaimer */}
      <div className="max-w-6xl mx-auto mt-8 text-center">
        <p className="text-sm text-gray-600">
          ℹ️ هذه نسخة تجريبية - البيانات المعروضة ليست حقيقية
        </p>
      </div>
    </div>
  );
}