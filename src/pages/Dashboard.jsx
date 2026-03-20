import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import RoleBasedDashboard from "../components/dashboard/RoleBasedDashboard";
import RoleCustomizableDashboard from "../components/dashboard/RoleCustomizableDashboard";
import { createPageUrl } from "../utils";


// Import components directly to avoid lazy loading errors
import OfflineManager from "../components/pwa/OfflineManager";
import BusinessInsights from "../components/ai/BusinessInsights";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  DollarSign, 
  FileText, 
  Clock, 
  Building2, 
  Activity, 
  Smartphone, 
  Shield, 
  Calendar, 
  CheckCircle, 
  Users,
  Loader2
} from "lucide-react";
import { motion } from "framer-motion";
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useLanguage } from "../components/hooks/useLanguage";

// Loading Component
const LoadingCard = () => (
  <Card className="animate-pulse">
    <CardContent className="p-6 flex items-center justify-center min-h-[200px]">
      <div className="text-center">
        <Loader2 className="w-8 h-8 text-[#00B4D8] animate-spin mx-auto mb-2" />
        <p className="text-sm text-gray-600">Loading...</p>
      </div>
    </CardContent>
  </Card>
);

export default function Dashboard() {
  const { t, currentLang, isRTL } = useLanguage();
  const [user, setUser] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    pendingInvoices: 0,
    activeContracts: 0,
    totalCompanies: 0
  });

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

  const { data: companies = [] } = useQuery({
    queryKey: ['companies', user?.email],
    queryFn: async () => {
      if (!user) return [];
      if (user.role === 'admin') {
        return base44.entities.Company.list();
      }
      return base44.entities.Company.filter({ admin_email: user.email });
    },
    enabled: !!user
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices', user?.email],
    queryFn: async () => {
      if (!user) return [];
      if (user.role === 'admin') {
        return base44.entities.Invoice.list('-created_date');
      }
      return base44.entities.Invoice.filter({ created_by: user.email }, '-created_date');
    },
    enabled: !!user
  });

  const { data: contracts = [] } = useQuery({
    queryKey: ['contracts', user?.email],
    queryFn: async () => {
      if (!user) return [];
      if (user.role === 'admin') {
        return base44.entities.Contract.list();
      }
      return base44.entities.Contract.filter({ created_by: user.email });
    },
    enabled: !!user
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['payments', user?.email],
    queryFn: async () => {
      if (!user) return [];
      if (user.role === 'admin') {
        return base44.entities.Payment.list('-created_date');
      }
      return base44.entities.Payment.filter({ created_by: user.email }, '-created_date');
    },
    enabled: !!user
  });

  useEffect(() => {
    calculateStats();
  }, [invoices, contracts, companies, payments]);

  const calculateStats = () => {
    const totalRevenue = payments
      .filter(p => p.status === "مكتمل")
      .reduce((sum, p) => sum + (p.amount || 0), 0);
    
    const pendingInvoices = invoices.filter(i => i.status === "معلقة").length;
    const activeContracts = contracts.filter(c => c.status === "نشط").length;

    setStats({
      totalRevenue,
      pendingInvoices,
      activeContracts,
      totalCompanies: companies.length
    });
  };

  const statCards = [
    { 
      title: t('totalRevenue'), 
      value: `${stats.totalRevenue.toLocaleString()} AED`, 
      icon: DollarSign, 
      color: 'from-cyan-400 to-blue-500' 
    },
    { 
      title: t('pendingInvoices'), 
      value: stats.pendingInvoices, 
      icon: Clock, 
      color: 'from-green-400 to-emerald-500' 
    },
    { 
      title: t('activeContracts'), 
      value: stats.activeContracts, 
      icon: FileText, 
      color: 'from-purple-400 to-violet-500' 
    },
    { 
      title: t('companies'), 
      value: stats.totalCompanies, 
      icon: Building2, 
      color: 'from-orange-400 to-red-500' 
    }
  ];

  const invoiceStatusData = [
    { name: t('paid'), value: invoices.filter(i => i.status === "مدفوعة").length, color: "#10b981" },
    { name: t('pending'), value: invoices.filter(i => i.status === "معلقة").length, color: "#00B4D8" },
    { name: t('overdue'), value: invoices.filter(i => i.status === "متأخرة").length, color: "#ef4444" }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Unified Customizable Dashboard for All Users */}
      {user && (
        <>
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <RoleCustomizableDashboard user={user} />
          </motion.div>

      {/* Stats Cards with Enhanced Animations */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ 
                delay: index * 0.1,
                type: "spring",
                stiffness: 100 
              }}
              whileHover={{ 
                y: -5, 
                scale: 1.02,
                transition: { duration: 0.2 }
              }}
            >
              <Card className="hover:shadow-2xl transition-all overflow-hidden group">
                <CardContent className="p-6 relative">
                  <motion.div 
                    className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-5 transition-opacity"
                    style={{ background: `linear-gradient(135deg, ${stat.color})` }}
                  />
                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <p className="text-sm text-gray-600 dark:text-gray-300">{stat.title}</p>
                    <motion.div 
                      className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}
                      whileHover={{ rotate: 360, scale: 1.1 }}
                      transition={{ duration: 0.5 }}
                    >
                      <Icon className="w-6 h-6 text-white" />
                    </motion.div>
                  </div>
                  <motion.p 
                    className="text-3xl font-bold text-gray-900 dark:text-white"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 + 0.2 }}
                  >
                    {stat.value}
                  </motion.p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Charts with Animations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          whileHover={{ scale: 1.02 }}
        >
          <Card className="dark:bg-gray-800 3d-mode:card-3d hover:shadow-xl transition-shadow">
            <CardHeader>
              <CardTitle className="dark:text-white 3d-mode:text-indigo-100">
                {t('status')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={invoiceStatusData}
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    dataKey="value"
                    label
                    animationBegin={0}
                    animationDuration={800}
                  >
                    {invoiceStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          whileHover={{ scale: 1.02 }}
        >
          <Card className="dark:bg-gray-800 3d-mode:card-3d hover:shadow-xl transition-shadow">
            <CardHeader>
              <CardTitle className="dark:text-white 3d-mode:text-indigo-100">
                {t('recentActivity')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {invoices.slice(0, 5).map((invoice, index) => (
                  <motion.div 
                    key={invoice.id} 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ x: 5, backgroundColor: 'rgba(0, 180, 216, 0.05)' }}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 3d-mode:bg-purple-900/30 rounded-lg cursor-pointer"
                  >
                    <div>
                      <p className="font-semibold dark:text-white 3d-mode:text-indigo-100">
                        {t('invoices')} #{invoice.invoice_number}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-300 3d-mode:text-indigo-200">{invoice.client_name}</p>
                    </div>
                    <p className="font-bold dark:text-white 3d-mode:text-indigo-100">
                      {invoice.total_amount?.toLocaleString()} {invoice.currency}
                    </p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Offline Manager */}
      <OfflineManager />

      {/* AI Business Insights */}
      {user && <BusinessInsights />}

      {/* Mobile App Guide */}
      {user && (
        <Card className="border-2 border-purple-200 dark:bg-gray-800 3d-mode:card-3d">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-700 dark:text-purple-400 3d-mode:text-purple-300">
              <Smartphone className="w-6 h-6" />
              {t('advancedMobileApp')}
              <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200">
               {t('new')}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-blue-50 rounded-lg">
                <CheckCircle className="w-5 h-5 text-blue-600 mb-1" />
                <p className="text-xs font-bold text-blue-900">{t('instantSync')}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <Shield className="w-5 h-5 text-green-600 mb-1" />
                <p className="text-xs font-bold text-green-900">{t('biometricSecurity')}</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <Calendar className="w-5 h-5 text-purple-600 mb-1" />
                <p className="text-xs font-bold text-purple-900">{t('calendarSync')}</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-lg">
                <Users className="w-5 h-5 text-orange-600 mb-1" />
                <p className="text-xs font-bold text-orange-900">{t('contacts')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
        </>
      )}
    </motion.div>
  );
}