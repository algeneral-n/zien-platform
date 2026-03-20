export default class RAREChat {

  static async process(text, context = {}) {
    // Use Enhanced RARE for advanced capabilities
    try {
      const { default: EnhancedRAREChat } = await import("./EnhancedRAREChat");
      return await EnhancedRAREChat.process(text, context);
    } catch (error) {
      console.error('Enhanced RARE processing failed, using fallback:', error);
    }

    // Fallback to basic OpenAI processing
    try {
      const { base44 } = await import("@/api/base44Client");
      
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت RARE - مساعد ذكي متقدم في منصة ZIEN.

قدراتك الموسعة:
- تحليل البيانات المالية وإنشاء التقارير الشاملة
- حساب مؤشرات الأداء (KPIs) والتنبؤ بالاتجاهات
- إنشاء وتحديث السجلات (فواتير، مهام، عقود)
- البحث المتقدم والاستعلامات المعقدة
- التنقل الذكي في التطبيق
- إدارة الموارد البشرية

رسالة المستخدم: "${text}"
السياق: ${JSON.stringify(context)}

حدد نية المستخدم واقترح الإجراء المناسب بدقة.`,
        response_json_schema: {
          type: "object",
          properties: {
            intent: { type: "string" },
            action: { type: "string" },
            page: { type: "string" },
            message: { type: "string" },
            requires_data: { type: "boolean" }
          }
        }
      });

      return response;
    } catch (error) {
      console.error('OpenAI processing failed, using fallback:', error);
    }

    // Fallback to basic processing
    text = text.toLowerCase();

    // Advanced Task Management
    if (text.includes("أنشئ مهمة") || text.includes("create task") || text.includes("مهمة جديدة")) {
      return {
        message: "✅ سأساعدك في إنشاء المهمة. ما هو عنوان المهمة والموعد النهائي؟",
        action: "create_task",
        page: "Tasks",
        intent: "task_creation"
      };
    }

    if (text.includes("مهامي") || text.includes("my tasks") || text.includes("عرض المهام")) {
      return {
        message: "📋 إليك قائمة مهامك الحالية...",
        action: "navigate",
        page: "Tasks",
        intent: "view_tasks"
      };
    }

    if (text.includes("حلل المهام") || text.includes("analyze tasks")) {
      return {
        message: "🧠 سأحلل جميع المهام وأقترح التعيينات الذكية والأولويات...",
        action: "analyze_tasks",
        page: "Tasks",
        intent: "task_analysis"
      };
    }

    // Advanced HR Commands
    if (text.includes("أداء الموظفين") || text.includes("performance") || text.includes("تحليل hr")) {
      return {
        message: "📊 سأحلل أداء جميع الموظفين وأقدم توصيات للتطوير...",
        action: "analyze_hr",
        page: "HRSystem",
        intent: "hr_analytics"
      };
    }

    if (text.includes("خطة تدريب") || text.includes("training plan")) {
      return {
        message: "📚 سأقوم بإنشاء خطط تدريب مخصصة لكل موظف بناءً على مهاراته...",
        action: "training_plan",
        page: "HRSystem",
        intent: "training"
      };
    }

    if (text.includes("مرشح") || text.includes("candidate") || text.includes("فحص سيرة")) {
      return {
        message: "🎯 سأفحص السير الذاتية وأرشح الأفضل تلقائياً...",
        action: "screen_candidates",
        page: "HRSystem",
        intent: "recruitment"
      };
    }

    if (text.includes("موظف") || text.includes("employee") || text.includes("hr")) {
      return {
        message: "👥 نظام الموارد البشرية جاهز. ماذا تحتاج؟",
        action: "navigate",
        page: "HRSystem",
        intent: "hr_general"
      };
    }

    // Report Commands
    if (text.includes("تقرير مالي") || text.includes("financial report")) {
      return {
        message: "💰 سأجهز لك تقرير مالي شامل الآن...",
        action: "generate_report",
        page: "Reports",
        intent: "financial_report"
      };
    }

    if (text.includes("تقرير أداء") || text.includes("performance report")) {
      return {
        message: "📈 سأجهز تقرير أداء الموظفين بالتفصيل...",
        action: "generate_report",
        page: "Reports",
        intent: "performance_report"
      };
    }

    if (text.includes("تقرير") || text.includes("report")) {
      return {
        message: "📊 أي نوع تقرير تحتاج؟ (مالي، أداء، مهام)",
        action: "navigate",
        page: "Reports",
        intent: "report_general"
      };
    }

    // Invoice commands
    if (text.includes("فاتورة") || text.includes("invoice")) {
      return {
        message: "📄 هل تريد إنشاء فاتورة جديدة أو استعراض الفواتير؟",
        action: "navigate",
        page: "Invoices",
        intent: "invoice"
      };
    }

    // Contract commands
    if (text.includes("عقد") || text.includes("contract")) {
      return {
        message: "📝 سأساعدك في إدارة العقود...",
        action: "navigate",
        page: "Contracts",
        intent: "contract"
      };
    }

    // Payment commands
    if (text.includes("دفع") || text.includes("payment")) {
      return {
        message: "💰 نظام المدفوعات جاهز...",
        action: "navigate",
        page: "Payments",
        intent: "payment"
      };
    }

    // Analytics commands
    if (text.includes("تحليل") || text.includes("analytics")) {
      return {
        message: "📈 التحليلات الذكية في خدمتك...",
        action: "navigate",
        page: "AIAnalytics",
        intent: "analytics"
      };
    }

    // Dashboard commands
    if (text.includes("لوحة") || text.includes("dashboard") || text.includes("الرئيسية")) {
      return {
        message: "🏠 العودة للوحة التحكم...",
        action: "navigate",
        page: "Dashboard",
        intent: "dashboard"
      };
    }

    // Default response with suggestions
    return {
      message: "أنا RARE، مساعدك الذكي. جرب: 'حلل المهام'، 'أداء الموظفين'، 'تقرير مالي'",
      action: null,
      page: null,
      intent: "unknown",
      suggestions: [
        "حلل المهام وعين الأولويات",
        "أداء الموظفين وخطط التدريب",
        "تقرير مالي شامل",
        "إنشاء فاتورة جديدة"
      ]
    };
  }

  static getQuickSuggestions() {
    return [
      "📊 إنشاء تقرير مالي شامل",
      "📈 حساب مؤشرات الأداء (KPIs)",
      "🔮 التنبؤ بالإيرادات القادمة",
      "📋 عرض الفواتير المتأخرة",
      "✏️ إنشاء مهمة جديدة",
      "🔍 تحليل أداء العقود",
      "💰 حلل التدفق النقدي",
      "⚡ أتمتة المهام المتكررة"
    ];
  }

  static async analyzeFinancialData() {
    const { default: EnhancedRAREChat } = await import("./EnhancedRAREChat");
    return await EnhancedRAREChat.analyzeData('Invoice', {}, 'جاري التحليل...');
  }

  static async generateFinancialReport() {
    const { default: EnhancedRAREChat } = await import("./EnhancedRAREChat");
    return await EnhancedRAREChat.generateReport('financial', {}, 'جاري إنشاء التقرير...');
  }

  static async calculateKPIs() {
    const { default: EnhancedRAREChat } = await import("./EnhancedRAREChat");
    return await EnhancedRAREChat.calculateKPIs('all', {}, 'جاري الحساب...');
  }

  static async predictTrends() {
    const { default: EnhancedRAREChat } = await import("./EnhancedRAREChat");
    return await EnhancedRAREChat.predictTrends('Invoice', {}, 'جاري التنبؤ...');
  }
}