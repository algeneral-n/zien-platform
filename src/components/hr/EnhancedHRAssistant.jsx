import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Bot, Send, Loader2, FileText, TrendingDown, Award, Users, AlertTriangle, Globe, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import RealtimeGPT4Assistant from "../ai/RealtimeGPT4Assistant";

export default function EnhancedHRAssistant({ companyId, employees = [], attendance = [], reviews = [] }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState(null);
  const [burnoutAlerts, setBurnoutAlerts] = useState([]);
  const [careerPlans, setCareerPlans] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    generateInsights();
    detectBurnout();
    
    // Welcome message
    setMessages([{
      role: 'assistant',
      content: 'مرحباً! أنا مساعد الموارد البشرية الذكي المحسّن. يمكنني:\n\n🔥 الكشف عن الإرهاق الوظيفي\n📈 توليد خطط التطوير المهني\n📚 الإجابة على أسئلة السياسات المعقدة\n📊 تحليل بيانات الموظفين\n💡 توصيات استراتيجية\n\nكيف يمكنني مساعدتك اليوم؟',
      timestamp: new Date()
    }]);
  }, [employees, attendance, reviews]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Generate automatic insights
  const generateInsights = () => {
    const turnoverRisk = analyzeTurnoverRisk();
    const performanceGaps = identifyPerformanceGaps();
    const trainingNeeds = identifyTrainingNeeds();

    setInsights({
      turnoverRisk,
      performanceGaps,
      trainingNeeds
    });
  };

  // Analyze turnover risk
  const analyzeTurnoverRisk = () => {
    const lowPerformers = reviews.filter(r => r.overall_rating < 3).length;
    const avgRating = reviews.length > 0 
      ? reviews.reduce((sum, r) => sum + r.overall_rating, 0) / reviews.length 
      : 0;

    const riskLevel = lowPerformers > employees.length * 0.2 ? 'high' : avgRating < 3.5 ? 'medium' : 'low';

    return {
      level: riskLevel,
      count: lowPerformers,
      recommendations: riskLevel === 'high' 
        ? ['تنفيذ برنامج تطوير عاجل', 'مراجعة الرواتب والمزايا', 'تحسين بيئة العمل']
        : riskLevel === 'medium'
        ? ['برامج تدريب دورية', 'تحسين التواصل الداخلي', 'مراجعة نظام التقييم']
        : ['الاستمرار في الأداء الجيد', 'برامج تحفيز إضافية']
    };
  };

  // Identify performance gaps
  const identifyPerformanceGaps = () => {
    const gaps = [];
    
    reviews.forEach(review => {
      if (review.performance_areas) {
        const areas = review.performance_areas;
        Object.entries(areas).forEach(([area, rating]) => {
          if (rating < 3) {
            const emp = employees.find(e => e.id === review.employee_id);
            gaps.push({
              employee: emp?.full_name || 'Unknown',
              area: area,
              rating: rating
            });
          }
        });
      }
    });

    return gaps.slice(0, 5);
  };

  // Identify training needs
  const identifyTrainingNeeds = () => {
    const skillGaps = {};
    
    reviews.forEach(review => {
      review.areas_for_improvement?.forEach(area => {
        skillGaps[area] = (skillGaps[area] || 0) + 1;
      });
    });

    return Object.entries(skillGaps)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([skill, count]) => ({ skill, count }));
  };

  // 🔥 NEW: Detect Employee Burnout
  const detectBurnout = async () => {
    const alerts = [];
    
    for (const emp of employees) {
      const empAttendance = attendance.filter(a => a.employee_id === emp.id);
      const empReview = reviews.find(r => r.employee_id === emp.id);
      
      // Burnout indicators
      const overtimeHours = empAttendance
        .filter(a => a.overtime_hours > 0)
        .reduce((sum, a) => sum + (a.overtime_hours || 0), 0);
      
      const avgWorkHours = empAttendance.length > 0
        ? empAttendance.reduce((sum, a) => sum + (a.work_hours || 8), 0) / empAttendance.length
        : 0;
      
      const performanceDecline = empReview && empReview.overall_rating < 3;
      const excessiveOvertime = overtimeHours > 40; // More than 40 hours OT in period
      const longWorkHours = avgWorkHours > 10; // Average over 10 hours daily
      
      // Burnout score calculation
      let burnoutScore = 0;
      const reasons = [];
      
      if (performanceDecline) {
        burnoutScore += 30;
        reasons.push('انخفاض في التقييم');
      }
      if (excessiveOvertime) {
        burnoutScore += 25;
        reasons.push(`ساعات إضافية مفرطة (${overtimeHours}h)`);
      }
      if (longWorkHours) {
        burnoutScore += 25;
        reasons.push(`ساعات عمل طويلة (${avgWorkHours.toFixed(1)}h/يوم)`);
      }
      
      // High risk: score >= 50
      if (burnoutScore >= 50) {
        alerts.push({
          employee: emp,
          score: burnoutScore,
          level: burnoutScore >= 70 ? 'critical' : 'high',
          reasons: reasons,
          recommendations: [
            'مقابلة فورية مع الموظف',
            'تقليل ساعات العمل',
            'منح إجازة راحة',
            'تقييم الحمل الوظيفي'
          ]
        });
      }
    }
    
    setBurnoutAlerts(alerts);
    
    // Auto-notify manager if critical cases
    const critical = alerts.filter(a => a.level === 'critical');
    if (critical.length > 0) {
      toast.warning(`⚠️ ${critical.length} موظف في خطر حرج من الإرهاق!`, {
        duration: 5000
      });
    }
  };

  // 📈 NEW: Generate Career Development Plan
  const generateCareerPlan = async (employeeId) => {
    const emp = employees.find(e => e.id === employeeId);
    const empReview = reviews.find(r => r.employee_id === employeeId);
    
    if (!emp || !empReview) return null;
    
    try {
      const plan = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت مستشار تطوير مهني. أنشئ خطة تطوير مهني مخصصة للموظف التالي:

الاسم: ${emp.full_name}
الوظيفة: ${emp.job_title}
القسم: ${emp.department}

التقييم الأخير:
- التقييم الإجمالي: ${empReview.overall_rating}/5
- نقاط القوة: ${empReview.strengths?.join(', ') || 'غير محدد'}
- مجالات التحسين: ${empReview.areas_for_improvement?.join(', ') || 'غير محدد'}
- تقييمات المجالات: ${JSON.stringify(empReview.performance_areas)}

الأهداف المحددة: ${empReview.goals?.map(g => g.goal).join(', ') || 'لا توجد'}

قدم خطة تطوير مهني شاملة باللغة العربية تتضمن:
1. تحليل الوضع الحالي
2. المهارات المطلوبة للتطوير
3. الدورات التدريبية المقترحة
4. جدول زمني للتطوير (6-12 شهر)
5. مسار وظيفي محتمل
6. مقاييس النجاح`,
        add_context_from_internet: false
      });
      
      return {
        employeeId,
        employeeName: emp.full_name,
        plan: plan,
        generatedAt: new Date()
      };
    } catch (error) {
      console.error('Career plan generation error:', error);
      return null;
    }
  };

  // 📚 NEW: Advanced Policy Q&A with Cross-Referencing
  const answerPolicyQuestion = async (question) => {
    try {
      const policies = await base44.entities.HRPolicy.filter({ 
        company_id: companyId,
        status: 'active'
      });
      
      // Build comprehensive policy context
      const policyContext = policies.map(p => `
===== ${p.policy_title} (${p.category}) =====
النص: ${p.content}
تاريخ السريان: ${p.effective_date || 'غير محدد'}
الإصدار: ${p.version || '1.0'}
`).join('\n\n');
      
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت خبير في سياسات الموارد البشرية. لديك الوصول لجميع سياسات الشركة التالية:

${policyContext}

السؤال: ${question}

قدم إجابة شاملة ودقيقة باللغة العربية تتضمن:
1. الإجابة المباشرة مع الإشارة للسياسة ذات الصلة
2. الاستشهاد بالبنود المحددة من السياسات
3. أمثلة عملية إن وُجدت
4. أي سياسات ذات صلة يجب معرفتها

في حال عدم وجود سياسة واضحة، اقترح التوصية المهنية الأفضل.`,
        add_context_from_internet: false
      });
      
      return response;
    } catch (error) {
      console.error('Policy Q&A error:', error);
      return 'عذراً، حدث خطأ في الوصول إلى السياسات.';
    }
  };

  // Handle user message
  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    const userInput = input;
    setInput("");
    setLoading(true);

    try {
      let response = '';
      
      // Check if asking for career plan
      if (userInput.includes('خطة تطوير') || userInput.includes('career plan') || userInput.includes('تطوير مهني')) {
        const empName = userInput.match(/(?:للموظف|for)\s+(.+?)(?:\s|$|؟|\?)/i)?.[1];
        const emp = employees.find(e => e.full_name?.includes(empName));
        
        if (emp) {
          const plan = await generateCareerPlan(emp.id);
          if (plan) {
            setCareerPlans(prev => [...prev, plan]);
            response = `تم إنشاء خطة تطوير مهني للموظف ${emp.full_name}:\n\n${plan.plan}`;
          } else {
            response = 'عذراً، لم أتمكن من إنشاء الخطة. تأكد من وجود تقييم أداء للموظف.';
          }
        } else {
          response = 'لم أجد الموظف المطلوب. يرجى تحديد الاسم بوضوح.';
        }
      }
      // Check if asking about burnout
      else if (userInput.includes('إرهاق') || userInput.includes('burnout') || userInput.includes('مجهد')) {
        if (burnoutAlerts.length > 0) {
          response = `⚠️ تنبيه: لدينا ${burnoutAlerts.length} موظف في خطر الإرهاق الوظيفي:\n\n`;
          burnoutAlerts.forEach((alert, i) => {
            response += `${i + 1}. ${alert.employee.full_name} (${alert.level === 'critical' ? '🔴 حرج' : '🟡 عالي'})\n`;
            response += `   الأسباب: ${alert.reasons.join(' | ')}\n`;
            response += `   التوصيات:\n`;
            alert.recommendations.forEach(rec => {
              response += `   • ${rec}\n`;
            });
            response += '\n';
          });
        } else {
          response = '✅ لا توجد حالات إرهاق مكتشفة حالياً. جميع المؤشرات طبيعية.';
        }
      }
      // Check if policy question
      else if (userInput.includes('سياسة') || userInput.includes('policy') || userInput.includes('نظام')) {
        response = await answerPolicyQuestion(userInput);
      }
      // General question
      else {
        const policies = await base44.entities.HRPolicy.filter({ company_id: companyId });
        
        let context = `
أنت مساعد موارد بشرية ذكي متقدم. لديك المعلومات التالية:

📊 إحصائيات الموظفين:
- عدد الموظفين: ${employees.length}
- معدل الحضور: ${attendance.length > 0 ? ((attendance.filter(a => a.status === 'حاضر').length / attendance.length) * 100).toFixed(1) : 0}%
- متوسط التقييم: ${reviews.length > 0 ? (reviews.reduce((s, r) => s + r.overall_rating, 0) / reviews.length).toFixed(1) : 'N/A'}

🔥 تنبيهات الإرهاق:
${burnoutAlerts.length > 0 ? burnoutAlerts.map(a => `- ${a.employee.full_name}: ${a.score} نقطة (${a.level})`).join('\n') : 'لا توجد تنبيهات'}

📚 السياسات المتاحة:
${policies.map(p => `- ${p.policy_title} (${p.category}): ${p.content?.substring(0, 100)}...`).join('\n')}

💡 التوصيات الحالية:
${insights?.turnoverRisk?.recommendations?.join('\n- ') || 'لا توجد'}

🎯 الاحتياجات التدريبية:
${insights?.trainingNeeds?.map(t => `${t.skill} (${t.count} موظف)`).join('\n- ') || 'لا توجد'}
`;

        response = await base44.integrations.Core.InvokeLLM({
          prompt: `${context}\n\nسؤال المستخدم: ${userInput}\n\nقدم إجابة مفيدة ومفصلة ومهنية باللغة العربية مع الاستشهاد بالبيانات المتاحة.`,
          add_context_from_internet: false
        });
      }

      const assistantMessage = {
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error:', error);
      toast.error('حدث خطأ في الاتصال');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Burnout Alerts */}
      {burnoutAlerts.length > 0 && (
        <Card className="border-2 border-red-500 bg-gradient-to-r from-red-50 to-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="w-6 h-6" />
              تنبيهات الإرهاق الوظيفي ({burnoutAlerts.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {burnoutAlerts.map((alert, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`p-4 rounded-lg border-2 ${
                  alert.level === 'critical' 
                    ? 'bg-red-100 border-red-500' 
                    : 'bg-orange-100 border-orange-500'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-bold text-gray-900">{alert.employee.full_name}</h4>
                    <p className="text-sm text-gray-600">{alert.employee.job_title}</p>
                  </div>
                  <Badge className={
                    alert.level === 'critical' 
                      ? 'bg-red-600 text-white' 
                      : 'bg-orange-600 text-white'
                  }>
                    {alert.level === 'critical' ? '🔴 حرج' : '🟡 عالي'} - {alert.score} نقطة
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <div>
                    <p className="text-xs font-semibold text-gray-700 mb-1">الأسباب:</p>
                    {alert.reasons.map((reason, j) => (
                      <p key={j} className="text-xs text-gray-600">• {reason}</p>
                    ))}
                  </div>
                  
                  <div>
                    <p className="text-xs font-semibold text-gray-700 mb-1">الإجراءات الموصى بها:</p>
                    {alert.recommendations.map((rec, j) => (
                      <p key={j} className="text-xs text-gray-600">✓ {rec}</p>
                    ))}
                  </div>
                  
                  <Button
                    size="sm"
                    onClick={async () => {
                      const plan = await generateCareerPlan(alert.employee.id);
                      if (plan) {
                        setCareerPlans(prev => [...prev, plan]);
                        toast.success('تم إنشاء خطة التطوير المهني');
                      }
                    }}
                    className="w-full mt-2 bg-blue-600"
                  >
                    <Award className="w-4 h-4 ml-2" />
                    إنشاء خطة تطوير مهني
                  </Button>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Career Development Plans */}
      {careerPlans.length > 0 && (
        <Card className="border-2 border-blue-500 bg-gradient-to-r from-blue-50 to-cyan-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-700">
              <Award className="w-6 h-6" />
              خطط التطوير المهني ({careerPlans.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {careerPlans.map((plan, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-lg border border-blue-200 p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-gray-900">{plan.employeeName}</h4>
                  <Badge className="bg-blue-100 text-blue-700">
                    {plan.generatedAt.toLocaleDateString('ar-SA')}
                  </Badge>
                </div>
                <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                  {plan.plan}
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Insights Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className={`border-2 ${
            insights?.turnoverRisk?.level === 'high' ? 'border-red-500 bg-red-50' :
            insights?.turnoverRisk?.level === 'medium' ? 'border-yellow-500 bg-yellow-50' :
            'border-green-500 bg-green-50'
          }`}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <TrendingDown className={`w-8 h-8 ${
                  insights?.turnoverRisk?.level === 'high' ? 'text-red-600' :
                  insights?.turnoverRisk?.level === 'medium' ? 'text-yellow-600' :
                  'text-green-600'
                }`} />
                <div>
                  <p className="text-sm font-semibold text-gray-700">مخاطر الدوران</p>
                  <p className="text-2xl font-bold">
                    {insights?.turnoverRisk?.level === 'high' ? 'عالية' :
                     insights?.turnoverRisk?.level === 'medium' ? 'متوسطة' : 'منخفضة'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="border-2 border-blue-500 bg-blue-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="text-sm font-semibold text-gray-700">فجوات الأداء</p>
                  <p className="text-2xl font-bold">{insights?.performanceGaps?.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-2 border-purple-500 bg-purple-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Award className="w-8 h-8 text-purple-600" />
                <div>
                  <p className="text-sm font-semibold text-gray-700">احتياجات التدريب</p>
                  <p className="text-2xl font-bold">{insights?.trainingNeeds?.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recommendations */}
      {insights?.turnoverRisk?.recommendations && (
        <Card className="bg-gradient-to-r from-orange-50 to-red-50 border-orange-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              توصيات استراتيجية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {insights.turnoverRisk.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-orange-600 font-bold">•</span>
                  <span className="text-gray-700">{rec}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Real-time GPT-4o Assistant */}
      <RealtimeGPT4Assistant
        companyId={companyId}
        context={{
          employees: employees.length,
          avgRating: reviews.length > 0 ? (reviews.reduce((s, r) => s + r.overall_rating, 0) / reviews.length).toFixed(1) : 'N/A',
          attendanceRate: attendance.length > 0 ? ((attendance.filter(a => a.status === 'حاضر').length / attendance.length) * 100).toFixed(1) : 0,
          burnoutAlerts: burnoutAlerts.length,
          trainingNeeds: insights?.trainingNeeds || []
        }}
      />

      {/* Original Chat Interface (Legacy) */}
      <Card className="border-2 border-gray-200">
        <CardHeader className="bg-gradient-to-r from-gray-600 to-gray-700 text-white">
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-6 h-6" />
            مساعد تقليدي (Legacy)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {/* Messages */}
          <div className="h-96 overflow-y-auto p-4 space-y-4 bg-gray-50">
            <AnimatePresence>
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] rounded-2xl p-4 ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-white border border-gray-200'
                  }`}>
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    <p className={`text-xs mt-2 ${msg.role === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                      {msg.timestamp.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </motion.div>
              ))}
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-white border border-gray-200 rounded-2xl p-4">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t bg-white">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="اسأل عن السياسات، التحليلات، أو التوصيات..."
                className="flex-1"
                disabled={loading}
              />
              <Button onClick={handleSendMessage} disabled={loading || !input.trim()}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}