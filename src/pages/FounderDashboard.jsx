import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Crown, Shield, Activity, CheckCircle, AlertTriangle, Sun, Moon, Users, Building2, TrendingUp, DollarSign } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "../components/hooks/useLanguage";
import { Badge } from "@/components/ui/badge";
import EnhancedRAREMonitor from "../components/rare/EnhancedRAREMonitor";
import CompaniesPanel from "../components/founder/CompaniesPanel";
import UsersPanel from "../components/founder/UsersPanel";
import MaintenancePanel from "../components/founder/MaintenancePanel";
import ServicesGrid from "../components/founder/ServicesGrid";
import SystemReportsPanel from "../components/founder/SystemReportsPanel";

export default function FounderDashboard() {
  const { t, isRTL } = useLanguage();
  const [user, setUser] = useState(null);
  const [rareReports, setRareReports] = useState([]);
  const [theme, setTheme] = useState(() => localStorage.getItem('zien-theme') || 'dark');
  const [stats, setStats] = useState({ companies: 0, users: 0, revenue: 0, growth: 0 });
  const FOUNDER_EMAIL = 'algeneral.n.s@gmail.com';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('zien-theme', newTheme);
  };

  useEffect(() => {
    const loadFounderData = async () => {
        const userData = await base44.auth.me();
        setUser(userData);
        if (!userData || userData.email !== FOUNDER_EMAIL) {
          return; // guard: not founder
        }

        try {
          const [companies, users] = await Promise.all([
            base44.entities.Company.list('-updated_date', 25),
            base44.entities.User.list('-updated_date', 25)
          ]);
          setStats({
            companies: companies.length,
            users: users.length,
            revenue: 125000,
            growth: 23
          });
        } catch (e) {
          console.log('Stats load error:', e);
        }

        setRareReports([
          { 
            title: t('rareDirectorReports'), 
            status: "normal", 
            message: t('financialOpsNormal'),
            icon: Activity
          },
          { 
            title: t('rareAccounting'), 
            status: "normal", 
            message: t('workplaceStable'),
            icon: DollarSign
          },
          { 
            title: t('rareManagement'), 
            status: "normal", 
            message: t('companyManagementEffective'),
            icon: Building2
          },
          { 
            title: t('rareExecutive'), 
            status: "warning", 
            message: t('pendingApprovals'),
            icon: Shield
          }
        ]);
    };
    
    loadFounderData();
  }, [t, isRTL]);

  const isDark = theme === 'dark';

  // Shared glass styles
  const glassCard = isDark 
    ? 'bg-gradient-to-br from-[#1a4a6e]/60 to-[#143c5a]/50 border-2 border-[#5bc0eb]/40 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(91,192,235,0.2),0_0_30px_rgba(91,192,235,0.1)]'
    : 'bg-gradient-to-br from-white/90 to-[#e8f4fc]/80 border-2 border-[#3B7DD8]/25 backdrop-blur-2xl shadow-[0_20px_50px_rgba(59,125,216,0.15),inset_0_1px_0_rgba(255,255,255,0.9)]';

  const glassCardHover = isDark
    ? 'hover:border-[#5bc0eb]/60 hover:shadow-[0_25px_60px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(91,192,235,0.25),0_0_40px_rgba(91,192,235,0.15)]'
    : 'hover:border-[#3B7DD8]/40 hover:shadow-[0_25px_60px_rgba(59,125,216,0.22),inset_0_1px_0_rgba(255,255,255,1)]';

  return (
    <div 
      className="min-h-screen p-4 md:p-8 transition-all duration-500"
      style={{ 
        background: isDark 
          ? 'linear-gradient(135deg, #0d2847 0%, #1a4a6e 50%, #0f3555 100%)' 
          : 'linear-gradient(135deg, #f0f7fc 0%, #e5f2fa 50%, #f5fafd 100%)',
        perspective: '1500px'
      }}
    >
      {/* Theme Toggle */}
      <div className="fixed top-20 right-4 z-40">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleTheme}
          className={`p-3 rounded-xl backdrop-blur-xl transition-all ${
            isDark 
              ? 'bg-[#1a4a6e]/50 border border-[#3a8cc2]/50 text-[#5bc0eb]' 
              : 'bg-white/50 border border-[#3B7DD8]/30 text-[#3B7DD8]'
          }`}
        >
          {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </motion.button>
      </div>

      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Card */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ transformStyle: 'preserve-3d', transform: 'translateZ(20px)' }}
          className={`rounded-2xl p-5 md:p-6 ${glassCard}`}
        >
          {/* Title Row */}
          <div className={`flex items-center justify-between ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
              <h1 className={`text-2xl md:text-3xl font-bold ${isDark ? 'text-white' : 'text-[#1a3a5c]'}`}>
                {t("founderDashboard")}
              </h1>
              <p className={`text-sm ${isDark ? 'text-[#7ab8d9]' : 'text-[#5a8ab8]'} mt-1`}>
                {t("welcomeToControlCenter")}
              </p>
            </div>
            <div className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center ${
              isDark ? 'bg-[#1a4a6e]/60 border border-[#3a8cc2]/40' : 'bg-[#3B7DD8]/10 border border-[#3B7DD8]/20'
            }`}>
              <Crown className={`w-8 h-8 ${isDark ? 'text-[#5bc0eb]' : 'text-[#3B7DD8]'}`} />
            </div>
          </div>
          
          {/* Badges Row - Below Title */}
          <div className={`flex flex-wrap gap-2 mt-4 ${isRTL ? 'justify-start' : 'justify-start'}`}>
            {[
              { label: t('founder'), icon: Crown },
              { label: t('director'), icon: Shield },
              { label: t('fullAccess'), icon: CheckCircle }
            ].map((badge, i) => (
              <Badge 
                key={i}
                className={`px-3 py-1.5 text-xs flex items-center gap-1.5 rounded-lg transition-all ${isRTL ? 'flex-row-reverse' : 'flex-row'} ${
                  isDark 
                    ? 'bg-gradient-to-b from-[#1a4a6e]/80 to-[#0d2847]/90 text-white/90 border border-[#5bc0eb]/50 shadow-[0_2px_10px_rgba(0,0,0,0.3),0_0_15px_rgba(91,192,235,0.1)]' 
                    : 'bg-gradient-to-b from-white/90 to-[#e8f4fc]/80 text-[#1a3a5c] border border-[#3B7DD8]/30 shadow-[0_2px_10px_rgba(59,125,216,0.15)]'
                }`}
              >
                <span>{badge.label}</span>
                <badge.icon className={`w-3 h-3 ${isDark ? 'text-[#5bc0eb]' : 'text-[#3B7DD8]'}`} />
              </Badge>
            ))}
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Building2, label: t('companies'), value: stats.companies },
            { icon: Users, label: t('users'), value: stats.users },
            { icon: DollarSign, label: t('revenue'), value: `${stats.revenue.toLocaleString()}` },
            { icon: TrendingUp, label: t('growth'), value: `+${stats.growth}%` }
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.02, translateZ: 30 }}
              style={{ transformStyle: 'preserve-3d', transform: 'translateZ(15px)' }}
              className={`p-3 md:p-4 rounded-xl transition-all ${glassCard} ${glassCardHover}`}
            >
              <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
                  <div className={`text-lg md:text-xl font-bold ${isDark ? 'text-white' : 'text-[#1a3a5c]'}`}>
                    {stat.value}
                  </div>
                  <div className={`text-xs md:text-sm ${isDark ? 'text-[#7ab8d9] [text-shadow:_1px_1px_2px_rgba(0,0,0,0.8)]' : 'text-[#5a8ab8]'}`}>{stat.label}</div>
                </div>
                <div className={`w-9 h-9 md:w-10 md:h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  isDark ? 'bg-[#1a4a6e]/60 border-2 border-[#5bc0eb]/50' : 'bg-[#3B7DD8]/10 border-2 border-[#3B7DD8]/30'
                }`}>
                  <stat.icon className={`w-4 h-4 md:w-5 md:h-5 ${isDark ? 'text-[#5bc0eb]' : 'text-[#3B7DD8]'}`} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* RARE Reports */}
        <motion.div
          style={{ transformStyle: 'preserve-3d', transform: 'translateZ(15px)' }}
          className={`rounded-2xl p-5 md:p-6 ${glassCard}`}
        >
          <h2 className={`text-lg md:text-xl font-bold mb-4 flex items-center gap-2 ${isRTL ? 'flex-row-reverse justify-start' : 'flex-row justify-start'} ${isDark ? 'text-white' : 'text-[#1a3a5c]'}`}>
            <span>{t("rareReports")}</span>
            <Activity className={`w-5 h-5 ${isDark ? 'text-[#5bc0eb]' : 'text-[#3B7DD8]'}`} />
          </h2>
          
          <div className="space-y-3">
            {rareReports.map((report, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20, rotateX: -10 }}
                animate={{ opacity: 1, x: 0, rotateX: 0 }}
                transition={{ delay: i * 0.1, type: "spring", stiffness: 100 }}
                whileHover={{ scale: 1.02, x: 8, rotateY: 2, translateZ: 20 }}
                style={{ transformStyle: 'preserve-3d', transform: 'translateZ(10px)' }}
                className={`p-4 rounded-xl transition-all cursor-pointer ${
                  report.status === 'warning'
                    ? isDark 
                      ? 'bg-gradient-to-r from-[#4a2a3a]/60 to-[#3a2030]/50 border-2 border-orange-500/50 shadow-[0_10px_30px_rgba(0,0,0,0.3),0_0_20px_rgba(255,165,0,0.15)]'
                      : 'bg-gradient-to-r from-orange-50/90 to-red-50/80 border-2 border-orange-300/60 shadow-[0_10px_30px_rgba(255,165,0,0.15)]'
                    : isDark 
                      ? 'bg-gradient-to-br from-[#1a4a6e]/50 to-[#143c5a]/40 border-2 border-[#5bc0eb]/30 shadow-[0_10px_30px_rgba(0,0,0,0.3),0_0_15px_rgba(91,192,235,0.1)]'
                      : 'bg-gradient-to-br from-white/80 to-[#e8f4fc]/70 border-2 border-[#3B7DD8]/20 shadow-[0_10px_30px_rgba(59,125,216,0.1)]'
                }`}
              >
                <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                    <h3 className={`font-bold text-sm md:text-base ${isDark ? 'text-white' : 'text-[#1a3a5c]'}`}>
                      {report.title}
                    </h3>
                    <p className={`text-xs md:text-sm ${isDark ? 'text-[#7ab8d9] [text-shadow:_1px_1px_2px_rgba(0,0,0,0.8)]' : 'text-[#5a8ab8]'}`}>
                      {report.message}
                    </p>
                  </div>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    report.status === 'warning'
                      ? 'bg-gradient-to-br from-orange-400 to-red-500'
                      : 'bg-gradient-to-br from-emerald-400 to-teal-500'
                  }`}>
                    {report.status === 'warning' ? (
                      <AlertTriangle className="w-5 h-5 text-white" />
                    ) : (
                      <CheckCircle className="w-5 h-5 text-white" />
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Services quick access */}
        <ServicesGrid />

        {/* Live System Reports */}
        <div className="mt-6">
          <SystemReportsPanel />
        </div>

        {/* Founder-only panels */}
        {user?.email === FOUNDER_EMAIL ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <CompaniesPanel />
            <UsersPanel />
            <div className="lg:col-span-2">
              <MaintenancePanel />
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-xl border-2 text-center mt-6">لا تملك صلاحية الوصول</div>
        )}

        {/* Enhanced RARE Monitor */}
        <motion.div style={{ transformStyle: 'preserve-3d', transform: 'translateZ(10px)' }}>
          <EnhancedRAREMonitor companyId={user?.company_id} />
        </motion.div>

      </div>
    </div>
  );
}