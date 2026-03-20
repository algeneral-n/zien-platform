import { base44 } from "@/api/base44Client";

export default class AIOnboardingAssessment {
  
  static async assessUser(user, earlyActivity = []) {
    try {
      const assessment = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت خبير في تقييم احتياجات المستخدمين الجدد لمنصة ZIEN للإدارة الذكية.

معلومات المستخدم:
- الاسم: ${user.full_name}
- البريد: ${user.email}
- الدور: ${user.role}
- النشاط المبكر: ${JSON.stringify(earlyActivity)}

قيّم:
1. نوع المستخدم (مدير، محاسب، موظف مبيعات، موظف HR، مستخدم تقني)
2. الاحتياجات الأساسية
3. الميزات الأكثر أهمية له
4. مستوى الخبرة المتوقع (مبتدئ، متوسط، متقدم)
5. مسار التعلم المقترح`,
        response_json_schema: {
          type: "object",
          properties: {
            user_type: { type: "string" },
            primary_needs: { type: "array", items: { type: "string" } },
            recommended_features: { type: "array", items: { type: "string" } },
            experience_level: { type: "string" },
            learning_path: { type: "array", items: { type: "object" } },
            priority_actions: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      return {
        success: true,
        assessment
      };
    } catch (error) {
      console.error('Assessment error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  static async generatePersonalizedTour(assessment) {
    const tours = {
      'manager': [
        { page: 'Dashboard', duration: 60, priority: 'high' },
        { page: 'Reports', duration: 90, priority: 'high' },
        { page: 'Companies', duration: 45, priority: 'medium' },
        { page: 'UserManagement', duration: 60, priority: 'high' }
      ],
      'accountant': [
        { page: 'Invoices', duration: 90, priority: 'high' },
        { page: 'Payments', duration: 75, priority: 'high' },
        { page: 'Accounting', duration: 120, priority: 'high' },
        { page: 'Reports', duration: 60, priority: 'medium' }
      ],
      'sales': [
        { page: 'CRM', duration: 90, priority: 'high' },
        { page: 'Quotes', duration: 60, priority: 'high' },
        { page: 'Invoices', duration: 75, priority: 'high' },
        { page: 'Dashboard', duration: 45, priority: 'medium' }
      ],
      'hr': [
        { page: 'HRSystem', duration: 120, priority: 'high' },
        { page: 'Dashboard', duration: 45, priority: 'medium' },
        { page: 'Reports', duration: 60, priority: 'medium' }
      ]
    };
    
    const userType = assessment.user_type.toLowerCase();
    return tours[userType] || tours['manager'];
  }

  static async trackOnboardingProgress(userEmail, completedSteps) {
    try {
      const user = await base44.auth.me();
      await base44.auth.updateMe({
        onboarding_progress: completedSteps,
        onboarding_completed: completedSteps.length >= 10
      });
      
      return { success: true };
    } catch (error) {
      console.error('Track progress error:', error);
      return { success: false };
    }
  }
}