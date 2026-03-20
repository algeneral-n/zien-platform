import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Award, BookOpen, TrendingUp, Calendar, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function TrainingProgress({ employee, trainingRecords }) {
  const totalHours = trainingRecords.reduce((sum, t) => sum + (t.duration_hours || 0), 0);
  const completedCourses = trainingRecords.filter(t => t.status === 'completed').length;
  const inProgressCourses = trainingRecords.filter(t => t.status === 'in_progress').length;
  const avgCompletion = trainingRecords.length > 0
    ? trainingRecords.reduce((sum, t) => sum + (t.completion_percentage || 0), 0) / trainingRecords.length
    : 0;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
          <CardContent className="p-4 text-center">
            <BookOpen className="w-6 h-6 mx-auto mb-2 opacity-80" />
            <p className="text-2xl font-bold">{trainingRecords.length}</p>
            <p className="text-xs opacity-90">إجمالي الدورات</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-6 h-6 mx-auto mb-2 opacity-80" />
            <p className="text-2xl font-bold">{completedCourses}</p>
            <p className="text-xs opacity-90">مكتملة</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
          <CardContent className="p-4 text-center">
            <TrendingUp className="w-6 h-6 mx-auto mb-2 opacity-80" />
            <p className="text-2xl font-bold">{inProgressCourses}</p>
            <p className="text-xs opacity-90">جارية</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white">
          <CardContent className="p-4 text-center">
            <Award className="w-6 h-6 mx-auto mb-2 opacity-80" />
            <p className="text-2xl font-bold">{totalHours}</p>
            <p className="text-xs opacity-90">ساعة تدريب</p>
          </CardContent>
        </Card>
      </div>

      {/* Overall Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">التقدم الإجمالي</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">معدل الإنجاز</span>
              <span className="font-bold text-blue-600">{avgCompletion.toFixed(0)}%</span>
            </div>
            <Progress value={avgCompletion} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* Training Records */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">سجل التدريب</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {trainingRecords.length === 0 ? (
            <p className="text-center text-gray-500 py-8">لا توجد دورات مسجلة</p>
          ) : (
            trainingRecords.map((record, idx) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4 border border-indigo-200"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{record.training_title}</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {record.provider} • {record.duration_hours} ساعة
                    </p>
                  </div>
                  <Badge className={
                    record.status === 'completed' ? 'bg-green-100 text-green-700' :
                    record.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }>
                    {record.status === 'completed' ? '✅ مكتمل' :
                     record.status === 'in_progress' ? '🔄 جاري' : '📅 مخطط'}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">التقدم</span>
                    <span className="font-semibold">{record.completion_percentage || 0}%</span>
                  </div>
                  <Progress value={record.completion_percentage || 0} className="h-2" />
                </div>

                {record.score && (
                  <div className="mt-3 flex items-center gap-2">
                    <Award className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm font-semibold text-yellow-700">
                      النتيجة: {record.score}%
                    </span>
                  </div>
                )}

                {record.skills_gained?.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs text-gray-600 mb-2">المهارات المكتسبة:</p>
                    <div className="flex flex-wrap gap-1">
                      {record.skills_gained.map((skill, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {record.start_date ? new Date(record.start_date).toLocaleDateString('ar-SA') : 'غير محدد'}
                  </div>
                  {record.certificate_url && (
                    <Badge className="bg-yellow-100 text-yellow-700">
                      🏆 شهادة متاحة
                    </Badge>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Request New Training */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full">
            <Plus className="w-4 h-4 ml-2" />
            طلب تدريب جديد
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>طلب تدريب جديد</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label>عنوان الدورة المطلوبة</Label>
              <Input placeholder="مثال: دورة إدارة المشاريع" className="mt-1" />
            </div>
            <div>
              <Label>السبب</Label>
              <Textarea placeholder="لماذا تحتاج هذه الدورة؟" className="mt-1" rows={3} />
            </div>
            <Button className="w-full bg-purple-600">
              إرسال الطلب
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}