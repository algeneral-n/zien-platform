import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FileText, CheckCircle, Clock, Users, Briefcase,
  TrendingUp, Calendar, Target
} from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "../../utils";
import { Link } from "react-router-dom";

export default function RoleBasedDashboard({ user }) {
  const [company, setCompany] = useState(null);

  useEffect(() => {
    loadCompany();
  }, [user]);

  const loadCompany = async () => {
    if (!user) return;
    const companies = await base44.entities.Company.filter({ admin_email: user.email });
    if (companies.length > 0) setCompany(companies[0]);
  };

  // Employee Dashboard
  if (user?.role === 'user') {
    return <EmployeeDashboard user={user} company={company} />;
  }

  // Manager Dashboard
  if (user?.role === 'manager') {
    return <ManagerDashboard user={user} company={company} />;
  }

  // Admin Dashboard
  return <AdminDashboard user={user} company={company} />;
}

function EmployeeDashboard({ user, company }) {
  const { data: myTasks = [] } = useQuery({
    queryKey: ['my_tasks'],
    queryFn: () => base44.entities.TeamTask.filter({ assigned_to: user.email })
  });

  const quickActions = [
    { label: "مهامي", icon: CheckCircle, page: "Tasks", color: "from-blue-500 to-cyan-500" },
    { label: "الدردشة", icon: Users, page: "Chat", color: "from-purple-500 to-pink-500" }
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">مرحباً {user.full_name}</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              مهامي
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[#00B4D8]">{myTasks.length}</div>
            <p className="text-sm text-gray-600">
              {myTasks.filter(t => t.status === 'todo').length} قيد الانتظار
            </p>
          </CardContent>
        </Card>

        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link key={action.page} to={createPageUrl(action.page)}>
              <Card className="hover:shadow-lg transition-all cursor-pointer">
                <CardContent className="p-6">
                  <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center mb-3`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900">{action.label}</h3>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function ManagerDashboard({ user, company }) {
  const { data: teamTasks = [] } = useQuery({
    queryKey: ['team_tasks'],
    queryFn: () => base44.entities.TeamTask.filter({ assigned_by: user.email })
  });

  const { data: teamMembers = [] } = useQuery({
    queryKey: ['team_members'],
    queryFn: () => base44.entities.Employee.filter({ manager_email: user.email })
  });

  const stats = [
    { title: "مهام الفريق", value: teamTasks.length, icon: CheckCircle, color: "from-blue-500 to-cyan-500" },
    { title: "أعضاء الفريق", value: teamMembers.length, icon: Users, color: "from-purple-500 to-pink-500" },
    { title: "المهام المكتملة", value: teamTasks.filter(t => t.status === 'done').length, icon: Target, color: "from-green-500 to-emerald-500" }
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">لوحة المدير - {user.full_name}</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{stat.title}</p>
                      <h3 className="text-3xl font-bold text-gray-900">{stat.value}</h3>
                    </div>
                    <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Link to={createPageUrl('Tasks')}>
          <Card className="hover:shadow-lg transition-all cursor-pointer">
            <CardContent className="p-6">
              <h3 className="font-bold text-gray-900 mb-2">إدارة المهام</h3>
              <p className="text-sm text-gray-600">تعيين ومتابعة مهام الفريق</p>
            </CardContent>
          </Card>
        </Link>
        <Link to={createPageUrl('HRSystem')}>
          <Card className="hover:shadow-lg transition-all cursor-pointer">
            <CardContent className="p-6">
              <h3 className="font-bold text-gray-900 mb-2">الموارد البشرية</h3>
              <p className="text-sm text-gray-600">إدارة الحضور والإجازات</p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}

function AdminDashboard({ user, company }) {
  const { data: invoices = [] } = useQuery({
    queryKey: ['company_invoices'],
    queryFn: () => base44.entities.Invoice.filter({ created_by: user.email })
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['company_payments'],
    queryFn: () => base44.entities.Payment.filter({ created_by: user.email })
  });

  const { data: contracts = [] } = useQuery({
    queryKey: ['company_contracts'],
    queryFn: () => base44.entities.Contract.filter({ created_by: user.email })
  });

  const stats = [
    { 
      title: "الفواتير",
      value: invoices.length,
      subtitle: `${invoices.filter(i => i.status === 'مدفوعة').length} مدفوعة`,
      icon: FileText,
      color: "from-blue-500 to-indigo-500"
    },
    {
      title: "المدفوعات",
      value: payments.filter(p => p.status === 'مكتمل').length,
      subtitle: `${payments.reduce((sum, p) => sum + (p.amount || 0), 0).toLocaleString('ar-SA')} AED`,
      icon: TrendingUp,
      color: "from-green-500 to-emerald-500"
    },
    {
      title: "العقود",
      value: contracts.length,
      subtitle: `${contracts.filter(c => c.status === 'نشط').length} نشط`,
      icon: Briefcase,
      color: "from-purple-500 to-pink-500"
    }
  ];

  const quickActions = [
    { label: "فاتورة جديدة", page: "Invoices", icon: FileText },
    { label: "عقد جديد", page: "Contracts", icon: Briefcase },
    { label: "تقارير", page: "Reports", icon: TrendingUp },
    { label: "إدارة المستخدمين", page: "CompanyUsers", icon: Users }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">لوحة الإدارة</h2>
        {company && <p className="text-gray-600">{company.name}</p>}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{stat.title}</p>
                      <h3 className="text-3xl font-bold text-gray-900">{stat.value}</h3>
                      <p className="text-xs text-gray-500 mt-1">{stat.subtitle}</p>
                    </div>
                    <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>إجراءات سريعة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link key={action.page} to={createPageUrl(action.page)}>
                  <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                    <Icon className="w-6 h-6" />
                    <span className="text-xs">{action.label}</span>
                  </Button>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}