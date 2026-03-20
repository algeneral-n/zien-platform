import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { base44 } from "@/api/base44Client";
import { Bot, CheckCircle, Clock, FileText, UserPlus, Calendar, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function HRAutomationEngine({ companyId, employees = [] }) {
  const [automations, setAutomations] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [stats, setStats] = useState({
    onboardingPending: 0,
    leavesPending: 0,
    reviewsDue: 0
  });

  useEffect(() => {
    checkPendingAutomations();
  }, [companyId, employees]);

  const checkPendingAutomations = async () => {
    try {
      // Check pending onboarding
      const newEmployees = employees.filter(e => {
        const joinDate = new Date(e.join_date);
        const daysSinceJoin = (new Date() - joinDate) / (1000 * 60 * 60 * 24);
        return daysSinceJoin <= 7 && !e.onboarding_completed;
      });

      // Check pending leave requests
      const pendingLeaves = await base44.entities.LeaveRequest.filter({
        company_id: companyId,
        status: 'معلق'
      });

      // Check due performance reviews
      const now = new Date();
      const reviewsDue = employees.filter(e => {
        if (!e.last_review_date) return true;
        const lastReview = new Date(e.last_review_date);
        const monthsSince = (now - lastReview) / (1000 * 60 * 60 * 24 * 30);
        return monthsSince >= 6;
      });

      setStats({
        onboardingPending: newEmployees.length,
        leavesPending: pendingLeaves.length,
        reviewsDue: reviewsDue.length
      });
    } catch (error) {
      console.error('Automation check error:', error);
    }
  };

  const autoOnboardNewEmployee = async (employee) => {
    setProcessing(true);
    try {
      // 1. Generate employment contract
      const contractResponse = await base44.integrations.Core.InvokeLLM({
        prompt: `أنشئ عقد عمل احترافي للموظف:
الاسم: ${employee.full_name}
المنصب: ${employee.job_title}
القسم: ${employee.department}
الراتب: ${employee.salary} درهم
تاريخ البدء: ${employee.join_date}

أنشئ عقد عمل شامل بصيغة احترافية يتضمن الشروط والأحكام`,
        response_json_schema: {
          type: "object",
          properties: {
            contract_text: { type: "string" },
            key_terms: { type: "array", items: { type: "string" } }
          }
        }
      });

      // 2. Create contract record
      await base44.entities.Contract.create({
        company_id: companyId,
        contract_number: `EMP-${employee.id}-${Date.now()}`,
        title: `عقد عمل - ${employee.full_name}`,
        client_name: employee.full_name,
        client_email: employee.email,
        start_date: employee.join_date,
        status: 'نشط',
        terms: contractResponse.contract_text,
        contract_value: employee.salary * 12
      });

      // 3. Send welcome email
      await base44.integrations.Core.SendEmail({
        to: employee.email,
        subject: `مرحباً بك في ${companyId} - كل ما تحتاج معرفته`,
        body: `عزيزي ${employee.full_name},

مرحباً بك في فريقنا! نحن متحمسون لانضمامك إلينا.

تفاصيل حسابك:
- البريد الإلكتروني: ${employee.email}
- القسم: ${employee.department}
- المنصب: ${employee.job_title}

تم إنشاء عقد العمل الخاص بك وسيتم مراجعته معك قريباً.

نتمنى لك تجربة عمل رائعة!

فريق الموارد البشرية`
      });

      // 4. Mark onboarding completed
      await base44.entities.Employee.update(employee.id, {
        onboarding_completed: true,
        onboarding_date: new Date().toISOString()
      });

      toast.success(`✅ تم إعداد ${employee.full_name} تلقائياً`);
      checkPendingAutomations();
    } catch (error) {
      console.error('Onboarding error:', error);
      toast.error('فشل الإعداد التلقائي');
    } finally {
      setProcessing(false);
    }
  };

  const autoApproveLeave = async (leaveRequest) => {
    setProcessing(true);
    try {
      const employee = employees.find(e => e.id === leaveRequest.employee_id);
      
      // Check team availability
      const teamMembers = employees.filter(e => e.department === employee?.department);
      const overlappingLeaves = await base44.entities.LeaveRequest.filter({
        company_id: companyId,
        status: 'موافق'
      });

      const conflictingLeaves = overlappingLeaves.filter(l => {
        const lStart = new Date(l.start_date);
        const lEnd = new Date(l.end_date);
        const rStart = new Date(leaveRequest.start_date);
        const rEnd = new Date(leaveRequest.end_date);
        
        return (rStart <= lEnd && rEnd >= lStart);
      });

      const availableTeam = teamMembers.length - conflictingLeaves.length;
      const minTeamSize = Math.ceil(teamMembers.length * 0.7);

      let decision = 'مرفوض';
      let reason = '';

      if (availableTeam >= minTeamSize) {
        decision = 'موافق';
        reason = 'تم الموافقة تلقائياً - الفريق لديه تغطية كافية';
      } else {
        reason = 'مرفوض تلقائياً - الفريق بحاجة لتغطية أكبر';
      }

      // Update leave request
      await base44.entities.LeaveRequest.update(leaveRequest.id, {
        status: decision,
        approval_notes: reason,
        approved_by: 'نظام آلي',
        approval_date: new Date().toISOString()
      });

      // Send notification
      await base44.integrations.Core.SendEmail({
        to: employee.email,
        subject: `${decision} - طلب إجازة`,
        body: `عزيزي ${employee.full_name},

تم ${decision} طلب إجازتك من ${leaveRequest.start_date} إلى ${leaveRequest.end_date}

السبب: ${reason}

فريق الموارد البشرية`
      });

      toast.success(`✅ تمت معالجة طلب ${employee.full_name}`);
      checkPendingAutomations();
    } catch (error) {
      console.error('Leave approval error:', error);
      toast.error('فشل المعالجة التلقائية');
    } finally {
      setProcessing(false);
    }
  };

  const generatePerformanceReviewDraft = async (employee) => {
    setProcessing(true);
    try {
      // Get employee tasks and projects
      const tasks = await base44.entities.Task.filter({
        assigned_to: employee.email
      });

      const completedTasks = tasks.filter(t => t.status === 'done').length;
      const completionRate = tasks.length > 0 ? (completedTasks / tasks.length * 100).toFixed(0) : 0;

      // Generate AI review draft
      const reviewDraft = await base44.integrations.Core.InvokeLLM({
        prompt: `أنشئ مسودة تقييم أداء احترافية للموظف:

الاسم: ${employee.full_name}
المنصب: ${employee.job_title}
القسم: ${employee.department}
المهام المكتملة: ${completedTasks} من ${tasks.length}
نسبة الإنجاز: ${completionRate}%

أنشئ تقييماً شاملاً يتضمن:
1. نقاط القوة (3-4 نقاط)
2. مجالات التحسين (2-3 نقاط)
3. أهداف مقترحة للفترة القادمة (3 أهداف)
4. تقييم عام من 1-5`,
        response_json_schema: {
          type: "object",
          properties: {
            strengths: { type: "array", items: { type: "string" } },
            improvements: { type: "array", items: { type: "string" } },
            goals: { type: "array", items: { type: "string" } },
            overall_rating: { type: "number" },
            comments: { type: "string" }
          }
        }
      });

      // Create performance review record
      await base44.entities.PerformanceReview.create({
        company_id: companyId,
        employee_id: employee.id,
        review_date: new Date().toISOString().split('T')[0],
        review_period: 'H1 2025',
        reviewer_email: 'نظام آلي',
        overall_rating: reviewDraft.overall_rating,
        strengths: reviewDraft.strengths,
        areas_for_improvement: reviewDraft.improvements,
        goals: reviewDraft.goals.map(g => ({
          goal: g,
          deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          status: 'pending'
        })),
        comments: reviewDraft.comments,
        status: 'draft'
      });

      // Send reminder to manager
      await base44.integrations.Core.SendEmail({
        to: employee.manager_email || companyId,
        subject: `مسودة تقييم أداء جاهزة - ${employee.full_name}`,
        body: `تم إنشاء مسودة تقييم أداء تلقائية للموظف ${employee.full_name}.

التقييم الإجمالي: ${reviewDraft.overall_rating}/5
نسبة إنجاز المهام: ${completionRate}%

يرجى مراجعة التقييم وإضافة ملاحظاتك الشخصية.`
      });

      toast.success(`✅ تم إنشاء مسودة تقييم لـ ${employee.full_name}`);
      checkPendingAutomations();
    } catch (error) {
      console.error('Review generation error:', error);
      toast.error('فشل إنشاء التقييم');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Card className="border-2 border-green-200">
      <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white">
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-6 h-6" />
          محرك الأتمتة الذكية
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        {/* Automation Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
            <CardContent className="p-4 text-center">
              <UserPlus className="w-6 h-6 mx-auto mb-2 opacity-80" />
              <p className="text-2xl font-bold">{stats.onboardingPending}</p>
              <p className="text-xs opacity-90">إعداد جديد</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
            <CardContent className="p-4 text-center">
              <Calendar className="w-6 h-6 mx-auto mb-2 opacity-80" />
              <p className="text-2xl font-bold">{stats.leavesPending}</p>
              <p className="text-xs opacity-90">طلبات إجازة</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
            <CardContent className="p-4 text-center">
              <FileText className="w-6 h-6 mx-auto mb-2 opacity-80" />
              <p className="text-2xl font-bold">{stats.reviewsDue}</p>
              <p className="text-xs opacity-90">تقييمات مستحقة</p>
            </CardContent>
          </Card>
        </div>

        {/* Automation Actions */}
        <div className="space-y-3">
          <h4 className="font-bold text-gray-900">إجراءات آلية متاحة:</h4>

          <Button
            onClick={async () => {
              const newEmps = employees.filter(e => !e.onboarding_completed);
              for (const emp of newEmps) {
                await autoOnboardNewEmployee(emp);
              }
            }}
            disabled={processing || stats.onboardingPending === 0}
            className="w-full justify-between bg-blue-600"
          >
            <span className="flex items-center gap-2">
              <UserPlus className="w-4 h-4" />
              إعداد الموظفين الجدد ({stats.onboardingPending})
            </span>
            {processing && <Clock className="w-4 h-4 animate-spin" />}
          </Button>

          <Button
            onClick={async () => {
              const pending = await base44.entities.LeaveRequest.filter({
                company_id: companyId,
                status: 'معلق'
              });
              for (const leave of pending) {
                await autoApproveLeave(leave);
              }
            }}
            disabled={processing || stats.leavesPending === 0}
            className="w-full justify-between bg-purple-600"
          >
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              معالجة طلبات الإجازات ({stats.leavesPending})
            </span>
            {processing && <Clock className="w-4 h-4 animate-spin" />}
          </Button>

          <Button
            onClick={async () => {
              const dueReviews = employees.filter(e => {
                if (!e.last_review_date) return true;
                const lastReview = new Date(e.last_review_date);
                const monthsSince = (new Date() - lastReview) / (1000 * 60 * 60 * 24 * 30);
                return monthsSince >= 6;
              });
              for (const emp of dueReviews) {
                await generatePerformanceReviewDraft(emp);
              }
            }}
            disabled={processing || stats.reviewsDue === 0}
            className="w-full justify-between bg-orange-600"
          >
            <span className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              إنشاء مسودات التقييمات ({stats.reviewsDue})
            </span>
            {processing && <Clock className="w-4 h-4 animate-spin" />}
          </Button>
        </div>

        <div className="bg-green-50 rounded-lg p-4 text-sm text-green-700">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold mb-1">الأتمتة الذكية نشطة</p>
              <p className="text-xs">يتم تنفيذ المهام الروتينية تلقائياً بناءً على القواعد المحددة وتوفر الفريق</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}