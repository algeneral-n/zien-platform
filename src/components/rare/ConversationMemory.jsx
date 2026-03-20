import { base44 } from "@/api/base44Client";

/**
 * نظام ذاكرة محادثة متقدم - يتذكر التفاعلات بشكل أفضل وأطول
 */
class ConversationMemory {
  constructor() {
    this.shortTermMemory = []; // آخر 20 رسالة
    this.longTermMemory = {}; // ذاكرة طويلة منظمة
    this.semanticMemory = {}; // ذاكرة دلالية للمفاهيم
    this.episodicMemory = []; // ذاكرة للأحداث المهمة
    this.workingMemory = {}; // ذاكرة عمل للسياق الحالي
    
    this.maxShortTerm = 20;
    this.maxEpisodic = 50;
    this.compressionThreshold = 100;
  }

  /**
   * إضافة رسالة للذاكرة قصيرة المدى
   */
  addMessage(role, content, metadata = {}) {
    const message = {
      role,
      content,
      timestamp: new Date(),
      metadata,
      importance: this.calculateImportance(content, metadata)
    };

    this.shortTermMemory.push(message);

    // تنظيف الذاكرة قصيرة المدى
    if (this.shortTermMemory.length > this.maxShortTerm) {
      this.compressOldMemories();
    }

    // حفظ الأحداث المهمة
    if (message.importance > 7) {
      this.addToEpisodicMemory(message);
    }

    return message;
  }

  /**
   * حساب أهمية الرسالة (1-10)
   */
  calculateImportance(content, metadata) {
    let importance = 5; // أهمية متوسطة

    const lowerContent = content.toLowerCase();

    // كلمات مفتاحية مهمة
    const importantKeywords = [
      'مهم', 'عاجل', 'ضروري', 'حاسم', 'urgent', 'important', 'critical',
      'فاتورة', 'عقد', 'دفع', 'موعد', 'اجتماع', 'invoice', 'contract', 'payment', 'meeting'
    ];

    importantKeywords.forEach(keyword => {
      if (lowerContent.includes(keyword)) importance += 1;
    });

    // التفاعلات الطويلة أكثر أهمية
    if (content.length > 100) importance += 1;

    // الأسئلة مهمة
    if (lowerContent.includes('؟') || lowerContent.includes('?')) importance += 1;

    // القرارات والإجراءات مهمة
    if (metadata.hasAction) importance += 2;
    if (metadata.isDecision) importance += 2;

    return Math.min(10, Math.max(1, importance));
  }

  /**
   * ضغط الذكريات القديمة إلى ذاكرة طويلة المدى
   */
  async compressOldMemories() {
    const toCompress = this.shortTermMemory.slice(0, -this.maxShortTerm);
    
    try {
      // استخلاص المعلومات المهمة
      const summary = await base44.integrations.Core.InvokeLLM({
        prompt: `لخص هذه المحادثة واستخرج المعلومات المهمة:

${toCompress.map(m => `${m.role}: ${m.content}`).join('\n')}

رد بـ JSON:
{
  "mainTopics": ["موضوع1", "موضوع2"],
  "keyDecisions": ["قرار1", "قرار2"],
  "importantFacts": ["حقيقة1", "حقيقة2"],
  "userPreferences": {},
  "actionItems": ["إجراء1", "إجراء2"]
}`,
        response_json_schema: {
          type: 'object',
          properties: {
            mainTopics: { type: 'array', items: { type: 'string' } },
            keyDecisions: { type: 'array', items: { type: 'string' } },
            importantFacts: { type: 'array', items: { type: 'string' } },
            userPreferences: { type: 'object' },
            actionItems: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      // دمج في الذاكرة طويلة المدى
      this.mergeLongTermMemory(summary);

      // إزالة من الذاكرة قصيرة المدى
      this.shortTermMemory = this.shortTermMemory.slice(-this.maxShortTerm);

    } catch (error) {
      console.error('Memory compression error:', error);
    }
  }

  /**
   * دمج المعلومات في الذاكرة طويلة المدى
   */
  mergeLongTermMemory(summary) {
    if (!this.longTermMemory.topics) this.longTermMemory.topics = [];
    if (!this.longTermMemory.decisions) this.longTermMemory.decisions = [];
    if (!this.longTermMemory.facts) this.longTermMemory.facts = [];
    if (!this.longTermMemory.preferences) this.longTermMemory.preferences = {};
    if (!this.longTermMemory.actions) this.longTermMemory.actions = [];

    this.longTermMemory.topics.push(...(summary.mainTopics || []));
    this.longTermMemory.decisions.push(...(summary.keyDecisions || []));
    this.longTermMemory.facts.push(...(summary.importantFacts || []));
    this.longTermMemory.actions.push(...(summary.actionItems || []));
    
    // دمج التفضيلات
    Object.assign(this.longTermMemory.preferences, summary.userPreferences || {});

    // الحفاظ على حجم معقول
    this.longTermMemory.topics = this.longTermMemory.topics.slice(-50);
    this.longTermMemory.decisions = this.longTermMemory.decisions.slice(-30);
    this.longTermMemory.facts = this.longTermMemory.facts.slice(-50);
    this.longTermMemory.actions = this.longTermMemory.actions.slice(-40);
  }

  /**
   * إضافة للذاكرة الحدثية (أحداث مهمة)
   */
  addToEpisodicMemory(message) {
    this.episodicMemory.push({
      ...message,
      episode: this.episodicMemory.length + 1
    });

    if (this.episodicMemory.length > this.maxEpisodic) {
      this.episodicMemory = this.episodicMemory.slice(-this.maxEpisodic);
    }
  }

  /**
   * البحث في الذاكرة عن معلومات ذات صلة
   */
  async searchMemory(query) {
    const results = {
      recent: [],
      longTerm: [],
      episodic: []
    };

    const lowerQuery = query.toLowerCase();

    // بحث في الذاكرة قصيرة المدى
    results.recent = this.shortTermMemory.filter(m => 
      m.content.toLowerCase().includes(lowerQuery)
    ).slice(-5);

    // بحث في الذاكرة طويلة المدى
    if (this.longTermMemory.topics) {
      results.longTerm = this.longTermMemory.topics.filter(t => 
        t.toLowerCase().includes(lowerQuery)
      );
    }

    // بحث في الذاكرة الحدثية
    results.episodic = this.episodicMemory.filter(e => 
      e.content.toLowerCase().includes(lowerQuery)
    ).slice(-3);

    return results;
  }

  /**
   * الحصول على السياق الكامل للمحادثة الحالية
   */
  getConversationContext(depth = 10) {
    const recentMessages = this.shortTermMemory.slice(-depth);
    
    return {
      recentMessages,
      longTermContext: this.longTermMemory,
      importantEvents: this.episodicMemory.slice(-5),
      workingContext: this.workingMemory,
      summary: this.generateContextSummary()
    };
  }

  /**
   * توليد ملخص للسياق الحالي
   */
  generateContextSummary() {
    return {
      messageCount: this.shortTermMemory.length,
      mainTopics: this.longTermMemory.topics?.slice(-5) || [],
      recentDecisions: this.longTermMemory.decisions?.slice(-3) || [],
      userPreferences: this.longTermMemory.preferences || {},
      lastImportantEvent: this.episodicMemory[this.episodicMemory.length - 1]
    };
  }

  /**
   * تحديث ذاكرة العمل (للسياق المؤقت)
   */
  updateWorkingMemory(key, value) {
    this.workingMemory[key] = {
      value,
      timestamp: new Date()
    };
  }

  /**
   * مسح ذاكرة العمل
   */
  clearWorkingMemory() {
    this.workingMemory = {};
  }

  /**
   * استرجاع المعلومات من الذاكرة الدلالية
   */
  async getSemanticKnowledge(concept) {
    if (this.semanticMemory[concept]) {
      return this.semanticMemory[concept];
    }

    // إنشاء معرفة جديدة
    try {
      const knowledge = await base44.integrations.Core.InvokeLLM({
        prompt: `ما هي المعلومات المهمة عن "${concept}" في سياق RARE وإدارة الأعمال؟`,
        response_json_schema: {
          type: 'object',
          properties: {
            definition: { type: 'string' },
            relatedConcepts: { type: 'array', items: { type: 'string' } },
            useCases: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      this.semanticMemory[concept] = {
        ...knowledge,
        learnedAt: new Date()
      };

      return this.semanticMemory[concept];
    } catch (error) {
      console.error('Semantic knowledge error:', error);
      return null;
    }
  }

  /**
   * حفظ الذاكرة في قاعدة البيانات
   */
  async persistMemory(userEmail) {
    try {
      await base44.entities.RARELog?.create({
        user_email: userEmail,
        command_type: 'memory_snapshot',
        response_text: JSON.stringify({
          shortTerm: this.shortTermMemory.slice(-10),
          longTerm: this.longTermMemory,
          episodic: this.episodicMemory.slice(-10),
          semantic: Object.keys(this.semanticMemory).length
        }),
        confidence: 1.0,
        execution_time: Date.now()
      });

      console.log('✅ Memory persisted to database');
    } catch (error) {
      console.error('Memory persistence error:', error);
    }
  }

  /**
   * تحميل الذاكرة من قاعدة البيانات
   */
  async loadMemory(userEmail) {
    try {
      const logs = await base44.entities.RARELog?.filter(
        { user_email: userEmail, command_type: 'memory_snapshot' },
        '-created_date',
        1
      );

      if (logs && logs.length > 0) {
        const snapshot = JSON.parse(logs[0].response_text);
        this.shortTermMemory = snapshot.shortTerm || [];
        this.longTermMemory = snapshot.longTerm || {};
        this.episodicMemory = snapshot.episodic || [];

        console.log('✅ Memory loaded from database');
      }
    } catch (error) {
      console.error('Memory loading error:', error);
    }
  }

  /**
   * مسح كل الذاكرة
   */
  clearAll() {
    this.shortTermMemory = [];
    this.longTermMemory = {};
    this.semanticMemory = {};
    this.episodicMemory = [];
    this.workingMemory = {};
  }

  /**
   * الحصول على إحصائيات الذاكرة
   */
  getMemoryStats() {
    return {
      shortTermCount: this.shortTermMemory.length,
      longTermTopics: this.longTermMemory.topics?.length || 0,
      episodicEvents: this.episodicMemory.length,
      semanticConcepts: Object.keys(this.semanticMemory).length,
      workingItems: Object.keys(this.workingMemory).length,
      totalMemorySize: this.calculateMemorySize()
    };
  }

  calculateMemorySize() {
    const size = JSON.stringify({
      short: this.shortTermMemory,
      long: this.longTermMemory,
      semantic: this.semanticMemory,
      episodic: this.episodicMemory
    }).length;

    return (size / 1024).toFixed(2) + ' KB';
  }
}

export default new ConversationMemory();