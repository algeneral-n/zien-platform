import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Crown, Shield, Building2, Users, Activity, TrendingUp, 
  AlertTriangle, CheckCircle, Brain, BarChart3, Zap
} from "lucide-react";
import CompanyManagementModule from "./CompanyManagementModule";
import PredictiveAnalyticsEngine from "./PredictiveAnalyticsEngine";
import CustomReportGenerator from "./CustomReportGenerator";

/**
 * لوحة تحكم RARE المدير
 * الصلاحيات الكاملة ماعدا الإجراءات الحساسة (تتطلب موافقة المؤسس)
 */
export default function RAREDirectorDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  // جلب البيانات العامة للمنصة
  const { data: allCompanies = [] } = useQuery({
    queryKey: ['platform-companies'],
    queryFn: () => base44.asServiceRole.entities.Company.list()
  });

  const { data: allUsers = [] } = useQuery({
    queryKey: ['platform-users'],
    queryFn: () => base44.asServiceRole.entities.User.list()
  });

  const { data: pendingApprovals = [] } = useQuery({
    queryKey: ['pending-approvals'],
    queryFn: () => base44.asServiceRole.entities.AdminApproval.filter({ status: "pending" })
  });

  const { data: securityLogs = [] } = useQuery({
    queryKey: ['security-logs'],
    queryFn: () => base44.asServiceRole.entities.RARELog.filter({ 
      log_type: "security_alert" 
    }, '-created_date', 20)
  });

  const activeCompanies = allCompanies.filter(c => c.status === "نشط");
  const paidSubscriptions = allCompanies.filter(c => c.subscription_tier !== "free");
  const totalRevenue = paidSubscriptions.reduce((sum, c) => {
    const prices = { starter: 300, business: 1000, professional: 5000 };
    return sum + (prices[c.subscription_tier] || 0);
  }, 0);

  const criticalAlerts = securityLogs.filter(l => l.severity === "critical" || l.severity === "high");

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
              <Crown className="w-10 h-10" />
              لوحة RARE المدير
            </h1>
            <p className="opacity-90">الصلاحيات الكاملة لإدارة المنصة</p>
          </div>
          <Badge className="bg-white/20 text-white text-lg px-4 py-2">
            <Shield className="w-5 h-5 ml-2" />
            RARE Director
          </Badge>
        </div>
      </div>

      {/* نظرة عامة */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
          <CardContent className="p-6">
            <Building2 className="w-10 h-10 mb-3" />
            <h3 className="text-4xl font-bold">{allCompanies.length}</h3>
            <p className="text-sm opacity-90">إجمالي الشركات</p>
            <p className="text-xs opacity-75 mt-1">نشط: {activeCompanies.length}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
          <CardContent className="p-6">
            <Users className="w-10 h-10 mb-3" />
            <h3 className="text-4xl font-bold">{allUsers.length}</h3>
            <p className="text-sm opacity-90">إجمالي المستخدمين</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
          <CardContent className="p-6">
            <TrendingUp className="w-10 h-10 mb-3" />
            <h3 className="text-4xl font-bold">{totalRevenue.toLocaleString()}</h3>
            <p className="text-sm opacity-90">الإيرادات الشهرية (د.إ)</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
          <CardContent className="p-6">
            <AlertTriangle className="w-10 h-10 mb-3" />
            <h3 className="text-4xl font-bold">{criticalAlerts.length}</h3>
            <p className="text-sm opacity-90">تنبيهات حرجة</p>
            {pendingApprovals.length > 0 && (
              <p className="text-xs opacity-75 mt-1">موافقات معلقة: {pendingApprovals.length}</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* التبويبات */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="companies">إدارة الشركات</TabsTrigger>
          <TabsTrigger value="analytics">التحليلات التنبؤية</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* آخر النشاطات الأمنية */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-6 h-6 text-red-600" />
                🛡️ آخر الأحداث الأمنية
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {securityLogs.slice(0, 5).map(log => {
                const severityColors = {
                  critical: "bg-red-100 text-red-800 border-red-300",
                  high: "bg-orange-100 text-orange-800 border-orange-300",
                  medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
                  low: "bg-blue-100 text-blue-800 border-blue-300",
                  info: "bg-gray-100 text-gray-800 border-gray-300"
                };

                return (
                  <div key={log.id} className={`p-3 rounded-lg border ${severityColors[log.severity]}`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-bold text-sm">{log.title}</p>
                        <p className="text-xs opacity-80 mt-1">{log.description}</p>
                      </div>
                      <Badge className={severityColors[log.severity]}>
                        {log.severity}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* مولد التقارير */}
          <CustomReportGenerator />
        </TabsContent>

        <TabsContent value="companies">
          <CompanyManagementModule />
        </TabsContent>

        <TabsContent value="analytics">
          <PredictiveAnalyticsEngine />
        </TabsContent>
      </Tabs>
    </div>
  );
}