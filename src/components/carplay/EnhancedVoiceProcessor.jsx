import { base44 } from "@/api/base44Client";
import { detectLanguage, getLanguageName } from "../utils/LanguageDetector";
import AutomatedActionsEngine from "./AutomatedActionsEngine";

class EnhancedVoiceProcessor {
  constructor() {
    this.commandHistory = [];
    this.contextStack = [];
    this.conversationContext = [];
  }

  async processCommand(command, context = {}, userEmail) {
    // Auto-detect language
    const detectedLang = await detectLanguage(command);
    const langName = getLanguageName(detectedLang);
    
    // Add language to context
    context.detectedLanguage = detectedLang;
    context.languageName = langName;
    
    // Add to history
    this.commandHistory.push({
      command,
      timestamp: new Date(),
      context,
      language: detectedLang
    });

    // Analyze command complexity
    const complexity = this.analyzeCommandComplexity(command);

    if (complexity === 'multi_step') {
      return await this.processMultiStepCommand(command, context, userEmail);
    } else if (complexity === 'conditional') {
      return await this.processConditionalCommand(command, context, userEmail);
    } else {
      return await this.processSimpleCommand(command, context, userEmail);
    }
  }

  analyzeCommandComplexity(command) {
    const lowerCommand = command.toLowerCase();

    // Multi-step indicators
    const multiStepKeywords = ['then', 'after that', 'and then', 'followed by', 'بعدين', 'وبعد كذا', 'ثم'];
    if (multiStepKeywords.some(keyword => lowerCommand.includes(keyword))) {
      return 'multi_step';
    }

    // Conditional indicators
    const conditionalKeywords = ['if', 'when', 'unless', 'in case', 'إذا', 'لو', 'في حال'];
    if (conditionalKeywords.some(keyword => lowerCommand.includes(keyword))) {
      return 'conditional';
    }

    return 'simple';
  }

  async processMultiStepCommand(command, context, userEmail) {
    const langName = context.languageName || 'Arabic';
    const detectedLang = context.detectedLanguage || 'ar';

    // Extract steps using LLM with language awareness
    const analysis = await base44.integrations.Core.InvokeLLM({
      prompt: `أنت معالج أوامر صوتية ذكي متعدد اللغات. المستخدم يتحدث ${langName}.
      
حلل هذا الأمر متعدد الخطوات:

الأمر (${langName}): "${command}"

استخرج:
- steps: قائمة بالخطوات بالترتيب
- dependencies: هل الخطوات مترابطة
- execution: "sequential" أو "parallel"
- response: رد تأكيدي بنفس لغة المستخدم (${langName})

رد بـ JSON:`,
      response_json_schema: {
        type: "object",
        properties: {
          steps: {
            type: "array",
            items: {
              type: "object",
              properties: {
                order: { type: "number" },
                action: { type: "string" },
                parameters: { type: "object" },
                description: { type: "string" }
              }
            }
          },
          dependencies: { type: "boolean" },
          execution: { type: "string" },
          summary: { type: "string" },
          response: { type: "string" }
        }
      }
    });

    // Execute steps
    const results = [];
    for (const step of analysis.steps) {
      const result = await this.executeStep(step, context, userEmail);
      results.push(result);

      // Store in context for next step
      this.contextStack.push({
        step: step,
        result: result,
        timestamp: new Date()
      });
    }

    return {
      type: 'multi_step',
      steps: analysis.steps,
      results: results,
      summary: analysis.summary,
      response: analysis.response,
      language: detectedLang,
      success: results.every(r => r.success)
    };
  }

  async processConditionalCommand(command, context, userEmail) {
    const langName = context.languageName || 'Arabic';
    const detectedLang = context.detectedLanguage || 'ar';

    // Extract condition and actions with language awareness
    const analysis = await base44.integrations.Core.InvokeLLM({
      prompt: `أنت معالج أوامر صوتية ذكي متعدد اللغات. المستخدم يتحدث ${langName}.
      
حلل هذا الأمر الشرطي:

الأمر (${langName}): "${command}"

استخرج:
- condition: الشرط
- condition_check: كيف نتحقق من الشرط
- action_if_true: الإجراء إذا تحقق الشرط
- action_if_false: الإجراء إذا لم يتحقق
- response: رد تأكيدي بنفس لغة المستخدم (${langName})

رد بـ JSON:`,
      response_json_schema: {
        type: "object",
        properties: {
          condition: { type: "string" },
          condition_check: { type: "string" },
          action_if_true: {
            type: "object",
            properties: {
              action: { type: "string" },
              parameters: { type: "object" }
            }
          },
          action_if_false: {
            type: "object",
            properties: {
              action: { type: "string" },
              parameters: { type: "object" }
            }
          },
          response: { type: "string" }
        }
      }
    });

    // Evaluate condition
    const conditionMet = await this.evaluateCondition(
      analysis.condition, 
      analysis.condition_check, 
      context
    );

    // Execute appropriate action
    const actionToExecute = conditionMet ? analysis.action_if_true : analysis.action_if_false;
    const result = await this.executeStep(actionToExecute, context, userEmail);

    return {
      type: 'conditional',
      condition: analysis.condition,
      conditionMet: conditionMet,
      actionExecuted: actionToExecute,
      result: result,
      response: analysis.response,
      language: detectedLang,
      success: result.success
    };
  }

  async evaluateCondition(condition, checkMethod, context) {
    // Evaluate different types of conditions
    const lowerCondition = condition.toLowerCase();

    // Traffic condition
    if (lowerCondition.includes('traffic') || lowerCondition.includes('زحمة')) {
      // Check current traffic (would use real API in production)
      return Math.random() > 0.5;
    }

    // Time condition
    if (lowerCondition.includes('before') || lowerCondition.includes('after') || 
        lowerCondition.includes('قبل') || lowerCondition.includes('بعد')) {
      const match = condition.match(/\d{1,2}:\d{2}|\d{1,2}/);
      if (match) {
        const targetHour = parseInt(match[0].split(':')[0]);
        const currentHour = new Date().getHours();
        return lowerCondition.includes('before') || lowerCondition.includes('قبل') 
          ? currentHour < targetHour 
          : currentHour >= targetHour;
      }
    }

    // Location condition
    if (lowerCondition.includes('near') || lowerCondition.includes('قريب') ||
        lowerCondition.includes('at') || lowerCondition.includes('في')) {
      // Would check GPS location in production
      return context.currentLocation ? true : false;
    }

    return true; // Default to true if unable to evaluate
  }

  async executeStep(step, context, userEmail) {
    try {
      const action = step.action || step;

      // Execute based on action type
      if (action.includes('navigate') || action.includes('go to') || action.includes('اذهب')) {
        return {
          success: true,
          action: 'navigate',
          message: `Navigation started to ${step.parameters?.destination || 'destination'}`,
          data: step.parameters
        };
      } else if (action.includes('message') || action.includes('send') || action.includes('أرسل')) {
        return await this.sendMessage(step.parameters, userEmail);
      } else if (action.includes('search') || action.includes('find') || action.includes('ابحث')) {
        return {
          success: true,
          action: 'search',
          message: `Searching for ${step.parameters?.query || 'items'}`,
          data: step.parameters
        };
      } else if (action.includes('call') || action.includes('اتصل')) {
        return {
          success: true,
          action: 'call',
          message: `Calling ${step.parameters?.contact || 'contact'}`,
          data: step.parameters
        };
      }

      return {
        success: true,
        action: 'generic',
        message: `Executed: ${action}`,
        data: step
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        action: step.action
      };
    }
  }

  async sendMessage(parameters, userEmail) {
    try {
      const message = parameters?.message || parameters?.content;
      const recipient = parameters?.recipient || parameters?.to;

      // Record message intent
      await base44.entities.ClientMessage.create({
        client_email: userEmail,
        sender_email: userEmail,
        sender_name: 'Me',
        sender_type: 'client',
        message: message,
        conversation_id: `carplay_${Date.now()}`
      });

      return {
        success: true,
        action: 'message',
        message: `Message sent to ${recipient}: "${message}"`,
        data: { recipient, content: message }
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to send message',
        action: 'message'
      };
    }
  }

  async processSimpleCommand(command, context, userEmail) {
    const langName = context.languageName || 'Arabic';
    const detectedLang = context.detectedLanguage || 'ar';
    const lowerCommand = command.toLowerCase();

    // Add to conversation context for better understanding
    this.conversationContext.push({
      command,
      timestamp: new Date(),
      context
    });

    // Keep only last 5 commands for context
    if (this.conversationContext.length > 5) {
      this.conversationContext.shift();
    }

    // Quick pattern matching for common commands
    
    // Mode switching
    if (/(?:افتح|اذهب إلى|اعرض|switch to|open|show)/i.test(lowerCommand)) {
      if (/(?:خريطة|map)/i.test(lowerCommand)) {
        return {
          type: 'simple',
          action: 'switch_mode',
          parameters: { mode: 'map' },
          response: detectedLang === 'ar' ? 'فتح الخريطة' : 'Opening map',
          confidence: 95,
          language: detectedLang,
          success: true
        };
      } else if (/(?:صوت|voice)/i.test(lowerCommand)) {
        return {
          type: 'simple',
          action: 'switch_mode',
          parameters: { mode: 'voice' },
          response: detectedLang === 'ar' ? 'فتح وضع الصوت' : 'Opening voice mode',
          confidence: 95,
          language: detectedLang,
          success: true
        };
      } else if (/(?:رسائل|messages)/i.test(lowerCommand)) {
        return {
          type: 'simple',
          action: 'switch_mode',
          parameters: { mode: 'messages' },
          response: detectedLang === 'ar' ? 'فتح الرسائل' : 'Opening messages',
          confidence: 95,
          language: detectedLang,
          success: true
        };
      }
    }

    // Traffic and route info
    if (/(?:زحمة|زحام|ترافيك|traffic)/i.test(lowerCommand)) {
      return {
        type: 'simple',
        action: 'toggle_traffic',
        parameters: {},
        response: detectedLang === 'ar' ? 'عرض حركة المرور' : 'Showing traffic',
        confidence: 95,
        language: detectedLang,
        success: true
      };
    }

    if (/(?:سرعة|speed)/i.test(lowerCommand)) {
      return {
        type: 'simple',
        action: 'show_speed_info',
        parameters: {},
        response: detectedLang === 'ar' ? 'عرض معلومات السرعة' : 'Showing speed info',
        confidence: 95,
        language: detectedLang,
        success: true
      };
    }

    if (/(?:أسرع طريق|أقصر مسار|fastest route|quickest way)/i.test(lowerCommand)) {
      return {
        type: 'simple',
        action: 'calculate_fastest_route',
        parameters: {},
        response: detectedLang === 'ar' ? 'حساب أسرع مسار' : 'Calculating fastest route',
        confidence: 95,
        language: detectedLang,
        success: true
      };
    }

    // Search nearby with extended types
    if (/(?:ابحث عن|ايش اقرب|وين اقرب|أقرب|search|find|nearest|closest)/i.test(lowerCommand)) {
      let placeType = 'restaurant';
      if (/(?:وقود|بنزين|محطة|gas|fuel|petrol)/i.test(lowerCommand)) placeType = 'gas_station';
      else if (/(?:مطعم|مطاعم|restaurant|food)/i.test(lowerCommand)) placeType = 'restaurant';
      else if (/(?:صيدلية|pharmacy|drug)/i.test(lowerCommand)) placeType = 'pharmacy';
      else if (/(?:مستشفى|hospital|clinic)/i.test(lowerCommand)) placeType = 'hospital';
      else if (/(?:مقهى|كافيه|coffee|cafe)/i.test(lowerCommand)) placeType = 'cafe';
      else if (/(?:بنك|bank|atm)/i.test(lowerCommand)) placeType = 'bank';
      else if (/(?:مول|تسوق|mall|shopping)/i.test(lowerCommand)) placeType = 'shopping_mall';
      else if (/(?:فندق|hotel)/i.test(lowerCommand)) placeType = 'lodging';
      
      return {
        type: 'simple',
        action: 'search_nearby',
        parameters: { place_type: placeType },
        response: detectedLang === 'ar' 
          ? `جاري البحث عن أقرب ${placeType}` 
          : `Searching for nearest ${placeType}`,
        confidence: 95,
        language: detectedLang,
        success: true
      };
    }
    
    // Engine control
    if (lowerCommand.includes('شغل المحرك') || lowerCommand.includes('start engine')) {
      return {
        type: 'simple',
        action: 'engine_control',
        parameters: { status: 'on' },
        response: detectedLang === 'ar' ? 'حاضر، سأشغل المحرك' : 'OK, starting engine',
        confidence: 95,
        language: detectedLang,
        success: true
      };
    }
    
    if (lowerCommand.includes('أوقف المحرك') || lowerCommand.includes('stop engine')) {
      return {
        type: 'simple',
        action: 'engine_control',
        parameters: { status: 'off' },
        response: detectedLang === 'ar' ? 'حاضر، سأوقف المحرك' : 'OK, stopping engine',
        confidence: 95,
        language: detectedLang,
        success: true
      };
    }

    // Music search
    if (lowerCommand.includes('شغل أغنية') || lowerCommand.includes('play song')) {
      const query = command.replace(/شغل أغنية|play song/gi, '').trim();
      return {
        type: 'simple',
        action: 'music_search',
        parameters: { query },
        response: detectedLang === 'ar' ? `جاري البحث عن ${query}` : `Searching for ${query}`,
        confidence: 90,
        language: detectedLang,
        success: true
      };
    }

    // Car control - AC
    if (/(?:شغل|افتح|start|turn on).+(?:تكييف|ac)/i.test(lowerCommand)) {
      const tempMatch = command.match(/(\d+)/);
      const temp = tempMatch ? parseInt(tempMatch[0]) : 22;

      const result = await AutomatedActionsEngine.controlCarFeature('ac', 'on', temp);
      return {
        type: 'simple',
        action: 'ac_control',
        parameters: { action: 'on', temp },
        response: detectedLang === 'ar' 
          ? `حاضر، شغلت التكييف على درجة ${temp}` 
          : `OK, AC turned on at ${temp}°`,
        confidence: 95,
        language: detectedLang,
        success: result.success
      };
    }

    if (/(?:اطفئ|اقفل|stop|turn off).+(?:تكييف|ac)/i.test(lowerCommand)) {
      const result = await AutomatedActionsEngine.controlCarFeature('ac', 'off');
      return {
        type: 'simple',
        action: 'ac_control',
        parameters: { action: 'off' },
        response: detectedLang === 'ar' ? 'حاضر، أطفأت التكييف' : 'OK, AC turned off',
        confidence: 95,
        language: detectedLang,
        success: result.success
      };
    }

    // Car control - Windows
    if (/(?:افتح|open).+(?:نوافذ|شبابيك|windows)/i.test(lowerCommand)) {
      const result = await AutomatedActionsEngine.controlCarFeature('windows', 'open_all');
      return {
        type: 'simple',
        action: 'window_control',
        parameters: { action: 'open_all' },
        response: detectedLang === 'ar' ? 'حاضر، فتحت كل النوافذ' : 'OK, opened all windows',
        confidence: 95,
        language: detectedLang,
        success: result.success
      };
    }

    if (/(?:اقفل|سكر|close).+(?:نوافذ|شبابيك|windows)/i.test(lowerCommand)) {
      const result = await AutomatedActionsEngine.controlCarFeature('windows', 'close_all');
      return {
        type: 'simple',
        action: 'window_control',
        parameters: { action: 'close_all' },
        response: detectedLang === 'ar' ? 'حاضر، قفلت كل النوافذ' : 'OK, closed all windows',
        confidence: 95,
        language: detectedLang,
        success: result.success
      };
    }

    // Car control - Doors
    if (/(?:اقفل|lock).+(?:أبواب|doors)/i.test(lowerCommand)) {
      const result = await AutomatedActionsEngine.controlCarFeature('doors', 'lock_all');
      return {
        type: 'simple',
        action: 'door_control',
        parameters: { action: 'lock_all' },
        response: detectedLang === 'ar' ? 'حاضر، قفلت كل الأبواب' : 'OK, locked all doors',
        confidence: 95,
        language: detectedLang,
        success: result.success
      };
    }

    if (/(?:افتح|unlock).+(?:أبواب|doors)/i.test(lowerCommand)) {
      const result = await AutomatedActionsEngine.controlCarFeature('doors', 'unlock_all');
      return {
        type: 'simple',
        action: 'door_control',
        parameters: { action: 'unlock_all' },
        response: detectedLang === 'ar' ? 'حاضر، فتحت كل الأبواب' : 'OK, unlocked all doors',
        confidence: 95,
        language: detectedLang,
        success: result.success
      };
    }

    // Message sending
    if (/(?:ارسل رسالة|send message)/i.test(lowerCommand)) {
      const messageMatch = command.match(/(?:تقول|saying|قل|say)\s+(.+)/i);
      if (messageMatch) {
        const message = messageMatch[1];
        const result = await AutomatedActionsEngine.sendCustomMessage(message);
        return {
          type: 'simple',
          action: 'send_message',
          parameters: { message },
          response: detectedLang === 'ar' ? 'تم إرسال الرسالة' : 'Message sent',
          confidence: 90,
          language: detectedLang,
          success: result.success
        };
      }
    }

    // Create playlist
    if (lowerCommand.includes('أنشئ قائمة') || lowerCommand.includes('create playlist')) {
      const name = command.replace(/أنشئ قائمة تشغيل|create playlist/gi, '').trim();
      return {
        type: 'simple',
        action: 'create_playlist',
        parameters: { name: name || (detectedLang === 'ar' ? 'قائمتي' : 'My Playlist') },
        response: detectedLang === 'ar' ? 'تم إنشاء قائمة التشغيل' : 'Playlist created',
        confidence: 90,
        language: detectedLang,
        success: true
      };
    }

    // Fallback to LLM with conversation context
    const contextSummary = this.conversationContext.length > 0
      ? `Previous commands: ${this.conversationContext.map(c => c.command).join(', ')}`
      : 'No previous context';

    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `أنت مساعد صوتي ذكي للسيارة متعدد اللغات. المستخدم يتحدث ${langName}.

    سياق المحادثة: ${contextSummary}

    الأمر الحالي (${langName}): "${command}"
    السياق: ${JSON.stringify(context)}

    المميزات المتاحة:
    - التحكم في السيارة: تكييف، نوافذ، أبواب، محرك
    - الملاحة: البحث عن أماكن، توجيهات، مسارات
    - الرسائل: إرسال رسائل تلقائية أو يدوية
    - الموسيقى: تشغيل، إيقاف، بحث
    - المعلومات: طقس، سرعة، زحام

    استخرج:
    - action: الإجراء بدقة
    - parameters: معاملات الإجراء بالتفصيل
    - response: رد طبيعي وودي بنفس لغة المستخدم (${langName})
    - confidence: مستوى الثقة (0-100)
    - explanation: شرح مختصر للإجراء

    اجعل الرد طبيعي ومحادثة وليس روبوتي.

    رد بـ JSON:`,
      response_json_schema: {
        type: "object",
        properties: {
          action: { type: "string" },
          parameters: { type: "object" },
          response: { type: "string" },
          confidence: { type: "number" },
          explanation: { type: "string" }
        }
      }
    });

    const result = await this.executeStep(response, context, userEmail);

    return {
      type: 'simple',
      action: response.action,
      parameters: response.parameters,
      result: result,
      response: response.response,
      confidence: response.confidence,
      language: detectedLang,
      success: result.success
    };
  }

  getCommandHistory() {
    return this.commandHistory;
  }

  clearContext() {
    this.contextStack = [];
  }
}

export default new EnhancedVoiceProcessor();