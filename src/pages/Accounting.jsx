import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calculator, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import AccountingDashboard from "../components/accounting/AccountingDashboard";
import IndustrySelector from "../components/accounting/IndustrySelector";
import CommercialAccounting from "../components/accounting/CommercialAccounting";
import IndustrialAccounting from "../components/accounting/IndustrialAccounting";
import ConsultingAccounting from "../components/accounting/ConsultingAccounting";
import ContractingAccounting from "../components/accounting/ContractingAccounting";
import FinancialStatements from "../components/accounting/FinancialStatements";
import TaxManagement from "../components/accounting/TaxManagement";
import AccountingIntegrationHub from "../components/integrations/AccountingIntegrationHub";
import { useLanguage } from "../components/hooks/useLanguage";

export default function Accounting() {
  const { t, isRTL } = useLanguage();
  const [selectedCompany, setSelectedCompany] = useState("");
  const [industryType, setIndustryType] = useState("");

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const { data: invoices } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list(),
    initialData: []
  });

  const { data: payments } = useQuery({
    queryKey: ['payments'],
    queryFn: () => base44.entities.Payment.list(),
    initialData: []
  });

  const { data: expenses } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => base44.entities.Expense.list(),
    initialData: []
  });

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className={`relative z-10 flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
            <Calculator className="w-10 h-10 text-white" />
          </div>
          <div className={isRTL ? 'text-right' : 'text-left'}>
            <h1 className={`text-4xl font-bold mb-2 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
              {t('advancedAccountingSystem') || 'النظام المحاسبي المتقدم'}
              <Sparkles className="w-8 h-8" />
            </h1>
            <p className="text-lg text-white/90">
              {t('accountingDescription') || 'تتبع شامل للإيرادات والمصروفات والتدفقات النقدية'}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Company Selection */}
      <Card className="bg-white/80 backdrop-blur-xl border-cyan-100 shadow-lg">
        <CardContent className="py-4">
          <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
            <Label className="text-base font-semibold">{t('selectCompanyLabel') || 'اختر الشركة:'}</Label>
            <Select value={selectedCompany} onValueChange={setSelectedCompany}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder={t('selectCompanyPlaceholder') || 'اختر شركة للمتابعة'} />
              </SelectTrigger>
              <SelectContent>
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

      {!selectedCompany ? (
        <Card className="bg-white/80 backdrop-blur-xl border-cyan-100 shadow-xl">
          <CardContent className="py-20 text-center">
            <Calculator className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">{t('selectCompanyToStart') || 'اختر شركة للبدء'}</h3>
            <p className="text-gray-600">{t('selectCompanyToViewReports') || 'يرجى اختيار شركة لعرض التقارير المحاسبية'}</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Industry Type Selection */}
          {!industryType ? (
            <Card className="bg-white/80 backdrop-blur-xl border-cyan-100 shadow-xl">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold text-center mb-6">{t('selectActivityType') || 'اختر نوع النشاط'}</h2>
                <IndustrySelector
                  selectedIndustry={industryType}
                  onSelect={setIndustryType}
                />
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Selected Industry Badge */}
              <div className={`flex items-center justify-between ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                <Badge className="bg-purple-600 text-white px-4 py-2 text-lg">
                  {industryType === 'commercial' ? (t('commercial') || 'تجارية') :
                   industryType === 'industrial' ? (t('industrial') || 'صناعية') :
                   industryType === 'consulting' ? (t('consulting') || 'استشارية') :
                   industryType === 'contracting' ? (t('contracting') || 'مقاولات') : ''}
                </Badge>
                <Button variant="outline" size="sm" onClick={() => setIndustryType("")}>
                  {t('changeType') || 'تغيير النوع'}
                </Button>
              </div>

              {/* Industry-Specific Dashboard */}
              {industryType === 'commercial' && (
                <CommercialAccounting
                  companyId={selectedCompany}
                  invoices={invoices}
                  payments={payments}
                  expenses={expenses}
                />
              )}

              {industryType === 'industrial' && (
                <IndustrialAccounting
                  companyId={selectedCompany}
                  expenses={expenses}
                />
              )}

              {industryType === 'consulting' && (
                <ConsultingAccounting
                  companyId={selectedCompany}
                />
              )}

              {industryType === 'contracting' && (
                <ContractingAccounting
                  companyId={selectedCompany}
                />
              )}

              {/* Financial Statements */}
              <FinancialStatements
                companyId={selectedCompany}
                invoices={invoices}
                payments={payments}
                expenses={expenses}
              />

              {/* Accounting Integration Hub */}
              <AccountingIntegrationHub companyId={selectedCompany} />

              {/* Tax Management */}
              <TaxManagement companyId={selectedCompany} />

              {/* General Accounting Dashboard */}
              <AccountingDashboard
                invoices={invoices}
                payments={payments}
                expenses={expenses}
                selectedCompany={selectedCompany}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}