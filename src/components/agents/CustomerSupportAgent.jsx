import React from "react";
import { base44 } from "@/api/base44Client";

export default class CustomerSupportAgent {
  
  static async handleQuery(query, userContext = {}) {
    try {
      // Analyze query intent
      const intent = await this.analyzeIntent(query);
      
      // Route to appropriate handler
      switch (intent.type) {
        case 'feature_help':
          return await this.provideFeatureHelp(intent.feature, userContext);
        case 'troubleshooting':
          return await this.provideTroubleshooting(intent.issue);
        case 'how_to':
          return await this.provideHowTo(intent.task);
        case 'billing':
          return await this.handleBillingQuery(intent.details, userContext);
        default:
          return await this.provideGeneralHelp(query, userContext);
      }
    } catch (error) {
      console.error('Customer Support Agent error:', error);
      return {
        success: false,
        message: 'عذراً، حدث خطأ. يرجى المحاولة مرة أخرى أو التواصل مع الدعم الفني.'
      };
    }
  }

  static async analyzeIntent(query) {
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `حلل هذا الاستفسار من المستخدم وحدد نوعه:

الاستفسار: "${query}"

حدد:
1. نوع الاستفسار (feature_help, troubleshooting, how_to, billing, general)
2. التفاصيل ذات الصلة`,
      response_json_schema: {
        type: "object",
        properties: {
          type: { type: "string" },
          feature: { type: "string" },
          issue: { type: "string" },
          task: { type: "string" },
          details: { type: "object" }
        }
      }
    });

    return response;
  }

  static async provideFeatureHelp(feature, userContext) {
    const featureGuides = {
      'invoices': {
        title: 'إدارة الفواتير',
        steps: [
          'انتقل إلى صفحة "الفواتير"',
          'انقر على "إنشاء فاتورة جديدة"',
          'املأ البيانات المطلوبة',
          'احفظ وأرسل الفاتورة'
        ],
        tips: 'يمكنك استخدام القوالب الجاهزة لتسريع العملية'
      },
      'payments': {
        title: 'تسجيل المدفوعات',
        steps: [
          'افتح صفحة "المدفوعات"',
          'انقر على "إضافة دفعة"',
          'اختر الفاتورة المرتبطة',
          'سجل تفاصيل الدفع'
        ],
        tips: 'يمكن ربط الدفعات بالفواتير تلقائياً'
      }
    };

    const guide = featureGuides[feature.toLowerCase()] || null;
    
    if (guide) {
      return {
        success: true,
        type: 'guide',
        guide: guide,
        message: `📚 دليل: ${guide.title}\n\n${guide.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n💡 نصيحة: ${guide.tips}`
      };
    }

    return await this.provideGeneralHelp(`كيف استخدم ميزة ${feature}`, userContext);
  }

  static async provideTroubleshooting(issue) {
    const commonIssues = {
      'login': 'تأكد من صحة البريد الإلكتروني وكلمة المرور. يمكنك طلب إعادة تعيين كلمة المرور.',
      'slow': 'جرب مسح ذاكرة التخزين المؤقت (Cache) أو استخدم متصفح آخر.',
      'not_loading': 'تحقق من اتصالك بالإنترنت وحاول تحديث الصفحة.',
      'missing_data': 'قد تحتاج إلى مزامنة البيانات. انتقل إلى الإعدادات > المزامنة.'
    };

    for (const [key, solution] of Object.entries(commonIssues)) {
      if (issue.toLowerCase().includes(key)) {
        return {
          success: true,
          type: 'troubleshooting',
          message: `🔧 الحل المقترح:\n\n${solution}\n\nإذا استمرت المشكلة، اتصل بالدعم الفني.`
        };
      }
    }

    return {
      success: true,
      type: 'escalation',
      message: '🆘 يبدو أن هذه مشكلة تحتاج إلى دعم فني متخصص. سنقوم بتوجيهك إلى فريق الدعم.'
    };
  }

  static async provideHowTo(task) {
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `قدم شرح خطوة بخطوة لكيفية: ${task}

في منصة ZIEN للإدارة الذكية، اشرح بوضوح:
1. الخطوات المطلوبة
2. أي نصائح مفيدة
3. ما يجب تجنبه

كن واضحاً ومختصراً.`
    });

    return {
      success: true,
      type: 'how_to',
      message: response
    };
  }

  static async handleBillingQuery(details, userContext) {
    return {
      success: true,
      type: 'billing',
      message: '💳 لاستفسارات الفواتير والاشتراكات، يرجى:\n\n1. مراجعة صفحة "الاشتراكات"\n2. التواصل مع فريق المبيعات عبر support@zien.com\n3. الاتصال بنا على: +971-XX-XXX-XXXX'
    };
  }

  static async provideGeneralHelp(query, userContext) {
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `أنت وكيل دعم عملاء في منصة ZIEN للإدارة الذكية.

الاستفسار: "${query}"

قدم مساعدة واضحة ومفيدة. إذا لم تكن متأكداً، وجه المستخدم إلى الموارد المناسبة.`
    });

    return {
      success: true,
      type: 'general',
      message: response
    };
  }
}