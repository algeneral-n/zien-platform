import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Target, Plus, TrendingUp, Award, AlertCircle, CheckCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function PerformanceManagementSystem({ companyId, employees }) {
  const [goalDialogOpen, setGoalDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: goals = [] } = useQuery({
    queryKey: ['employee_goals', companyId],
    queryFn: () => base44.entities.EmployeeGoal.filter({ company_id: companyId }),
    enabled: !!companyId
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['performance_reviews', companyId],
    queryFn: () => base44.entities.PerformanceReview.filter({ company_id: companyId }, '-review_date'),
    enabled: !!companyId
  });

  const [goalForm, setGoalForm] = useState({
    employee_id: "",
    goal_title: "",
    goal_description: "",
    goal_type: "performance",
    target_value: 0,
    deadline: "",
    review_cycle: "quarterly",
    smart_criteria: {
      specific: "",
      measurable: "",
      achievable: "",
      relevant: "",
      time_bound: ""
    }
  });

  const [reviewForm, setReviewForm] = useState({
    employee_id: "",
    review_period: "",
    overall_rating: 3,
    performance_areas: {
      quality_of_work: 3,
      productivity: 3,
      teamwork: 3,
      communication: 3,
      initiative: 3
    },
    comments: ""
  });

  const createGoalMutation = useMutation({
    mutationFn: (data) => {
      const employee = employees.find(e => e.id === data.employee_id);
      return base44.entities.EmployeeGoal.create({
        company_id: companyId,
        employee_name: employee?.full_name || "",
        start_date: new Date().toISOString().split('T')[0],
        ...data
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['employee_goals']);
      toast.success("تم إنشاء الهدف");
      setGoalDialogOpen(false);
    }
  });

  const createReviewMutation = useMutation({
    mutationFn: async (data) => {
      const user = await base44.auth.me();
      return base44.entities.PerformanceReview.create({
        company_id: companyId,
        review_date: new Date().toISOString().split('T')[0],
        reviewer_email: user.email,
        ...data
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['performance_reviews']);
      toast.success("تم حفظ التقييم");
      setReviewDialogOpen(false);
    }
  });

  const upcomingReviews = goals.filter(goal => {
    const deadline = new Date(goal.deadline);
    const now = new Date();
    const daysUntil = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
    return daysUntil <= 30 && daysUntil > 0 && goal.status !== 'completed';
  });

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
          <CardContent className="p-6">
            <Target className="w-8 h-8 mb-2" />
            <p className="text-sm opacity-90">إجمالي الأهداف</p>
            <p className="text-3xl font-bold">{goals.length}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
          <CardContent className="p-6">
            <CheckCircle className="w-8 h-8 mb-2" />
            <p className="text-sm opacity-90">مكتملة</p>
            <p className="text-3xl font-bold">
              {goals.filter(g => g.status === 'completed').length}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white">
          <CardContent className="p-6">
            <AlertCircle className="w-8 h-8 mb-2" />
            <p className="text-sm opacity-90">قيد الخطر</p>
            <p className="text-3xl font-bold">
              {goals.filter(g => g.status === 'at_risk').length}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
          <CardContent className="p-6">
            <Award className="w-8 h-8 mb-2" />
            <p className="text-sm opacity-90">التقييمات</p>
            <p className="text-3xl font-bold">{reviews.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Reviews Alert */}
      {upcomingReviews.length > 0 && (
        <Card className="border-orange-300 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-orange-600" />
              <p className="font-bold text-orange-800">
                {upcomingReviews.length} أهداف تحتاج مراجعة خلال 30 يوم
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Goals Management */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            إدارة الأهداف (SMART)
          </CardTitle>
          <Dialog open={goalDialogOpen} onOpenChange={setGoalDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-600 to-cyan-600">
                <Plus className="w-4 h-4 ml-2" />
                هدف جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>تحديد هدف SMART</DialogTitle>
              </DialogHeader>
              <form onSubmit={(e) => { e.preventDefault(); createGoalMutation.mutate(goalForm); }} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>الموظف</Label>
                    <Select value={goalForm.employee_id} onValueChange={(v) => setGoalForm({ ...goalForm, employee_id: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر موظف" />
                      </SelectTrigger>
                      <SelectContent>
                        {employees.map(emp => (
                          <SelectItem key={emp.id} value={emp.id}>{emp.full_name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>نوع الهدف</Label>
                    <Select value={goalForm.goal_type} onValueChange={(v) => setGoalForm({ ...goalForm, goal_type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="performance">أداء</SelectItem>
                        <SelectItem value="development">تطوير</SelectItem>
                        <SelectItem value="sales">مبيعات</SelectItem>
                        <SelectItem value="productivity">إنتاجية</SelectItem>
                        <SelectItem value="quality">جودة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>عنوان الهدف</Label>
                  <Input
                    value={goalForm.goal_title}
                    onChange={(e) => setGoalForm({ ...goalForm, goal_title: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label>الوصف</Label>
                  <Textarea
                    value={goalForm.goal_description}
                    onChange={(e) => setGoalForm({ ...goalForm, goal_description: e.target.value })}
                  />
                </div>

                <div className="border rounded-lg p-4 bg-purple-50">
                  <h4 className="font-semibold mb-3">معايير SMART</h4>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs">Specific (محدد)</Label>
                      <Input
                        value={goalForm.smart_criteria.specific}
                        onChange={(e) => setGoalForm({
                          ...goalForm,
                          smart_criteria: { ...goalForm.smart_criteria, specific: e.target.value }
                        })}
                        placeholder="ما الذي تريد تحقيقه بالضبط؟"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Measurable (قابل للقياس)</Label>
                      <Input
                        value={goalForm.smart_criteria.measurable}
                        onChange={(e) => setGoalForm({
                          ...goalForm,
                          smart_criteria: { ...goalForm.smart_criteria, measurable: e.target.value }
                        })}
                        placeholder="كيف ستقيس التقدم؟"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Achievable (قابل للتحقيق)</Label>
                      <Input
                        value={goalForm.smart_criteria.achievable}
                        onChange={(e) => setGoalForm({
                          ...goalForm,
                          smart_criteria: { ...goalForm.smart_criteria, achievable: e.target.value }
                        })}
                        placeholder="هل الهدف واقعي؟"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Relevant (ذو صلة)</Label>
                      <Input
                        value={goalForm.smart_criteria.relevant}
                        onChange={(e) => setGoalForm({
                          ...goalForm,
                          smart_criteria: { ...goalForm.smart_criteria, relevant: e.target.value }
                        })}
                        placeholder="لماذا هذا الهدف مهم؟"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Time-bound (محدد بوقت)</Label>
                      <Input
                        value={goalForm.smart_criteria.time_bound}
                        onChange={(e) => setGoalForm({
                          ...goalForm,
                          smart_criteria: { ...goalForm.smart_criteria, time_bound: e.target.value }
                        })}
                        placeholder="متى يجب تحقيق الهدف؟"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>القيمة المستهدفة</Label>
                    <Input
                      type="number"
                      value={goalForm.target_value}
                      onChange={(e) => setGoalForm({ ...goalForm, target_value: Number(e.target.value) })}
                      required
                    />
                  </div>
                  <div>
                    <Label>الموعد النهائي</Label>
                    <Input
                      type="date"
                      value={goalForm.deadline}
                      onChange={(e) => setGoalForm({ ...goalForm, deadline: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label>دورة المراجعة</Label>
                    <Select value={goalForm.review_cycle} onValueChange={(v) => setGoalForm({ ...goalForm, review_cycle: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="quarterly">ربع سنوي</SelectItem>
                        <SelectItem value="semi_annual">نصف سنوي</SelectItem>
                        <SelectItem value="annual">سنوي</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button type="submit" className="w-full">إنشاء الهدف</Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {goals.map((goal, index) => {
              const daysLeft = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24));
              
              return (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="hover:shadow-lg transition-all">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-bold text-lg">{goal.goal_title}</h3>
                        <Badge className={
                          goal.status === 'completed' ? 'bg-green-600' :
                          goal.status === 'at_risk' ? 'bg-red-600' :
                          goal.status === 'in_progress' ? 'bg-blue-600' :
                          'bg-gray-600'
                        }>
                          {goal.status === 'completed' ? 'مكتمل' :
                           goal.status === 'at_risk' ? 'خطر' :
                           goal.status === 'in_progress' ? 'جاري' : 'لم يبدأ'}
                        </Badge>
                      </div>

                      <p className="text-sm text-gray-600 mb-3">{goal.employee_name}</p>

                      <div className="space-y-2 text-sm mb-4">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">التقدم:</span>
                          <span className="font-bold">{goal.progress_percentage || 0}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-blue-600 to-cyan-600 h-2 rounded-full"
                            style={{ width: `${goal.progress_percentage || 0}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">المستهدف:</span>
                          <span className="font-bold">{goal.target_value}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">الحالي:</span>
                          <span className="font-bold text-blue-600">{goal.current_value || 0}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">المراجعة:</span>
                          <span className="font-semibold">
                            {goal.review_cycle === 'quarterly' ? 'ربع سنوي' :
                             goal.review_cycle === 'semi_annual' ? 'نصف سنوي' : 'سنوي'}
                          </span>
                        </div>
                      </div>

                      {daysLeft > 0 && daysLeft <= 30 && (
                        <div className="flex items-center gap-2 text-xs text-orange-600 bg-orange-50 p-2 rounded">
                          <Clock className="w-3 h-3" />
                          <span>متبقي {daysLeft} يوم</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Performance Reviews */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            دورات تقييم الأداء
          </CardTitle>
          <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-purple-600 to-pink-600">
                <Plus className="w-4 h-4 ml-2" />
                تقييم جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>تقييم أداء موظف</DialogTitle>
              </DialogHeader>
              <form onSubmit={(e) => { e.preventDefault(); createReviewMutation.mutate(reviewForm); }} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>الموظف</Label>
                    <Select value={reviewForm.employee_id} onValueChange={(v) => setReviewForm({ ...reviewForm, employee_id: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر موظف" />
                      </SelectTrigger>
                      <SelectContent>
                        {employees.map(emp => (
                          <SelectItem key={emp.id} value={emp.id}>{emp.full_name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>الفترة</Label>
                    <Input
                      value={reviewForm.review_period}
                      onChange={(e) => setReviewForm({ ...reviewForm, review_period: e.target.value })}
                      placeholder="Q1 2024"
                    />
                  </div>
                </div>

                <div className="border rounded-lg p-4 bg-blue-50">
                  <h4 className="font-semibold mb-3">مجالات الأداء (1-5)</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries({
                      quality_of_work: "جودة العمل",
                      productivity: "الإنتاجية",
                      teamwork: "العمل الجماعي",
                      communication: "التواصل",
                      initiative: "المبادرة"
                    }).map(([key, label]) => (
                      <div key={key}>
                        <Label className="text-xs">{label}</Label>
                        <Input
                          type="number"
                          min="1"
                          max="5"
                          value={reviewForm.performance_areas[key]}
                          onChange={(e) => setReviewForm({
                            ...reviewForm,
                            performance_areas: {
                              ...reviewForm.performance_areas,
                              [key]: Number(e.target.value)
                            }
                          })}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>التقييم الإجمالي (1-5)</Label>
                  <Input
                    type="number"
                    min="1"
                    max="5"
                    value={reviewForm.overall_rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, overall_rating: Number(e.target.value) })}
                  />
                </div>

                <div>
                  <Label>التعليقات</Label>
                  <Textarea
                    value={reviewForm.comments}
                    onChange={(e) => setReviewForm({ ...reviewForm, comments: e.target.value })}
                    rows={4}
                  />
                </div>

                <Button type="submit" className="w-full">حفظ التقييم</Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {reviews.slice(0, 5).map(review => (
              <div key={review.id} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-semibold">موظف ID: {review.employee_id}</p>
                    <p className="text-sm text-gray-600">{review.review_period}</p>
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-2">
                      <Award className="w-5 h-5 text-yellow-500" />
                      <span className="text-2xl font-bold">{review.overall_rating}/5</span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-2">{review.comments}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}