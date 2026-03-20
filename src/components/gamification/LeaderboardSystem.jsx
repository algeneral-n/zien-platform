import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Trophy, 
  Crown, 
  Medal, 
  Star,
  TrendingUp,
  Award,
  Target,
  Users
} from "lucide-react";
import { motion } from "framer-motion";

export default function LeaderboardSystem({ currentUser }) {
  const [leaderboardData, setLeaderboardData] = useState([]);

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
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

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  useEffect(() => {
    calculateLeaderboard();
  }, [users, invoices, payments, companies]);

  const calculateUserScore = (userEmail) => {
    let score = 0;
    
    const streak = parseInt(localStorage.getItem(`streak_${userEmail}`) || '0');
    score += streak * 10;

    const userInvoices = invoices.filter(inv => inv.created_by === userEmail);
    score += userInvoices.length * 25;

    const userPayments = payments.filter(pay => 
      pay.created_by === userEmail && pay.status === "مكتمل"
    );
    score += userPayments.length * 20;

    const userCompanies = companies.filter(comp => comp.admin_email === userEmail);
    score += userCompanies.length * 75;

    const totalRevenue = userPayments.reduce((sum, pay) => sum + (pay.amount || 0), 0);
    score += Math.floor(totalRevenue / 1000);

    score += calculateAchievements(userInvoices, userPayments, userCompanies) * 50;

    return score;
  };

  const calculateAchievements = (invoices, payments, companies) => {
    let achievements = 0;
    
    if (invoices.length >= 1) achievements++;
    if (invoices.length >= 5) achievements++;
    if (invoices.length >= 10) achievements++;
    if (payments.length >= 1) achievements++;
    if (payments.length >= 5) achievements++;
    if (companies.length >= 1) achievements++;
    
    const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    if (totalRevenue >= 10000) achievements++;
    if (totalRevenue >= 50000) achievements++;

    return achievements;
  };

  const calculateLevel = (score) => {
    return Math.floor(score / 100) + 1;
  };

  const calculateLeaderboard = () => {
    const leaderboard = users.map(user => {
      const score = calculateUserScore(user.email);
      const level = calculateLevel(score);
      const userInvoices = invoices.filter(inv => inv.created_by === user.email);
      const userPayments = payments.filter(pay => pay.created_by === user.email && pay.status === "مكتمل");
      const totalRevenue = userPayments.reduce((sum, pay) => sum + (pay.amount || 0), 0);
      const achievements = calculateAchievements(userInvoices, userPayments, companies.filter(c => c.admin_email === user.email));

      return {
        email: user.email,
        name: user.full_name || user.email,
        score,
        level,
        achievements,
        invoicesCount: userInvoices.length,
        paymentsCount: userPayments.length,
        revenue: totalRevenue,
        avatar: user.full_name?.charAt(0) || "U"
      };
    }).sort((a, b) => b.score - a.score);

    setLeaderboardData(leaderboard);
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Medal className="w-6 h-6 text-amber-600" />;
    return null;
  };

  const getRankBadge = (rank) => {
    if (rank === 1) return "bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-sm";
    if (rank === 2) return "bg-gradient-to-r from-gray-300 to-gray-400 text-gray-900 shadow-sm";
    if (rank === 3) return "bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-sm";
    return "bg-gray-100 text-gray-700";
  };

  const currentUserRank = leaderboardData.findIndex(u => u.email === currentUser?.email) + 1;
  const currentUserData = leaderboardData.find(u => u.email === currentUser?.email);

  return (
    <Card className="border-2 border-slate-200 bg-white shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <Trophy className="w-6 h-6 text-[#00B4D8]" />
          لوحة الترتيب
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current User Stats */}
        {currentUserData && (
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] rounded-lg p-6 text-white shadow-[0_2px_12px_rgba(0,0,0,0.15)]"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center text-2xl font-bold">
                  {currentUserData.avatar}
                </div>
                <div>
                  <p className="text-sm opacity-90">ترتيبك</p>
                  <div className="flex items-center gap-2">
                    <h2 className="text-4xl font-bold">#{currentUserRank}</h2>
                    {getRankIcon(currentUserRank)}
                  </div>
                </div>
              </div>
              <div className="text-left">
                <p className="text-sm opacity-90">نقاطك</p>
                <p className="text-3xl font-bold">{currentUserData.score}</p>
                <Badge className="bg-white/30 text-white mt-1">
                  المستوى {currentUserData.level}
                </Badge>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/20">
              <div className="text-center">
                <p className="text-2xl font-bold">{currentUserData.invoicesCount}</p>
                <p className="text-xs opacity-80">فاتورة</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{currentUserData.achievements}</p>
                <p className="text-xs opacity-80">إنجاز</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{(currentUserData.revenue / 1000).toFixed(0)}K</p>
                <p className="text-xs opacity-80">إيرادات</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Top 3 Podium */}
        {leaderboardData.length >= 3 && (
          <div className="flex items-end justify-center gap-4 mb-6">
            {/* 2nd Place */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="flex flex-col items-center"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-gray-300 to-gray-400 rounded-full flex items-center justify-center text-xl font-bold text-gray-900 mb-2 shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
                {leaderboardData[1].avatar}
              </div>
              <div className="w-24 h-20 bg-gradient-to-br from-gray-300 to-gray-400 rounded-t-xl flex flex-col items-center justify-center text-gray-900 shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
                <Medal className="w-6 h-6 mb-1" />
                <p className="text-xs font-bold">2nd</p>
              </div>
              <p className="text-xs font-semibold mt-2 text-center">{leaderboardData[1].name.split(' ')[0]}</p>
              <p className="text-xs text-gray-600">{leaderboardData[1].score} XP</p>
            </motion.div>

            {/* 1st Place */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0 }}
              className="flex flex-col items-center -mt-4"
            >
              <Crown className="w-8 h-8 text-yellow-500 mb-2" />
              <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-2xl font-bold text-white mb-2 shadow-[0_4px_16px_rgba(0,0,0,0.2)] ring-4 ring-yellow-200">
                {leaderboardData[0].avatar}
              </div>
              <div className="w-28 h-28 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-t-xl flex flex-col items-center justify-center text-white shadow-[0_4px_16px_rgba(0,0,0,0.2)]">
                <Trophy className="w-8 h-8 mb-1" />
                <p className="text-sm font-bold">1st</p>
              </div>
              <p className="text-sm font-bold mt-2 text-center">{leaderboardData[0].name.split(' ')[0]}</p>
              <p className="text-xs text-gray-600 font-semibold">{leaderboardData[0].score} XP</p>
            </motion.div>

            {/* 3rd Place */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center text-xl font-bold text-white mb-2 shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
                {leaderboardData[2].avatar}
              </div>
              <div className="w-24 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-t-xl flex flex-col items-center justify-center text-white shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
                <Medal className="w-5 h-5 mb-1" />
                <p className="text-xs font-bold">3rd</p>
              </div>
              <p className="text-xs font-semibold mt-2 text-center">{leaderboardData[2].name.split(' ')[0]}</p>
              <p className="text-xs text-gray-600">{leaderboardData[2].score} XP</p>
            </motion.div>
          </div>
        )}

        {/* Full Leaderboard */}
        <div className="space-y-2">
          <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Users className="w-5 h-5 text-[#00B4D8]" />
            جميع المتنافسين
          </h4>
          
          <div className="max-h-96 overflow-y-auto space-y-2">
            {leaderboardData.map((user, index) => {
              const rank = index + 1;
              const isCurrentUser = user.email === currentUser?.email;
              
              return (
                <motion.div
                  key={user.email}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`p-4 rounded-lg border-2 transition-all shadow-sm ${
                    isCurrentUser
                      ? "bg-gradient-to-r from-cyan-50 to-blue-50 border-[#00B4D8]"
                      : rank <= 3
                      ? "bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200"
                      : "bg-white border-slate-200 hover:border-[#00B4D8]/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <Badge className={`${getRankBadge(rank)} font-bold text-lg w-10 h-10 flex items-center justify-center rounded-full`}>
                        {rank}
                      </Badge>
                      
                      <div className="w-12 h-12 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-full flex items-center justify-center text-white font-bold shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
                        {user.avatar}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-gray-900">{user.name}</p>
                          {rank <= 3 && getRankIcon(rank)}
                          {isCurrentUser && (
                            <Badge className="bg-[#00B4D8] text-white text-xs shadow-sm">أنت</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-1">
                          <p className="text-xs text-gray-600 flex items-center gap-1">
                            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                            {user.score} XP
                          </p>
                          <p className="text-xs text-gray-600">المستوى {user.level}</p>
                          <p className="text-xs text-gray-600">{user.achievements} إنجاز</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-left">
                      <p className="text-sm font-semibold text-[#0077B6]">
                        {(user.revenue / 1000).toFixed(0)}K AED
                      </p>
                      <p className="text-xs text-gray-600">{user.invoicesCount} فاتورة</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-200">
          <div className="text-center p-3 bg-cyan-50 rounded-lg border border-slate-200">
            <Target className="w-6 h-6 text-[#00B4D8] mx-auto mb-1" />
            <p className="text-lg font-bold text-gray-900">{leaderboardData.length}</p>
            <p className="text-xs text-gray-600">متنافس نشط</p>
          </div>
          <div className="text-center p-3 bg-cyan-50 rounded-lg border border-slate-200">
            <TrendingUp className="w-6 h-6 text-[#0077B6] mx-auto mb-1" />
            <p className="text-lg font-bold text-gray-900">
              {leaderboardData.reduce((sum, u) => sum + u.invoicesCount, 0)}
            </p>
            <p className="text-xs text-gray-600">فاتورة كلية</p>
          </div>
          <div className="text-center p-3 bg-cyan-50 rounded-lg border border-slate-200">
            <Award className="w-6 h-6 text-[#00B4D8] mx-auto mb-1" />
            <p className="text-lg font-bold text-gray-900">
              {leaderboardData.reduce((sum, u) => sum + u.achievements, 0)}
            </p>
            <p className="text-xs text-gray-600">إنجاز كلي</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}