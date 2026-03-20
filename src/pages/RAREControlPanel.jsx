import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bot, Shield, Activity, Building2, Zap, Lock, MessageSquare } from "lucide-react";
import { motion } from "framer-motion";
import SecurityDashboard from "../components/rare/SecurityDashboard";
import SystemHealthMonitor from "../components/rare/SystemHealthMonitor";
import CompanyAnalyzer from "../components/rare/CompanyAnalyzer";
import AutomationEngine from "../components/rare/AutomationEngine";
import AdminCommandCenter from "../components/dashboard/AdminCommandCenter";

export default function RAREControlPanel() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("command");

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      if (userData.role !== 'admin') {
        alert("غير مصرح لك بالوصول إلى لوحة تحكم RARE");
        window.location.href = "/";
        return;
      }
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
      window.location.href = "/";
    }
  };

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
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

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
    initialData: []
  });

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <Lock className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">غير مصرح</h2>
            <p className="text-gray-600">لوحة تحكم RARE متاحة فقط لمدراء النظام</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-500 via-violet-500 to-indigo-500 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
            <Bot className="w-10 h-10 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
              مركز التحكم RARE
            </h1>
            <p className="text-lg text-white/90">
              لوحة تحكم شاملة لإدارة النظام الذكي والأمان والأتمتة
            </p>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-2xl">
        <CardContent className="p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-2 md:grid-cols-6 w-full h-auto p-2 gap-1">
              <TabsTrigger value="command" className="flex items-center gap-2 py-3">
                <Shield className="w-5 h-5" />
                <span className="hidden md:inline">مركز القيادة</span>
              </TabsTrigger>
              <TabsTrigger value="security" className="flex items-center gap-2 py-3">
                <Shield className="w-5 h-5" />
                <span className="hidden md:inline">الأمان</span>
              </TabsTrigger>
              <TabsTrigger value="system" className="flex items-center gap-2 py-3">
                <Activity className="w-5 h-5" />
                <span className="hidden md:inline">النظام</span>
              </TabsTrigger>
              <TabsTrigger value="companies" className="flex items-center gap-2 py-3">
                <Building2 className="w-5 h-5" />
                <span className="hidden md:inline">الشركات</span>
              </TabsTrigger>
              <TabsTrigger value="automation" className="flex items-center gap-2 py-3">
                <Zap className="w-5 h-5" />
                <span className="hidden md:inline">الأتمتة</span>
              </TabsTrigger>
              <TabsTrigger value="chat" className="flex items-center gap-2 py-3">
                <MessageSquare className="w-5 h-5" />
                <span className="hidden md:inline">محادثة</span>
              </TabsTrigger>
            </TabsList>

            {/* Admin Command Center */}
            <TabsContent value="command" className="mt-6">
              <AdminCommandCenter user={user} />
            </TabsContent>

            {/* Security Dashboard */}
            <TabsContent value="security" className="mt-6">
              <SecurityDashboard companies={companies} users={users} />
            </TabsContent>

            {/* System Health */}
            <TabsContent value="system" className="mt-6">
              <SystemHealthMonitor invoices={invoices} companies={companies} users={users} />
            </TabsContent>

            {/* Company Analysis */}
            <TabsContent value="companies" className="mt-6">
              <CompanyAnalyzer companies={companies} invoices={invoices} payments={payments} />
            </TabsContent>

            {/* Automation Engine */}
            <TabsContent value="automation" className="mt-6">
              <AutomationEngine />
            </TabsContent>

            {/* Chat Interface */}
            <TabsContent value="chat" className="mt-6">
              <Card>
                <CardContent className="p-10 text-center">
                  <MessageSquare className="w-16 h-16 text-purple-300 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">المحادثة</h3>
                  <p className="text-gray-600 mb-4">
                    استخدم صفحة "RARE المساعد" الرئيسية للمحادثة مع النظام الذكي
                  </p>
                  <Button
                    onClick={() => window.location.href = "/?page=AIAssistant"}
                    className="bg-gradient-to-r from-purple-500 to-indigo-600"
                  >
                    <MessageSquare className="w-4 h-4 ml-1" />
                    افتح المحادثة
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}