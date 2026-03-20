import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  FileText, 
  Download, 
  ExternalLink,
  Shield,
  Users,
  Briefcase,
  Calendar
} from "lucide-react";
import { motion } from "framer-motion";

export default function PoliciesDocuments({ companyId }) {
  const { data: policies = [] } = useQuery({
    queryKey: ['policies', companyId],
    queryFn: () => base44.entities.HRPolicy.filter({ company_id: companyId }),
    initialData: []
  });

  // سياسات افتراضية إذا لم توجد في قاعدة البيانات
  const defaultPolicies = [
    {
      id: "1",
      title: "سياسة الإجازات",
      category: "leaves",
      description: "تفاصيل حول أنواع الإجازات المتاحة وإجراءات الحصول عليها",
      icon: Calendar,
      color: "from-blue-500 to-cyan-500",
      content: `
سياسة الإجازات

1. الإجازة السنوية:
   - 30 يوم عمل سنوياً
   - يمكن ترحيل 10 أيام للسنة التالية
   - تُحسب الإجازة بالأيام التقويمية

2. الإجازة المرضية:
   - 90 يوماً في السنة (مدفوعة بالكامل لأول 15 يوم)
   - تتطلب شهادة طبية

3. إجازة الأمومة:
   - 60 يوماً مدفوعة بالكامل
   - يمكن تمديدها لـ 45 يوم إضافي بنصف راتب

4. إجازات خاصة:
   - الزواج: 5 أيام
   - الوفاة (قريب من الدرجة الأولى): 5 أيام
      `
    },
    {
      id: "2",
      title: "سياسة ساعات العمل",
      category: "work_hours",
      description: "أوقات العمل الرسمية وسياسة العمل الإضافي",
      icon: Briefcase,
      color: "from-purple-500 to-pink-500",
      content: `
سياسة ساعات العمل

1. أوقات العمل:
   - من الأحد إلى الخميس
   - من 8:00 صباحاً إلى 5:00 مساءً
   - ساعة استراحة من 12:00 إلى 1:00

2. العمل الإضافي:
   - يُدفع بمعدل 125% من الراتب الأساسي
   - يتطلب موافقة مسبقة من المدير المباشر
   - يُحتسب بالساعة

3. المرونة:
   - يمكن التفاوض على ساعات مرنة مع الإدارة
   - العمل عن بعد متاح يومين في الأسبوع (حسب طبيعة العمل)
      `
    },
    {
      id: "3",
      title: "قواعد السلوك المهني",
      category: "conduct",
      description: "المعايير الأخلاقية والسلوكية المتوقعة في بيئة العمل",
      icon: Shield,
      color: "from-green-500 to-emerald-500",
      content: `
قواعد السلوك المهني

1. الاحترام المتبادل:
   - معاملة جميع الزملاء باحترام
   - عدم التمييز بأي شكل من الأشكال

2. السرية:
   - الحفاظ على سرية معلومات الشركة والعملاء
   - عدم مشاركة معلومات حساسة

3. المظهر المهني:
   - ارتداء ملابس مناسبة لبيئة العمل
   - الحفاظ على مظهر احترافي

4. استخدام موارد الشركة:
   - استخدام معدات الشركة للأغراض العملية فقط
   - الحفاظ على الممتلكات العامة
      `
    },
    {
      id: "4",
      title: "سياسة التطوير والتدريب",
      category: "training",
      description: "فرص التطوير المهني والتدريب المتاحة للموظفين",
      icon: Users,
      color: "from-orange-500 to-red-500",
      content: `
سياسة التطوير والتدريب

1. برامج التدريب:
   - دورات تدريبية منتظمة في المهارات الأساسية
   - ورش عمل متخصصة حسب المجال

2. الدعم المالي:
   - تغطية كاملة لتكاليف التدريب المعتمد
   - بدل كتب ومواد تعليمية حتى 500 درهم سنوياً

3. فرص التطور الوظيفي:
   - مسارات واضحة للترقية
   - تقييم أداء نصف سنوي
   - برنامج الإرشاد والتوجيه

4. الشهادات المهنية:
   - دعم الحصول على شهادات مهنية
   - مكافآت عند النجاح في الاختبارات
      `
    }
  ];

  const allPolicies = policies.length > 0 ? policies : defaultPolicies;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-black text-gray-900 mb-2 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-blue-500" />
          السياسات والوثائق
        </h3>
        <p className="text-gray-600">اطلع على سياسات الشركة وقوانين العمل</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {allPolicies.map((policy, idx) => {
          const Icon = policy.icon || FileText;
          
          return (
            <motion.div
              key={policy.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="hover:shadow-xl transition-all cursor-pointer h-full">
                <CardHeader>
                  <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 bg-gradient-to-br ${policy.color || 'from-gray-500 to-gray-600'} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-1">{policy.title}</CardTitle>
                      <p className="text-sm text-gray-600">{policy.description}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {policy.content && (
                    <div className="bg-gray-50 rounded-lg p-4 max-h-40 overflow-y-auto">
                      <pre className="text-xs text-gray-700 whitespace-pre-wrap font-sans">
                        {policy.content}
                      </pre>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {policy.document_url ? (
                      <>
                        <Button
                          onClick={() => window.open(policy.document_url, '_blank')}
                          className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600"
                          size="sm"
                        >
                          <ExternalLink className="w-4 h-4 ml-2" />
                          عرض المستند
                        </Button>
                        <Button
                          onClick={() => window.open(policy.document_url, '_blank')}
                          variant="outline"
                          size="sm"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      </>
                    ) : (
                      <Badge variant="outline" className="w-full justify-center py-2">
                        متاح للقراءة فقط
                      </Badge>
                    )}
                  </div>

                  {policy.last_updated && (
                    <p className="text-xs text-gray-500 text-center">
                      آخر تحديث: {new Date(policy.last_updated).toLocaleDateString('ar')}
                    </p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Important Notice */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <Shield className="w-8 h-8 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-bold text-gray-900 mb-2">إشعار مهم</h4>
              <p className="text-sm text-gray-700">
                جميع السياسات المذكورة أعلاه ملزمة لجميع الموظفين. يرجى قراءتها بعناية والالتزام بها.
                في حال وجود أي استفسار، يرجى التواصل مع قسم الموارد البشرية.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}