import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  FileText, 
  Send, 
  BookOpen, 
  Target,
  Shield,
  Calendar,
  DollarSign,
  Clock
} from "lucide-react";
import PayslipsView from "../components/hr/employee-portal/PayslipsView";
import PersonalInfoManager from "../components/hr/employee-portal/PersonalInfoManager";
import RequestsManager from "../components/hr/employee-portal/RequestsManager";
import PoliciesDocuments from "../components/hr/employee-portal/PoliciesDocuments";
import PerformanceGoalsView from "../components/hr/employee-portal/PerformanceGoalsView";
import { motion } from "framer-motion";

export default function EmployeePortal() {
  const [user, setUser] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);

      const employees = await base44.entities.Employee.filter({ email: userData.email });
      if (employees.length > 0) {
        setEmployee(employees[0]);
      }
    } catch (error) {
      console.error("Error loading user data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card className="bg-yellow-50 border-yellow-300">
          <CardContent className="p-6 text-center">
            <Shield className="w-12 h-12 text-yellow-600 mx-auto mb-3" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">لم يتم العثور على بيانات الموظف</h3>
            <p className="text-gray-600">يرجى التواصل مع قسم الموارد البشرية</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600 rounded-3xl p-6 md:p-8 text-white shadow-2xl"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 md:w-20 md:h-20 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center border-4 border-white/30 shadow-xl">
            <User className="w-10 h-10 md:w-12 md:h-12 text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl md:text-4xl font-black mb-1">مرحباً، {employee.full_name}</h1>
            <p className="text-blue-100 text-sm md:text-base">{employee.position} - {employee.department}</p>
          </div>
          <Badge className="bg-white/20 backdrop-blur-sm text-white border-2 border-white/30 px-4 py-2 text-sm">
            <Clock className="w-4 h-4 ml-2" />
            {employee.employment_type}
          </Badge>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
            <Calendar className="w-5 h-5 mb-1 text-blue-100" />
            <p className="text-xs text-blue-100">تاريخ التعيين</p>
            <p className="font-bold text-sm">{new Date(employee.hire_date).toLocaleDateString('ar')}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
            <DollarSign className="w-5 h-5 mb-1 text-blue-100" />
            <p className="text-xs text-blue-100">الراتب</p>
            <p className="font-bold text-sm">{employee.salary?.toLocaleString()} {employee.currency}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
            <Target className="w-5 h-5 mb-1 text-blue-100" />
            <p className="text-xs text-blue-100">الأداء</p>
            <p className="font-bold text-sm">{employee.performance_rating || 'N/A'}/5</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
            <Shield className="w-5 h-5 mb-1 text-blue-100" />
            <p className="text-xs text-blue-100">الحالة</p>
            <p className="font-bold text-sm">{employee.status}</p>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <Card>
        <CardContent className="p-0">
          <Tabs defaultValue="payslips" className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 h-auto">
              <TabsTrigger value="payslips" className="flex items-center gap-2 py-3">
                <FileText className="w-4 h-4" />
                <span className="hidden md:inline">الرواتب والتأمين</span>
                <span className="md:hidden">الرواتب</span>
              </TabsTrigger>
              <TabsTrigger value="personal" className="flex items-center gap-2 py-3">
                <User className="w-4 h-4" />
                <span className="hidden md:inline">المعلومات الشخصية</span>
                <span className="md:hidden">البيانات</span>
              </TabsTrigger>
              <TabsTrigger value="requests" className="flex items-center gap-2 py-3">
                <Send className="w-4 h-4" />
                <span className="hidden md:inline">الطلبات</span>
                <span className="md:hidden">طلبات</span>
              </TabsTrigger>
              <TabsTrigger value="policies" className="flex items-center gap-2 py-3">
                <BookOpen className="w-4 h-4" />
                <span className="hidden md:inline">السياسات والوثائق</span>
                <span className="md:hidden">السياسات</span>
              </TabsTrigger>
              <TabsTrigger value="performance" className="flex items-center gap-2 py-3">
                <Target className="w-4 h-4" />
                <span className="hidden md:inline">الأداء والأهداف</span>
                <span className="md:hidden">الأداء</span>
              </TabsTrigger>
            </TabsList>

            <div className="p-6">
              <TabsContent value="payslips">
                <PayslipsView employee={employee} />
              </TabsContent>

              <TabsContent value="personal">
                <PersonalInfoManager employee={employee} onUpdate={() => loadUserData()} />
              </TabsContent>

              <TabsContent value="requests">
                <RequestsManager employee={employee} />
              </TabsContent>

              <TabsContent value="policies">
                <PoliciesDocuments companyId={employee.company_id} />
              </TabsContent>

              <TabsContent value="performance">
                <PerformanceGoalsView employee={employee} />
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}