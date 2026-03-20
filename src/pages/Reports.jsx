import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, DollarSign, Users, FileSignature, TrendingUp, TrendingDown, FileText, Bot } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "../components/hooks/useLanguage";
import FinancialReport from "../components/reports/FinancialReport";
import ClientReport from "../components/reports/ClientReport";
import ContractReport from "../components/reports/ContractReport";
import AIPoweredReporting from "../components/reports/AIPoweredReporting";
import AdvancedAnalytics from "../components/reports/AdvancedAnalytics";
import PredictiveAnalytics from "../components/analytics/PredictiveAnalytics";
import AnomalyDetection from "../components/analytics/AnomalyDetection";
import AutomatedReportGenerator from "../components/analytics/AutomatedReportGenerator";

export default function Reports() {
  const [activeReport, setActiveReport] = useState("ai");


  const { data: companies, isLoading: companiesLoading } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const { data: invoices, isLoading: invoicesLoading } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list('-created_date'),
    initialData: []
  });

  const { data: payments, isLoading: paymentsLoading } = useQuery({
    queryKey: ['payments'],
    queryFn: () => base44.entities.Payment.list('-created_date'),
    initialData: []
  });

  const { data: expenses, isLoading: expensesLoading } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => base44.entities.Expense.list('-created_date'),
    initialData: []
  });

  const { data: contracts, isLoading: contractsLoading } = useQuery({
    queryKey: ['contracts'],
    queryFn: () => base44.entities.Contract.list('-created_date'),
    initialData: []
  });

  const { data: crmContacts, isLoading: crmLoading } = useQuery({
    queryKey: ['crm-contacts'],
    queryFn: () => base44.entities.CRMContact.list('-created_date'),
    initialData: []
  });

  const { data: activityLogs, isLoading: logsLoading } = useQuery({
    queryKey: ['activity-logs'],
    queryFn: () => base44.entities.ActivityLog.list('-created_date', 100),
    initialData: []
  });

  const isLoading = companiesLoading || invoicesLoading || paymentsLoading || expensesLoading || contractsLoading || crmLoading || logsLoading;

  const { t, currentLang: currentLanguage } = useLanguage();

  // Calculate quick stats
  const totalInvoiceAmount = invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
  const totalPaymentAmount = payments.filter(p => p.status === "مكتمل").reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalExpenseAmount = expenses.filter(e => e.status === "paid").reduce((sum, e) => sum + (e.amount || 0), 0);
  const netProfit = totalPaymentAmount - totalExpenseAmount;
  const uniqueClients = new Set(invoices.map(inv => inv.client_email).filter(Boolean)).size;
  const activeContracts = contracts.filter(c => c.status === "نشط").length;

  if (isLoading) {
    return (
      <div className="text-center py-20">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#00B4D8]"></div>
        <p className="mt-4 text-gray-600">{t('loading')}...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#00B4D8] via-[#0077B6] to-[#1e3a8a] rounded-lg p-8 text-white shadow-[0_4px_20px_rgba(0,0,0,0.15)] relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-lg flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
            <BarChart3 className="w-10 h-10 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-black mb-2 tracking-tight">
              {t('advancedReportsAndAnalytics')}
            </h1>
            <p className="text-lg text-white/90 font-medium tracking-tight">
              {t('reportsForDataDrivenDecisions')}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-white border-slate-200 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-shadow shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1 font-bold tracking-tight">{t('totalInvoices')}</p>
                  <p className="text-3xl font-black text-[#00B4D8] tracking-tight">
                    {totalInvoiceAmount.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{invoices.length} {t('invoice')}</p>
                </div>
                <FileText className="w-12 h-12 text-[#00B4D8] opacity-20" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-white border-green-200 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-shadow shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1 font-bold tracking-tight">{t('totalPayments')}</p>
                  <p className="text-3xl font-black text-green-600 tracking-tight">
                    {totalPaymentAmount.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{payments.filter(p => p.status === "مكتمل").length} {t('payment')}</p>
                </div>
                <DollarSign className="w-12 h-12 text-green-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <Card className="bg-white border-red-200 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-shadow shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1 font-bold tracking-tight">{t('totalExpenses')}</p>
                  <p className="text-3xl font-black text-red-600 tracking-tight">
                    {totalExpenseAmount.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{expenses.filter(e => e.status === "paid").length} {t('expense')}</p>
                </div>
                <TrendingDown className="w-12 h-12 text-red-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className={`bg-white ${netProfit >= 0 ? 'border-green-200' : 'border-red-200'} hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-shadow shadow-[0_2px_8px_rgba(0,0,0,0.08)]`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1 font-bold tracking-tight">{t('netProfit')}</p>
                  <p className={`text-3xl font-black tracking-tight ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {netProfit.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {netProfit >= 0 ? t('profit') : t('loss')}
                  </p>
                </div>
                {netProfit >= 0 ? (
                  <TrendingUp className="w-12 h-12 text-green-600 opacity-20" />
                ) : (
                  <TrendingDown className="w-12 h-12 text-red-600 opacity-20" />
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <Card className="bg-white border-slate-200 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-shadow shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1 font-bold tracking-tight">{t('clientsAndContracts')}</p>
                  <p className="text-3xl font-black text-[#00B4D8] tracking-tight">
                    {uniqueClients}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{activeContracts} {t('activeContract')}</p>
                </div>
                <Users className="w-12 h-12 text-[#00B4D8] opacity-20" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Report Navigation */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
        {[
          { id: "ai", icon: Bot, label: t('aiReports') },
          { id: "predictive", icon: TrendingUp, label: t('predictive') },
          { id: "anomaly", icon: BarChart3, label: t('anomalyDetection') },
          { id: "automated", icon: FileText, label: t('automatedReports') },
          { id: "financial", icon: DollarSign, label: t('financialReport') },
          { id: "clients", icon: Users, label: t('clientReport') },
          { id: "contracts", icon: FileSignature, label: t('contractReport') },
          { id: "analytics", icon: TrendingUp, label: t('advancedAnalytics') }
        ].map((report) => {
          const Icon = report.icon;
          return (
            <Button
              key={report.id}
              onClick={() => setActiveReport(report.id)}
              variant={activeReport === report.id ? "default" : "outline"}
              className={`h-auto py-4 flex-col gap-2 shadow-[0_2px_8px_rgba(0,0,0,0.08)] ${
                activeReport === report.id
                  ? "bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white shadow-[0_4px_12px_rgba(0,0,0,0.15)]"
                  : "border-slate-200 hover:bg-cyan-50 hover:border-[#00B4D8]/30"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-sm font-black tracking-tight hidden md:inline">{report.label}</span>
              <span className="text-sm font-black tracking-tight md:hidden">{report.id === "financial" ? t('financialShort') : report.id === "clients" ? t('clientsShort') : report.id === "contracts" ? t('contractsShort') : report.id === "analytics" ? t('analyticsShort') : "AI"}</span>
            </Button>
          );
        })}
      </div>

      {/* Report Content */}
      {activeReport === "ai" && <AIPoweredReporting />}
      {activeReport === "predictive" && (
        <PredictiveAnalytics 
          invoices={invoices}
          payments={payments}
          expenses={expenses}
          contracts={contracts}
          crmContacts={crmContacts}
          language={currentLanguage}
        />
      )}
      {activeReport === "anomaly" && (
        <AnomalyDetection 
          invoices={invoices}
          payments={payments}
          expenses={expenses}
          contracts={contracts}
          activityLogs={activityLogs}
          language={currentLanguage}
        />
      )}
      {activeReport === "automated" && (
        <AutomatedReportGenerator 
          invoices={invoices}
          payments={payments}
          expenses={expenses}
          contracts={contracts}
          companies={companies}
          crmContacts={crmContacts}
          language={currentLanguage}
        />
      )}
      {activeReport === "financial" && (
        <FinancialReport 
          companies={companies} 
          invoices={invoices} 
          payments={payments}
          expenses={expenses}
        />
      )}
      {activeReport === "clients" && (
        <ClientReport 
          companies={companies} 
          invoices={invoices}
        />
      )}
      {activeReport === "contracts" && (
        <ContractReport 
          companies={companies} 
          contracts={contracts}
        />
      )}
      {activeReport === "analytics" && (
        <AdvancedAnalytics 
          invoices={invoices}
          payments={payments}
          expenses={expenses}
          companies={companies}
        />
      )}
    </div>
  );
}