import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  GitBranch, 
  ArrowRight, 
  CheckCircle, 
  Clock,
  Users,
  FileText,
  DollarSign,
  Briefcase
} from "lucide-react";
import { motion } from "framer-motion";

export default function CrossDepartmentWorkflow({ companyId }) {
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);

  const { data: requests = [] } = useQuery({
    queryKey: ['requests', companyId],
    queryFn: () => base44.entities.EmployeeRequest.filter({ company_id: companyId })
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices', companyId],
    queryFn: () => base44.entities.Invoice.filter({ company_id: companyId })
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects', companyId],
    queryFn: () => base44.entities.Project.filter({ company_id: companyId })
  });

  const { data: departments = [] } = useQuery({
    queryKey: ['departments', companyId],
    queryFn: () => base44.entities.Department.filter({ company_id: companyId })
  });

  // تدفقات العمل بين الأقسام
  const workflows = [
    {
      id: "invoice_approval",
      name: "الموافقة على الفواتير",
      departments: ["المبيعات", "المالية", "الإدارة"],
      icon: FileText,
      color: "from-blue-500 to-indigo-600",
      steps: [
        { dept: "المبيعات", action: "إنشاء الفاتورة", status: "completed" },
        { dept: "المالية", action: "مراجعة مالية", status: "in_progress" },
        { dept: "الإدارة", action: "الموافقة النهائية", status: "pending" }
      ],
      pendingCount: invoices.filter(i => i.status === "pending").length
    },
    {
      id: "project_execution",
      name: "تنفيذ المشاريع",
      departments: ["العمليات", "الموارد البشرية", "المالية"],
      icon: Briefcase,
      color: "from-purple-500 to-pink-600",
      steps: [
        { dept: "العمليات", action: "تخطيط المشروع", status: "completed" },
        { dept: "الموارد البشرية", action: "تخصيص الموارد", status: "in_progress" },
        { dept: "المالية", action: "تتبع الميزانية", status: "in_progress" }
      ],
      pendingCount: projects.filter(p => p.status === "in_progress").length
    },
    {
      id: "leave_approval",
      name: "الموافقة على الإجازات",
      departments: ["الموارد البشرية", "الإدارة"],
      icon: Users,
      color: "from-green-500 to-emerald-600",
      steps: [
        { dept: "الموظف", action: "تقديم الطلب", status: "completed" },
        { dept: "الموارد البشرية", action: "مراجعة الطلب", status: "in_progress" },
        { dept: "الإدارة", action: "الموافقة النهائية", status: "pending" }
      ],
      pendingCount: requests.filter(r => r.request_type === "leave" && r.status === "pending").length
    },
    {
      id: "payment_processing",
      name: "معالجة المدفوعات",
      departments: ["المالية", "المحاسبة", "الإدارة"],
      icon: DollarSign,
      color: "from-orange-500 to-red-600",
      steps: [
        { dept: "المالية", action: "استلام الطلب", status: "completed" },
        { dept: "المحاسبة", action: "التحقق والقيد", status: "in_progress" },
        { dept: "الإدارة", action: "الموافقة والتنفيذ", status: "pending" }
      ],
      pendingCount: 0
    }
  ];

  const getStatusIcon = (status) => {
    if (status === "completed") return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (status === "in_progress") return <Clock className="w-4 h-4 text-blue-500 animate-pulse" />;
    return <Clock className="w-4 h-4 text-gray-400" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl">
          <GitBranch className="w-8 h-8 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-black text-gray-900">سير العمل بين الأقسام</h2>
          <p className="text-gray-600">تتبع وإدارة العمليات المشتركة</p>
        </div>
      </div>

      {/* Workflows Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {workflows.map((workflow, idx) => {
          const Icon = workflow.icon;
          
          return (
            <motion.div
              key={workflow.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card 
                className="hover:shadow-xl transition-all cursor-pointer"
                onClick={() => setSelectedWorkflow(workflow)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 bg-gradient-to-br ${workflow.color} rounded-xl flex items-center justify-center`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{workflow.name}</CardTitle>
                        <p className="text-sm text-gray-600">{workflow.departments.join(" → ")}</p>
                      </div>
                    </div>
                    {workflow.pendingCount > 0 && (
                      <Badge className="bg-orange-500 text-white">
                        {workflow.pendingCount} معلق
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {workflow.steps.map((step, i) => (
                      <div key={i} className="flex items-center gap-3">
                        {getStatusIcon(step.status)}
                        <div className="flex-1">
                          <p className="text-sm font-semibold">{step.dept}</p>
                          <p className="text-xs text-gray-600">{step.action}</p>
                        </div>
                        {i < workflow.steps.length - 1 && (
                          <ArrowRight className="w-4 h-4 text-gray-400" />
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Department Performance Matrix */}
      <Card>
        <CardHeader>
          <CardTitle>مصفوفة أداء الأقسام</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-right p-3">القسم</th>
                  <th className="text-right p-3">المدير</th>
                  <th className="text-right p-3">الموظفون</th>
                  <th className="text-right p-3">المشاريع النشطة</th>
                  <th className="text-right p-3">الأداء</th>
                  <th className="text-right p-3">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dept) => {
                  const deptEmployees = employees.filter(e => e.department === dept.department_name);
                  const deptProjects = projects.filter(p => 
                    p.team_members?.some(t => deptEmployees.find(e => e.id === t.employee_id))
                  );

                  return (
                    <tr key={dept.id} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-semibold">{dept.department_name}</td>
                      <td className="p-3">{dept.manager_name || "غير محدد"}</td>
                      <td className="p-3">{deptEmployees.length}</td>
                      <td className="p-3">{deptProjects.filter(p => p.status === "in_progress").length}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-gradient-to-r from-green-500 to-emerald-600 h-2 rounded-full"
                              style={{ width: `${dept.performance_metrics?.percentage || 0}%` }}
                            />
                          </div>
                          <span className="text-sm font-bold">{dept.performance_metrics?.percentage || 0}%</span>
                        </div>
                      </td>
                      <td className="p-3">
                        <Badge className={dept.is_active ? "bg-green-500" : "bg-gray-500"}>
                          {dept.is_active ? "نشط" : "معطل"}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}