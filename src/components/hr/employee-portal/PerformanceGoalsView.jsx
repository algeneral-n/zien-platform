import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Target, 
  TrendingUp, 
  Calendar, 
  CheckCircle,
  Clock,
  AlertTriangle,
  Award,
  Star
} from "lucide-react";
import { motion } from "framer-motion";

export default function PerformanceGoalsView({ employee }) {
  const { data: goals = [] } = useQuery({
    queryKey: ['goals', employee.id],
    queryFn: () => base44.entities.EmployeeGoal.filter({ 
      company_id: employee.company_id,
      employee_id: employee.id 
    })
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', employee.id],
    queryFn: () => base44.entities.PerformanceReview.filter({ 
      company_id: employee.company_id,
      employee_id: employee.id 
    })
  });

  const activeGoals = goals.filter(g => g.status !== "completed" && g.status !== "cancelled");
  const completedGoals = goals.filter(g => g.status === "completed");
  const latestReview = reviews.sort((a, b) => new Date(b.review_date) - new Date(a.review_date))[0];

  const getGoalStatusColor = (goal) => {
    if (goal.status === "completed") return "bg-green-500";
    if (goal.status === "at_risk") return "bg-red-500";
    if (goal.status === "in_progress") return "bg-blue-500";
    return "bg-gray-500";
  };

  const getGoalStatusLabel = (status) => {
    const labels = {
      not_started: "لم تبدأ",
      in_progress: "قيد التنفيذ",
      at_risk: "في خطر",
      completed: "مكتملة",
      cancelled: "ملغاة"
    };
    return labels[status] || status;
  };

  const calculateDaysUntilDeadline = (deadline) => {
    const days = Math.floor((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    return days;
  };

  return (
    <div className="space-y-6">
      {/* Performance Summary */}
      {latestReview && (
        <Card className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Award className="w-6 h-6" />
              آخر تقييم أداء
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-lg">التقييم الإجمالي</span>
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-6 h-6 ${
                        star <= (latestReview.overall_rating || 0)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-white/30"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-2xl font-bold">{latestReview.overall_rating}/5</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-sm text-white/80">تاريخ التقييم</p>
                <p className="font-bold">{new Date(latestReview.review_date).toLocaleDateString('ar')}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-sm text-white/80">التقييم القادم</p>
                <p className="font-bold">{latestReview.next_review_date ? new Date(latestReview.next_review_date).toLocaleDateString('ar') : 'لم يحدد'}</p>
              </div>
            </div>

            {latestReview.strengths && (
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-sm text-white/80 mb-1">نقاط القوة</p>
                <p className="text-sm">{latestReview.strengths}</p>
              </div>
            )}

            {latestReview.areas_for_improvement && (
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-sm text-white/80 mb-1">مجالات التحسين</p>
                <p className="text-sm">{latestReview.areas_for_improvement}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Goals Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">الأهداف النشطة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Target className="w-8 h-8 text-blue-500" />
              <span className="text-3xl font-bold">{activeGoals.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">الأهداف المكتملة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-green-500" />
              <span className="text-3xl font-bold">{completedGoals.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">معدل الإنجاز</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-purple-500" />
              <span className="text-3xl font-bold">
                {goals.length > 0 ? ((completedGoals.length / goals.length) * 100).toFixed(0) : 0}%
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Goals */}
      <div>
        <h3 className="text-2xl font-black text-gray-900 mb-4 flex items-center gap-2">
          <Target className="w-6 h-6 text-blue-500" />
          الأهداف النشطة
        </h3>

        {activeGoals.length === 0 ? (
          <Card className="bg-gray-50">
            <CardContent className="p-8 text-center text-gray-500">
              لا توجد أهداف نشطة حالياً
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {activeGoals.map((goal, idx) => {
              const daysUntilDeadline = calculateDaysUntilDeadline(goal.deadline);
              const isOverdue = daysUntilDeadline < 0;
              const isUrgent = daysUntilDeadline <= 7 && daysUntilDeadline >= 0;

              return (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900 mb-1">{goal.goal_title}</h4>
                          <p className="text-sm text-gray-600">{goal.goal_description}</p>
                        </div>
                        <Badge className={getGoalStatusColor(goal) + " text-white"}>
                          {getGoalStatusLabel(goal.status)}
                        </Badge>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span className="text-gray-600">التقدم</span>
                            <span className="font-bold">{goal.progress_percentage}%</span>
                          </div>
                          <Progress value={goal.progress_percentage} className="h-2" />
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div className="flex items-center gap-2 text-gray-600">
                            <Calendar className="w-4 h-4" />
                            <span>الموعد النهائي: {new Date(goal.deadline).toLocaleDateString('ar')}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {isOverdue ? (
                              <Badge className="bg-red-500 text-white">
                                <AlertTriangle className="w-3 h-3 ml-1" />
                                متأخر {Math.abs(daysUntilDeadline)} يوم
                              </Badge>
                            ) : isUrgent ? (
                              <Badge className="bg-yellow-500 text-white">
                                <Clock className="w-3 h-3 ml-1" />
                                باقي {daysUntilDeadline} يوم
                              </Badge>
                            ) : (
                              <Badge variant="outline">
                                <Clock className="w-3 h-3 ml-1" />
                                باقي {daysUntilDeadline} يوم
                              </Badge>
                            )}
                          </div>
                        </div>

                        {goal.smart_criteria && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-3">
                            <p className="text-xs font-semibold text-blue-900 mb-2">معايير SMART:</p>
                            <ul className="text-xs text-blue-800 space-y-1">
                              {goal.smart_criteria.specific && (
                                <li>• <strong>محدد:</strong> {goal.smart_criteria.specific}</li>
                              )}
                              {goal.smart_criteria.measurable && (
                                <li>• <strong>قابل للقياس:</strong> {goal.smart_criteria.measurable}</li>
                              )}
                            </ul>
                          </div>
                        )}

                        {goal.manager_feedback && (
                          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                            <p className="text-xs font-semibold text-purple-900 mb-1">ملاحظات المدير:</p>
                            <p className="text-xs text-purple-800">{goal.manager_feedback}</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div>
          <h3 className="text-2xl font-black text-gray-900 mb-4 flex items-center gap-2">
            <CheckCircle className="w-6 h-6 text-green-500" />
            الأهداف المكتملة
          </h3>

          <div className="space-y-2">
            {completedGoals.slice(0, 5).map((goal, idx) => (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="font-semibold text-gray-900">{goal.goal_title}</span>
                      </div>
                      <Badge className="bg-green-500 text-white">
                        مكتمل
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}