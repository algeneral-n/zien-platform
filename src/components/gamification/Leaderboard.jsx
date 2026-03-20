import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Award, Crown, Star } from "lucide-react";
import { motion } from "framer-motion";

export default function Leaderboard({ user }) {
  const [topUsers, setTopUsers] = useState([]);
  const [userRank, setUserRank] = useState(null);

  useEffect(() => {
    loadLeaderboard();
  }, [user]);

  const loadLeaderboard = async () => {
    try {
      const allPoints = await base44.entities.UserPoints.list('-total_points', 10);
      setTopUsers(allPoints);
      
      // Find current user rank
      const rank = allPoints.findIndex(p => p.user_email === user?.email);
      setUserRank(rank >= 0 ? rank + 1 : null);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
    }
  };

  const getRankIcon = (index) => {
    if (index === 0) return <Crown className="w-6 h-6 text-yellow-500" />;
    if (index === 1) return <Medal className="w-6 h-6 text-gray-400" />;
    if (index === 2) return <Award className="w-6 h-6 text-orange-500" />;
    return <Star className="w-5 h-5 text-blue-500" />;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-600" />
          لوحة المتصدرين
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {topUsers.map((userPoint, index) => {
            const isCurrentUser = userPoint.user_email === user?.email;
            return (
              <motion.div
                key={userPoint.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-center gap-4 p-4 rounded-xl border-2 ${
                  isCurrentUser 
                    ? 'bg-blue-50 border-blue-300' 
                    : index < 3 
                    ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-300'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-center justify-center w-10">
                  {getRankIcon(index)}
                </div>
                <div className="flex-1">
                  <p className="font-bold text-gray-900">
                    {userPoint.user_email}
                    {isCurrentUser && <Badge className="mr-2 bg-blue-500">أنت</Badge>}
                  </p>
                  <p className="text-sm text-gray-600">المستوى {userPoint.level}</p>
                </div>
                <div className="text-left">
                  <p className="text-2xl font-bold text-purple-600">{userPoint.total_points}</p>
                  <p className="text-xs text-gray-500">نقطة</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {userRank && userRank > 10 && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200 text-center">
            <p className="text-sm text-gray-700">
              ترتيبك: <span className="font-bold text-blue-600">#{userRank}</span>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}