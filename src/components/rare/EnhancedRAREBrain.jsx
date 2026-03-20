import { base44 } from "@/api/base44Client";
import MultiIntentProcessor from "./MultiIntentProcessor";
import ConversationMemory from "./ConversationMemory";
import PersonalizedResponseEngine from "./PersonalizedResponseEngine";
import SmartIntegrationsManager from "./SmartIntegrationsManager";
import WeatherIntegration from "./WeatherIntegration";
import CalendarIntegration from "./CalendarIntegration";
import MusicIntegration from "./MusicIntegration";
import EmailIntegration from "./EmailIntegration";
import CRMIntegration from "./CRMIntegration";
import ProjectManagementIntegration from "./ProjectManagementIntegration";
import DocumentQueryEngine from "./DocumentQueryEngine";
import DeepContextEngine from "./DeepContextEngine";

/**
 * RARE Enhanced Brain - محرك ذكاء متقدم مع ذاكرة وسياق محسّن
 * ✨ الآن مع: نوايا متعددة، ذاكرة أطول، استجابات مخصصة
 */
class EnhancedRAREBrain {
  constructor() {
    this.conversationHistory = [];
    this.userContext = null;
    this.learningData = [];
    this.maxHistoryLength = 100; // زيادة من 50 إلى 100
    this.contextWindow = 20; // زيادة من 10 إلى 20
    this.deepContextEnabled = true;
    this.multiIntentEnabled = true;
  }

  /**
   * معالجة الرسالة مع السياق الكامل المحسّن
   * ✨ الآن يدعم: نوايا متعددة، ذاكرة محسّنة، استجابات مخصصة
   */
  async processMessage(message, userEmail, options = {}) {
    try {
      console.log('🧠 Enhanced RARE Brain processing:', message);

      // تطبيع اللهجات العربية المختلفة
      const normalizedMessage = this.normalizeArabicDialects(message);
      console.log('🌍 Normalized dialect:', normalizedMessage);

      // تحميل ذاكرة المستخدم
      await ConversationMemory.loadMemory(userEmail);

      // 🧠 تحليل السياق العميق
      const deepContext = await DeepContextEngine.analyzeDeepContext(normalizedMessage, userEmail);
      console.log('🔍 Deep context:', deepContext);

      // 📄 معالجة خاصة إذا كان هناك مستند مرفق
      if (options.attachedDocument) {
        return await this.processDocumentQuery(
          normalizedMessage,
          options.attachedDocument,
          userEmail,
          deepContext
        );
      }

      // إضافة الرسالة للذاكرة
      ConversationMemory.addMessage('user', normalizedMessage, {
        timestamp: new Date(),
        hasAction: true,
        originalMessage: message,
        deepContext
      });

      // تحديث السياق العميق
      await this.updateUserContext(userEmail);

      // 🔗 تحليل أنماط الاستخدام واقتراح تكاملات
      const integrationAnalysis = await SmartIntegrationsManager.analyzeUsagePatternsAndSuggest(userEmail);
      if (integrationAnalysis.suggestions.length > 0) {
        console.log('💡 Integration suggestions:', integrationAnalysis.suggestions);
      }

      // 🔥 تحليل النوايا المتعددة
      const multiIntentAnalysis = this.multiIntentEnabled 
        ? await MultiIntentProcessor.analyzeMultipleIntents(message)
        : null;

      // تحليل النية الأساسية والعاطفة
      const intent = multiIntentAnalysis?.primaryIntent || await this.analyzeIntent(message);
      const sentiment = this.analyzeSentiment(message);

      console.log('🎯 Intents detected:', {
        primary: intent,
        secondary: multiIntentAnalysis?.secondaryIntents,
        hasMultiple: multiIntentAnalysis?.hasMultipleIntents
      });

      // 🔗 معالجة الطلبات المدمجة (طقس، تقويم، موسيقى)
      const integratedData = await this.processIntegratedRequests(
        intent,
        multiIntentAnalysis,
        userEmail,
        options
      );

      // 🎨 توليد رد مخصص بناءً على السياق والتاريخ
      const personalizedResponse = await PersonalizedResponseEngine.generatePersonalizedResponse(
        normalizedMessage,
        userEmail,
        {
          ...options,
          currentLocation: options.currentLocation,
          destination: options.destination,
          multiIntentAnalysis,
          intent,
          sentiment,
          integratedData,
          platformOwner: 'نادر',
          originalDialect: this.detectDialect(message)
        }
      );

      // إضافة الرد للذاكرة
      ConversationMemory.addMessage('assistant', personalizedResponse.text, {
        personalizationScore: personalizedResponse.personalizationScore,
        confidence: personalizedResponse.confidence
      });

      // التعلم من التفاعل المحسّن
      await this.learnFromInteraction(message, personalizedResponse, userEmail, intent, sentiment);

      // حفظ الذاكرة كل 5 رسائل
      if (ConversationMemory.shortTermMemory.length % 5 === 0) {
        await ConversationMemory.persistMemory(userEmail);
      }

      return {
        response: personalizedResponse,
        intent,
        sentiment,
        multiIntents: multiIntentAnalysis,
        context: this.getEnhancedContext(),
        deepContext,
        confidence: personalizedResponse.confidence || this.calculateConfidence(intent, sentiment),
        suggestions: personalizedResponse.suggestions || [],
        memoryStats: ConversationMemory.getMemoryStats(),
        integratedData,
        integrationSuggestions: integrationAnalysis.suggestions
      };

    } catch (error) {
      console.error('RARE Brain error:', error);
      return {
        response: { text: 'عذراً، حدث خطأ في المعالجة. هل يمكنك إعادة صياغة سؤالك؟' },
        intent: { type: 'error' },
        sentiment: 'neutral',
        context: {},
        confidence: 0
      };
    }
  }

  /**
   * تحليل النية المتقدم
   */
  async analyzeIntent(message) {
    const lowerMsg = message.toLowerCase();

    // أنماط النوايا المتقدمة
    const intentPatterns = {
      navigation: /(?:اذهب|وديني|روح|خذني|نروح|نمشي|طريق|مسار|اتجاه)/,
      search: /(?:ابحث|دور|لقي|وين|فين|أين|مكان|محل)/,
      control: /(?:شغل|اطفي|افتح|سكر|ارفع|نزل|تحكم|غير)/,
      music: /(?:موسيقى|أغنية|اغاني|شغل|بلاي|وقف|ايقاف|التالي|السابق)/,
      information: /(?:معلومات|ايش|شو|كيف|متى|ليش|لماذا|من|ما هو|ماهي)/,
      reminder: /(?:فكرني|ذكرني|منبه|تذكير|موعد)/,
      weather: /(?:طقس|حرارة|جو|مطر|شمس|درجة)/,
      social: /(?:اتصل|رسالة|واتس|ايميل|بريد)/,
      schedule: /(?:موعد|اجتماع|جدول|برنامج|خطة|يومي)/,
      help: /(?:مساعدة|ساعدني|كيف|شرح|وضح)/
    };

    for (const [type, pattern] of Object.entries(intentPatterns)) {
      if (pattern.test(lowerMsg)) {
        return {
          type,
          confidence: 0.9,
          needsWeb: ['weather', 'information', 'search'].includes(type),
          parameters: await this.extractParameters(message, type)
        };
      }
    }

    // استخدام LLM لتحليل النوايا المعقدة
    try {
      const intentAnalysis = await base44.integrations.Core.InvokeLLM({
        prompt: `حلل النية من هذه الرسالة باختصار: "${message}"
        
رد بـ JSON فقط:
{
  "type": "navigation|search|control|music|information|reminder|weather|social|schedule|help|general",
  "confidence": 0-1,
  "needsWeb": true/false,
  "subType": "تفصيل النية",
  "urgency": "low|medium|high"
}`,
        response_json_schema: {
          type: 'object',
          properties: {
            type: { type: 'string' },
            confidence: { type: 'number' },
            needsWeb: { type: 'boolean' },
            subType: { type: 'string' },
            urgency: { type: 'string' }
          }
        }
      });

      return {
        ...intentAnalysis,
        parameters: await this.extractParameters(message, intentAnalysis.type)
      };
    } catch {
      return {
        type: 'general',
        confidence: 0.5,
        needsWeb: false,
        parameters: {}
      };
    }
  }

  /**
   * استخراج المعاملات من الرسالة
   */
  async extractParameters(message, intentType) {
    const parameters = {};

    // أنماط شائعة
    const patterns = {
      location: /(?:في|الى|إلى|ل)\s+([^،.!?]+)/,
      time: /(?:الساعة|بعد|خلال)\s+(\d+|\w+)/,
      name: /(?:اسم|يسمى|يدعى)\s+([^،.!?]+)/,
      number: /\d+/g
    };

    for (const [key, pattern] of Object.entries(patterns)) {
      const match = message.match(pattern);
      if (match) {
        parameters[key] = match[1] || match[0];
      }
    }

    return parameters;
  }

  /**
   * تحليل المشاعر
   */
  analyzeSentiment(message) {
    const positiveWords = ['شكرا', 'ممتاز', 'رائع', 'جميل', 'حلو', 'زين', 'تمام', 'مبسوط', 'سعيد'];
    const negativeWords = ['سيء', 'مزعج', 'غلط', 'خطأ', 'مشكلة', 'مو', 'ما', 'لا', 'زعلان'];
    const urgentWords = ['بسرعة', 'عاجل', 'ضروري', 'مستعجل', 'الحين', 'فوري'];

    const lowerMsg = message.toLowerCase();
    
    let score = 0;
    positiveWords.forEach(w => { if (lowerMsg.includes(w)) score += 1; });
    negativeWords.forEach(w => { if (lowerMsg.includes(w)) score -= 1; });
    
    const isUrgent = urgentWords.some(w => lowerMsg.includes(w));

    if (score > 0) return isUrgent ? 'positive_urgent' : 'positive';
    if (score < 0) return isUrgent ? 'negative_urgent' : 'negative';
    return isUrgent ? 'neutral_urgent' : 'neutral';
  }

  /**
   * تطبيع اللهجات العربية المختلفة للفصحى
   */
  normalizeArabicDialects(message) {
    let normalized = message;

    // قاموس اللهجات → الفصحى (بدون تكرار)
    const dialectMap = {
      // مصري
      'ازيك': 'كيف حالك', 
      'عامل ايه': 'كيف حالك', 
      'انت فين': 'أين أنت', 
      'روح مصري': 'اذهب',
      'هات': 'أعطني', 
      'جيب': 'أحضر', 
      'ماشي': 'حسناً',

      // إماراتي/خليجي
      'شخبارك': 'كيف حالك', 
      'وينك': 'أين أنت', 
      'شلونك خليجي': 'كيف حالك',
      'يالله': 'هيا', 
      'زين خليجي': 'جيد',
      'مب': 'أليس',

      // شامي (سوري/لبناني/أردني/فلسطيني)
      'كيفك': 'كيف حالك', 
      'شو اخبارك': 'كيف حالك', 
      'وينو': 'أين',
      'يلا': 'هيا', 
      'مش': 'ليس', 
      'شو': 'ماذا',

      // عراقي
      'شكو ماكو': 'كيف حالك', 
      'وين عراقي': 'أين',
      'ماكو': 'لا يوجد', 
      'اكو': 'يوجد',

      // جزائري
      'كيراك': 'كيف حالك', 
      'وش راك': 'كيف حالك', 
      'وين راك': 'أين أنت',
      'واش جزائري': 'هل', 
      'والو': 'لا شيء',

      // تونسي
      'شنيا': 'ماذا', 
      'علاش': 'لماذا', 
      'وقتاش': 'متى',
      'باهي': 'جيد', 
      'ياسر': 'جداً', 
      'برشا': 'كثير',

      // مغربي
      'كيداير': 'كيف حالك', 
      'فين': 'أين',
      'بزاف': 'كثير', 
      'مزيان': 'جيد', 
      'واخا': 'حسناً'
    };

    // استبدال الكلمات اللهجية
    Object.entries(dialectMap).forEach(([dialect, standard]) => {
      const regex = new RegExp(`\\b${dialect}\\b`, 'gi');
      normalized = normalized.replace(regex, standard);
    });

    return normalized;
  }

  /**
   * كشف اللهجة من النص
   */
  detectDialect(message) {
    const lowerMsg = message.toLowerCase();

    if (/ازيك|عامل ايه|هات|ماشي/.test(lowerMsg)) return 'مصري';
    if (/شخبارك|وينك|مب/.test(lowerMsg)) return 'إماراتي/خليجي';
    if (/كيفك|وينو|يلا/.test(lowerMsg)) return 'شامي';
    if (/شكو ماكو|ماكو|اكو/.test(lowerMsg)) return 'عراقي';
    if (/كيراك|وش راك|والو/.test(lowerMsg)) return 'جزائري';
    if (/شنيا|علاش|باهي|ياسر|برشا/.test(lowerMsg)) return 'تونسي';
    if (/كيداير|بزاف|واخا|مزيان/.test(lowerMsg)) return 'مغربي';

    return 'فصحى';
  }

  /**
   * بناء Prompt محسّن مع السياق
   */
  buildEnhancedPrompt(message, intent, sentiment) {
    const recentHistory = this.conversationHistory.slice(-this.contextWindow);
    const contextInfo = this.userContext || {};

    let prompt = `أنت RARE - مساعد ذكي متقدم للغاية.

  🏢 معلومات المنصة:
  - المالك والمشرف: نادر
  - المنصة: ZIEN - نظام إدارة أعمال ذكي

  🌍 اللهجات المدعومة:
  أنت تفهم جميع اللهجات العربية (مصري، إماراتي، خليجي، شامي، عراقي، جزائري، تونسي، مغربي)
  وترد باللهجة المناسبة للمستخدم.

🧠 سياق المستخدم:
- التفضيلات: ${JSON.stringify(contextInfo.preferences || {})}
- الأماكن المفضلة: ${JSON.stringify(contextInfo.favoriteLocations || [])}
- الأنماط: ${JSON.stringify(contextInfo.patterns || [])}

💬 آخر محادثة:
${recentHistory.map(h => `${h.role === 'user' ? 'المستخدم' : 'RARE'}: ${h.content}`).join('\n')}

📊 التحليل الحالي:
- النية: ${intent.type} (ثقة: ${(intent.confidence * 100).toFixed(0)}%)
- المشاعر: ${sentiment}
- الأولوية: ${intent.urgency || 'عادية'}

❓ السؤال الحالي: "${message}"

تعليمات:
1. استخدم السياق الكامل للإجابة
2. كن محدداً ودقيقاً
3. قدم اقتراحات استباقية
4. تذكر التفضيلات السابقة
5. كن ودوداً وطبيعياً

الرد:`;

    return prompt;
  }

  /**
   * تحديث سياق المستخدم
   */
  async updateUserContext(userEmail) {
    if (!userEmail) return;

    try {
      // جلب البيانات من قواعد مختلفة
      const [locations, meetings, tasks, logs] = await Promise.all([
        base44.entities.SavedLocation.filter({ user_email: userEmail }).catch(() => []),
        base44.entities.Meeting.filter({ user_email: userEmail }).catch(() => []),
        base44.entities.Task?.filter({ created_by: userEmail }).catch(() => []),
        base44.entities.RARELog?.filter({ user_email: userEmail }).catch(() => [])
      ]);

      this.userContext = {
        favoriteLocations: locations.slice(0, 5),
        recentMeetings: meetings.slice(0, 3),
        pendingTasks: tasks.filter(t => t.status !== 'completed').slice(0, 5),
        recentLogs: logs.slice(-10),
        preferences: this.extractPreferences(logs),
        patterns: this.identifyPatterns(logs)
      };

    } catch (error) {
      console.error('Context update error:', error);
    }
  }

  /**
   * استخراج التفضيلات من السجلات
   */
  extractPreferences(logs) {
    const preferences = {
      frequentCommands: {},
      preferredLanguage: 'ar',
      activeHours: [],
      commonDestinations: []
    };

    logs.forEach(log => {
      if (log.command_type) {
        preferences.frequentCommands[log.command_type] = 
          (preferences.frequentCommands[log.command_type] || 0) + 1;
      }
    });

    return preferences;
  }

  /**
   * تحديد الأنماط السلوكية
   */
  identifyPatterns(logs) {
    const patterns = [];
    
    // تحليل الوقت
    const hours = logs.map(l => new Date(l.created_date).getHours());
    const peakHour = this.findMostFrequent(hours);
    if (peakHour) {
      patterns.push({
        type: 'usage_time',
        value: peakHour,
        description: `أكثر نشاط في الساعة ${peakHour}`
      });
    }

    // تحليل الأوامر المتكررة
    const commands = logs.map(l => l.command_type).filter(Boolean);
    const topCommand = this.findMostFrequent(commands);
    if (topCommand) {
      patterns.push({
        type: 'frequent_action',
        value: topCommand,
        description: `الأمر الأكثر استخداماً: ${topCommand}`
      });
    }

    return patterns;
  }

  /**
   * إيجاد العنصر الأكثر تكراراً
   */
  findMostFrequent(arr) {
    if (!arr.length) return null;
    const frequency = {};
    arr.forEach(item => frequency[item] = (frequency[item] || 0) + 1);
    return Object.keys(frequency).reduce((a, b) => 
      frequency[a] > frequency[b] ? a : b
    );
  }

  /**
   * التعلم من التفاعل
   */
  async learnFromInteraction(message, response, userEmail, intent, sentiment) {
    try {
      // حفظ في سجل التعلم
      this.learningData.push({
        timestamp: new Date(),
        message,
        response,
        intent,
        sentiment,
        userEmail
      });

      // حفظ في قاعدة البيانات
      await base44.entities.RARELog?.create({
        user_email: userEmail,
        command_text: message,
        command_type: intent.type,
        response_text: typeof response === 'string' ? response : JSON.stringify(response),
        sentiment: sentiment,
        confidence: intent.confidence,
        execution_time: Date.now()
      }).catch(() => {});

      // تنظيف البيانات القديمة
      if (this.learningData.length > 1000) {
        this.learningData = this.learningData.slice(-500);
      }

    } catch (error) {
      console.error('Learning error:', error);
    }
  }

  /**
   * الحصول على السياق المحسّن ذي الصلة
   */
  getRelevantContext() {
    return {
      historyLength: this.conversationHistory.length,
      recentTopics: this.extractRecentTopics(),
      userPreferences: this.userContext?.preferences || {},
      activePatterns: this.userContext?.patterns || []
    };
  }

  /**
   * الحصول على السياق العميق الكامل
   */
  getEnhancedContext() {
    const memoryContext = ConversationMemory.getConversationContext(this.contextWindow);
    
    return {
      conversationDepth: this.conversationHistory.length,
      memoryStats: ConversationMemory.getMemoryStats(),
      recentTopics: this.extractRecentTopics(),
      userPreferences: this.userContext?.preferences || {},
      activePatterns: this.userContext?.patterns || [],
      longTermMemory: memoryContext.longTermContext,
      importantEvents: memoryContext.importantEvents,
      workingContext: memoryContext.workingContext
    };
  }

  /**
   * معالجة الطلبات المدمجة مع الخدمات الخارجية
   */
  async processIntegratedRequests(intent, multiIntentAnalysis, userEmail, options) {
    const integratedData = {};

    try {
      // الطقس - إذا كان هناك موقع
      if (options.currentLocation) {
        const weatherKeywords = ['طقس', 'weather', 'حرارة', 'temperature'];
        const needsWeather = weatherKeywords.some(kw => 
          intent?.action?.toLowerCase().includes(kw)
        );

        if (needsWeather) {
          integratedData.weather = await WeatherIntegration.getDetailedWeather(
            options.currentLocation,
            userEmail,
            options.language
          );
        }
      }

      // التقويم - إذا كان السؤال عن المواعيد
      const calendarKeywords = ['موعد', 'schedule', 'اجتماع', 'meeting', 'calendar', 'تقويم'];
      const needsCalendar = calendarKeywords.some(kw => 
        intent?.action?.toLowerCase().includes(kw)
      );

      if (needsCalendar) {
        integratedData.calendar = await CalendarIntegration.getTodayEvents(userEmail);
        integratedData.nextEvent = await CalendarIntegration.getNextEvent(userEmail);
      }

      // الموسيقى - إذا كان طلب موسيقى
      if (intent?.type === 'music' || multiIntentAnalysis?.intents?.some(i => i.type === 'music')) {
        const mood = intent?.parameters?.mood || 'relaxed';
        const activity = intent?.parameters?.activity || 'driving';
        
        integratedData.music = await MusicIntegration.createPersonalizedPlaylist(
          mood,
          activity,
          userEmail,
          options.language
        );
      }

      // المرور - إذا كان هناك وجهة
      if (options.destination && options.currentLocation) {
        integratedData.traffic = await SmartIntegrationsManager.getTrafficAlerts(
          options.currentLocation,
          options.destination,
          userEmail
        );
      }

      console.log('🔗 Integrated data:', Object.keys(integratedData));
      return integratedData;

    } catch (error) {
      console.error('Process integrated requests error:', error);
      return integratedData;
    }
  }

  /**
   * استخراج المواضيع الأخيرة
   */
  extractRecentTopics() {
    const recent = this.conversationHistory.slice(-5);
    return recent.map(h => h.content.split(' ').slice(0, 3).join(' '));
  }

  /**
   * حساب الثقة
   */
  calculateConfidence(intent, sentiment) {
    let confidence = intent.confidence || 0.5;
    
    // زيادة الثقة مع السياق
    if (this.conversationHistory.length > 3) confidence += 0.1;
    if (this.userContext?.preferences) confidence += 0.1;
    
    // تقليل الثقة مع المشاعر السلبية
    if (sentiment.includes('negative')) confidence -= 0.1;
    
    return Math.min(1, Math.max(0, confidence));
  }

  /**
   * إضافة للتاريخ
   */
  addToHistory(message) {
    this.conversationHistory.push({
      ...message,
      timestamp: new Date()
    });

    // الحفاظ على حجم معقول
    if (this.conversationHistory.length > this.maxHistoryLength) {
      this.conversationHistory = this.conversationHistory.slice(-this.maxHistoryLength);
    }
  }

  /**
   * مسح التاريخ
   */
  clearHistory() {
    this.conversationHistory = [];
  }

  /**
   * الحصول على إحصائيات التعلم
   */
  getLearningStats() {
    return {
      totalInteractions: this.learningData.length,
      averageConfidence: this.learningData.reduce((sum, d) => 
        sum + (d.intent.confidence || 0), 0) / (this.learningData.length || 1),
      topIntents: this.getTopIntents(),
      sentimentDistribution: this.getSentimentDistribution()
    };
  }

  getTopIntents() {
    const intentCounts = {};
    this.learningData.forEach(d => {
      const type = d.intent.type;
      intentCounts[type] = (intentCounts[type] || 0) + 1;
    });
    return Object.entries(intentCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }

  getSentimentDistribution() {
    const sentiments = {};
    this.learningData.forEach(d => {
      sentiments[d.sentiment] = (sentiments[d.sentiment] || 0) + 1;
    });
    return sentiments;
  }

  /**
   * 📄 معالجة استعلام خاص بمستند
   */
  async processDocumentQuery(query, document, userEmail, deepContext, options = {}) {
    try {
      console.log('📄 Processing document query:', { query, document });

      // تحديد نوع الاستعلام
      const queryType = this.detectDocumentQueryType(query);

      let documentResult;

      // معالجة حسب نوع الاستعلام
      switch (queryType) {
        case 'risk_analysis':
          if (document.type === 'contract') {
            const DocumentComparisonEngine = (await import('./DocumentComparisonEngine')).default;
            documentResult = await DocumentComparisonEngine.identifyContractRisks(document.url);
            documentResult.answer = this.formatRiskAnalysis(documentResult);
          } else {
            documentResult = await DocumentQueryEngine.queryDocument(
              document.url,
              query,
              document.type,
              options.language || 'ar'
            );
          }
          break;

        case 'deep_analysis':
          documentResult = await DocumentQueryEngine.deepContractAnalysis(document.url);
          documentResult.answer = this.formatDeepAnalysis(documentResult);
          break;

        case 'table_extraction':
          const DocumentComparisonEngine2 = (await import('./DocumentComparisonEngine')).default;
          documentResult = await DocumentComparisonEngine2.extractAndAnalyzeTables(
            document.url,
            document.type
          );
          documentResult.answer = this.formatTableAnalysis(documentResult);
          break;

        default:
          documentResult = await DocumentQueryEngine.queryDocument(
            document.url,
            query,
            document.type,
            options.language || 'ar'
          );
      }

      // إثراء الرد بالسياق
      const enrichedResponse = DeepContextEngine.enrichResponseWithContext(
        documentResult.answer,
        deepContext
      );

      // حفظ في الذاكرة
      ConversationMemory.addMessage('assistant', enrichedResponse, {
        documentBased: true,
        documentUrl: document.url,
        confidence: documentResult.confidence,
        source: documentResult.source,
        queryType
      });

      return {
        response: {
          text: enrichedResponse,
          documentBased: true,
          source: documentResult.source,
          queryType
        },
        intent: { type: 'document_query', confidence: documentResult.confidence || 0.9 },
        sentiment: 'neutral',
        context: this.getEnhancedContext(),
        deepContext,
        confidence: documentResult.confidence || 0.9,
        suggestions: documentResult.suggestions || [],
        relatedData: documentResult.relatedData || documentResult,
        memoryStats: ConversationMemory.getMemoryStats()
      };

    } catch (error) {
      console.error('Document query processing error:', error);
      return {
        response: { text: 'عذراً، حدث خطأ في تحليل المستند: ' + error.message },
        intent: { type: 'error' },
        sentiment: 'neutral',
        confidence: 0
      };
    }
  }

  /**
   * تحديد نوع استعلام المستند
   */
  detectDocumentQueryType(query) {
    const lower = query.toLowerCase();

    if (/مخاطر|خطر|تحذير|تهديد/.test(lower)) return 'risk_analysis';
    if (/حلل|تحليل شامل|تحليل متعمق|تحليل كامل/.test(lower)) return 'deep_analysis';
    if (/جدول|جداول|بيانات|أرقام/.test(lower)) return 'table_extraction';

    return 'general_query';
  }

  /**
   * تنسيق نتيجة تحليل المخاطر
   */
  formatRiskAnalysis(riskData) {
    const { categorized_risks } = riskData;

    let formatted = '⚠️ تحليل المخاطر:\n\n';

    if (categorized_risks.critical_risks?.length > 0) {
      formatted += '🔴 مخاطر حرجة:\n';
      categorized_risks.critical_risks.forEach((r, i) => {
        formatted += `${i + 1}. ${r.risk}\n`;
        formatted += `   التأثير: ${r.impact}\n`;
        formatted += `   الاحتمالية: ${r.probability}\n\n`;
      });
    }

    if (categorized_risks.medium_risks?.length > 0) {
      formatted += '\n🟡 مخاطر متوسطة:\n';
      categorized_risks.medium_risks.forEach((r, i) => {
        formatted += `${i + 1}. ${r.risk}\n`;
      });
    }

    if (categorized_risks.overall_risk_matrix) {
      formatted += `\n📊 المجموع: ${categorized_risks.overall_risk_matrix.total_risks} خطر`;
      formatted += `\nالتقييم: ${categorized_risks.overall_risk_matrix.risk_score}/100`;
    }

    return formatted;
  }

  /**
   * تنسيق التحليل العميق
   */
  formatDeepAnalysis(analysisData) {
    let formatted = `📋 التحليل الشامل:\n\n`;
    formatted += `📊 التقييم الإجمالي: ${analysisData.overall_score}/100\n\n`;
    formatted += `📝 ${analysisData.executive_summary}\n\n`;

    if (analysisData.strengths?.length > 0) {
      formatted += `✅ نقاط القوة:\n`;
      analysisData.strengths.forEach((s, i) => formatted += `${i + 1}. ${s}\n`);
      formatted += '\n';
    }

    if (analysisData.weaknesses?.length > 0) {
      formatted += `❌ نقاط الضعف:\n`;
      analysisData.weaknesses.forEach((w, i) => formatted += `${i + 1}. ${w}\n`);
      formatted += '\n';
    }

    if (analysisData.red_flags?.length > 0) {
      formatted += `🚩 تحذيرات مهمة:\n`;
      analysisData.red_flags.forEach((f, i) => {
        formatted += `${i + 1}. ${f.flag} (${f.urgency})\n`;
      });
    }

    return formatted;
  }

  /**
   * تنسيق تحليل الجداول
   */
  formatTableAnalysis(tableData) {
    const { tables, analysis } = tableData;

    let formatted = `📊 الجداول المستخرجة: ${tables.length} جدول\n\n`;

    tables.forEach((table, i) => {
      formatted += `📋 جدول ${i + 1}: ${table.title}\n`;
      formatted += `الأعمدة: ${table.columns?.map(c => c.name || c).join(', ')}\n`;
      formatted += `عدد الصفوف: ${table.rows?.length || 0}\n\n`;
    });

    if (analysis.overall_insights) {
      formatted += `\n💡 الرؤى الرئيسية:\n${analysis.overall_insights}`;
    }

    return formatted;
  }

  /**
   * 🔗 معالجة استعلامات متعددة الخطوات
   */
  async processMultiStepQuery(steps, userEmail, options = {}) {
    const results = [];

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      console.log(`📌 Step ${i + 1}/${steps.length}:`, step);

      const result = await this.processMessage(step.query, userEmail, {
        ...options,
        isPartOfMultiStep: true,
        stepNumber: i + 1,
        totalSteps: steps.length,
        previousResults: results
      });

      results.push({
        step: i + 1,
        query: step.query,
        result
      });

      // حفظ النتيجة المرحلية
      ConversationMemory.addMessage('assistant', `خطوة ${i + 1}: ${result.response?.text}`, {
        isMultiStep: true,
        stepNumber: i + 1
      });
    }

    // تلخيص جميع الخطوات
    const summary = await this.summarizeMultiStepResults(results, userEmail);

    return {
      steps: results,
      summary,
      completed: true,
      totalSteps: steps.length
    };
  }

  /**
   * تلخيص نتائج متعددة الخطوات
   */
  async summarizeMultiStepResults(results, userEmail) {
    try {
      const allResults = results
        .map(r => `خطوة ${r.step}: ${r.result.response?.text}`)
        .join('\n\n');

      const summary = await base44.integrations.Core.InvokeLLM({
        prompt: `لخص النتائج التالية من استعلام متعدد الخطوات:

  ${allResults}

  قدم ملخص شامل ومفيد:`,
        response_json_schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            key_findings: { type: 'array', items: { type: 'string' } },
            recommendations: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      return summary;

    } catch (error) {
      console.error('Summarize multi-step error:', error);
      return {
        summary: 'تم إكمال جميع الخطوات بنجاح',
        key_findings: [],
        recommendations: []
      };
    }
  }
  }

  export default new EnhancedRAREBrain();