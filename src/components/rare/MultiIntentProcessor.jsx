import { base44 } from "@/api/base44Client";

/**
 * معالج النوايا المتعددة - يفهم عدة نوايا في جملة واحدة
 */
class MultiIntentProcessor {
  constructor() {
    this.intentSeparators = ['ثم', 'بعدين', 'و', 'وكمان', 'أيضاً', 'كذلك', 'after', 'then', 'and', 'also'];
  }

  /**
   * تحليل نوايا متعددة من جملة واحدة
   */
  async analyzeMultipleIntents(message) {
    try {
      console.log('🔍 Analyzing for multiple intents:', message);

      // استخدام LLM لتحديد النوايا المتعددة
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `حلل هذه الجملة وحدد جميع النوايا فيها:

"${message}"

رد بـ JSON يحتوي على قائمة النوايا بالترتيب:
{
  "intents": [
    {
      "type": "navigation|search|control|music|information|reminder|weather|social|schedule|help|general",
      "action": "الإجراء المطلوب",
      "parameters": {},
      "priority": 1-10,
      "dependsOn": null أو رقم النية السابقة
    }
  ],
  "executionType": "sequential|parallel",
  "combinedResponse": "رد موحد يجمع كل النوايا"
}

مثال:
"خذني للمنزل وشغل موسيقى هادئة" → نيتان: navigation ثم music
"ابحث عن أقرب مطعم وأرسل الموقع لأحمد" → نيتان: search ثم social`,
        response_json_schema: {
          type: 'object',
          properties: {
            intents: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: { type: 'string' },
                  action: { type: 'string' },
                  parameters: { type: 'object' },
                  priority: { type: 'number' },
                  dependsOn: { type: ['number', 'null'] }
                }
              }
            },
            executionType: { type: 'string' },
            combinedResponse: { type: 'string' }
          }
        }
      });

      console.log('✅ Multi-intent analysis:', analysis);

      return {
        ...analysis,
        hasMultipleIntents: analysis.intents?.length > 1,
        primaryIntent: analysis.intents?.[0],
        secondaryIntents: analysis.intents?.slice(1) || []
      };

    } catch (error) {
      console.error('Multi-intent analysis error:', error);
      
      // Fallback: تحليل بسيط
      return this.fallbackAnalysis(message);
    }
  }

  /**
   * تحليل احتياطي في حالة فشل LLM
   */
  fallbackAnalysis(message) {
    const lowerMsg = message.toLowerCase();
    const intents = [];

    // أنماط بسيطة
    const patterns = [
      { type: 'navigation', pattern: /(?:اذهب|خذني|وديني|روح|نروح)/, priority: 9 },
      { type: 'music', pattern: /(?:شغل|موسيقى|أغنية)/, priority: 7 },
      { type: 'search', pattern: /(?:ابحث|دور|لقي|أين)/, priority: 8 },
      { type: 'control', pattern: /(?:افتح|سكر|شغل|اطفي)/, priority: 6 },
      { type: 'social', pattern: /(?:أرسل|اتصل|رسالة)/, priority: 5 }
    ];

    patterns.forEach(p => {
      if (p.pattern.test(lowerMsg)) {
        intents.push({
          type: p.type,
          action: lowerMsg,
          parameters: {},
          priority: p.priority,
          dependsOn: null
        });
      }
    });

    return {
      intents: intents.length > 0 ? intents : [{ type: 'general', action: message, parameters: {}, priority: 5, dependsOn: null }],
      executionType: intents.length > 1 ? 'sequential' : 'parallel',
      combinedResponse: '',
      hasMultipleIntents: intents.length > 1,
      primaryIntent: intents[0] || { type: 'general' },
      secondaryIntents: intents.slice(1)
    };
  }

  /**
   * تنفيذ النوايا المتعددة
   */
  async executeMultipleIntents(analysis, executionContext) {
    const results = [];

    try {
      if (analysis.executionType === 'sequential') {
        // تنفيذ تسلسلي - نية واحدة تلو الأخرى
        for (const intent of analysis.intents) {
          const result = await this.executeIntent(intent, executionContext, results);
          results.push(result);
          
          // إذا كانت النية الحالية تعتمد على نتيجة سابقة
          if (intent.dependsOn !== null && results[intent.dependsOn]) {
            executionContext = {
              ...executionContext,
              previousResult: results[intent.dependsOn]
            };
          }
        }
      } else {
        // تنفيذ متوازي - جميع النوايا معاً
        const promises = analysis.intents.map(intent => 
          this.executeIntent(intent, executionContext, results)
        );
        const parallelResults = await Promise.all(promises);
        results.push(...parallelResults);
      }

      return {
        success: true,
        results,
        combinedResponse: analysis.combinedResponse || this.buildCombinedResponse(results),
        executionType: analysis.executionType
      };

    } catch (error) {
      console.error('Multi-intent execution error:', error);
      return {
        success: false,
        error: error.message,
        results
      };
    }
  }

  /**
   * تنفيذ نية واحدة
   */
  async executeIntent(intent, context, previousResults) {
    console.log('⚡ Executing intent:', intent.type);

    const result = {
      type: intent.type,
      action: intent.action,
      success: false,
      message: '',
      data: null
    };

    try {
      switch (intent.type) {
        case 'navigation':
          result.data = await this.handleNavigation(intent, context);
          result.success = true;
          result.message = context.language === 'ar' 
            ? `تم التوجيه إلى ${intent.parameters?.destination || 'الوجهة'}`
            : `Navigating to ${intent.parameters?.destination || 'destination'}`;
          break;

        case 'search':
          result.data = await this.handleSearch(intent, context);
          result.success = true;
          result.message = context.language === 'ar' 
            ? `تم العثور على ${result.data?.count || 0} أماكن`
            : `Found ${result.data?.count || 0} places`;
          break;

        case 'control':
          result.data = await this.handleControl(intent, context);
          result.success = true;
          result.message = context.language === 'ar' 
            ? `تم تنفيذ: ${intent.action}`
            : `Executed: ${intent.action}`;
          break;

        case 'music':
          result.data = await this.handleMusic(intent, context);
          result.success = true;
          result.message = context.language === 'ar' 
            ? `تشغيل الموسيقى`
            : `Playing music`;
          break;

        case 'social':
          result.data = await this.handleSocial(intent, context);
          result.success = true;
          result.message = context.language === 'ar' 
            ? `تم الإرسال`
            : `Sent`;
          break;

        default:
          result.success = true;
          result.message = context.language === 'ar' 
            ? `تم تنفيذ الأمر`
            : `Command executed`;
      }

    } catch (error) {
      console.error(`Intent ${intent.type} execution error:`, error);
      result.success = false;
      result.message = error.message;
    }

    return result;
  }

  async handleNavigation(intent, context) {
    return {
      destination: intent.parameters?.destination || intent.parameters?.location,
      action: 'navigate'
    };
  }

  async handleSearch(intent, context) {
    return {
      placeType: intent.parameters?.placeType || 'restaurant',
      action: 'search_nearby',
      count: 5
    };
  }

  async handleControl(intent, context) {
    return {
      controlType: intent.parameters?.controlType || 'ac',
      action: 'control',
      value: intent.parameters?.value
    };
  }

  async handleMusic(intent, context) {
    return {
      mood: intent.parameters?.mood || 'relaxed',
      action: 'play_music'
    };
  }

  async handleSocial(intent, context) {
    return {
      recipient: intent.parameters?.recipient,
      message: intent.parameters?.message,
      action: 'send_message'
    };
  }

  /**
   * بناء رد موحد من نتائج متعددة
   */
  buildCombinedResponse(results) {
    const successful = results.filter(r => r.success);
    
    if (successful.length === 0) {
      return 'عذراً، حدث خطأ في تنفيذ الأوامر';
    }

    if (successful.length === 1) {
      return successful[0].message;
    }

    const messages = successful.map(r => r.message).join('. ');
    return `تم تنفيذ ${successful.length} أوامر: ${messages}`;
  }
}

export default new MultiIntentProcessor();