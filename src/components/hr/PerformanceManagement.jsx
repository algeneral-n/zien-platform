import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Award, Star, TrendingUp, Plus, Eye } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function PerformanceManagement({ companyId, employees = [] }) {
  const [showForm, setShowForm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [formData, setFormData] = useState({
    overall_rating: 3,
    performance_areas: {
      quality_of_work: 3,
      productivity: 3,
      teamwork: 3,
      communication: 3,
      initiative: 3
    },
    strengths: [],
    areas_for_improvement: [],
    goals: [],
    comments: ""
  });

  const queryClient = useQueryClient();

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', companyId],
    queryFn: () => base44.entities.PerformanceReview.filter({ company_id: companyId }),
    enabled: !!companyId
  });

  const createReview = useMutation({
    mutationFn: (data) => base44.entities.PerformanceReview.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['reviews']);
      toast.success('تم إنشاء التقييم بنجاح');
      setShowForm(false);
      resetForm();
    }
  });

  const resetForm = () => {
    setSelectedEmployee("");
    setFormData({
      overall_rating: 3,
      performance_areas: {
        quality_of_work: 3,
        productivity: 3,
        teamwork: 3,
        communication: 3,
        initiative: 3
      },
      strengths: [],
      areas_for_improvement: [],
      goals: [],
      comments: ""
    });
  };

  const handleSubmit = async () => {
    if (!selectedEmployee) {
      toast.error('يرجى اختيار موظف');
      return;
    }

    const user = await base44.auth.me();
    
    await createReview.mutateAsync({
      company_id: companyId,
      employee_id: selectedEmployee,
      review_date: new Date().toISOString().split('T')[0],
      review_period: `Q${Math.ceil((new Date().getMonth() + 1) / 3)} ${new Date().getFullYear()}`,
      reviewer_email: user.email,
      ...formData,
      status: 'submitted'
    });
  };

  const getRatingColor = (rating) => {
    if (rating >= 4.5) return 'text-green-600';
    if (rating >= 3.5) return 'text-blue-600';
    if (rating >= 2.5) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRatingLabel = (rating) => {
    if (rating >= 4.5) return 'ممتاز';
    if (rating >= 3.5) return 'جيد جداً';
    if (rating >= 2.5) return 'جيد';
    if (rating >= 1.5) return 'مقبول';
    return 'يحتاج تحسين';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Award className="w-6 h-6 text-purple-600" />
          إدارة الأداء والتقييم
        </h2>
        <Button onClick={() => setShowForm(true)} className="bg-purple-600">
          <Plus className="w-4 h-4 ml-2" />
          تقييم جديد
        </Button>
      </div>

      {/* Reviews List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reviews.map((review) => {
          const employee = employees.find(e => e.id === review.employee_id);
          
          return (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{employee?.full_name || 'موظف'}</CardTitle>
                      <p className="text-sm text-gray-500">{review.review_period}</p>
                    </div>
                    <div className={`text-2xl font-bold ${getRatingColor(review.overall_rating)}`}>
                      {review.overall_rating.toFixed(1)}
                      <Star className="w-5 h-5 inline ml-1" fill="currentColor" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Badge className={`${
                    review.overall_rating >= 4.5 ? 'bg-green-100 text-green-700' :
                    review.overall_rating >= 3.5 ? 'bg-blue-100 text-blue-700' :
                    review.overall_rating >= 2.5 ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {getRatingLabel(review.overall_rating)}
                  </Badge>

                  <div className="space-y-1 text-sm">
                    <p className="flex justify-between">
                      <span className="text-gray-600">جودة العمل:</span>
                      <span className="font-semibold">{review.performance_areas?.quality_of_work || 'N/A'}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-gray-600">الإنتاجية:</span>
                      <span className="font-semibold">{review.performance_areas?.productivity || 'N/A'}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-gray-600">العمل الجماعي:</span>
                      <span className="font-semibold">{review.performance_areas?.teamwork || 'N/A'}</span>
                    </p>
                  </div>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="w-full">
                        <Eye className="w-4 h-4 ml-2" />
                        عرض التفاصيل
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>تقييم الأداء - {employee?.full_name}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-semibold mb-2">نقاط القوة:</h4>
                          <ul className="list-disc list-inside space-y-1">
                            {review.strengths?.map((s, i) => (
                              <li key={i} className="text-sm text-gray-700">{s}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-semibold mb-2">مجالات التحسين:</h4>
                          <ul className="list-disc list-inside space-y-1">
                            {review.areas_for_improvement?.map((a, i) => (
                              <li key={i} className="text-sm text-gray-700">{a}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-semibold mb-2">تعليقات المقيّم:</h4>
                          <p className="text-sm text-gray-700">{review.comments}</p>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Create Review Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تقييم أداء جديد</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>الموظف</Label>
              <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر موظف" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map(emp => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.full_name} - {emp.position}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>التقييم الإجمالي (1-5)</Label>
              <Input
                type="number"
                min="1"
                max="5"
                step="0.5"
                value={formData.overall_rating}
                onChange={(e) => setFormData({...formData, overall_rating: parseFloat(e.target.value)})}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>جودة العمل</Label>
                <Input
                  type="number"
                  min="1"
                  max="5"
                  value={formData.performance_areas.quality_of_work}
                  onChange={(e) => setFormData({
                    ...formData,
                    performance_areas: {...formData.performance_areas, quality_of_work: parseInt(e.target.value)}
                  })}
                />
              </div>
              <div>
                <Label>الإنتاجية</Label>
                <Input
                  type="number"
                  min="1"
                  max="5"
                  value={formData.performance_areas.productivity}
                  onChange={(e) => setFormData({
                    ...formData,
                    performance_areas: {...formData.performance_areas, productivity: parseInt(e.target.value)}
                  })}
                />
              </div>
              <div>
                <Label>العمل الجماعي</Label>
                <Input
                  type="number"
                  min="1"
                  max="5"
                  value={formData.performance_areas.teamwork}
                  onChange={(e) => setFormData({
                    ...formData,
                    performance_areas: {...formData.performance_areas, teamwork: parseInt(e.target.value)}
                  })}
                />
              </div>
              <div>
                <Label>التواصل</Label>
                <Input
                  type="number"
                  min="1"
                  max="5"
                  value={formData.performance_areas.communication}
                  onChange={(e) => setFormData({
                    ...formData,
                    performance_areas: {...formData.performance_areas, communication: parseInt(e.target.value)}
                  })}
                />
              </div>
            </div>

            <div>
              <Label>التعليقات</Label>
              <Textarea
                value={formData.comments}
                onChange={(e) => setFormData({...formData, comments: e.target.value})}
                placeholder="اكتب ملاحظاتك وتعليقاتك هنا..."
                rows={4}
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowForm(false)}>
                إلغاء
              </Button>
              <Button onClick={handleSubmit} disabled={createReview.isPending}>
                {createReview.isPending ? 'جاري الحفظ...' : 'حفظ التقييم'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}