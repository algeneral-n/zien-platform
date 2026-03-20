import { base44 } from "@/api/base44Client";

export default class EnhancedRAREChat {
  
  static async process(text, context = {}) {
    try {
      // First, try to understand the intent using AI
      const intentResponse = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت RARE - مساعد ذكي متقدم في منصة ZIEN. أنت قادر على:

1. **تحليل البيانات والتقارير المالية**:
   - تحليل الفواتير والمدفوعات والعقود
   - حساب KPIs ومؤشرات الأداء
   - إنشاء تقارير مالية مفصلة
   - التنبؤ بالاتجاهات المستقبلية

2. **إدارة وتنفيذ الإجراءات**:
   - إنشاء المهام والفواتير والعقود
   - تحديث السجلات والبيانات
   - إرسال الإشعارات والبريد الإلكتروني
   - جدولة التذكيرات

3. **التنقل والأوامر العامة**:
   - فتح الصفحات المختلفة
   - البحث في البيانات
   - إدارة الموظفين

رسالة المستخدم: "${text}"
السياق الحالي: ${JSON.stringify(context)}

حدد نية المستخدم بدقة:`,
        response_json_schema: {
          type: "object",
          properties: {
            intent: { 
              type: "string",
              description: "نوع الطلب: data_analysis, financial_report, kpi_calculation, prediction, action_execution, navigation, general_query"
            },
            action: { 
              type: "string",
              description: "الإجراء المطلوب: analyze_data, generate_report, calculate_kpis, predict_trends, create_record, update_record, navigate, query_data"
            },
            entity_type: {
              type: "string",
              description: "نوع الكيان: Invoice, Contract, Payment, Task, Employee, Company"
            },
            parameters: {
              type: "object",
              description: "معلمات الإجراء المطلوب تنفيذها"
            },
            message: { type: "string" },
            requires_data: { type: "boolean" }
          }
        }
      });

      // Execute based on intent
      return await this.executeIntent(intentResponse, text, context);

    } catch (error) {
      console.error('Enhanced processing failed:', error);
      return await this.fallbackProcess(text, context);
    }
  }

  static async executeIntent(intentData, originalText, context) {
    const { intent, action, entity_type, parameters, message, requires_data } = intentData;

    // Execute the appropriate action
    switch (action) {
      case 'analyze_data':
        return await this.analyzeData(entity_type, parameters, message);
      
      case 'generate_report':
        return await this.generateReport(entity_type, parameters, message);
      
      case 'calculate_kpis':
        return await this.calculateKPIs(entity_type, parameters, message);
      
      case 'predict_trends':
        return await this.predictTrends(entity_type, parameters, message);
      
      case 'create_record':
        return await this.createRecord(entity_type, parameters, message);
      
      case 'update_record':
        return await this.updateRecord(entity_type, parameters, message);
      
      case 'query_data':
        return await this.queryData(entity_type, parameters, message);
      
      case 'navigate':
        return {
          intent,
          action: 'navigate',
          page: parameters?.page || 'Dashboard',
          message: message || 'جاري التنقل...'
        };
      
      default:
        return {
          intent: 'general',
          message: message || 'كيف يمكنني مساعدتك؟',
          suggestions: this.getSmartSuggestions(context)
        };
    }
  }

  static async analyzeData(entityType, params, baseMessage) {
    try {
      let data = [];
      const user = await base44.auth.me();
      
      // Fetch the relevant data
      switch (entityType) {
        case 'Invoice':
          data = await base44.entities.Invoice.list();
          break;
        case 'Payment':
          data = await base44.entities.Payment.list();
          break;
        case 'Contract':
          data = await base44.entities.Contract.list();
          break;
        case 'Task':
          data = await base44.entities.Task.list();
          break;
        case 'Employee':
          data = await base44.entities.Employee.list();
          break;
        default:
          data = [];
      }

      // Use AI to analyze the data
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت محلل بيانات خبير. قم بتحليل البيانات التالية وقدم رؤى عميقة:

نوع البيانات: ${entityType}
البيانات: ${JSON.stringify(data)}

قدم:
1. ملخص إحصائي شامل
2. الاتجاهات والأنماط
3. التوصيات والإجراءات المقترحة
4. تحذيرات أو مشاكل محتملة`,
        response_json_schema: {
          type: "object",
          properties: {
            summary: { type: "string" },
            statistics: { 
              type: "object",
              properties: {
                total_count: { type: "number" },
                total_value: { type: "number" },
                average: { type: "number" },
                trends: { type: "array", items: { type: "string" } }
              }
            },
            insights: { type: "array", items: { type: "string" } },
            recommendations: { type: "array", items: { type: "string" } },
            warnings: { type: "array", items: { type: "string" } }
          }
        }
      });

      return {
        intent: 'data_analysis',
        action: 'display_analysis',
        data: analysis,
        rawData: data,
        message: baseMessage || `✅ تم تحليل ${data.length} سجل من ${entityType}`,
        entityType
      };

    } catch (error) {
      console.error('Data analysis error:', error);
      return {
        intent: 'error',
        message: 'حدث خطأ أثناء تحليل البيانات',
        error: error.message
      };
    }
  }

  static async generateReport(entityType, params, baseMessage) {
    try {
      // Fetch all relevant financial data
      const [invoices, payments, contracts, expenses] = await Promise.all([
        base44.entities.Invoice.list(),
        base44.entities.Payment.list(),
        base44.entities.Contract.list(),
        base44.entities.Expense?.list().catch(() => [])
      ]);

      // Generate comprehensive report using AI
      const report = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت خبير مالي. أنشئ تقرير مالي شامل ومفصل بناءً على البيانات التالية:

الفواتير: ${JSON.stringify(invoices)}
المدفوعات: ${JSON.stringify(payments)}
العقود: ${JSON.stringify(contracts)}
المصروفات: ${JSON.stringify(expenses)}

قدم تقرير يتضمن:
1. ملخص تنفيذي
2. تحليل الإيرادات والمصروفات
3. التدفق النقدي
4. معدلات التحصيل
5. أداء العقود
6. مؤشرات الأداء الرئيسية (KPIs)
7. التنبؤات المالية للأشهر القادمة
8. توصيات لتحسين الأداء المالي`,
        response_json_schema: {
          type: "object",
          properties: {
            executive_summary: { type: "string" },
            revenue_analysis: {
              type: "object",
              properties: {
                total_revenue: { type: "number" },
                revenue_by_month: { type: "array", items: { type: "object" } },
                revenue_growth: { type: "number" },
                top_clients: { type: "array", items: { type: "string" } }
              }
            },
            expense_analysis: {
              type: "object",
              properties: {
                total_expenses: { type: "number" },
                expense_by_category: { type: "array", items: { type: "object" } },
                expense_trends: { type: "string" }
              }
            },
            cash_flow: {
              type: "object",
              properties: {
                net_cash_flow: { type: "number" },
                receivables: { type: "number" },
                payables: { type: "number" }
              }
            },
            kpis: {
              type: "object",
              properties: {
                profit_margin: { type: "number" },
                collection_rate: { type: "number" },
                average_payment_time: { type: "number" },
                contract_renewal_rate: { type: "number" }
              }
            },
            predictions: {
              type: "object",
              properties: {
                next_month_revenue: { type: "number" },
                next_quarter_revenue: { type: "number" },
                growth_forecast: { type: "string" }
              }
            },
            recommendations: { type: "array", items: { type: "string" } }
          }
        }
      });

      return {
        intent: 'financial_report',
        action: 'display_report',
        data: report,
        message: '📊 تم إنشاء التقرير المالي الشامل',
        reportType: 'comprehensive_financial'
      };

    } catch (error) {
      console.error('Report generation error:', error);
      return {
        intent: 'error',
        message: 'حدث خطأ أثناء إنشاء التقرير',
        error: error.message
      };
    }
  }

  static async calculateKPIs(entityType, params, baseMessage) {
    try {
      const [invoices, payments, contracts, tasks] = await Promise.all([
        base44.entities.Invoice.list(),
        base44.entities.Payment.list(),
        base44.entities.Contract.list(),
        base44.entities.Task.list()
      ]);

      // Calculate KPIs
      const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
      const totalPaid = payments.reduce((sum, pay) => sum + (pay.amount || 0), 0);
      const paidInvoices = invoices.filter(inv => inv.status === 'مدفوعة');
      const pendingInvoices = invoices.filter(inv => inv.status === 'معلقة');
      const overdueInvoices = invoices.filter(inv => inv.status === 'متأخرة');
      
      const kpis = {
        financial: {
          total_revenue: totalRevenue,
          total_collected: totalPaid,
          collection_rate: invoices.length > 0 ? (paidInvoices.length / invoices.length * 100).toFixed(2) : 0,
          average_invoice_value: invoices.length > 0 ? (totalRevenue / invoices.length).toFixed(2) : 0,
          pending_amount: pendingInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0),
          overdue_amount: overdueInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0)
        },
        contracts: {
          total_contracts: contracts.length,
          active_contracts: contracts.filter(c => c.status === 'نشط').length,
          total_contract_value: contracts.reduce((sum, c) => sum + (c.contract_value || 0), 0),
          expiring_soon: contracts.filter(c => {
            if (!c.end_date) return false;
            const daysUntilExpiry = Math.floor((new Date(c.end_date) - new Date()) / (1000 * 60 * 60 * 24));
            return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
          }).length
        },
        tasks: {
          total_tasks: tasks.length,
          completed_tasks: tasks.filter(t => t.status === 'completed').length,
          completion_rate: tasks.length > 0 ? (tasks.filter(t => t.status === 'completed').length / tasks.length * 100).toFixed(2) : 0,
          overdue_tasks: tasks.filter(t => {
            if (!t.due_date) return false;
            return new Date(t.due_date) < new Date() && t.status !== 'completed';
          }).length
        },
        performance: {
          invoices_per_month: (invoices.length / 12).toFixed(2),
          payment_cycle_days: this.calculateAveragePaymentCycle(invoices, payments),
          revenue_growth: this.calculateGrowthRate(invoices)
        }
      };

      return {
        intent: 'kpi_calculation',
        action: 'display_kpis',
        data: kpis,
        message: '📈 تم حساب جميع مؤشرات الأداء الرئيسية (KPIs)',
        suggestions: [
          'اعرض تنبؤات الإيرادات',
          'حلل الفواتير المتأخرة',
          'أنشئ تقرير مالي شامل'
        ]
      };

    } catch (error) {
      console.error('KPI calculation error:', error);
      return { intent: 'error', message: 'خطأ في حساب المؤشرات', error: error.message };
    }
  }

  static async predictTrends(entityType, params, baseMessage) {
    try {
      const invoices = await base44.entities.Invoice.list();
      const payments = await base44.entities.Payment.list();

      // Use AI for advanced predictive analytics
      const predictions = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت خبير تنبؤات مالية. قم بتحليل البيانات التاريخية التالية وتقديم تنبؤات دقيقة:

الفواتير: ${JSON.stringify(invoices)}
المدفوعات: ${JSON.stringify(payments)}

قدم تنبؤات تتضمن:
1. الإيرادات المتوقعة للشهر القادم
2. الإيرادات المتوقعة للربع القادم
3. معدل النمو المتوقع
4. المخاطر المحتملة
5. الفرص المتاحة
6. توصيات استراتيجية`,
        response_json_schema: {
          type: "object",
          properties: {
            next_month_revenue: { type: "number" },
            next_quarter_revenue: { type: "number" },
            growth_rate: { type: "number" },
            confidence_level: { type: "number" },
            trends: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  metric: { type: "string" },
                  direction: { type: "string" },
                  percentage: { type: "number" },
                  prediction: { type: "string" }
                }
              }
            },
            risks: { type: "array", items: { type: "string" } },
            opportunities: { type: "array", items: { type: "string" } },
            recommendations: { type: "array", items: { type: "string" } }
          }
        }
      });

      return {
        intent: 'prediction',
        action: 'display_predictions',
        data: predictions,
        message: '🔮 تم إنشاء التنبؤات المالية بناءً على البيانات التاريخية',
        confidence: predictions.confidence_level || 0.85
      };

    } catch (error) {
      console.error('Prediction error:', error);
      return { intent: 'error', message: 'خطأ في التنبؤ', error: error.message };
    }
  }

  static async createRecord(entityType, params, baseMessage) {
    try {
      let result;
      
      switch (entityType) {
        case 'Task':
          result = await base44.entities.Task.create({
            title: params.title || 'مهمة جديدة من RARE',
            description: params.description || '',
            status: params.status || 'pending',
            priority: params.priority || 'medium',
            due_date: params.due_date || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
          });
          break;
        
        case 'Invoice':
          result = await base44.entities.Invoice.create({
            company_id: params.company_id,
            invoice_number: params.invoice_number || `INV-${Date.now()}`,
            client_name: params.client_name || 'عميل جديد',
            client_email: params.client_email || '',
            issue_date: new Date().toISOString().split('T')[0],
            items: params.items || [],
            status: 'مسودة'
          });
          break;
        
        default:
          return {
            intent: 'error',
            message: `لا يمكن إنشاء ${entityType} تلقائياً حالياً`
          };
      }

      return {
        intent: 'action_executed',
        action: 'record_created',
        data: result,
        message: `✅ تم إنشاء ${entityType} بنجاح`,
        recordId: result.id
      };

    } catch (error) {
      console.error('Create record error:', error);
      return { intent: 'error', message: 'خطأ في إنشاء السجل', error: error.message };
    }
  }

  static async updateRecord(entityType, params, baseMessage) {
    try {
      if (!params.record_id) {
        return { intent: 'error', message: 'يجب تحديد معرف السجل للتحديث' };
      }

      let result;
      switch (entityType) {
        case 'Task':
          result = await base44.entities.Task.update(params.record_id, params.updates);
          break;
        case 'Invoice':
          result = await base44.entities.Invoice.update(params.record_id, params.updates);
          break;
        case 'Contract':
          result = await base44.entities.Contract.update(params.record_id, params.updates);
          break;
        default:
          return { intent: 'error', message: `لا يمكن تحديث ${entityType}` };
      }

      return {
        intent: 'action_executed',
        action: 'record_updated',
        data: result,
        message: `✅ تم تحديث ${entityType} بنجاح`
      };

    } catch (error) {
      console.error('Update record error:', error);
      return { intent: 'error', message: 'خطأ في تحديث السجل', error: error.message };
    }
  }

  static async queryData(entityType, params, baseMessage) {
    try {
      let results = [];
      
      switch (entityType) {
        case 'Invoice':
          if (params.status) {
            results = await base44.entities.Invoice.filter({ status: params.status });
          } else {
            results = await base44.entities.Invoice.list();
          }
          break;
        
        case 'Payment':
          results = await base44.entities.Payment.filter(params.filter || {});
          break;
        
        case 'Contract':
          results = await base44.entities.Contract.filter(params.filter || {});
          break;
        
        default:
          return { intent: 'error', message: 'نوع كيان غير مدعوم للاستعلام' };
      }

      return {
        intent: 'query_result',
        action: 'display_results',
        data: results,
        message: `📋 تم العثور على ${results.length} سجل من ${entityType}`,
        count: results.length
      };

    } catch (error) {
      console.error('Query error:', error);
      return { intent: 'error', message: 'خطأ في الاستعلام', error: error.message };
    }
  }

  static calculateAveragePaymentCycle(invoices, payments) {
    const paidInvoices = invoices.filter(inv => inv.status === 'مدفوعة');
    if (paidInvoices.length === 0) return 0;

    const cycles = paidInvoices.map(inv => {
      const payment = payments.find(p => p.invoice_id === inv.id);
      if (!payment) return null;
      
      const issueDate = new Date(inv.issue_date);
      const paymentDate = new Date(payment.payment_date);
      return Math.floor((paymentDate - issueDate) / (1000 * 60 * 60 * 24));
    }).filter(c => c !== null);

    return cycles.length > 0 ? Math.round(cycles.reduce((a, b) => a + b, 0) / cycles.length) : 0;
  }

  static calculateGrowthRate(invoices) {
    if (invoices.length < 2) return 0;

    const sortedInvoices = invoices.sort((a, b) => new Date(a.issue_date) - new Date(b.issue_date));
    const firstHalf = sortedInvoices.slice(0, Math.floor(sortedInvoices.length / 2));
    const secondHalf = sortedInvoices.slice(Math.floor(sortedInvoices.length / 2));

    const firstHalfRevenue = firstHalf.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
    const secondHalfRevenue = secondHalf.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);

    if (firstHalfRevenue === 0) return 0;
    return ((secondHalfRevenue - firstHalfRevenue) / firstHalfRevenue * 100).toFixed(2);
  }

  static async fallbackProcess(text, context) {
    text = text.toLowerCase();

    // Advanced Financial Analysis Commands
    if (text.includes("تحليل مالي") || text.includes("financial analysis") || text.includes("حلل الماليات")) {
      return await this.analyzeData('Invoice', {}, 'جاري تحليل البيانات المالية...');
    }

    if (text.includes("تقرير مالي") || text.includes("financial report")) {
      return await this.generateReport('financial', {}, 'جاري إنشاء التقرير المالي...');
    }

    if (text.includes("kpi") || text.includes("مؤشرات الأداء") || text.includes("كي بي اي")) {
      return await this.calculateKPIs('all', {}, 'جاري حساب المؤشرات...');
    }

    if (text.includes("تنبؤ") || text.includes("predict") || text.includes("توقع")) {
      return await this.predictTrends('Invoice', {}, 'جاري التنبؤ بالاتجاهات...');
    }

    // Action Commands
    if (text.includes("أنشئ مهمة") || text.includes("create task")) {
      return {
        intent: 'create_task',
        action: 'create_record',
        message: '✏️ ما هو عنوان المهمة والموعد النهائي؟',
        awaitingInput: true,
        inputType: 'task_details'
      };
    }

    if (text.includes("أنشئ فاتورة") || text.includes("create invoice")) {
      return {
        intent: 'create_invoice',
        action: 'navigate',
        page: 'Invoices',
        message: '📄 سأفتح صفحة الفواتير لإنشاء فاتورة جديدة'
      };
    }

    // Query Commands
    if (text.includes("فواتير متأخرة") || text.includes("overdue invoices")) {
      return await this.queryData('Invoice', { status: 'متأخرة' }, 'جاري البحث عن الفواتير المتأخرة...');
    }

    if (text.includes("عقود منتهية") || text.includes("expired contracts")) {
      return await this.queryData('Contract', { status: 'منتهي' }, 'جاري البحث عن العقود المنتهية...');
    }

    // Navigation Commands
    if (text.includes("فاتورة") || text.includes("invoice")) {
      return { intent: 'navigation', action: 'navigate', page: 'Invoices', message: '📄 فتح صفحة الفواتير...' };
    }

    if (text.includes("تقرير") || text.includes("report")) {
      return { intent: 'navigation', action: 'navigate', page: 'Reports', message: '📊 فتح صفحة التقارير...' };
    }

    if (text.includes("مهام") || text.includes("tasks")) {
      return { intent: 'navigation', action: 'navigate', page: 'Tasks', message: '✅ فتح صفحة المهام...' };
    }

    // Default: Use AI to understand and respond
    return {
      intent: 'general',
      message: 'أنا RARE، مساعدك الذكي. يمكنني مساعدتك في:',
      suggestions: [
        '📊 إنشاء تقرير مالي شامل',
        '📈 حساب مؤشرات الأداء (KPIs)',
        '🔮 التنبؤ بالإيرادات القادمة',
        '✏️ إنشاء مهمة أو فاتورة جديدة',
        '🔍 البحث في الفواتير المتأخرة'
      ]
    };
  }

  static getSmartSuggestions(context) {
    return [
      '📊 أنشئ تقرير مالي شامل',
      '📈 احسب مؤشرات الأداء الرئيسية',
      '🔮 تنبؤ بالإيرادات القادمة',
      '📋 عرض الفواتير المتأخرة',
      '✏️ إنشاء مهمة جديدة',
      '🔍 تحليل أداء العقود'
    ];
  }

  static async processComplexQuery(query) {
    // Use AI to process complex natural language queries
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `معالجة الاستعلام التالي وتحويله إلى إجراءات قابلة للتنفيذ:
        
الاستعلام: ${query}

حدد:
1. نوع العملية المطلوبة
2. الكيانات المستهدفة
3. المعلمات والفلاتر
4. الإجراءات المطلوب تنفيذها`,
        response_json_schema: {
          type: "object",
          properties: {
            operation_type: { type: "string" },
            target_entities: { type: "array", items: { type: "string" } },
            filters: { type: "object" },
            actions: { type: "array", items: { type: "string" } },
            response_format: { type: "string" }
          }
        }
      });

      return response;
    } catch (error) {
      console.error('Complex query processing error:', error);
      return null;
    }
  }
}