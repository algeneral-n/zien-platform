import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain, 
  TrendingUp, 
  AlertTriangle, 
  FileText, 
  Users, 
  Target,
  Download,
  Calendar,
  DollarSign,
  Activity,
  Sparkles,
  MessageSquare,
  CheckCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function AIHRAssistant({ companyId }) {
  const [activeTab, setActiveTab] = useState("insights");
  const [generatingReport, setGeneratingReport] = useState(false);
  const queryClient = useQueryClient();

  // جلب البيانات
  const { data: employees = [] } = useQuery({
    queryKey: ['employees', companyId],
    queryFn: () => base44.entities.Employee.filter({ company_id: companyId })
  });

  const { data: attendance = [] } = useQuery({
    queryKey: ['attendance', companyId],
    queryFn: () => base44.entities.Attendance.filter({ company_id: companyId })
  });

  const { data: salaries = [] } = useQuery({
    queryKey: ['salaries', companyId],
    queryFn: () => base44.entities.Salary.filter({ company_id: companyId })
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', companyId],
    queryFn: () => base44.entities.PerformanceReview.filter({ company_id: companyId })
  });

  const { data: goals = [] } = useQuery({
    queryKey: ['goals', companyId],
    queryFn: () => base44.entities.EmployeeGoal.filter({ company_id: companyId })
  });

  // تحليل مخاطر دوران الموظفين
  const analyzeTurnoverRisks = () => {
    const risks = [];

    employees.forEach(emp => {
      let riskScore = 0;
      let factors = [];

      // تحليل الحضور
      const empAttendance = attendance.filter(a => a.employee_id === emp.id);
      const lateCount = empAttendance.filter(a => a.status === "متأخر").length;
      const absentCount = empAttendance.filter(a => a.status === "غائب").length;

      if (lateCount > 5) {
        riskScore += 2;
        factors.push(`تأخر ${lateCount} مرة`);
      }
      if (absentCount > 3) {
        riskScore += 3;
        factors.push(`غياب ${absentCount} مرة`);
      }

      // تحليل الأداء
      const empReviews = reviews.filter(r => r.employee_id === emp.id);
      const avgRating = empReviews.length > 0 
        ? empReviews.reduce((sum, r) => sum + (r.overall_rating || 0), 0) / empReviews.length 
        : 0;

      if (avgRating < 3 && avgRating > 0) {
        riskScore += 4;
        factors.push(`تقييم منخفض: ${avgRating.toFixed(1)}/5`);
      }

      // تحليل الأهداف
      const empGoals = goals.filter(g => g.employee_id === emp.id);
      const completedGoals = empGoals.filter(g => g.status === "completed").length;
      const goalCompletionRate = empGoals.length > 0 ? (completedGoals / empGoals.length) * 100 : 0;

      if (goalCompletionRate < 50 && empGoals.length > 0) {
        riskScore += 2;
        factors.push(`إنجاز الأهداف: ${goalCompletionRate.toFixed(0)}%`);
      }

      // تحليل مدة التوظيف
      if (emp.hire_date) {
        const tenure = Math.floor((new Date() - new Date(emp.hire_date)) / (1000 * 60 * 60 * 24 * 365));
        if (tenure < 1) {
          riskScore += 1;
          factors.push(`موظف جديد (${tenure} شهر)`);
        }
      }

      if (riskScore >= 5) {
        risks.push({
          employee: emp.full_name,
          employee_id: emp.id,
          department: emp.department,
          riskLevel: riskScore >= 8 ? "عالية جداً" : riskScore >= 6 ? "عالية" : "متوسطة",
          riskScore,
          factors,
          recommendations: generateRecommendations(factors)
        });
      }
    });

    return risks.sort((a, b) => b.riskScore - a.riskScore);
  };

  const generateRecommendations = (factors) => {
    const recs = [];
    if (factors.some(f => f.includes("تأخر") || f.includes("غياب"))) {
      recs.push("إجراء اجتماع فردي لفهم أسباب التأخير والغياب");
    }
    if (factors.some(f => f.includes("تقييم منخفض"))) {
      recs.push("وضع خطة تحسين أداء مع متابعة شهرية");
    }
    if (factors.some(f => f.includes("إنجاز الأهداف"))) {
      recs.push("مراجعة الأهداف وتوفير الدعم والموارد اللازمة");
    }
    if (factors.some(f => f.includes("موظف جديد"))) {
      recs.push("تعزيز برنامج التوجيه والإرشاد للموظفين الجدد");
    }
    return recs;
  };

  // توصيات شخصية للموظفين
  const generatePersonalizedRecommendations = () => {
    const recommendations = [];

    employees.forEach(emp => {
      const empGoals = goals.filter(g => g.employee_id === emp.id && g.status !== "completed");
      const empReviews = reviews.filter(r => r.employee_id === emp.id).sort((a, b) => 
        new Date(b.review_date) - new Date(a.review_date)
      );

      const latestReview = empReviews[0];
      
      if (latestReview) {
        const recs = [];

        // توصيات بناءً على نقاط القوة والضعف
        if (latestReview.strengths) {
          recs.push({
            type: "strength",
            message: `استمر في تطوير نقاط قوتك: ${latestReview.strengths}`
          });
        }

        if (latestReview.areas_for_improvement) {
          recs.push({
            type: "improvement",
            message: `ركز على تحسين: ${latestReview.areas_for_improvement}`
          });
        }

        // توصيات بناءً على الأهداف
        if (empGoals.length > 0) {
          const overdueGoals = empGoals.filter(g => 
            new Date(g.deadline) < new Date() && g.status !== "completed"
          );

          if (overdueGoals.length > 0) {
            recs.push({
              type: "urgent",
              message: `لديك ${overdueGoals.length} هدف متأخر - تحتاج لمتابعة فورية`
            });
          }

          const upcomingGoals = empGoals.filter(g => {
            const daysUntilDeadline = Math.floor((new Date(g.deadline) - new Date()) / (1000 * 60 * 60 * 24));
            return daysUntilDeadline <= 30 && daysUntilDeadline > 0;
          });

          if (upcomingGoals.length > 0) {
            recs.push({
              type: "reminder",
              message: `لديك ${upcomingGoals.length} هدف يجب إنجازه خلال 30 يوم`
            });
          }
        }

        // توصيات للتطوير المهني
        if (latestReview.overall_rating >= 4) {
          recs.push({
            type: "growth",
            message: "أداؤك ممتاز! حان الوقت لتحديات جديدة أو دور قيادي"
          });
        }

        if (recs.length > 0) {
          recommendations.push({
            employee: emp.full_name,
            employee_id: emp.id,
            department: emp.department,
            position: emp.position,
            recommendations: recs
          });
        }
      }
    });

    return recommendations;
  };

  // إنشاء تقارير تلقائية
  const generateAutomatedReport = async (reportType) => {
    setGeneratingReport(true);
    try {
      let reportData = {};
      let reportTitle = "";

      if (reportType === "attendance") {
        reportTitle = `تقرير الحضور - ${new Date().toLocaleDateString('ar')}`;
        
        const attendanceSummary = employees.map(emp => {
          const empAttendance = attendance.filter(a => a.employee_id === emp.id);
          const present = empAttendance.filter(a => a.status === "حاضر").length;
          const late = empAttendance.filter(a => a.status === "متأخر").length;
          const absent = empAttendance.filter(a => a.status === "غائب").length;
          const totalHours = empAttendance.reduce((sum, a) => sum + (a.work_hours || 0), 0);

          return {
            name: emp.full_name,
            department: emp.department,
            present,
            late,
            absent,
            total_hours: totalHours.toFixed(1),
            attendance_rate: empAttendance.length > 0 ? ((present / empAttendance.length) * 100).toFixed(1) : 0
          };
        });

        reportData = {
          title: reportTitle,
          generated_date: new Date().toISOString(),
          total_employees: employees.length,
          summary: attendanceSummary,
          insights: [
            `متوسط نسبة الحضور: ${(attendanceSummary.reduce((sum, s) => sum + parseFloat(s.attendance_rate), 0) / attendanceSummary.length).toFixed(1)}%`,
            `إجمالي ساعات العمل: ${attendanceSummary.reduce((sum, s) => sum + parseFloat(s.total_hours), 0).toFixed(1)} ساعة`,
            `عدد الموظفين بحضور ممتاز (>95%): ${attendanceSummary.filter(s => parseFloat(s.attendance_rate) > 95).length}`
          ]
        };
      } else if (reportType === "salary") {
        reportTitle = `تقرير الرواتب - ${new Date().toLocaleDateString('ar')}`;
        
        const currentMonth = new Date().toISOString().slice(0, 7);
        const monthlySalaries = salaries.filter(s => s.month === currentMonth);

        reportData = {
          title: reportTitle,
          generated_date: new Date().toISOString(),
          month: currentMonth,
          total_gross: monthlySalaries.reduce((sum, s) => sum + (s.gross_salary || 0), 0),
          total_net: monthlySalaries.reduce((sum, s) => sum + (s.net_salary || 0), 0),
          total_deductions: monthlySalaries.reduce((sum, s) => {
            const deductions = s.deductions || {};
            return sum + Object.values(deductions).reduce((dSum, d) => dSum + (d || 0), 0);
          }, 0),
          by_department: {}
        };
      } else if (reportType === "performance") {
        reportTitle = `تقرير الأداء - ${new Date().toLocaleDateString('ar')}`;
        
        const performanceSummary = employees.map(emp => {
          const empReviews = reviews.filter(r => r.employee_id === emp.id);
          const empGoals = goals.filter(g => g.employee_id === emp.id);
          
          const avgRating = empReviews.length > 0
            ? empReviews.reduce((sum, r) => sum + (r.overall_rating || 0), 0) / empReviews.length
            : 0;

          const completedGoals = empGoals.filter(g => g.status === "completed").length;
          const goalCompletionRate = empGoals.length > 0 ? (completedGoals / empGoals.length) * 100 : 0;

          return {
            name: emp.full_name,
            department: emp.department,
            avg_rating: avgRating.toFixed(1),
            goals_completed: completedGoals,
            total_goals: empGoals.length,
            completion_rate: goalCompletionRate.toFixed(1)
          };
        });

        reportData = {
          title: reportTitle,
          generated_date: new Date().toISOString(),
          summary: performanceSummary,
          department_avg: {},
          top_performers: performanceSummary.sort((a, b) => parseFloat(b.avg_rating) - parseFloat(a.avg_rating)).slice(0, 5)
        };
      }

      // حفظ التقرير في قاعدة البيانات
      await base44.integrations.Core.InvokeLLM({
        prompt: `قم بإنشاء تقرير احترافي بصيغة PDF من البيانات التالية:\n${JSON.stringify(reportData, null, 2)}`,
        response_json_schema: {
          type: "object",
          properties: {
            summary: { type: "string" },
            key_findings: { type: "array", items: { type: "string" } },
            recommendations: { type: "array", items: { type: "string" } }
          }
        }
      });

      toast.success(`تم إنشاء ${reportTitle} بنجاح`);
      queryClient.invalidateQueries(['reports']);
    } catch (error) {
      console.error("Error generating report:", error);
      toast.error("خطأ في إنشاء التقرير");
    } finally {
      setGeneratingReport(false);
    }
  };

  const turnoverRisks = analyzeTurnoverRisks();
  const personalizedRecs = generatePersonalizedRecommendations();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-xl">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-gray-900">مساعد الموارد البشرية الذكي</h2>
            <p className="text-gray-600">تحليلات متقدمة وتوصيات مدعومة بالذكاء الاصطناعي</p>
          </div>
        </div>
        <Badge className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-4 py-2">
          <Sparkles className="w-4 h-4 ml-2" />
          AI Powered
        </Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="insights" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            رؤى تنبؤية
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            التقارير التلقائية
          </TabsTrigger>
          <TabsTrigger value="recommendations" className="flex items-center gap-2">
            <Target className="w-4 h-4" />
            توصيات مخصصة
          </TabsTrigger>
          <TabsTrigger value="risks" className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            تحليل المخاطر
          </TabsTrigger>
        </TabsList>

        {/* تحليل المخاطر */}
        <TabsContent value="risks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                تحليل مخاطر دوران الموظفين
              </CardTitle>
            </CardHeader>
            <CardContent>
              {turnoverRisks.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                  <p className="text-gray-600">لا توجد مخاطر عالية حالياً</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {turnoverRisks.map((risk, idx) => (
                    <motion.div
                      key={risk.employee_id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="border-r-4 border-red-500 bg-red-50 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-bold text-gray-900">{risk.employee}</h4>
                          <p className="text-sm text-gray-600">{risk.department}</p>
                        </div>
                        <Badge className={`
                          ${risk.riskLevel === "عالية جداً" ? "bg-red-600" : 
                            risk.riskLevel === "عالية" ? "bg-orange-500" : "bg-yellow-500"}
                          text-white
                        `}>
                          {risk.riskLevel}
                        </Badge>
                      </div>

                      <div className="mb-3">
                        <p className="text-sm font-semibold text-gray-700 mb-2">عوامل الخطر:</p>
                        <ul className="space-y-1">
                          {risk.factors.map((factor, i) => (
                            <li key={i} className="text-sm text-gray-600 flex items-center gap-2">
                              <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                              {factor}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-2">التوصيات:</p>
                        <ul className="space-y-1">
                          {risk.recommendations.map((rec, i) => (
                            <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                              <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                              {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* التقارير التلقائية */}
        <TabsContent value="reports" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => generateAutomatedReport("attendance")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Calendar className="w-5 h-5 text-blue-500" />
                  تقرير الحضور
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  تقرير شامل عن حضور الموظفين والساعات والإحصائيات
                </p>
                <Button 
                  className="w-full bg-gradient-to-r from-blue-500 to-cyan-500"
                  disabled={generatingReport}
                >
                  <Download className="w-4 h-4 ml-2" />
                  {generatingReport ? "جاري الإنشاء..." : "إنشاء التقرير"}
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => generateAutomatedReport("salary")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <DollarSign className="w-5 h-5 text-green-500" />
                  تقرير الرواتب
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  ملخص الرواتب والاستقطاعات والمدفوعات الشهرية
                </p>
                <Button 
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-500"
                  disabled={generatingReport}
                >
                  <Download className="w-4 h-4 ml-2" />
                  {generatingReport ? "جاري الإنشاء..." : "إنشاء التقرير"}
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => generateAutomatedReport("performance")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Activity className="w-5 h-5 text-purple-500" />
                  تقرير الأداء
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  تحليل شامل لأداء الموظفين والأهداف المحققة
                </p>
                <Button 
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500"
                  disabled={generatingReport}
                >
                  <Download className="w-4 h-4 ml-2" />
                  {generatingReport ? "جاري الإنشاء..." : "إنشاء التقرير"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* التوصيات المخصصة */}
        <TabsContent value="recommendations" className="space-y-4">
          {personalizedRecs.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">لا توجد توصيات حالياً</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {personalizedRecs.map((rec) => (
                <Card key={rec.employee_id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{rec.employee}</CardTitle>
                        <p className="text-sm text-gray-600">{rec.department} - {rec.position}</p>
                      </div>
                      <MessageSquare className="w-5 h-5 text-blue-500" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {rec.recommendations.map((r, idx) => (
                        <div 
                          key={idx}
                          className={`p-3 rounded-lg border-r-4 ${
                            r.type === "strength" ? "bg-green-50 border-green-500" :
                            r.type === "improvement" ? "bg-yellow-50 border-yellow-500" :
                            r.type === "urgent" ? "bg-red-50 border-red-500" :
                            r.type === "reminder" ? "bg-blue-50 border-blue-500" :
                            "bg-purple-50 border-purple-500"
                          }`}
                        >
                          <p className="text-sm text-gray-700">{r.message}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* الرؤى التنبؤية */}
        <TabsContent value="insights" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                  معدل الاحتفاظ المتوقع
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">
                  {(((employees.length - turnoverRisks.length) / employees.length) * 100).toFixed(1)}%
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {turnoverRisks.length} موظف معرض لخطر الاستقالة
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-500" />
                  متوسط الأداء العام
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">
                  {reviews.length > 0 
                    ? (reviews.reduce((sum, r) => sum + (r.overall_rating || 0), 0) / reviews.length).toFixed(1)
                    : "N/A"
                  }
                  <span className="text-lg text-gray-600">/5</span>
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  بناءً على {reviews.length} تقييم
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Target className="w-5 h-5 text-purple-500" />
                  معدل إنجاز الأهداف
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">
                  {goals.length > 0
                    ? ((goals.filter(g => g.status === "completed").length / goals.length) * 100).toFixed(1)
                    : "0"
                  }%
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {goals.filter(g => g.status === "completed").length} من {goals.length} هدف
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}