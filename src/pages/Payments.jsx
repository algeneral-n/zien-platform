import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import SubscriptionGuard from "../components/subscription/SubscriptionGuard";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import FraudDetection from "../components/ai/FraudDetection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  CreditCard, Plus, DollarSign, TrendingUp, Clock, 
  CheckCircle, RefreshCw, Settings, Zap, Activity 
} from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "../components/hooks/useLanguage";
import PaymentMethodsManager from "../components/payments/PaymentMethodsManager";
import RecurringPaymentsManager from "../components/payments/RecurringPaymentsManager";
import PaymentReconciliation from "../components/payments/PaymentReconciliation";
import PaymentGatewayIntegration from "../components/payments/PaymentGatewayIntegration";
import PaymentDashboard from "../components/payments/PaymentDashboard";
import NewPaymentDialog from "../components/payments/NewPaymentDialog";
import StripeCheckout from "../components/payments/StripeCheckout";

export default function Payments() {
  const [activeTab, setActiveTab] = useState("dashboard");
    const [newPaymentDialog, setNewPaymentDialog] = useState(false);
  const { t, isRTL } = useLanguage();
  const queryClient = useQueryClient();
  
  // Get subscription parameters from URL
  const urlParams = new URLSearchParams(window.location.search);
  const planId = urlParams.get('plan');
  const subscriptionAmount = urlParams.get('amount');
  const billingCycle = urlParams.get('billing');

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

  const { data: payments, isLoading: paymentsLoading } = useQuery({
    queryKey: ['payments', user?.email],
    queryFn: async () => {
      if (user?.role === 'admin') {
        return base44.entities.Payment.list('-created_date');
      }
      return base44.entities.Payment.filter({ created_by: user?.email }, '-created_date');
    },
    initialData: [],
    enabled: !!user
  });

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

  const { data: paymentMethods } = useQuery({
    queryKey: ['payment_methods'],
    queryFn: () => base44.entities.PaymentMethod.list(),
    initialData: []
  });

  const { data: recurringPayments } = useQuery({
    queryKey: ['recurring_payments'],
    queryFn: () => base44.entities.RecurringPayment.list(),
    initialData: []
  });

  // Calculate stats
  const stats = {
    totalReceived: payments.filter(p => p.status === 'مكتمل').reduce((sum, p) => sum + (p.amount || 0), 0),
    pending: payments.filter(p => p.status === 'معلق').length,
    thisMonth: payments.filter(p => {
      const date = new Date(p.payment_date);
      const now = new Date();
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }).reduce((sum, p) => sum + (p.amount || 0), 0),
    recurringActive: recurringPayments.filter(r => r.status === 'active').length
  };

  // If subscription checkout, show only checkout form
  if (planId && subscriptionAmount) {
    return (
      <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] rounded-3xl p-8 text-white shadow-2xl"
        >
          <h1 className="text-3xl font-bold mb-2">{t('completeSubscription')}</h1>
          <p className="text-lg">{t('plan')} {planId} - {billingCycle === 'yearly' ? t('annualSubscription') : t('monthlySubscription')}</p>
        </motion.div>
        
        <StripeCheckout 
          planId={planId} 
          amount={subscriptionAmount} 
          billingCycle={billingCycle} 
        />
      </div>
    );
  }

  return (
    <SubscriptionGuard requiredTier="business">
      <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Header */}
        <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-slate-900 via-blue-900 to-purple-900 rounded-3xl p-8 text-white shadow-2xl shadow-cyan-500/20 relative overflow-hidden border border-cyan-500/30"
      >
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `
            linear-gradient(rgba(0,217,255,0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,217,255,0.3) 1px, transparent 1px)
          `,
          backgroundSize: '30px 30px'
        }}></div>
        
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
              <CreditCard className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
                {t('advancedPaymentSystem')}
                <Zap className="w-8 h-8 text-yellow-400" />
              </h1>
              <p className="text-lg text-cyan-200">
                {t('paymentSystemDescription')}
              </p>
            </div>
          </div>
          <Button
            onClick={() => setNewPaymentDialog(true)}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white shadow-lg shadow-cyan-500/50"
          >
            <Plus className="w-5 h-5 ml-2" />
            {t('newPayment')}
          </Button>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          icon={DollarSign}
          label={t('totalReceived')}
          value={`${stats.totalReceived.toLocaleString()} AED`}
          color="from-green-500 to-emerald-600"
          trend="+12%"
          t={t}
        />
        <StatsCard
          icon={Clock}
          label={t('pendingPayments')}
          value={stats.pending}
          color="from-orange-500 to-amber-600"
          trend="-5%"
          t={t}
        />
        <StatsCard
          icon={TrendingUp}
          label={t('thisMonth')}
          value={`${stats.thisMonth.toLocaleString()} AED`}
          color="from-blue-500 to-cyan-600"
          trend="+8%"
          t={t}
        />
        <StatsCard
          icon={RefreshCw}
          label={t('activeRecurringPayments')}
          value={stats.recurringActive}
          color="from-purple-500 to-pink-600"
          trend="+3"
          t={t}
        />
        </div>

        {/* Main Tabs */}
        <Card className="bg-slate-900/50 backdrop-blur-xl border-cyan-500/30 shadow-2xl">
        <CardContent className="p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-2 md:grid-cols-5 w-full h-auto p-2 gap-1 bg-slate-800/50">
              <TabsTrigger value="dashboard" className="py-3 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-blue-600 data-[state=active]:text-white">
                <Activity className="w-4 h-4 ml-1" />
                <span className="hidden md:inline">{t('dashboard')}</span>
              </TabsTrigger>
              <TabsTrigger value="methods" className="py-3 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-blue-600 data-[state=active]:text-white">
                <CreditCard className="w-4 h-4 ml-1" />
                <span className="hidden md:inline">{t('paymentMethods')}</span>
              </TabsTrigger>
              <TabsTrigger value="recurring" className="py-3 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-blue-600 data-[state=active]:text-white">
                <RefreshCw className="w-4 h-4 ml-1" />
                <span className="hidden md:inline">{t('recurring')}</span>
              </TabsTrigger>
              <TabsTrigger value="reconciliation" className="py-3 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-blue-600 data-[state=active]:text-white">
                <CheckCircle className="w-4 h-4 ml-1" />
                <span className="hidden md:inline">{t('reconciliation')}</span>
              </TabsTrigger>
              <TabsTrigger value="gateways" className="py-3 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-blue-600 data-[state=active]:text-white">
                <Settings className="w-4 h-4 ml-1" />
                <span className="hidden md:inline">{t('gateways')}</span>
              </TabsTrigger>
            </TabsList>

            <div className="mt-6">
              <TabsContent value="dashboard">
                <div className="space-y-4">
                  {/* Fraud Detection for Recent Payments */}
                  {payments.slice(0, 3).map(payment => (
                    <FraudDetection key={payment.id} document={payment} type="payment" />
                  ))}
                  
                  <PaymentDashboard 
                    payments={payments}
                    invoices={invoices}
                    recurringPayments={recurringPayments}
                  />
                </div>
              </TabsContent>

              <TabsContent value="methods">
                <PaymentMethodsManager 
                  companies={companies}
                  paymentMethods={paymentMethods}
                />
              </TabsContent>

              <TabsContent value="recurring">
                <RecurringPaymentsManager 
                  companies={companies}
                  invoices={invoices}
                  recurringPayments={recurringPayments}
                  paymentMethods={paymentMethods}
                />
              </TabsContent>

              <TabsContent value="reconciliation">
                <PaymentReconciliation 
                  payments={payments}
                  invoices={invoices}
                  companies={companies}
                />
              </TabsContent>

              <TabsContent value="gateways">
                <PaymentGatewayIntegration 
                  companies={companies}
                  paymentMethods={paymentMethods}
                />
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
        </Card>

        {/* New Payment Dialog */}
        {newPaymentDialog && (
        <NewPaymentDialog
          open={newPaymentDialog}
          onOpenChange={setNewPaymentDialog}
          companies={companies}
          invoices={invoices}
          paymentMethods={paymentMethods}
        />
        )}
      </div>
    </SubscriptionGuard>
  );
}

function StatsCard({ icon: Icon, label, value, color, trend, t }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="bg-slate-900/50 backdrop-blur-xl border-cyan-500/30 hover:shadow-xl hover:shadow-cyan-500/20 transition-all">
        <CardContent className="p-4">
          <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mb-3 shadow-lg`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <p className="text-xs text-gray-400 mb-1">{label}</p>
          <p className="text-2xl font-bold text-white mb-2">{value}</p>
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
            {trend}
          </Badge>
        </CardContent>
      </Card>
    </motion.div>
  );
}