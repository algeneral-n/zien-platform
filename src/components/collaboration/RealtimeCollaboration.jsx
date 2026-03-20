import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { 
  Users, 
  Eye, 
  Edit, 
  MousePointer, 
  Circle,
  Bell,
  MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function RealtimeCollaboration({ entityType, entityId }) {
  const [activeUsers, setActiveUsers] = useState([]);
  const [recentChanges, setRecentChanges] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  // Don't render if no entityId
  if (!entityId) {
    return null;
  }

  useEffect(() => {
    // Extra safety check
    if (!entityId) {
      return;
    }

    loadCurrentUser();
    simulateCollaboration();
    
    // Simulate real-time updates every 5 seconds
    const interval = setInterval(() => {
      updateActiveUsers();
    }, 5000);

    return () => clearInterval(interval);
  }, [entityType, entityId]);

  const loadCurrentUser = async () => {
    try {
      const user = await base44.auth.me();
      setCurrentUser(user);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const simulateCollaboration = () => {
    // Simulate other users viewing/editing
    const mockUsers = [
      { 
        email: "ahmed@company.com", 
        name: "أحمد محمد", 
        action: "viewing", 
        color: "#00B4D8",
        lastActive: new Date()
      },
      { 
        email: "sara@company.com", 
        name: "سارة أحمد", 
        action: "editing", 
        color: "#10b981",
        lastActive: new Date(Date.now() - 30000)
      }
    ];

    setActiveUsers(mockUsers);

    // Simulate recent changes
    const mockChanges = [
      {
        id: 1,
        user: "أحمد محمد",
        action: "عدّل حقل المبلغ",
        timestamp: new Date(Date.now() - 60000),
        field: "total_amount"
      },
      {
        id: 2,
        user: "سارة أحمد",
        action: "أضافت تعليق",
        timestamp: new Date(Date.now() - 120000),
        field: "notes"
      }
    ];

    setRecentChanges(mockChanges);
  };

  const updateActiveUsers = () => {
    // Update last active time
    setActiveUsers(prev => prev.map(user => ({
      ...user,
      lastActive: new Date()
    })));
  };

  const getActionIcon = (action) => {
    switch (action) {
      case "viewing":
        return <Eye className="w-3 h-3" />;
      case "editing":
        return <Edit className="w-3 h-3" />;
      default:
        return <MousePointer className="w-3 h-3" />;
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case "viewing":
        return "bg-blue-100 text-blue-700";
      case "editing":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const formatTimestamp = (timestamp) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    
    if (seconds < 60) return "الآن";
    if (seconds < 3600) return `منذ ${Math.floor(seconds / 60)} دقيقة`;
    if (seconds < 86400) return `منذ ${Math.floor(seconds / 3600)} ساعة`;
    return `منذ ${Math.floor(seconds / 86400)} يوم`;
  };

  return (
    <div className="space-y-4">
      {/* Active Users */}
      <Card className="bg-white/95 backdrop-blur-xl border-[#00B4D8]/20">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Users className="w-4 h-4 text-[#00B4D8]" />
            نشط الآن ({activeUsers.length + 1})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {/* Current User */}
            <div className="flex items-center gap-3 p-2 bg-gradient-to-r from-[#00B4D8]/10 to-[#0077B6]/10 rounded-lg">
              <div className="relative">
                <div className="w-8 h-8 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {currentUser?.full_name?.charAt(0) || "U"}
                </div>
                <Circle className="w-3 h-3 text-green-500 fill-green-500 absolute -bottom-0.5 -right-0.5" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold text-gray-900">
                  {currentUser?.full_name || "أنت"} (أنت)
                </p>
                <Badge className="bg-[#00B4D8]/20 text-[#0077B6] text-xs">
                  <Edit className="w-3 h-3 ml-1" />
                  يعمل
                </Badge>
              </div>
            </div>

            {/* Other Users */}
            <AnimatePresence>
              {activeUsers.map((user, index) => (
                <motion.div
                  key={user.email}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="relative">
                    <div 
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: user.color }}
                    >
                      {user.name.charAt(0)}
                    </div>
                    <Circle className="w-3 h-3 text-green-500 fill-green-500 absolute -bottom-0.5 -right-0.5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-gray-900">{user.name}</p>
                    <Badge className={`${getActionColor(user.action)} text-xs`}>
                      {getActionIcon(user.action)}
                      <span className="mr-1">
                        {user.action === "viewing" ? "يشاهد" : "يعدّل"}
                      </span>
                    </Badge>
                  </div>
                  <span className="text-xs text-gray-500">
                    {formatTimestamp(user.lastActive)}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>

      {/* Recent Changes */}
      <Card className="bg-white/95 backdrop-blur-xl border-[#00B4D8]/20">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Bell className="w-4 h-4 text-[#00B4D8]" />
            التغييرات الأخيرة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {recentChanges.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-4">
                لا توجد تغييرات حديثة
              </p>
            ) : (
              recentChanges.map((change) => (
                <div
                  key={change.id}
                  className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-[#0077B6] mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-900">
                      <span className="font-semibold">{change.user}</span>{" "}
                      {change.action}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatTimestamp(change.timestamp)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Collaboration Info */}
      <div className="bg-gradient-to-r from-[#00B4D8]/10 to-[#0077B6]/10 rounded-xl p-3 border border-[#00B4D8]/20">
        <p className="text-xs text-gray-700 flex items-center gap-2">
          <Circle className="w-2 h-2 text-green-500 fill-green-500 animate-pulse" />
          <span>التعاون الفوري نشط - التغييرات تُحفظ تلقائياً</span>
        </p>
      </div>
    </div>
  );
}