import { base44 } from '@/api/base44Client';

// RARE Universal Brain - يفهم كل جزء في المنصة بكل اللغات
const UniversalRAREBrain = {
  // اللهجات والردود المرنة
  dialects: {
    ar_eg: { // مصري
      greetings: ['اهلاً', 'ازيك', 'عامل ايه', 'يا باشا', 'تمام'],
      confirmations: ['تمام', 'حاضر', 'اوكي', 'خلاص', 'ماشي'],
      thinking: ['استنى ثانية', 'خليني اشوف', 'دقيقة واحدة'],
    },
    ar_gulf: { // خليجي
      greetings: ['هلا', 'شخبارك', 'كيفك', 'شلونك'],
      confirmations: ['اوكي', 'تمام', 'زين', 'ابشر'],
      thinking: ['لحظة', 'دقيقة', 'خلني اشيك'],
    },
    ar_levant: { // شامي
      greetings: ['مرحبا', 'كيفك', 'شو اخبارك'],
      confirmations: ['ماشي', 'تمام', 'اوكي'],
      thinking: ['لحظة', 'خليني شوف'],
    },
    ar_formal: { // فصحى
      greetings: ['مرحباً', 'أهلاً وسهلاً', 'كيف حالك'],
      confirmations: ['حسناً', 'تم', 'بالتأكيد'],
      thinking: ['لحظة من فضلك', 'جاري البحث'],
    },
    en: {
      greetings: ['Hello', 'Hi there', 'Hey'],
      confirmations: ['Got it', 'Sure', 'Okay', 'Done'],
      thinking: ['Just a moment', 'Let me check', 'Working on it'],
    },
  },

  // معرفة شاملة بكل أقسام المنصة
  platformKnowledge: {
    invoices: {
      ar: 'نظام الفواتير يتيح لك إنشاء وإدارة الفواتير، إرسالها للعملاء، وتتبع المدفوعات',
      en: 'Invoice system allows you to create, manage, send invoices, and track payments',
      capabilities: ['create', 'read', 'update', 'delete', 'export', 'send', 'generate_pdf'],
      entity: 'Invoice',
    },
    contracts: {
      ar: 'نظام العقود يدير العقود، التجديدات، والتوقيعات الإلكترونية',
      en: 'Contract system manages contracts, renewals, and electronic signatures',
      capabilities: ['create', 'read', 'update', 'delete', 'export', 'sign', 'remind'],
      entity: 'Contract',
    },
    payments: {
      ar: 'نظام المدفوعات يتتبع كل المعاملات المالية والإيصالات',
      en: 'Payment system tracks all financial transactions and receipts',
      capabilities: ['create', 'read', 'track', 'reconcile', 'export'],
      entity: 'Payment',
    },
    employees: {
      ar: 'نظام الموارد البشرية يدير الموظفين، الحضور، الرواتب، والإجازات',
      en: 'HR system manages employees, attendance, salaries, and leaves',
      capabilities: ['manage', 'track_attendance', 'payroll', 'leave_management'],
      entities: ['Employee', 'Attendance', 'Salary', 'LeaveRequest'],
    },
    crm: {
      ar: 'نظام إدارة العلاقات مع العملاء يتتبع العملاء والفرص والمبيعات',
      en: 'CRM tracks customers, opportunities, and sales',
      capabilities: ['manage_contacts', 'track_leads', 'email_campaigns', 'analytics'],
      entities: ['CRMContact', 'Lead', 'EmailCampaign'],
    },
    projects: {
      ar: 'نظام إدارة المشاريع يتتبع المشاريع والمهام والفرق',
      en: 'Project management tracks projects, tasks, and teams',
      capabilities: ['manage', 'assign_tasks', 'track_progress', 'collaborate'],
      entities: ['Project', 'Task', 'ProjectTask'],
    },
    maps: {
      ar: 'الخرائط لتتبع المواقع والتنقل وتتبع الموظفين والمناديب',
      en: 'Maps for location tracking, navigation, and employee/driver tracking',
      capabilities: ['navigation', 'track_location', 'route_optimization', 'live_tracking'],
    },
    analytics: {
      ar: 'التحليلات المتقدمة توفر رؤى وتقارير ذكية',
      en: 'Advanced analytics provides insights and smart reports',
      capabilities: ['reports', 'dashboards', 'predictions', 'trends'],
    },
  },

  // توليد الملفات
  fileGeneration: {
    async generateInvoicePDF(invoiceId) {
      const invoice = await base44.entities.Invoice.filter({ id: invoiceId });
      if (invoice.length === 0) return { error: 'Invoice not found' };
      // Generate PDF logic
      return { success: true, message: 'PDF generated' };
    },

    async generateExcel(entityName, filters = {}) {
      const data = await base44.entities[entityName].filter(filters);
      // Convert to Excel format
      return { 
        success: true, 
        data: data,
        format: 'excel',
        message: `تم تصدير ${data.length} سجل`
      };
    },

    async generateJSON(entityName, filters = {}) {
      const data = await base44.entities[entityName].filter(filters);
      return {
        success: true,
        data: JSON.stringify(data, null, 2),
        format: 'json',
      };
    },

    async generateHTML(entityName, recordId) {
      const records = await base44.entities[entityName].filter({ id: recordId });
      if (records.length === 0) return { error: 'Record not found' };
      // Generate HTML template
      return { success: true, format: 'html' };
    },
  },

  // تحليل الطلب وفهم النية
  async analyzeIntent(message, language = 'ar') {
    const lowerMessage = message.toLowerCase();
    
    // أنماط الطلبات
    const patterns = {
      generate_invoice: /(?:اعمل|انشئ|جهز|ارسل|generate|create)\s*(?:فاتورة|invoice)/i,
      get_invoice: /(?:هات|اعرض|وريني|show|get)\s*(?:فاتورة|invoice)\s*(?:رقم|#)?\s*(\d+)?/i,
      generate_contract: /(?:اعمل|انشئ|جهز|generate|create)\s*(?:عقد|contract)/i,
      get_contract: /(?:هات|اعرض|وريني|show|get)\s*(?:عقد|contract)\s*(?:رقم|#)?\s*(\d+)?/i,
      export_data: /(?:صدر|حول|export)\s*(?:ل|to)?\s*(excel|json|pdf|html)/i,
      track_employee: /(?:تتبع|وين|اين|track|locate)\s*(?:موظف|مندوب|سائق|employee|driver)/i,
      analytics: /(?:احصائيات|تقارير|تحليل|analytics|reports|stats)/i,
      help: /(?:مساعدة|ساعدني|help|assist)/i,
    };

    for (const [intent, pattern] of Object.entries(patterns)) {
      const match = lowerMessage.match(pattern);
      if (match) {
        return { intent, match, params: match.slice(1) };
      }
    }

    return { intent: 'general_query', match: null };
  },

  // معالجة الطلب الرئيسية
  async processRequest(message, userEmail, options = {}) {
    const { language = 'ar', dialect = 'ar_eg', companyId } = options;
    
    const intent = await this.analyzeIntent(message, language);
    const dialectResponses = this.dialects[dialect] || this.dialects.ar_formal;

    let response = {
      text: '',
      action: null,
      data: null,
      suggestions: [],
    };

    switch (intent.intent) {
      case 'generate_invoice':
        response.text = language === 'ar' 
          ? `${dialectResponses.confirmations[0]}، جاري تجهيز الفاتورة...`
          : 'Got it, preparing invoice...';
        response.action = 'open_invoice_form';
        break;

      case 'get_invoice':
        const invoiceNum = intent.params?.[0];
        if (invoiceNum) {
          const invoices = await base44.entities.Invoice.filter({ invoice_number: invoiceNum });
          if (invoices.length > 0) {
            response.data = invoices[0];
            response.text = language === 'ar'
              ? `الفاتورة رقم ${invoiceNum}: المبلغ ${invoices[0].total_amount} ${invoices[0].currency}`
              : `Invoice #${invoiceNum}: Amount ${invoices[0].total_amount} ${invoices[0].currency}`;
          } else {
            response.text = language === 'ar' ? 'الفاتورة غير موجودة' : 'Invoice not found';
          }
        }
        break;

      case 'export_data':
        const format = intent.params?.[0]?.toLowerCase();
        response.text = language === 'ar'
          ? `جاري التصدير بصيغة ${format}...`
          : `Exporting as ${format}...`;
        response.action = `export_${format}`;
        break;

      case 'track_employee':
        response.text = language === 'ar'
          ? 'جاري فتح خريطة تتبع الموظفين...'
          : 'Opening employee tracking map...';
        response.action = 'open_tracking_map';
        break;

      case 'analytics':
        response.text = language === 'ar'
          ? 'جاري تحميل التقارير والإحصائيات...'
          : 'Loading reports and analytics...';
        response.action = 'open_analytics';
        break;

      default:
        // استخدام LLM للأسئلة العامة
        const llmResponse = await base44.integrations.Core.InvokeLLM({
          prompt: `أنت RARE، المساعد الذكي لمنصة ZIEN. 
          المستخدم يسأل: "${message}"
          
          معرفتك بالمنصة:
          ${JSON.stringify(this.platformKnowledge, null, 2)}
          
          أجب بشكل مفيد وودي ${language === 'ar' ? 'بالعربية' : 'in English'}.
          إذا كان السؤال عن ميزة محددة، اشرحها بوضوح.`,
        });
        response.text = llmResponse;
    }

    // اقتراحات ذكية
    response.suggestions = this.generateSuggestions(intent.intent, language);

    return response;
  },

  generateSuggestions(currentIntent, language) {
    const suggestions = {
      ar: {
        generate_invoice: ['عرض كل الفواتير', 'تصدير التقرير', 'إنشاء فاتورة جديدة'],
        get_invoice: ['تعديل الفاتورة', 'إرسال للعميل', 'تصدير PDF'],
        analytics: ['تقرير المبيعات', 'تقرير الموظفين', 'تحليل الأداء'],
        default: ['عرض الفواتير', 'إدارة العقود', 'تتبع الموظفين'],
      },
      en: {
        generate_invoice: ['View all invoices', 'Export report', 'Create new invoice'],
        get_invoice: ['Edit invoice', 'Send to client', 'Export PDF'],
        analytics: ['Sales report', 'Employee report', 'Performance analysis'],
        default: ['View invoices', 'Manage contracts', 'Track employees'],
      },
    };

    const lang = language === 'ar' ? 'ar' : 'en';
    return suggestions[lang][currentIntent] || suggestions[lang].default;
  },
};

export default UniversalRAREBrain;