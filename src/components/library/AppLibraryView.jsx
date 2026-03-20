import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, X, Grid, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { useLanguage } from "../hooks/useLanguage";

// مكون داخلي لتأثير الخلفية المتحركة
const AmbientBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
    <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[#5bc0eb]/20 blur-[120px] animate-pulse" />
    <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[#3B7DD8]/20 blur-[120px] animate-pulse delay-1000" />
    <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] rounded-full bg-[#1a4a6e]/30 blur-[100px] animate-spin-slow" />
  </div>
);

export default function AppLibraryView({ apps, onClose, user }) {
  const { isRTL } = useLanguage();
  const [selectedPortfolio, setSelectedPortfolio] = useState(null);
  const [userAccess, setUserAccess] = useState({});

  useEffect(() => {
    determineUserAccess();
  }, [user]);

  const determineUserAccess = () => {
    if (!user) return;
    const SUPER_ADMIN_EMAIL = "algeneral.n.s@gmail.com";
    const isSuperAdmin = user.email === SUPER_ADMIN_EMAIL;
    const departmentRole = user.department_role || "employee";

    const access = {
      "زين": true, "ZIEN": true, "المزيد": true, "More": true,
      "حسابات": false, "Accounting": false,
      "موظفين": false, "Employees": false,
      "إدارة": false, "Management": false,
      "مسؤول": false, "Executive": false,
      "المؤسس": isSuperAdmin, "Founder": isSuperAdmin
    };

    if (isSuperAdmin) Object.keys(access).forEach(key => access[key] = true);
    else if (departmentRole === "executive") {
      ["حسابات", "Accounting", "موظفين", "Employees", "إدارة", "Management", "مسؤول", "Executive"].forEach(k => access[k] = true);
    } else if (departmentRole === "manager") {
      ["حسابات", "Accounting", "موظفين", "Employees", "إدارة", "Management"].forEach(k => access[k] = true);
    } else if (departmentRole === "accountant") {
      ["حسابات", "Accounting"].forEach(k => access[k] = true);
    } else if (departmentRole === "employee") {
      ["موظفين", "Employees"].forEach(k => access[k] = true);
    }
    setUserAccess(access);
  };

  const groupedApps = apps.reduce((acc, app) => {
    if (!acc[app.group]) acc[app.group] = [];
    acc[app.group].push(app);
    return acc;
  }, {});

  const portfolios = Object.entries(groupedApps)
    .filter(([name]) => userAccess[name])
    .map(([name, apps]) => ({ name, apps }));

  // ألوان الزجاج المتوهج لكل قسم - نفس اللون الأساسي مع تمييز بالبوردر فقط
  const getPortfolioStyles = (name) => {
    const baseStyle = "from-[#0d2847]/80 to-[#1a4a6e]/60";
    const borders = {
      "حسابات": "border-[#5bc0eb]/60",
      "Accounting": "border-[#5bc0eb]/60",
      "موظفين": "border-[#7ab8d9]/60",
      "Employees": "border-[#7ab8d9]/60",
      "إدارة": "border-[#3a8cc2]/60",
      "Management": "border-[#3a8cc2]/60",
      "مسؤول": "border-[#5bc0eb]/70",
      "Executive": "border-[#5bc0eb]/70",
      "المؤسس": "border-[#5bc0eb]/80",
      "Founder": "border-[#5bc0eb]/80",
      "زين": "border-[#5bc0eb]/50",
      "ZIEN": "border-[#5bc0eb]/50",
      "المزيد": "border-[#7ab8d9]/40",
      "More": "border-[#7ab8d9]/40",
    };
    return `${baseStyle} ${borders[name] || "border-[#5bc0eb]/40"}`;
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
        {/* الخلفية الضبابية الغامقة */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-xl"
          onClick={onClose}
        />

        {/* الحاوية الزجاجية الرئيسية */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 50 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-full h-full md:w-[95%] md:h-[95%] md:rounded-[3rem] overflow-hidden border-2 border-[#5bc0eb]/30 shadow-[0_0_50px_rgba(91,192,235,0.15)] bg-gradient-to-b from-[#0d2847]/95 to-[#0a1929]/98 backdrop-blur-3xl"
        >
          <AmbientBackground />

          {/* الشريط العلوي الزجاجي */}
          <div className="relative z-20 flex items-center justify-between px-6 py-6 md:px-10 border-b-3 border-[#5bc0eb]/50 bg-gradient-to-r from-[#0d2847]/80 to-[#1a4a6e]/60 backdrop-blur-md shadow-[0_4px_20px_rgba(91,192,235,0.1)]">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1a4a6e]/60 to-[#143c5a]/40 border-2 border-[#5bc0eb]/40 flex items-center justify-center shadow-[0_0_20px_rgba(91,192,235,0.2)]">
                <Grid className="w-6 h-6 text-[#5bc0eb]" />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-black text-white drop-shadow-lg">
                  {isRTL ? 'مكتبة التطبيقات' : 'App Library'}
                </h2>
                <p className="text-[#7ab8d9] text-sm font-medium">
                  {isRTL ? 'عالمك الرقمي في مكان واحد' : 'Your digital world in one place'}
                </p>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-[#0d2847]/60 hover:bg-red-500/20 border-2 border-[#5bc0eb]/40 hover:border-red-500/60 flex items-center justify-center transition-all group shadow-[0_0_15px_rgba(91,192,235,0.15)]"
            >
              <X className="w-5 h-5 text-[#5bc0eb] group-hover:text-red-400" />
            </button>
          </div>

          {/* المحتوى الرئيسي */}
          <div className="relative z-10 p-6 md:p-10 overflow-y-auto h-[calc(100%-100px)] custom-scrollbar">
            <AnimatePresence mode="wait">
              {!selectedPortfolio ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8"
                >
                  {portfolios.map((portfolio, idx) => {
                    const style = getPortfolioStyles(portfolio.name);
                    const previewApps = portfolio.apps.slice(0, 4);

                    return (
                      <motion.div
                        key={portfolio.name}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        whileHover={{ y: -10, scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedPortfolio(portfolio)}
                        className={`group cursor-pointer relative overflow-hidden rounded-[2rem] bg-gradient-to-br ${style} border-2 shadow-[0_20px_50px_rgba(0,0,0,0.4),0_0_30px_rgba(91,192,235,0.1)] hover:shadow-[0_25px_60px_rgba(0,0,0,0.5),0_0_40px_rgba(91,192,235,0.2)] transition-all duration-500`}
                      >
                        {/* تأثير اللمعان */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                        
                        <div className="p-6 md:p-8 relative z-10 h-full flex flex-col">
                          <div className="flex justify-between items-start mb-6">
                            <div className="bg-[#0d2847]/70 backdrop-blur-md rounded-xl px-4 py-2 border-2 border-[#5bc0eb]/50 shadow-[0_0_15px_rgba(91,192,235,0.15)]">
                              <h3 className="text-lg font-bold text-white tracking-wide">
                                {portfolio.name}
                              </h3>
                            </div>
                            <span className="w-8 h-8 rounded-full bg-[#0d2847]/70 flex items-center justify-center text-xs text-[#5bc0eb] font-bold border-2 border-[#5bc0eb]/50">
                              {portfolio.apps.length}
                            </span>
                          </div>

                          {/* معاينة الأيقونات - 3D Glass Style */}
                          <div className="grid grid-cols-3 gap-2 mb-4 flex-1">
                            {portfolio.apps.slice(0, 6).map((app, i) => {
                              const AppIcon = app.icon;
                              return (
                                <div key={i} className="flex flex-col items-center justify-center gap-1 p-1">
                                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${app.color} flex items-center justify-center shadow-[0_3px_10px_rgba(0,0,0,0.3)] group-hover:scale-105 transition-transform`}>
                                    <AppIcon className="w-4 h-4 text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.4)]" />
                                  </div>
                                  <span className="text-[7px] text-white/60 text-center leading-tight line-clamp-1">{app.name}</span>
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex items-center justify-end gap-2 text-white/50 text-sm font-medium group-hover:text-white group-hover:translate-x-2 transition-all">
                            <span>{isRTL ? 'فتح المجموعة' : 'Open Collection'}</span>
                            <ChevronRight className={`w-4 h-4 ${!isRTL && 'rotate-180'}`} />
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 50 }}
                  className="h-full"
                >
                  {/* زر الرجوع والهيدر الداخلي */}
                  <div className="flex items-center gap-4 mb-10">
                    <button
                      onClick={() => setSelectedPortfolio(null)}
                      className="w-12 h-12 rounded-xl bg-[#0d2847]/70 hover:bg-[#1a4a6e]/60 border-2 border-[#5bc0eb]/50 hover:border-[#5bc0eb]/70 flex items-center justify-center text-[#5bc0eb] transition-all hover:scale-105 shadow-[0_0_15px_rgba(91,192,235,0.15)]"
                    >
                      <ChevronRight className={`w-6 h-6 ${isRTL ? '' : 'rotate-180'}`} />
                    </button>
                    <div>
                      <h2 className="text-3xl font-black text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
                        {selectedPortfolio.name}
                      </h2>
                      <div className="flex items-center gap-2 text-cyan-300 text-sm mt-1">
                        <Sparkles className="w-3 h-3" />
                        <span>{selectedPortfolio.apps.length} {isRTL ? 'خدمة متوفرة' : 'Apps Available'}</span>
                      </div>
                    </div>
                  </div>

                  {/* شبكة التطبيقات الداخلية - Crystal Icons */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-4">
                    {selectedPortfolio.apps.map((app, i) => {
                      const AppIcon = app.icon;
                      return (
                        <motion.div
                          key={app.page}
                          initial={{ opacity: 0, scale: 0.8, y: 20 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                        >
                          <Link
                            to={createPageUrl(app.page)}
                            onClick={onClose}
                            className="block group relative"
                          >
                            <div className="w-20 h-24 md:w-24 md:h-28 rounded-xl bg-gradient-to-br from-[#0d2847]/80 to-[#1a4a6e]/60 backdrop-blur-md border-2 border-[#5bc0eb]/30 shadow-[0_10px_30px_rgba(0,0,0,0.4)] group-hover:shadow-[0_15px_40px_rgba(0,0,0,0.5),0_0_20px_rgba(91,192,235,0.15)] group-hover:-translate-y-2 group-hover:border-[#5bc0eb]/60 transition-all duration-300 flex flex-col items-center justify-center p-2 relative overflow-hidden">

                              {/* الأيقونة */}
                              <div className={`relative z-10 w-10 h-10 md:w-12 md:h-12 rounded-lg bg-gradient-to-br ${app.color} flex items-center justify-center shadow-[0_4px_15px_rgba(0,0,0,0.3)] group-hover:scale-110 transition-transform duration-300`}>
                                <AppIcon className="w-5 h-5 md:w-6 md:h-6 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]" />
                              </div>

                              {/* الاسم */}
                              <span className="relative z-10 mt-2 text-[10px] md:text-xs font-bold text-white/90 text-center leading-tight line-clamp-2 group-hover:text-[#5bc0eb] transition-all">
                                {app.name}
                              </span>
                            </div>
                          </Link>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}