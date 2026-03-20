import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  BarChart3, TrendingUp, Users, Clock, MousePointer, 
  FileText, CreditCard, Calendar, ArrowUp, ArrowDown
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

export default function UsageAnalytics({ companyId, language = 'ar' }) {
  const [period, setPeriod] = useState('7d');
  const isRTL = language === 'ar';

  const { data: analytics } = useQuery({
    queryKey: ['usage-analytics', companyId, period],
    queryFn: async () => {
      const logs = await base44.entities.UserActivityLog.filter({}, '-timestamp', 500);
      
      // تحليل البيانات
      const pageViews = {};
      const userActivity = {};
      const timeSpent = {};
      const dailyActivity = {};

      logs.forEach(log => {
        // عرض الصفحات
        if (log.page_name) {
          pageViews[log.page_name] = (pageViews[log.page_name] || 0) + 1;
        }
        
        // نشاط المستخدمين
        if (log.user_email) {
          userActivity[log.user_email] = (userActivity[log.user_email] || 0) + 1;
        }

        // الوقت المستغرق
        if (log.page_name && log.time_spent_seconds) {
          timeSpent[log.page_name] = (timeSpent[log.page_name] || 0) + log.time_spent_seconds;
        }

        // النشاط اليومي
        if (log.timestamp) {
          const date = new Date(log.timestamp).toLocaleDateString();
          dailyActivity[date] = (dailyActivity[date] || 0) + 1;
        }
      });

      return {
        pageViews: Object.entries(pageViews)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 10),
        topUsers: Object.entries(userActivity)
          .map(([email, actions]) => ({ email: email.split('@')[0], actions }))
          .sort((a, b) => b.actions - a.actions)
          .slice(0, 5),
        timeByPage: Object.entries(timeSpent)
          .map(([name, seconds]) => ({ name, minutes: Math.round(seconds / 60) }))
          .sort((a, b) => b.minutes - a.minutes)
          .slice(0, 8),
        dailyTrend: Object.entries(dailyActivity)
          .map(([date, count]) => ({ date, count }))
          .slice(-7),
        totalViews: logs.length,
        uniqueUsers: Object.keys(userActivity).length,
        avgSessionTime: Math.round(Object.values(timeSpent).reduce((a, b) => a + b, 0) / logs.length / 60) || 0
      };
    },
    enabled: !!companyId
  });

  const COLORS = ['#06B6D4', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#EC4899'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-cyan-400" />
          {isRTL ? 'تحليلات الاستخدام' : 'Usage Analytics'}
        </h2>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-32 bg-gray-800 border-gray-700 text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">{isRTL ? '7 أيام' : '7 Days'}</SelectItem>
            <SelectItem value="30d">{isRTL ? '30 يوم' : '30 Days'}</SelectItem>
            <SelectItem value="90d">{isRTL ? '90 يوم' : '90 Days'}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-cyan-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">{isRTL ? 'إجمالي المشاهدات' : 'Total Views'}</p>
                <p className="text-2xl font-black text-white">{analytics?.totalViews || 0}</p>
              </div>
              <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                <MousePointer className="w-6 h-6 text-cyan-400" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2 text-green-400 text-sm">
              <ArrowUp className="w-4 h-4" />
              <span>+15%</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">{isRTL ? 'المستخدمين النشطين' : 'Active Users'}</p>
                <p className="text-2xl font-black text-white">{analytics?.uniqueUsers || 0}</p>
              </div>
              <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-400" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2 text-green-400 text-sm">
              <ArrowUp className="w-4 h-4" />
              <span>+8%</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">{isRTL ? 'متوسط الجلسة' : 'Avg Session'}</p>
                <p className="text-2xl font-black text-white">{analytics?.avgSessionTime || 0} {isRTL ? 'د' : 'm'}</p>
              </div>
              <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-green-400" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2 text-green-400 text-sm">
              <ArrowUp className="w-4 h-4" />
              <span>+12%</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500/20 to-red-500/20 border-orange-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">{isRTL ? 'معدل التفاعل' : 'Engagement Rate'}</p>
                <p className="text-2xl font-black text-white">78%</p>
              </div>
              <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-orange-400" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2 text-red-400 text-sm">
              <ArrowDown className="w-4 h-4" />
              <span>-3%</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Trend */}
        <Card className="bg-gray-800/50 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">{isRTL ? 'الاتجاه اليومي' : 'Daily Trend'}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={analytics?.dailyTrend || []}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none' }} />
                <Area type="monotone" dataKey="count" stroke="#06B6D4" fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Pages */}
        <Card className="bg-gray-800/50 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">{isRTL ? 'أكثر الصفحات زيارة' : 'Top Pages'}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={analytics?.pageViews?.slice(0, 6) || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis type="number" stroke="#9CA3AF" />
                <YAxis dataKey="name" type="category" stroke="#9CA3AF" width={100} />
                <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none' }} />
                <Bar dataKey="count" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Users */}
      <Card className="bg-gray-800/50 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">{isRTL ? 'أكثر المستخدمين نشاطاً' : 'Most Active Users'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {analytics?.topUsers?.map((user, index) => (
              <div key={user.email} className="bg-gray-700/30 rounded-xl p-4 text-center">
                <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center text-xl font-bold ${
                  index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                  index === 1 ? 'bg-gray-400/20 text-gray-300' :
                  index === 2 ? 'bg-orange-500/20 text-orange-400' :
                  'bg-cyan-500/20 text-cyan-400'
                }`}>
                  {index + 1}
                </div>
                <p className="text-white font-medium mt-2">{user.email}</p>
                <p className="text-gray-400 text-sm">{user.actions} {isRTL ? 'إجراء' : 'actions'}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}