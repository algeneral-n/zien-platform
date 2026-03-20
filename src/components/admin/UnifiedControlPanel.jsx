import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Shield, 
  Users, 
  Building2, 
  DollarSign, 
  FileText,
  Activity,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Calendar,
  Settings,
  Eye,
  Lock
} from "lucide-react";
import { motion } from "framer-motion";

export default function UnifiedControlPanel({ companyId }) {
  const [selectedDepartment, setSelectedDepartment] = useState(null);

  // جلب البيانات من جميع الأقسام
  const { data: employees = [] } = useQuery({
    queryKey: ['employees', companyId],
    queryFn: () => base44.entities.Employee.filter({ company_id: companyId })
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices', companyId],
    queryFn: () => base44.entities.Invoice.filter({ company_id: companyId })
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects', companyId],
    queryFn: () => base44.entities.Project.filter({ company_id: companyId })
  });

  const { data: requests = [] } = useQuery({
    queryKey: ['requests', companyId],
    queryFn: () => base44.entities.EmployeeRequest.filter({ company_id: companyId })
  });

  const { data: departments = [] } = useQuery({
    queryKey: ['departments', companyId],
    queryFn: () => base44.entities.Department.filter({ company_id: companyId })
  });

  // إحصائيات الأقسام
  const getDepartmentStats = (dept) => {
    const deptEmployees = employees.filter(e => e.department === dept.department_name);
    const deptProjects = projects.filter(p => p.team_members?.some(t => 
      deptEmployees.find(e => e.id === t.employee_id)
    ));

    return {
      employeeCount: deptEmployees.length,
      activeProjects: deptProjects.filter(p => p.status === "in_progress").length,
      totalBudget: deptProjects.reduce((sum, p) => sum + (p.budget || 0), 0),
      performance: dept.performance_metrics?.percentage || 0
    };
  };

  // الطلبات المعلقة
  const pendingRequests = requests.filter(r => r.status === "pending" || r.status === "under_review");
  
  // المخاطر الحرجة
  const criticalIssues = {
    overbudgetProjects: projects.filter(p => (p.actual_cost || 0) > (p.budget || 0)).length,
    pendingApprovals: pendingRequests.length,
    overdueInvoices: invoices.filter(i => 
      i.status !== "paid" && new Date(i.due_date) < new Date()
    ).length,
    lowPerformance: employees.filter(e => (e.performance_rating || 0) < 3).length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl">
          <Shield className="w-8 h-8 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-black text-gray-900">لوحة التحكم الإدارية الموحدة</h2>
          <p className="text-gray-600">مراقبة شاملة لجميع الأقسام والعمليات</p>
        </div>
      </div>

      {/* Critical Alerts */}
      {(criticalIssues.overbudgetProjects > 0 || criticalIssues.pendingApprovals > 0 || 
        criticalIssues.overdueInvoices > 0 || criticalIssues.lowPerformance > 0) && (
        <Card className="bg-red-50 border-2 border-red-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              تنبيهات حرجة تحتاج انتباه فوري
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {criticalIssues.overbudgetProjects > 0 && (
                <div className="bg-white rounded-lg p-3 border border-red-200">
                  <p className="text-xs text-gray-600">مشاريع متجاوزة للميزانية</p>
                  <p className="text-2xl font-bold text-red-600">{criticalIssues.overbudgetProjects}</p>
                </div>
              )}
              {criticalIssues.pendingApprovals > 0 && (
                <div className="bg-white rounded-lg p-3 border border-orange-200">
                  <p className="text-xs text-gray-600">موافقات معلقة</p>
                  <p className="text-2xl font-bold text-orange-600">{criticalIssues.pendingApprovals}</p>
                </div>
              )}
              {criticalIssues.overdueInvoices > 0 && (
                <div className="bg-white rounded-lg p-3 border border-yellow-200">
                  <p className="text-xs text-gray-600">فواتير متأخرة</p>
                  <p className="text-2xl font-bold text-yellow-600">{criticalIssues.overdueInvoices}</p>
                </div>
              )}
              {criticalIssues.lowPerformance > 0 && (
                <div className="bg-white rounded-lg p-3 border border-purple-200">
                  <p className="text-xs text-gray-600">موظفون بأداء منخفض</p>
                  <p className="text-2xl font-bold text-purple-600">{criticalIssues.lowPerformance}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Department Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((dept, idx) => {
          const stats = getDepartmentStats(dept);
          
          return (
            <motion.div
              key={dept.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className="hover:shadow-xl transition-all cursor-pointer" onClick={() => setSelectedDepartment(dept)}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{dept.department_name}</CardTitle>
                    <Badge className={dept.is_active ? "bg-green-500" : "bg-gray-500"}>
                      {dept.is_active ? "نشط" : "معطل"}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">المدير: {dept.manager_name || "غير محدد"}</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-blue-50 p-2 rounded">
                      <p className="text-gray-600">الموظفون</p>
                      <p className="font-bold text-blue-600">{stats.employeeCount}</p>
                    </div>
                    <div className="bg-purple-50 p-2 rounded">
                      <p className="text-gray-600">المشاريع النشطة</p>
                      <p className="font-bold text-purple-600">{stats.activeProjects}</p>
                    </div>
                  </div>

                  {dept.performance_metrics && (
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span>الأداء</span>
                        <span className="font-bold">{stats.performance}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-green-500 to-emerald-600 h-2 rounded-full"
                          style={{ width: `${stats.performance}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {dept.budget && (
                    <div className="text-sm">
                      <p className="text-gray-600">الميزانية السنوية</p>
                      <p className="font-bold text-lg">{dept.budget.toLocaleString()} درهم</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* System Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">إجمالي الموظفين</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Users className="w-8 h-8 text-blue-500" />
              <span className="text-3xl font-bold">{employees.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">المشاريع النشطة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Activity className="w-8 h-8 text-purple-500" />
              <span className="text-3xl font-bold">
                {projects.filter(p => p.status === "in_progress").length}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">الفواتير المعلقة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <FileText className="w-8 h-8 text-orange-500" />
              <span className="text-3xl font-bold">
                {invoices.filter(i => i.status !== "paid").length}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">الإيرادات الشهرية</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <DollarSign className="w-8 h-8 text-green-500" />
              <span className="text-2xl font-bold">
                {invoices.filter(i => i.status === "paid").reduce((sum, i) => sum + (i.total_amount || 0), 0).toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}