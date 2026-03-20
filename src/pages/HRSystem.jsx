import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import SubscriptionGuard from "../components/subscription/SubscriptionGuard";
import { useLanguage } from "../components/hooks/useLanguage";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  UserPlus,
  Clock,
  Shield,
  Bot,
  Sparkles,
  FileText,
  Activity,
  Bell,
  Brain,
  Building2,
  Camera,
  Wifi,
  MapPin,
  Video,
  Folder,
  Target
} from "lucide-react";
import { motion } from "framer-motion";
import EmployeeManagement from "../components/hr/EmployeeManagement";
import AttendanceTracker from "../components/hr/AttendanceTracker";
import SalaryManagement from "../components/hr/SalaryManagement";
import LeaveManagement from "../components/hr/LeaveManagement";
import HRAnalytics from "../components/hr/HRAnalytics";
import HRAssistant from "../components/hr/HRAssistant";
import SmartReminders from "../components/hr/SmartReminders";
import DepartmentManagement from "../components/hr/DepartmentManagement";
import FacialAttendance from "../components/hr/FacialAttendance";
import WiFiAttendance from "../components/hr/WiFiAttendance";
import FieldTrackingMap from "../components/hr/FieldTrackingMap";
import VideoMeetingRoom from "../components/hr/VideoMeetingRoom";
import ProjectManagementModule from "../components/hr/ProjectManagementModule";
import EnhancedSalaryManagement from "../components/hr/EnhancedSalaryManagement";
import PerformanceManagementSystem from "../components/hr/PerformanceManagementSystem";
import ProjectTimeTracking from "../components/hr/ProjectTimeTracking";
import RAREHRAnalyzer from "../components/ai/RAREHRAnalyzer";
import CandidateScreening from "../components/hr/CandidateScreening";
import HRAnalyticsDashboard from "../components/hr/HRAnalyticsDashboard";
import EnhancedHRAssistant from "../components/hr/EnhancedHRAssistant";
import PerformanceManagement from "../components/hr/PerformanceManagement";
import TrainingTracking from "../components/hr/TrainingTracking";
import QuickBooksIntegration from "../components/hr/QuickBooksIntegration";
import LMSIntegration from "../components/hr/LMSIntegration";
import ScheduledReportsManager from "../components/hr/ScheduledReportsManager";
import HRPolicyQA from "../components/hr/HRPolicyQA";
import CRMIntegration from "../components/hr/CRMIntegration";
import ProjectManagementIntegration from "../components/hr/ProjectManagementIntegration";
import CalendarIntegration from "../components/hr/CalendarIntegration";
import HRAutomationEngine from "../components/hr/HRAutomationEngine";
import AIHRAssistant from "../components/hr/AIHRAssistant";
import SocialInsuranceManagement from "../components/hr/SocialInsuranceManagement";

export default function HRSystem() {
  const { t, isRTL } = useLanguage();
  const [selectedCompany, setSelectedCompany] = useState("");
  const [activeModule, setActiveModule] = useState("overview");
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const { data: employees } = useQuery({
    queryKey: ['employees', selectedCompany],
    queryFn: () => {
      if (selectedCompany) {
        return base44.entities.Employee.filter({ company_id: selectedCompany });
      }
      return [];
    },
    initialData: [],
    enabled: !!selectedCompany
  });

  const { data: attendance } = useQuery({
    queryKey: ['attendance', selectedCompany],
    queryFn: () => {
      if (selectedCompany) {
        return base44.entities.Attendance.filter({ company_id: selectedCompany }, '-created_date', 50);
      }
      return [];
    },
    initialData: [],
    enabled: !!selectedCompany
  });

  const { data: salaries } = useQuery({
    queryKey: ['salaries', selectedCompany],
    queryFn: () => {
      if (selectedCompany) {
        return base44.entities.Salary.filter({ company_id: selectedCompany }, '-created_date', 50);
      }
      return [];
    },
    initialData: [],
    enabled: !!selectedCompany
  });

  const { data: leaveRequests } = useQuery({
    queryKey: ['leave_requests', selectedCompany],
    queryFn: () => {
      if (selectedCompany) {
        return base44.entities.LeaveRequest.filter({ company_id: selectedCompany }, '-created_date', 50);
      }
      return [];
    },
    initialData: [],
    enabled: !!selectedCompany
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', selectedCompany],
    queryFn: () => {
      if (selectedCompany) {
        return base44.entities.PerformanceReview.filter({ company_id: selectedCompany });
      }
      return [];
    },
    enabled: !!selectedCompany
  });

  const stats = {
    totalEmployees: employees.length,
    activeEmployees: employees.filter(e => e.status === "نشط").length,
    presentToday: attendance.filter(a => {
      const today = new Date().toISOString().split('T')[0];
      return a.date === today && a.status === "حاضر";
    }).length,
    pendingLeaves: leaveRequests.filter(r => r.status === "معلق").length,
    totalPayroll: salaries.filter(s => s.status === "مدفوع").reduce((sum, s) => sum + (s.net_salary || 0), 0)
  };

  return (
    <SubscriptionGuard requiredTier="business">
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
            <div className="absolute bottom-10 left-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
          </div>
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
              <Users className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
                {t('hrSystem')}
                <Sparkles className="w-8 h-8" />
              </h1>
              <p className="text-lg text-white/90">
                {t('chooseCompany')}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Company Selection */}
        <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-lg">
          <CardContent className="py-4">
            <div className="flex items-center gap-4">
              <Label className="text-base font-semibold">{t('selectCompany')}:</Label>
              <Select value={selectedCompany} onValueChange={setSelectedCompany}>
                <SelectTrigger className="w-64">
                  <SelectValue placeholder={t('selectCompany')} />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {!selectedCompany ? (
          <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-xl">
            <CardContent className="py-20 text-center">
              <Users className="w-20 h-20 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">{t('selectCompany')}</h3>
              <p className="text-gray-600">{t('chooseCompany')}</p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-xl">
                  <CardContent className="p-6">
                    <Users className="w-8 h-8 mb-3 opacity-80" />
                    <p className="text-sm opacity-90 mb-1">إجمالي الموظفين</p>
                    <p className="text-3xl font-bold">{stats.totalEmployees}</p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-xl">
                  <CardContent className="p-6">
                    <Activity className="w-8 h-8 mb-3 opacity-80" />
                    <p className="text-sm opacity-90 mb-1">نشط</p>
                    <p className="text-3xl font-bold">{stats.activeEmployees}</p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-xl">
                  <CardContent className="p-6">
                    <Clock className="w-8 h-8 mb-3 opacity-80" />
                    <p className="text-sm opacity-90 mb-1">حاضر اليوم</p>
                    <p className="text-3xl font-bold">{stats.presentToday}</p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-xl">
                  <CardContent className="p-6">
                    <Calendar className="w-8 h-8 mb-3 opacity-80" />
                    <p className="text-sm opacity-90 mb-1">طلبات إجازة</p>
                    <p className="text-3xl font-bold">{stats.pendingLeaves}</p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <Card className="bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-xl">
                  <CardContent className="p-6">
                    <DollarSign className="w-8 h-8 mb-3 opacity-80" />
                    <p className="text-sm opacity-90 mb-1">إجمالي الرواتب</p>
                    <p className="text-3xl font-bold">{(stats.totalPayroll / 1000).toFixed(0)}K</p>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-5 max-w-4xl">
                <TabsTrigger value="overview">الوحدات</TabsTrigger>
                <TabsTrigger value="analytics">التحليلات</TabsTrigger>
                <TabsTrigger value="policies">
                  <FileText className="w-4 h-4 ml-2" />
                  السياسات
                </TabsTrigger>
                <TabsTrigger value="integrations">
                  <Activity className="w-4 h-4 ml-2" />
                  التكاملات
                </TabsTrigger>
                <TabsTrigger value="ai">
                  <Brain className="w-4 h-4 ml-2" />
                  RARE AI
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                {/* Module Navigation */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-9 gap-3">
                  {[
                    { id: "employees", icon: Users, label: "الموظفون" },
                    { id: "departments", icon: Building2, label: "الأقسام" },
                    { id: "projects", icon: Folder, label: "المشاريع" },
                    { id: "attendance", icon: Clock, label: "الحضور" },
                    { id: "facial", icon: Camera, label: "بصمة الوجه" },
                    { id: "wifi", icon: Wifi, label: "تتبع WiFi" },
                    { id: "tracking", icon: MapPin, label: "تتبع المناديب" },
                    { id: "meetings", icon: Video, label: "اجتماعات فيديو" },
                    { id: "salaries", icon: DollarSign, label: "الرواتب" },
                    { id: "leaves", icon: Calendar, label: "الإجازات" },
                    { id: "performance_goals", icon: Target, label: "الأهداف والأداء" },
                    { id: "insurance", icon: Shield, label: "التأمين الاجتماعي" },
                    { id: "ai_hr", icon: Brain, label: "مساعد HR AI" },
                    { id: "reminders", icon: Bell, label: "التذكيرات" },
                    { id: "analytics", icon: TrendingUp, label: "التحليلات" },
                    { id: "assistant", icon: Bot, label: "المساعد AI" },
                    { id: "training", icon: UserPlus, label: "التدريب" }
                  ].map((module) => {
                    const Icon = module.icon;
                    return (
                      <Button
                        key={module.id}
                        onClick={() => setActiveModule(module.id)}
                        variant={activeModule === module.id ? "default" : "outline"}
                        className={`h-auto py-4 flex-col gap-2 ${
                          activeModule === module.id
                            ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg"
                            : "border-purple-200 hover:bg-purple-50"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-xs font-semibold">{module.label}</span>
                      </Button>
                    );
                  })}
                </div>

                {/* Module Content */}
                {activeModule === "employees" && <EmployeeManagement companyId={selectedCompany} />}
                {activeModule === "departments" && <DepartmentManagement companyId={selectedCompany} />}
                {activeModule === "projects" && (
                  <>
                    <ProjectManagementModule companyId={selectedCompany} />
                    <ProjectTimeTracking companyId={selectedCompany} />
                  </>
                )}
                {activeModule === "attendance" && <AttendanceTracker companyId={selectedCompany} employees={employees} />}
                {activeModule === "facial" && user && (
                  <FacialAttendance companyId={selectedCompany} employeeId={user.id} />
                )}
                {activeModule === "wifi" && user && (
                  <WiFiAttendance companyId={selectedCompany} employeeId={user.id} />
                )}
                {activeModule === "tracking" && <FieldTrackingMap companyId={selectedCompany} />}
                {activeModule === "meetings" && user && (
                  <VideoMeetingRoom companyId={selectedCompany} userId={user.id} userName={user.full_name} />
                )}
                {activeModule === "salaries" && <EnhancedSalaryManagement companyId={selectedCompany} employees={employees} />}
                {activeModule === "leaves" && <LeaveManagement companyId={selectedCompany} employees={employees} />}
                {activeModule === "performance_goals" && <PerformanceManagementSystem companyId={selectedCompany} employees={employees} />}
                {activeModule === "insurance" && <SocialInsuranceManagement companyId={selectedCompany} />}
                {activeModule === "ai_hr" && <AIHRAssistant companyId={selectedCompany} />}
                {activeModule === "reminders" && <SmartReminders companyId={selectedCompany} />}
                {activeModule === "analytics" && <HRAnalytics companyId={selectedCompany} employees={employees} attendance={attendance} salaries={salaries} />}
                {activeModule === "assistant" && <HRAssistant companyId={selectedCompany} />}
                {activeModule === "training" && <TrainingTracking companyId={selectedCompany} employees={employees} />}
              </TabsContent>

              <TabsContent value="analytics" className="space-y-6">
                <HRAnalyticsDashboard 
                  employees={employees}
                  attendance={attendance}
                  salaries={salaries}
                  reviews={reviews}
                />

                {/* Scheduled Reports */}
                <ScheduledReportsManager companyId={selectedCompany} />
              </TabsContent>

              <TabsContent value="integrations" className="space-y-6">
                <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg p-4 border border-cyan-200 mb-6">
                  <h3 className="font-bold text-lg mb-2">التكاملات الخارجية</h3>
                  <p className="text-sm text-gray-600">
                    مزامنة تلقائية مع الأنظمة الخارجية - QuickBooks، LMS، CRM، Asana/Trello، Google Calendar
                  </p>
                </div>

                {/* Integrations Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <QuickBooksIntegration companyId={selectedCompany} />
                  <LMSIntegration companyId={selectedCompany} employees={employees} />
                  <CRMIntegration companyId={selectedCompany} />
                  <ProjectManagementIntegration companyId={selectedCompany} employees={employees} />
                  <CalendarIntegration companyId={selectedCompany} employees={employees} />
                </div>
              </TabsContent>

              <TabsContent value="policies" className="space-y-6">
                <HRPolicyQA companyId={selectedCompany} isManager={true} />
              </TabsContent>

              <TabsContent value="ai" className="space-y-6">
                <HRAutomationEngine 
                  companyId={selectedCompany}
                  employees={employees}
                />
                
                <EnhancedHRAssistant
                  companyId={selectedCompany}
                  employees={employees}
                  attendance={attendance}
                  reviews={reviews}
                />

                <RAREHRAnalyzer
                  employees={employees}
                  attendance={attendance}
                  salaries={salaries}
                />
                
                <CandidateScreening companyId={selectedCompany} />
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </SubscriptionGuard>
  );
}