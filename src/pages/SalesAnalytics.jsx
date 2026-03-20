import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import SalesAnalytics from "../components/analytics/SalesAnalytics";
import { TrendingUp } from "lucide-react";
import { useLanguage } from "../components/hooks/useLanguage";

export default function SalesAnalyticsPage() {
  const { t, isRTL } = useLanguage();
  const [selectedCompany, setSelectedCompany] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className="w-12 h-12 bg-gradient-to-br from-cyan-600 to-blue-600 rounded-lg flex items-center justify-center">
          <TrendingUp className="w-6 h-6 text-white" />
        </div>
        <div className={isRTL ? 'text-right' : 'text-left'}>
          <h1 className="text-3xl font-bold">{t('salesAnalyticsTitle') || 'تحليلات المبيعات'}</h1>
          <p className="text-gray-600">{t('salesAnalyticsDescription') || 'تحليلات متقدمة بالذكاء الاصطناعي'}</p>
        </div>
      </div>

      <Card>
        <CardContent className="py-4">
          <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
            <Label>{t('selectCompanyLabel') || 'اختر الشركة:'}</Label>
            <Select value={selectedCompany} onValueChange={setSelectedCompany}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder={t('allCompaniesOption') || 'جميع الشركات'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>{t('allCompaniesOption') || 'جميع الشركات'}</SelectItem>
                {companies.map((company) => (
                  <SelectItem key={company.id} value={company.id}>
                    {company.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <SalesAnalytics companyId={selectedCompany} />
    </div>
  );
}