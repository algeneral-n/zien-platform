import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, Star, Target, CheckCircle, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function PerformanceView({ employee, reviews }) {
  const latestReview = reviews[0];
  const avgRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + (r.overall_rating || 0), 0) / reviews.length
    : 0;

  if (!latestReview) {
    return (
      <Card>
        <CardContent className="py-20 text-center">
          <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600">لا توجد تقييمات بعد</p>
        </CardContent>
      </Card>
    );
  }

  const performanceAreas = latestReview.performance_areas || {};

  return (
    <div className="space-y-6">
      {/* Overall Rating */}
      <Card className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
        <CardContent className="p-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90 mb-2">التقييم الإجمالي</p>
              <div className="flex items-center gap-2">
                <p className="text-6xl font-bold">{latestReview.overall_rating.toFixed(1)}</p>
                <div className="flex flex-col">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < latestReview.overall_rating ? 'fill-yellow-300 text-yellow-300' : 'text-white/30'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs opacity-80 mt-1">من 5 نجوم</p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-90">تاريخ التقييم</p>
              <p className="text-lg font-bold">
                {new Date(latestReview.review_date).toLocaleDateString('ar-SA')}
              </p>
              <p className="text-xs opacity-80">{latestReview.review_period}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Areas */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">تقييم المجالات</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(performanceAreas).map(([area, rating], idx) => {
            const percentage = (rating / 5) * 100;
            const areaLabels = {
              quality_of_work: 'جودة العمل',
              productivity: 'الإنتاجية',
              teamwork: 'العمل الجماعي',
              communication: 'التواصل',
              initiative: 'المبادرة'
            };
            
            return (
              <motion.div
                key={area}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-gray-700">
                    {areaLabels[area] || area}
                  </span>
                  <Badge className={
                    rating >= 4 ? 'bg-green-100 text-green-700' :
                    rating >= 3 ? 'bg-blue-100 text-blue-700' :
                    'bg-orange-100 text-orange-700'
                  }>
                    {rating}/5
                  </Badge>
                </div>
                <Progress value={percentage} className="h-2" />
              </motion.div>
            );
          })}
        </CardContent>
      </Card>

      {/* Strengths & Improvements */}
      <div className="grid grid-cols-2 gap-6">
        <Card className="border-2 border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-green-700">
              <CheckCircle className="w-5 h-5" />
              نقاط القوة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {latestReview.strengths?.map((strength, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span className="text-sm text-gray-700">{strength}</span>
                </li>
              )) || <p className="text-sm text-gray-500">لا توجد</p>}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-2 border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-orange-700">
              <AlertCircle className="w-5 h-5" />
              مجالات التحسين
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {latestReview.areas_for_improvement?.map((area, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-orange-600 font-bold">→</span>
                  <span className="text-sm text-gray-700">{area}</span>
                </li>
              )) || <p className="text-sm text-gray-500">لا توجد</p>}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Goals */}
      {latestReview.goals?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-600" />
              الأهداف المحددة
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {latestReview.goals.map((goal, idx) => (
              <div key={idx} className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">{goal.goal}</h4>
                  <Badge className={
                    goal.status === 'completed' ? 'bg-green-100 text-green-700' :
                    goal.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }>
                    {goal.status === 'completed' ? '✅ مكتمل' :
                     goal.status === 'in_progress' ? '🔄 جاري' : '📅 معلق'}
                  </Badge>
                </div>
                {goal.deadline && (
                  <p className="text-sm text-gray-600">
                    <Calendar className="w-3 h-3 inline ml-1" />
                    الموعد النهائي: {new Date(goal.deadline).toLocaleDateString('ar-SA')}
                  </p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Comments */}
      {latestReview.comments && (
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-lg text-blue-700">تعليقات المقيّم</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 whitespace-pre-wrap">{latestReview.comments}</p>
          </CardContent>
        </Card>
      )}

      {/* Employee Comments */}
      {latestReview.employee_comments && (
        <Card className="bg-purple-50 border-purple-200">
          <CardHeader>
            <CardTitle className="text-lg text-purple-700">تعليقاتك</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 whitespace-pre-wrap">{latestReview.employee_comments}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}