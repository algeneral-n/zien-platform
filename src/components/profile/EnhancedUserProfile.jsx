import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Award,
  Target,
  TrendingUp,
  Star,
  Zap,
  Trophy,
  Crown,
  Gift,
  Calendar,
  Clock,
  Activity
} from "lucide-react";
import { motion } from "framer-motion";

/**
 * Enhanced User Profile Component
 * Adds gamification, achievements, and advanced profile features
 */

export default function EnhancedUserProfile({ user, stats }) {
  const [profileCompletion, setProfileCompletion] = useState(0);

  React.useEffect(() => {
    calculateProfileCompletion();
  }, [user]);

  const calculateProfileCompletion = () => {
    const fields = [
      user?.full_name,
      user?.email,
      user?.phone,
      user?.bio,
      user?.avatar
    ];
    
    const completed = fields.filter(Boolean).length;
    const percentage = (completed / fields.length) * 100;
    setProfileCompletion(percentage);
  };

  const achievements = [
    {
      id: "first_invoice",
      name: "أول فاتورة",
      description: "قم بإنشاء أول فاتورة لك",
      icon: Trophy,
      unlocked: stats?.invoices > 0,
      progress: Math.min((stats?.invoices / 1) * 100, 100)
    },
    {
      id: "invoice_master",
      name: "خبير الفواتير",
      description: "أنشئ 10 فواتير",
      icon: Crown,
      unlocked: stats?.invoices >= 10,
      progress: Math.min((stats?.invoices / 10) * 100, 100)
    },
    {
      id: "contract_creator",
      name: "صانع العقود",
      description: "أنشئ 5 عقود",
      icon: Award,
      unlocked: stats?.contracts >= 5,
      progress: Math.min((stats?.contracts / 5) * 100, 100)
    },
    {
      id: "revenue_milestone",
      name: "رائد الأعمال",
      description: "حقق 100,000 درهم إيرادات",
      icon: Star,
      unlocked: stats?.revenue >= 100000,
      progress: Math.min((stats?.revenue / 100000) * 100, 100)
    },
    {
      id: "early_adopter",
      name: "المستخدم المبكر",
      description: "انضم في الأسابيع الأولى",
      icon: Zap,
      unlocked: true,
      progress: 100
    }
  ];

  const unlockedAchievements = achievements.filter(a => a.unlocked);
  const totalAchievements = achievements.length;
  const achievementProgress = (unlockedAchievements.length / totalAchievements) * 100;

  return (
    <div className="space-y-6">
      {/* Profile Completion */}
      <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-600" />
              اكتمال الملف الشخصي
            </span>
            <Badge className="bg-blue-600 text-white">
              {Math.round(profileCompletion)}%
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={profileCompletion} className="h-3" />
          {profileCompletion < 100 && (
            <p className="text-sm text-gray-600 mt-3">
              💡 أكمل ملفك الشخصي للحصول على تجربة أفضل
            </p>
          )}
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-purple-600" />
              الإنجازات
            </span>
            <Badge className="bg-purple-600 text-white">
              {unlockedAchievements.length} / {totalAchievements}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>التقدم الإجمالي</span>
              <span>{Math.round(achievementProgress)}%</span>
            </div>
            <Progress value={achievementProgress} className="h-2" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {achievements.map((achievement, index) => {
              const Icon = achievement.icon;
              
              return (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    achievement.unlocked
                      ? 'border-purple-300 bg-white shadow-lg'
                      : 'border-gray-200 bg-gray-50 opacity-60'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      achievement.unlocked
                        ? 'bg-gradient-to-br from-purple-500 to-pink-600'
                        : 'bg-gray-300'
                    }`}>
                      <Icon className={`w-6 h-6 ${achievement.unlocked ? 'text-white' : 'text-gray-500'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-gray-900">{achievement.name}</h4>
                        {achievement.unlocked && (
                          <Badge className="bg-green-600 text-white text-xs">
                            ✓ مُحقق
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 mb-2">{achievement.description}</p>
                      {!achievement.unlocked && (
                        <Progress value={achievement.progress} className="h-1" />
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Level & XP System */}
      <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-red-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-orange-600" />
            المستوى والخبرة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center">
              <span className="text-3xl font-bold text-white">
                {Math.floor((stats?.invoices || 0) / 5) + 1}
              </span>
            </div>
            <div className="flex-1">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>المستوى {Math.floor((stats?.invoices || 0) / 5) + 1}</span>
                <span>المستوى {Math.floor((stats?.invoices || 0) / 5) + 2}</span>
              </div>
              <Progress value={((stats?.invoices || 0) % 5) * 20} className="h-3" />
              <p className="text-xs text-gray-600 mt-2">
                {5 - ((stats?.invoices || 0) % 5)} فواتير للمستوى التالي
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="text-center p-3 bg-white rounded-lg">
              <Activity className="w-5 h-5 text-orange-600 mx-auto mb-1" />
              <p className="text-2xl font-bold text-orange-600">{stats?.activities || 0}</p>
              <p className="text-xs text-gray-600">نشاط</p>
            </div>
            <div className="text-center p-3 bg-white rounded-lg">
              <Zap className="w-5 h-5 text-yellow-600 mx-auto mb-1" />
              <p className="text-2xl font-bold text-yellow-600">{(stats?.invoices || 0) * 10}</p>
              <p className="text-xs text-gray-600">نقاط خبرة</p>
            </div>
            <div className="text-center p-3 bg-white rounded-lg">
              <Trophy className="w-5 h-5 text-purple-600 mx-auto mb-1" />
              <p className="text-2xl font-bold text-purple-600">{unlockedAchievements.length}</p>
              <p className="text-xs text-gray-600">إنجاز</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Rewards */}
      <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-green-600" />
            المكافآت القادمة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { level: 5, reward: "شارة ذهبية", icon: Crown },
              { level: 10, reward: "خصم 20% على الاشتراك", icon: Star },
              { level: 15, reward: "وصول مبكر للميزات الجديدة", icon: Zap }
            ].map((reward) => {
              const Icon = reward.icon;
              const currentLevel = Math.floor((stats?.invoices || 0) / 5) + 1;
              const locked = currentLevel < reward.level;
              
              return (
                <div
                  key={reward.level}
                  className={`flex items-center gap-3 p-3 rounded-lg ${
                    locked ? 'bg-gray-100' : 'bg-white border-2 border-green-300'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    locked ? 'bg-gray-300' : 'bg-gradient-to-br from-green-500 to-emerald-600'
                  }`}>
                    <Icon className={`w-5 h-5 ${locked ? 'text-gray-500' : 'text-white'}`} />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">مستوى {reward.level}</p>
                    <p className="text-sm text-gray-600">{reward.reward}</p>
                  </div>
                  {locked && (
                    <Badge variant="outline">
                      مقفل
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}