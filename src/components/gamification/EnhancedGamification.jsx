import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trophy, Star, Award, Zap, Target, TrendingUp, Gift, Crown } from "lucide-react";
import { motion } from "framer-motion";

export default function EnhancedGamification({ user }) {
  const [userPoints, setUserPoints] = useState(null);
  const [recentAchievements, setRecentAchievements] = useState([]);

  useEffect(() => {
    if (user) loadUserPoints();
  }, [user]);

  const loadUserPoints = async () => {
    try {
      const points = await base44.entities.UserPoints.filter({ user_email: user.email });
      if (points.length > 0) {
        setUserPoints(points[0]);
        setRecentAchievements(points[0].achievements?.slice(-3) || []);
      } else {
        // Create new points record
        const newPoints = await base44.entities.UserPoints.create({
          user_email: user.email,
          total_points: 0,
          level: 1
        });
        setUserPoints(newPoints);
      }
    } catch (error) {
      console.error('Error loading points:', error);
    }
  };

  const awardPoints = async (points, reason) => {
    if (!userPoints) return;
    
    const newTotal = userPoints.total_points + points;
    const newLevel = Math.floor(newTotal / 1000) + 1;
    
    await base44.entities.UserPoints.update(userPoints.id, {
      total_points: newTotal,
      level: newLevel,
      last_activity: new Date().toISOString()
    });
    
    loadUserPoints();
  };

  const badges = [
    { id: "first_task", name: "أول مهمة", icon: Target, color: "blue" },
    { id: "security_hero", name: "بطل الأمن", icon: Trophy, color: "red" },
    { id: "feedback_master", name: "خبير التقييم", icon: Star, color: "yellow" },
    { id: "streak_7", name: "أسبوع نشط", icon: Zap, color: "green" },
    { id: "level_10", name: "مستوى 10", icon: Crown, color: "purple" }
  ];

  const nextLevelPoints = (userPoints?.level || 1) * 1000;
  const progressToNext = ((userPoints?.total_points || 0) % 1000) / 10;

  return (
    <div className="space-y-6">
      {/* User Stats */}
      <Card className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <Trophy className="w-10 h-10" />
              </div>
              <div>
                <CardTitle className="text-2xl">المستوى {userPoints?.level || 1}</CardTitle>
                <p className="text-white/90">{userPoints?.total_points || 0} نقطة</p>
              </div>
            </div>
            <Badge className="bg-white/20 text-white border-white/30 text-lg px-4 py-2">
              🔥 {userPoints?.streak_days || 0} يوم
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>التقدم للمستوى التالي</span>
              <span>{((userPoints?.total_points || 0) % 1000)} / 1000</span>
            </div>
            <Progress value={progressToNext} className="h-3 bg-white/20" />
          </div>
        </CardContent>
      </Card>

      {/* Badges */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-6 h-6 text-purple-600" />
            الشارات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {badges.map((badge) => {
              const Icon = badge.icon;
              const earned = userPoints?.badges?.includes(badge.id);
              return (
                <motion.div
                  key={badge.id}
                  whileHover={{ scale: 1.05 }}
                  className={`p-4 rounded-xl text-center ${
                    earned 
                      ? `bg-${badge.color}-50 border-2 border-${badge.color}-300` 
                      : 'bg-gray-100 opacity-50'
                  }`}
                >
                  <Icon className={`w-10 h-10 mx-auto mb-2 ${
                    earned ? `text-${badge.color}-600` : 'text-gray-400'
                  }`} />
                  <p className="text-xs font-semibold">{badge.name}</p>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Achievements */}
      {recentAchievements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="w-6 h-6 text-yellow-600" />
              إنجازات حديثة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentAchievements.map((achievement, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200"
                >
                  <Gift className="w-8 h-8 text-yellow-600" />
                  <div>
                    <p className="font-semibold text-gray-900">{achievement.name}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(achievement.earned_date).toLocaleDateString('ar-SA')}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Export gamification helper
export const GamificationHelper = {
  awardPoints: async (userEmail, points, reason) => {
    try {
      const userPoints = await base44.entities.UserPoints.filter({ user_email: userEmail });
      if (userPoints.length > 0) {
        const current = userPoints[0];
        const newTotal = current.total_points + points;
        const newLevel = Math.floor(newTotal / 1000) + 1;
        
        await base44.entities.UserPoints.update(current.id, {
          total_points: newTotal,
          level: newLevel,
          last_activity: new Date().toISOString()
        });
      }
    } catch (error) {
      console.log('Failed to award points');
    }
  },
  
  awardBadge: async (userEmail, badgeId) => {
    try {
      const userPoints = await base44.entities.UserPoints.filter({ user_email: userEmail });
      if (userPoints.length > 0) {
        const current = userPoints[0];
        if (!current.badges?.includes(badgeId)) {
          await base44.entities.UserPoints.update(current.id, {
            badges: [...(current.badges || []), badgeId]
          });
        }
      }
    } catch (error) {
      console.log('Failed to award badge');
    }
  }
};