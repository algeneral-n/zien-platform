import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Clock, TrendingUp, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function ConversationStats({ conversationHistory }) {
  const totalConversations = conversationHistory.length;
  const totalMessages = conversationHistory.reduce((sum, conv) => sum + conv.messageCount, 0);
  const avgMessagesPerConv = totalConversations > 0 ? Math.round(totalMessages / totalConversations) : 0;
  
  const recentActivity = conversationHistory
    .filter(conv => {
      const convDate = new Date(conv.timestamp);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return convDate >= weekAgo;
    }).length;

  const stats = [
    {
      title: "إجمالي المحادثات",
      value: totalConversations,
      icon: MessageSquare,
      color: "from-[#00B4D8] to-[#0077B6]"
    },
    {
      title: "إجمالي الرسائل",
      value: totalMessages,
      icon: Zap,
      color: "from-[#0077B6] to-[#03045E]"
    },
    {
      title: "متوسط الرسائل",
      value: avgMessagesPerConv,
      icon: TrendingUp,
      color: "from-[#00B4D8] to-[#0077B6]"
    },
    {
      title: "نشاط الأسبوع",
      value: recentActivity,
      icon: Clock,
      color: "from-[#0077B6] to-[#03045E]"
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="bg-white/95 backdrop-blur-xl border-[#00B4D8]/20 hover:shadow-xl hover:shadow-[#00B4D8]/20 transition-all">
            <CardContent className="p-4">
              <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center mb-3 shadow-lg shadow-[#00B4D8]/30`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-xs text-gray-600 mb-1">{stat.title}</p>
              <p className="text-2xl font-bold text-[#03045E]">{stat.value}</p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}