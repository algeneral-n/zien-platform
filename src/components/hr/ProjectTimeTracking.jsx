import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, DollarSign, TrendingUp, BarChart3 } from "lucide-react";
import { toast } from "sonner";

export default function ProjectTimeTracking({ companyId }) {
  const queryClient = useQueryClient();

  const { data: projects = [] } = useQuery({
    queryKey: ['projects', companyId],
    queryFn: () => base44.entities.Project.filter({ company_id: companyId }),
    enabled: !!companyId
  });

  const { data: attendance = [] } = useQuery({
    queryKey: ['attendance', companyId],
    queryFn: () => base44.entities.Attendance.filter({ company_id: companyId }, '-date', 100),
    enabled: !!companyId
  });

  const { data: timeLogs = [] } = useQuery({
    queryKey: ['time_logs', companyId],
    queryFn: () => base44.entities.ProjectTimeLog.filter({ company_id: companyId }),
    enabled: !!companyId
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees', companyId],
    queryFn: () => base44.entities.Employee.filter({ company_id: companyId }),
    enabled: !!companyId
  });

  const syncAttendanceMutation = useMutation({
    mutationFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      const todayAttendance = attendance.filter(a => a.date === today);
      
      const logs = [];
      for (const att of todayAttendance) {
        const employee = employees.find(e => e.id === att.employee_id);
        if (!employee) continue;

        // تخصيص ساعات العمل للمشاريع
        const employeeProjects = projects.filter(p => 
          p.team_members?.some(m => m.employee_id === att.employee_id)
        );

        if (employeeProjects.length > 0) {
          const hoursPerProject = att.work_hours / employeeProjects.length;
          
          for (const project of employeeProjects) {
            const hourlyRate = (employee.salary || 0) / 160; // 160 ساعة شهرياً
            logs.push({
              company_id: companyId,
              project_id: project.id,
              project_name: project.name,
              employee_id: att.employee_id,
              employee_name: att.employee_name,
              date: att.date,
              hours_worked: hoursPerProject,
              hourly_rate: hourlyRate,
              cost: hoursPerProject * hourlyRate,
              attendance_id: att.id,
              billable: true
            });
          }
        }
      }

      if (logs.length > 0) {
        await base44.entities.ProjectTimeLog.bulkCreate(logs);
      }

      return logs.length;
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries(['time_logs']);
      toast.success(`تم مزامنة ${count} سجل عمل`);
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5" />
          ربط ساعات العمل بالمشاريع
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          onClick={() => syncAttendanceMutation.mutate()}
          disabled={syncAttendanceMutation.isPending}
          className="w-full bg-gradient-to-r from-blue-600 to-cyan-600"
        >
          <Clock className="w-4 h-4 ml-2" />
          {syncAttendanceMutation.isPending ? 'جاري المزامنة...' : 'مزامنة الحضور مع المشاريع'}
        </Button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <Clock className="w-6 h-6 text-blue-600 mb-2" />
            <p className="text-sm text-gray-600">إجمالي الساعات</p>
            <p className="text-2xl font-bold text-blue-600">
              {timeLogs.reduce((sum, log) => sum + log.hours_worked, 0).toFixed(1)}
            </p>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <DollarSign className="w-6 h-6 text-green-600 mb-2" />
            <p className="text-sm text-gray-600">التكلفة الإجمالية</p>
            <p className="text-2xl font-bold text-green-600">
              {timeLogs.reduce((sum, log) => sum + (log.cost || 0), 0).toLocaleString()}
            </p>
          </div>

          <div className="bg-purple-50 rounded-lg p-4">
            <BarChart3 className="w-6 h-6 text-purple-600 mb-2" />
            <p className="text-sm text-gray-600">المشاريع النشطة</p>
            <p className="text-2xl font-bold text-purple-600">
              {projects.filter(p => p.status === 'in_progress').length}
            </p>
          </div>
        </div>

        {projects.map(project => {
          const projectLogs = timeLogs.filter(log => log.project_id === project.id);
          const totalHours = projectLogs.reduce((sum, log) => sum + log.hours_worked, 0);
          const totalCost = projectLogs.reduce((sum, log) => sum + (log.cost || 0), 0);

          return (
            <div key={project.id} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-bold">{project.name}</h4>
                <Badge className="bg-blue-600">{project.progress || 0}%</Badge>
              </div>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="text-gray-600">الساعات</p>
                  <p className="font-bold">{totalHours.toFixed(1)}</p>
                </div>
                <div>
                  <p className="text-gray-600">التكلفة</p>
                  <p className="font-bold">{totalCost.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600">الفريق</p>
                  <p className="font-bold">{project.team_members?.length || 0}</p>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}