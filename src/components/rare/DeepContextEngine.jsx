import { base44 } from "@/api/base44Client";
import ConversationMemory from "./ConversationMemory";

/**
 * محرك السياق العميق - فهم متقدم للسياق عبر المحادثات الطويلة
 * ✨ يدعم: تتبع المواضيع، الإشارات المرجعية، فهم السياق الضمني
 */
class DeepContextEngine {
  constructor() {
    this.activeTopics = [];
    this.entityReferences = new Map(); // تتبع الكيانات المذكورة (مثل "هذا العقد")
    this.conversationGoals = [];
    this.temporalContext = []; // السياق الزمني (ماضي، حاضر، مستقبل)
  }

  /**
   * تحليل عميق للسياق من المحادثة
   */
  async analyzeDeepContext(currentMessage, userEmail) {
    try {
      // جلب الذاكرة الكاملة
      const memoryContext = ConversationMemory.getConversationContext(50);

      // تحليل المواضيع النشطة
      this.activeTopics = await this.extractActiveTopics(memoryContext);

      // تتبع الكيانات المشار إليها
      this.updateEntityReferences(currentMessage, memoryContext);

      // تحليل الأهداف من المحادثة
      this.conversationGoals = await this.identifyConversationGoals(memoryContext);

      // تحليل السياق الزمني
      this.temporalContext = this.analyzeTemporalContext(currentMessage);

      return {
        activeTopics: this.activeTopics,
        entityReferences: Array.from(this.entityReferences.entries()),
        conversationGoals: this.conversationGoals,
        temporalContext: this.temporalContext,
        conversationPhase: this.determineConversationPhase(memoryContext),
        userIntent: await this.inferUserIntent(currentMessage, memoryContext)
      };

    } catch (error) {
      console.error('Deep context analysis error:', error);
      return {
        activeTopics: [],
        entityReferences: [],
        conversationGoals: [],
        temporalContext: [],
        conversationPhase: 'unknown',
        userIntent: 'general_query'
      };
    }
  }

  /**
   * استخراج المواضيع النشطة من المحادثة
   */
  async extractActiveTopics(memoryContext) {
    try {
      const recentMessages = memoryContext.workingContext.slice(-10);
      const messagesText = recentMessages
        .map(m => m.content)
        .join('\n');

      const topics = await base44.integrations.Core.InvokeLLM({
        prompt: `من المحادثة التالية، استخرج المواضيع الرئيسية النشطة:

${messagesText}

قدم المواضيع مع أولويتها:`,
        response_json_schema: {
          type: 'object',
          properties: {
            topics: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  priority: { type: 'number' },
                  keywords: { type: 'array', items: { type: 'string' } },
                  status: { type: 'string', enum: ['active', 'resolved', 'pending'] }
                }
              }
            }
          }
        }
      });

      return topics.topics || [];

    } catch (error) {
      console.error('Extract topics error:', error);
      return [];
    }
  }

  /**
   * تحديث الإشارات المرجعية للكيانات
   */
  updateEntityReferences(currentMessage, memoryContext) {
    // البحث عن إشارات مرجعية (هذا، ذلك، العقد، الفاتورة، التقرير)
    const referencePatterns = {
      'هذا': 'demonstrative',
      'ذلك': 'demonstrative',
      'العقد': 'contract',
      'الفاتورة': 'invoice',
      'التقرير': 'report',
      'المستند': 'document',
      'الملف': 'file',
      'الشركة': 'company',
      'الموظف': 'employee',
      'العميل': 'client'
    };

    const lowerMessage = currentMessage.toLowerCase();

    for (const [keyword, entityType] of Object.entries(referencePatterns)) {
      if (lowerMessage.includes(keyword)) {
        // البحث عن آخر ذكر لهذا النوع في المحادثة
        const recentMentions = memoryContext.workingContext
          .reverse()
          .find(msg => msg.content.toLowerCase().includes(keyword));

        if (recentMentions) {
          this.entityReferences.set(keyword, {
            type: entityType,
            lastMention: recentMentions.content,
            timestamp: recentMentions.metadata?.timestamp || new Date()
          });
        }
      }
    }
  }

  /**
   * تحديد أهداف المحادثة
   */
  async identifyConversationGoals(memoryContext) {
    try {
      const allMessages = memoryContext.workingContext
        .map(m => `${m.role}: ${m.content}`)
        .join('\n');

      const goals = await base44.integrations.Core.InvokeLLM({
        prompt: `من المحادثة التالية، حدد الأهداف التي يسعى المستخدم لتحقيقها:

${allMessages}

استخرج الأهداف النشطة والمحتملة:`,
        response_json_schema: {
          type: 'object',
          properties: {
            goals: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  goal: { type: 'string' },
                  status: { type: 'string', enum: ['active', 'completed', 'pending'] },
                  steps_completed: { type: 'array', items: { type: 'string' } },
                  next_steps: { type: 'array', items: { type: 'string' } }
                }
              }
            }
          }
        }
      });

      return goals.goals || [];

    } catch (error) {
      console.error('Identify goals error:', error);
      return [];
    }
  }

  /**
   * تحليل السياق الزمني
   */
  analyzeTemporalContext(message) {
    const temporal = {
      past: [],
      present: [],
      future: []
    };

    const lowerMsg = message.toLowerCase();

    // ماضي
    const pastKeywords = ['كان', 'كنت', 'سابقاً', 'قبل', 'أمس', 'الماضي', 'منذ'];
    pastKeywords.forEach(kw => {
      if (lowerMsg.includes(kw)) {
        temporal.past.push(kw);
      }
    });

    // حاضر
    const presentKeywords = ['الآن', 'حالياً', 'اليوم', 'حالي', 'الوقت الحالي'];
    presentKeywords.forEach(kw => {
      if (lowerMsg.includes(kw)) {
        temporal.present.push(kw);
      }
    });

    // مستقبل
    const futureKeywords = ['سأ', 'سوف', 'غداً', 'قادم', 'مستقبل', 'لاحقاً', 'بعد'];
    futureKeywords.forEach(kw => {
      if (lowerMsg.includes(kw)) {
        temporal.future.push(kw);
      }
    });

    return temporal;
  }

  /**
   * تحديد مرحلة المحادثة
   */
  determineConversationPhase(memoryContext) {
    const messageCount = memoryContext.workingContext.length;

    if (messageCount <= 3) return 'opening';
    if (messageCount <= 10) return 'exploration';
    if (messageCount <= 30) return 'deep_discussion';
    return 'extended_conversation';
  }

  /**
   * استنتاج نية المستخدم من السياق
   */
  async inferUserIntent(currentMessage, memoryContext) {
    try {
      // إذا كانت رسالة قصيرة جداً، استخدم السياق
      if (currentMessage.length < 10) {
        const recentContext = memoryContext.workingContext.slice(-5)
          .map(m => m.content)
          .join('\n');

        const intent = await base44.integrations.Core.InvokeLLM({
          prompt: `من السياق التالي:
${recentContext}

المستخدم قال: "${currentMessage}"

ما النية الحقيقية؟`,
          response_json_schema: {
            type: 'object',
            properties: {
              inferred_intent: { type: 'string' },
              confidence: { type: 'number' },
              reasoning: { type: 'string' }
            }
          }
        });

        return intent.inferred_intent;
      }

      return 'direct_query';

    } catch (error) {
      console.error('Infer intent error:', error);
      return 'general_query';
    }
  }

  /**
   * حل الإشارات المبهمة (مثل "هذا" أو "ذاك")
   */
  resolveAmbiguousReferences(message) {
    const resolved = { ...message };
    const lowerMsg = message.toLowerCase();

    // البحث عن الإشارات المبهمة
    const ambiguousWords = ['هذا', 'ذلك', 'هذه', 'تلك', 'ذاك'];

    ambiguousWords.forEach(word => {
      if (lowerMsg.includes(word)) {
        // البحث في الذاكرة عن آخر كيان مذكور
        for (const [key, ref] of this.entityReferences.entries()) {
          if (ref.type !== 'demonstrative') {
            resolved.resolvedReference = {
              originalWord: word,
              resolvedTo: key,
              entityType: ref.type,
              context: ref.lastMention
            };
            break;
          }
        }
      }
    });

    return resolved;
  }

  /**
   * توليد أسئلة متابعة ذكية بناءً على السياق
   */
  async generateFollowUpQuestions(currentTopic, memoryContext) {
    try {
      const contextSummary = memoryContext.workingContext.slice(-5)
        .map(m => m.content)
        .join('\n');

      const followUps = await base64.integrations.Core.InvokeLLM({
        prompt: `من المحادثة حول "${currentTopic}":

${contextSummary}

اقترح 3-5 أسئلة متابعة ذكية ومفيدة:`,
        response_json_schema: {
          type: 'object',
          properties: {
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  question: { type: 'string' },
                  category: { type: 'string' },
                  priority: { type: 'number' }
                }
              }
            }
          }
        }
      });

      return followUps.questions || [];

    } catch (error) {
      console.error('Generate follow-ups error:', error);
      return [];
    }
  }

  /**
   * دمج السياق العميق مع الرد
   */
  enrichResponseWithContext(response, deepContext) {
    let enriched = response;

    // إضافة إشارات للمواضيع النشطة إذا كانت ذات صلة
    if (deepContext.activeTopics.length > 0) {
      const relatedTopics = deepContext.activeTopics
        .filter(t => t.status === 'active')
        .slice(0, 2);

      if (relatedTopics.length > 0) {
        enriched += `\n\n💡 مواضيع ذات صلة: ${relatedTopics.map(t => t.name).join('، ')}`;
      }
    }

    // إضافة خطوات تالية إذا كان هناك هدف نشط
    if (deepContext.conversationGoals.length > 0) {
      const activeGoal = deepContext.conversationGoals.find(g => g.status === 'active');
      if (activeGoal && activeGoal.next_steps?.length > 0) {
        enriched += `\n\n🎯 الخطوة التالية: ${activeGoal.next_steps[0]}`;
      }
    }

    return enriched;
  }

  /**
   * مسح السياق (عند بدء موضوع جديد)
   */
  clearContext() {
    this.activeTopics = [];
    this.entityReferences.clear();
    this.conversationGoals = [];
    this.temporalContext = [];
  }

  /**
   * الحصول على ملخص السياق الحالي
   */
  getContextSummary() {
    return {
      activeTopics: this.activeTopics.length,
      trackedEntities: this.entityReferences.size,
      activeGoals: this.conversationGoals.filter(g => g.status === 'active').length,
      temporalFocus: this.determineTemporalFocus()
    };
  }

  /**
   * تحديد التركيز الزمني للمحادثة
   */
  determineTemporalFocus() {
    const counts = {
      past: this.temporalContext.filter(t => t.tense === 'past').length,
      present: this.temporalContext.filter(t => t.tense === 'present').length,
      future: this.temporalContext.filter(t => t.tense === 'future').length
    };

    const max = Math.max(counts.past, counts.present, counts.future);
    
    if (counts.past === max) return 'past';
    if (counts.present === max) return 'present';
    if (counts.future === max) return 'future';
    
    return 'mixed';
  }
}

export default new DeepContextEngine();