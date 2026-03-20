import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

/**
 * هيكل وتوضيح كيفية تسجيل الدخول في منصة ZIEN
 */
export default function LoginStructure() {
  const loginMethods = [
    {
      title: "1️⃣ تسجيل الدخول عبر Google",
      description: "سريع وآمن - استخدم حساب Google الخاص بك",
      steps: [
        "اضغط على 'متابعة مع Google'",
        "اختر حساب Google",
        "سيتم توجيهك للوحة التحكم تلقائياً"
      ],
      color: "from-red-50 to-orange-50",
      border: "border-red-300"
    },
    {
      title: "2️⃣ تسجيل الدخول عبر Microsoft",
      description: "مثالي لمستخدمي Office 365",
      steps: [
        "اضغط على 'متابعة مع Microsoft'",
        "أدخل بيانات Microsoft",
        "تسجيل دخول تلقائي للوحة التحكم"
      ],
      color: "from-blue-50 to-cyan-50",
      border: "border-blue-300"
    },
    {
      title: "3️⃣ تسجيل الدخول عبر البريد وكلمة المرور",
      description: "الطريقة التقليدية",
      steps: [
        "أدخل البريد الإلكتروني المسجل",
        "أدخل كلمة المرور",
        "اضغط على 'تسجيل الدخول'"
      ],
      color: "from-green-50 to-emerald-50",
      border: "border-green-300"
    }
  ];

  const userTypes = [
    {
      type: "👑 المؤسس",
      email: "algeneral.n.s@gmail.com",
      dashboard: "FounderDashboard - لوحة تحكم المؤسس",
      access: "صلاحيات كاملة على كل شيء"
    },
    {
      type: "🏢 مسؤول شركة",
      email: "admin@company.com",
      dashboard: "AccountingDashboard - لوحة التحكم المحاسبية",
      access: "صلاحيات كاملة على شركته"
    },
    {
      type: "👤 موظف",
      email: "employee@company.com",
      dashboard: "EmployeePortal - بوابة الموظف",
      access: "صلاحيات محدودة حسب دوره"
    }
  ];

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-black text-gray-900 mb-2">
          📋 هيكل تسجيل الدخول في منصة ZIEN
        </h1>
        <p className="text-gray-600 text-lg">
          دليل شامل لكيفية الدخول للمنصة حسب نوع المستخدم
        </p>
      </motion.div>

      {/* طرق تسجيل الدخول */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          طرق تسجيل الدخول المتاحة
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {loginMethods.map((method, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`border-2 ${method.border} bg-gradient-to-br ${method.color}`}>
                <CardHeader>
                  <CardTitle className="text-lg">{method.title}</CardTitle>
                  <p className="text-sm text-gray-600 mt-2">{method.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {method.steps.map((step, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{step}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* أنواع المستخدمين والتوجيه */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          التوجيه حسب نوع المستخدم
        </h2>
        <Card className="border-2 border-purple-300">
          <CardContent className="p-6">
            <div className="space-y-4">
              {userTypes.map((user, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.15 }}
                  className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">
                        {user.type}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">
                        <span className="font-semibold">مثال:</span> {user.email}
                      </p>
                      <div className="flex items-center gap-2 text-sm">
                        <ArrowRight className="w-4 h-4 text-blue-600" />
                        <span className="font-semibold text-blue-600">{user.dashboard}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{user.access}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ملاحظات هامة */}
      <Card className="border-2 border-yellow-300 bg-gradient-to-br from-yellow-50 to-orange-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            ⚠️ ملاحظات هامة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <span className="text-sm text-gray-700">
                <strong>الفترة التجريبية:</strong> 30 يوم مجاناً لجميع الخطط - بدون بطاقة ائتمان
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <span className="text-sm text-gray-700">
                <strong>التحقق التلقائي:</strong> يتم فحص البريد الإلكتروني والتوجيه للوحة المناسبة تلقائياً
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <span className="text-sm text-gray-700">
                <strong>أمان متقدم:</strong> جميع طرق تسجيل الدخول محمية بأعلى معايير الأمان
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <span className="text-sm text-gray-700">
                <strong>دعم متعدد اللغات:</strong> المنصة تدعم 15 لغة عالمية
              </span>
            </li>
          </ul>
        </CardContent>
      </Card>

      {/* صفحات التسجيل */}
      <Card className="border-2 border-blue-300">
        <CardHeader>
          <CardTitle>🔗 روابط التسجيل والدخول</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-3 bg-blue-50 rounded-lg">
              <h4 className="font-bold text-gray-900">صفحة الهبوط (Landing)</h4>
              <p className="text-sm text-gray-600">/Landing - الصفحة الأولى التي تظهر للزوار</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <h4 className="font-bold text-gray-900">صفحة تسجيل الدخول (Home)</h4>
              <p className="text-sm text-gray-600">/Home - للمستخدمين المسجلين</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <h4 className="font-bold text-gray-900">صفحة تسجيل شركة جديدة</h4>
              <p className="text-sm text-gray-600">/RegisterCompany - للشركات الجديدة</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <h4 className="font-bold text-gray-900">صفحة التجربة (Demo)</h4>
              <p className="text-sm text-gray-600">/Demo - للزوار لتجربة المنصة</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}