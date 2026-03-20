import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Trophy, 
  Star, 
  Award, 
  Target, 
  TrendingUp,
  Zap,
  Crown,
  Gift,
  Flame,
  CheckCircle,
  Lock,
  FileText,
  Building2,
  DollarSign,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function GamificationSystem({ user }) {
  const [userStats, setUserStats] = useState({
    level: 1,
    xp: 0,
    nextLevelXp: 100,
    streak: 0,
    achievements: [],
    dailyTasks: []
  });
  const [newAchievement, setNewAchievement] = useState(null);

  const { data: invoices } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list(),
    initialData: []
  });

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const { data: payments } = useQuery({
    queryKey: ['payments'],
    queryFn: () => base44.entities.Payment.list(),
    initialData: []
  });

  useEffect(() => {
    calculateUserProgress();
  }, [invoices, companies, payments, user]);

  const achievements = [
    {
      id: "first_invoice",
      title: "فاتورتك الأولى",
      description: "أنشئ أول فاتورة",
      icon: FileText,
      xp: 50,
      condition: () => invoices.length >= 1
    },
    {
      id: "five_invoices",
      title: "محترف الفواتير",
      description: "أنشئ 5 فواتير",
      icon: Award,
      xp: 100,
      condition: () => invoices.length >= 5
    },
    {
      id: "first_company",
      title: "رائد الأعمال",
      description: "سجّل شركتك الأولى",
      icon: Building2,
      xp: 75,
      condition: () => companies.length >= 1
    },
    {
      id: "first_payment",
      title: "أول دفعة",
      description: "سجّل أول دفعة ناجحة",
      icon: DollarSign,
      xp: 50,
      condition: () => payments.filter(p => p.status === "مكتمل").length >= 1
    },
    {
      id: "ten_thousand",
      title: "عشرة آلاف",
      description: "اكسب 10,000 AED إيرادات",
      icon: Trophy,
      xp: 200,
      condition: () => {
        const total = payments
          .filter(p => p.status === "مكتمل")
          .reduce((sum, p) => sum + (p.amount || 0), 0);
        return total >= 10000;
      }
    },
    {
      id: "perfect_week",
      title: "أسبوع مثالي",
      description: "استخدم المنصة 7 أيام متتالية",
      icon: Flame,
      xp: 150,
      condition: () => userStats.streak >= 7
    },
    {
      id: "ai_master",
      title: "خبير AI",
      description: "استخدم RARE AI 10 مرات",
      icon: Sparkles,
      xp: 100,
      condition: () => false
    },
    {
      id: "speed_demon",
      title: "سرعة البرق",
      description: "أنشئ 3 فواتير في يوم واحد",
      icon: Zap,
      xp: 100,
      condition: () => {
        const today = new Date().toDateString();
        return invoices.filter(inv => 
          new Date(inv.created_date).toDateString() === today
        ).length >= 3;
      }
    }
  ];

  const dailyTasks = [
    {
      id: "login",
      title: "سجّل دخول يومي",
      xp: 10,
      completed: true
    },
    {
      id: "create_invoice",
      title: "أنشئ فاتورة جديدة",
      xp: 25,
      completed: invoices.length > 0
    },
    {
      id: "check_payments",
      title: "راجع المدفوعات",
      xp: 15,
      completed: false
    },
    {
      id: "talk_to_rare",
      title: "تحدث مع RARE",
      xp: 20,
      completed: false
    }
  ];

  const calculateUserProgress = () => {
    let totalXp = 0;
    const earnedAchievements = [];

    achievements.forEach(achievement => {
      if (achievement.condition()) {
        earnedAchievements.push(achievement);
        totalXp += achievement.xp;
      }
    });

    const level = Math.floor(totalXp / 100) + 1;
    const currentLevelXp = totalXp % 100;
    const nextLevelXp = 100;

    const lastVisit = localStorage.getItem('last_visit');
    const today = new Date().toDateString();
    let streak = parseInt(localStorage.getItem('streak') || '0');

    if (lastVisit !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      if (lastVisit === yesterday) {
        streak += 1;
      } else if (lastVisit !== today) {
        streak = 1;
      }
      localStorage.setItem('last_visit', today);
      localStorage.setItem('streak', streak.toString());
    }

    setUserStats({
      level,
      xp: currentLevelXp,
      nextLevelXp,
      streak,
      achievements: earnedAchievements,
      dailyTasks,
      totalXp
    });

    const lastShownAchievements = JSON.parse(localStorage.getItem('shown_achievements') || '[]');
    const newAchievements = earnedAchievements.filter(
      a => !lastShownAchievements.includes(a.id)
    );

    if (newAchievements.length > 0) {
      setNewAchievement(newAchievements[0]);
      localStorage.setItem('shown_achievements', JSON.stringify([
        ...lastShownAchievements,
        ...newAchievements.map(a => a.id)
      ]));
      setTimeout(() => setNewAchievement(null), 5000);
    }
  };

  return (
    <>
      <AnimatePresence>
        {newAchievement && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.9 }}
            className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full mx-4"
          >
            <Card className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white border-2 border-white/30 shadow-[0_8px_30px_rgba(0,0,0,0.2)]">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center">
                    <newAchievement.icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold opacity-90">🎉 إنجاز جديد!</p>
                    <h4 className="text-xl font-bold">{newAchievement.title}</h4>
                    <p className="text-sm opacity-90">{newAchievement.description}</p>
                    <Badge className="bg-white/30 text-white mt-2 shadow-sm">
                      +{newAchievement.xp} XP
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Card className="border-2 border-slate-200 bg-white shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <Trophy className="w-6 h-6 text-[#00B4D8]" />
            إنجازاتك ومستواك
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Level & XP */}
          <div className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] rounded-lg p-6 text-white shadow-[0_2px_12px_rgba(0,0,0,0.15)]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm opacity-90">المستوى</p>
                <div className="flex items-center gap-2">
                  <h2 className="text-4xl font-bold">{userStats.level}</h2>
                  <Crown className="w-8 h-8 text-yellow-300" />
                </div>
              </div>
              <div className="text-left">
                <p className="text-sm opacity-90">النقاط الكلية</p>
                <p className="text-2xl font-bold">{userStats.totalXp} XP</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{userStats.xp} XP</span>
                <span>{userStats.nextLevelXp} XP</span>
              </div>
              <Progress 
                value={(userStats.xp / userStats.nextLevelXp) * 100} 
                className="h-3 bg-white/20"
              />
              <p className="text-xs text-center opacity-80">
                {userStats.nextLevelXp - userStats.xp} XP للمستوى التالي
              </p>
            </div>
          </div>

          {/* Streak */}
          <div className="flex items-center justify-between p-4 bg-cyan-50 rounded-lg border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-full flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
                <Flame className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-bold text-gray-900">سلسلة النشاط</p>
                <p className="text-sm text-gray-600">استمر في الزخم!</p>
              </div>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-[#00B4D8]">{userStats.streak}</p>
              <p className="text-xs text-gray-600">يوم</p>
            </div>
          </div>

          {/* Daily Tasks */}
          <div>
            <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Target className="w-5 h-5 text-[#00B4D8]" />
              المهام اليومية
            </h4>
            <div className="space-y-2">
              {dailyTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    task.completed
                      ? "bg-green-50 border-green-300"
                      : "bg-white border-slate-200 hover:border-[#00B4D8]/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {task.completed ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <div className="w-5 h-5 border-2 border-gray-300 rounded-full"></div>
                      )}
                      <div>
                        <p className={`text-sm font-semibold ${task.completed ? 'text-green-900' : 'text-gray-900'}`}>
                          {task.title}
                        </p>
                      </div>
                    </div>
                    <Badge className={task.completed ? "bg-green-600 text-white shadow-sm" : "bg-gray-200 text-gray-700"}>
                      +{task.xp} XP
                    </Badge>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Achievements */}
          <div>
            <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-[#00B4D8]" />
              الإنجازات ({userStats.achievements.length}/{achievements.length})
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {achievements.map((achievement, index) => {
                const Icon = achievement.icon;
                const isUnlocked = userStats.achievements.some(a => a.id === achievement.id);
                
                return (
                  <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className={`p-4 rounded-lg border-2 text-center transition-all shadow-sm ${
                      isUnlocked
                        ? "bg-gradient-to-br from-[#00B4D8] to-[#0077B6] text-white border-white/30 shadow-[0_2px_12px_rgba(0,0,0,0.15)]"
                        : "bg-gray-50 border-gray-200 opacity-60"
                    }`}
                    title={achievement.description}
                  >
                    <div className="relative">
                      {isUnlocked ? (
                        <Icon className="w-8 h-8 mx-auto mb-2 text-white" />
                      ) : (
                        <>
                          <Icon className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                          <Lock className="w-4 h-4 absolute top-0 right-1/2 transform translate-x-1/2 text-gray-400" />
                        </>
                      )}
                    </div>
                    <p className={`text-xs font-bold ${isUnlocked ? 'text-white' : 'text-gray-600'}`}>
                      {achievement.title}
                    </p>
                    {isUnlocked && (
                      <Badge className="bg-white/30 text-white text-xs mt-1">
                        +{achievement.xp} XP
                      </Badge>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Leaderboard Preview */}
          <div className="bg-cyan-50 rounded-lg p-4 border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-bold text-gray-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#00B4D8]" />
                ترتيبك
              </h4>
              <Badge className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white shadow-sm">
                #12 عالمياً
              </Badge>
            </div>
            <p className="text-sm text-gray-700">
              🏆 أنت في المرتبة الـ 12 من بين 847 مستخدم نشط!
            </p>
            <div className="flex items-center gap-2 mt-2">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <Star className="w-4 h-4 text-gray-300" />
              <Star className="w-4 h-4 text-gray-300" />
            </div>
          </div>

          {/* Rewards Info */}
          <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg p-4 border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <Gift className="w-6 h-6 text-[#00B4D8]" />
              <h4 className="font-bold text-gray-900">المكافآت القادمة</h4>
            </div>
            <ul className="space-y-1 text-sm text-gray-700">
              <li>🎁 المستوى 5: خصم 10% على الاشتراك الشهري</li>
              <li>🎁 المستوى 10: شهر مجاني من خطة Business</li>
              <li>🎁 المستوى 20: ترقية مجانية لـ Pro لمدة 3 أشهر</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </>
  );
}