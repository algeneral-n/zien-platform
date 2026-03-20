import { base44 } from "@/api/base44Client";
import ConversationMemory from "./ConversationMemory";
import EmailIntegration from "./EmailIntegration";
import CalendarIntegration from "./CalendarIntegration";
import CRMIntegration from "./CRMIntegration";
import ProjectManagementIntegration from "./ProjectManagementIntegration";

/**
 * محرك استجابة مخصص - يولد ردود مخصصة بناءً على سجل المستخدم
 */
class PersonalizedResponseEngine {
  constructor() {
    this.userProfiles = {};
    this.responsePatterns = {};
  }

  /**
   * بناء رد مخصص بناءً على السياق والتاريخ
   */
  async generatePersonalizedResponse(message, userEmail, context = {}) {
    try {
      // تحميل ملف المستخدم
      const profile = await this.getUserProfile(userEmail);
      
      // الحصول على سياق المحادثة
      const conversationContext = ConversationMemory.getConversationContext(15);

      // استخراج الأنماط الشخصية
      const patterns = await this.extractUserPatterns(userEmail, profile);

      // 🔗 إضافة بيانات من التكاملات إذا كانت متاحة
      const enrichedContext = await this.enrichWithIntegrations(context, userEmail);

      // بناء Prompt مخصص مع البيانات المدمجة والمشاعر
      const personalizedPrompt = this.buildPersonalizedPrompt(
        message,
        profile,
        conversationContext,
        patterns,
        { ...context, ...enrichedContext, sentiment: context.sentiment }
      );

      // توليد الرد
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: personalizedPrompt,
        add_context_from_internet: context.needsInternet || false
      });

      // تحديث ملف المستخدم
      await this.updateUserProfile(userEmail, message, response);

      return {
        text: response,
        personalizationScore: this.calculatePersonalizationScore(profile, patterns),
        suggestions: await this.generateProactiveSuggestions(profile, context),
        tone: this.determineTone(profile),
        confidence: 0.9
      };

    } catch (error) {
      console.error('Personalized response error:', error);
      return {
        text: 'عذراً، دعني أفكر قليلاً... هل يمكنك إعادة صياغة سؤالك؟',
        personalizationScore: 0,
        confidence: 0.3
      };
    }
  }

  /**
   * الحصول على ملف المستخدم
   */
  async getUserProfile(userEmail) {
    if (this.userProfiles[userEmail]) {
      return this.userProfiles[userEmail];
    }

    try {
      // جلب بيانات المستخدم من مصادر متعددة
      const [logs, settings, locations, tasks] = await Promise.all([
        base44.entities.RARELog?.filter({ user_email: userEmail }).catch(() => []),
        base44.entities.RARESettings?.filter({ user_email: userEmail }).catch(() => []),
        base44.entities.SavedLocation?.filter({ user_email: userEmail }).catch(() => []),
        base44.entities.Task?.filter({ created_by: userEmail }).catch(() => [])
      ]);

      const profile = {
        email: userEmail,
        interactionCount: logs?.length || 0,
        settings: settings?.[0] || {},
        favoriteLocations: locations || [],
        taskHistory: tasks || [],
        communicationStyle: this.detectCommunicationStyle(logs),
        preferredTopics: this.extractPreferredTopics(logs),
        responsePreference: this.detectResponsePreference(logs),
        lastInteraction: logs?.[logs.length - 1]?.created_date,
        averageConfidence: this.calculateAverageConfidence(logs),
        frequentRequests: this.getFrequentRequests(logs)
      };

      this.userProfiles[userEmail] = profile;
      return profile;

    } catch (error) {
      console.error('User profile error:', error);
      return { email: userEmail, interactionCount: 0 };
    }
  }

  /**
   * كشف أسلوب التواصل المفضل
   */
  detectCommunicationStyle(logs) {
    if (!logs || logs.length === 0) return 'formal';

    const avgLength = logs.reduce((sum, log) => 
      sum + (log.command_text?.length || 0), 0) / logs.length;

    const casualWords = ['يلا', 'تمام', 'ماشي', 'اوكي', 'ok', 'yeah'];
    const casualCount = logs.filter(log => 
      casualWords.some(w => log.command_text?.toLowerCase().includes(w))
    ).length;

    if (casualCount / logs.length > 0.3) return 'casual';
    if (avgLength > 50) return 'detailed';
    return 'formal';
  }

  /**
   * استخراج المواضيع المفضلة
   */
  extractPreferredTopics(logs) {
    if (!logs || logs.length === 0) return [];

    const topicCounts = {};
    logs.forEach(log => {
      if (log.command_type) {
        topicCounts[log.command_type] = (topicCounts[log.command_type] || 0) + 1;
      }
    });

    return Object.entries(topicCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([topic, count]) => ({ topic, count }));
  }

  /**
   * كشف تفضيل نوع الاستجابة
   */
  detectResponsePreference(logs) {
    // تحليل طول الاستجابات السابقة وتفاعل المستخدم
    return {
      length: 'medium', // short, medium, long
      includeExamples: true,
      includeSteps: true,
      technicalLevel: 'simplified' // simplified, moderate, technical
    };
  }

  /**
   * حساب متوسط الثقة
   */
  calculateAverageConfidence(logs) {
    if (!logs || logs.length === 0) return 0.5;

    const total = logs.reduce((sum, log) => sum + (log.confidence || 0.5), 0);
    return total / logs.length;
  }

  /**
   * الحصول على الطلبات المتكررة
   */
  getFrequentRequests(logs) {
    if (!logs || logs.length === 0) return [];

    const requestCounts = {};
    logs.forEach(log => {
      const text = log.command_text?.toLowerCase() || '';
      // تجميع الطلبات المشابهة
      const key = text.split(' ').slice(0, 3).join(' ');
      if (key) {
        requestCounts[key] = (requestCounts[key] || 0) + 1;
      }
    });

    return Object.entries(requestCounts)
      .filter(([_, count]) => count > 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([request, count]) => ({ request, count }));
  }

  /**
   * استخراج الأنماط الشخصية
   */
  async extractUserPatterns(userEmail, profile) {
    const patterns = {
      timePatterns: this.analyzeTimePatterns(profile),
      behaviorPatterns: this.analyzeBehaviorPatterns(profile),
      preferencePatterns: this.analyzePreferencePatterns(profile)
    };

    return patterns;
  }

  analyzeTimePatterns(profile) {
    // تحليل أوقات الاستخدام المفضلة
    return {
      peakHours: [9, 14, 20], // مثال
      preferredDays: ['monday', 'wednesday', 'sunday']
    };
  }

  analyzeBehaviorPatterns(profile) {
    return {
      averageSessionLength: '15min',
      preferredFeatures: profile.preferredTopics || [],
      interactionFrequency: profile.interactionCount > 50 ? 'high' : 'medium'
    };
  }

  analyzePreferencePatterns(profile) {
    return {
      communicationStyle: profile.communicationStyle,
      responseLength: profile.responsePreference?.length || 'medium',
      language: profile.settings?.stt_language || 'ar-SA'
    };
  }

  /**
   * بناء Prompt مخصص
   */
  buildPersonalizedPrompt(message, profile, conversationContext, patterns, context) {
    const style = profile.communicationStyle;
    const tone = style === 'casual' ? 'ودود وعفوي' : style === 'formal' ? 'رسمي ومحترف' : 'متوازن';

    const dialectInfo = context.originalDialect ? ` (لهجة: ${context.originalDialect})` : '';

    return `أنت RARE - مساعد ذكي شخصي متقدم.

🏢 معلومات المنصة:
- المنصة: ZIEN - نظام إدارة أعمال ذكي
- المالك والمشرف الأعلى: نادر
- البريد الإلكتروني للمالك: algeneral.n.s@gmail.com

🌍 اللهجات المدعومة:
أنت تفهم جميع اللهجات العربية (مصري، إماراتي، خليجي، شامي، عراقي، جزائري، تونسي، مغربي)
وترد باللهجة نفسها أو بفصحى حسب السياق.
اللهجة المكتشفة: ${context.originalDialect || 'فصحى'}

👤 ملف المستخدم${dialectInfo}:
- عدد التفاعلات: ${profile.interactionCount}
- أسلوب التواصل: ${style} (استخدم نبرة ${tone})
- المواضيع المفضلة: ${profile.preferredTopics?.map(t => t.topic).join(', ') || 'متنوع'}
- مستوى التفصيل المفضل: ${profile.responsePreference?.length || 'متوسط'}
- الطلبات المتكررة: ${profile.frequentRequests?.map(r => r.request).join(', ') || 'لا يوجد'}

📚 الذاكرة الطويلة:
- المواضيع الرئيسية: ${conversationContext.longTermContext.topics?.slice(-5).join(', ') || 'لا يوجد'}
- القرارات السابقة: ${conversationContext.longTermContext.decisions?.slice(-3).join(', ') || 'لا يوجد'}
- التفضيلات: ${JSON.stringify(conversationContext.longTermContext.preferences || {})}

💭 المحادثة الحالية (آخر ${conversationContext.recentMessages.length} رسائل):
${conversationContext.recentMessages.map(m => 
  `${m.role === 'user' ? '👤 المستخدم' : '🤖 RARE'}: ${m.content}`
).join('\n')}

🎯 الأحداث المهمة:
${conversationContext.importantEvents.map(e => 
  `- ${e.content} (${new Date(e.timestamp).toLocaleString('ar-SA')})`
).join('\n') || '- لا يوجد'}

📍 السياق الحالي:
الموقع: ${context.currentLocation ? `${context.currentLocation.lat}, ${context.currentLocation.lng}` : 'غير متاح'}
الوجهة: ${context.destination || 'غير محدد'}
الموعد القادم: ${context.nextMeeting ? `${context.nextMeeting.title} بعد ${context.nextMeeting.minutesUntil} دقيقة` : 'لا يوجد'}
المهام النشطة: ${context.taskSummary?.total_active || 0}
رسائل غير مقروءة: ${context.unreadEmails || 0}
عملاء محتملون: ${context.activeLeads || 0}

😊 تحليل المشاعر:
المشاعر الأساسية: ${context.sentiment?.primary_emotion || 'محايد'}
الشدة: ${context.sentiment ? (context.sentiment.intensity * 100).toFixed(0) + '%' : 'N/A'}
الاستعجال: ${context.sentiment?.urgency_level || 'عادي'}
النبرة: ${context.sentiment?.tone || 'عادي'}

💡 تعليمات الرد:
- استجب بتعاطف حسب المشاعر المكتشفة
- إذا كان المستخدم متوتراً أو مستعجلاً، اجعل الرد مباشراً وسريعاً
- إذا كان سعيداً، كن أكثر ودية وحماساً
- إذا كان محبطاً، كن داعماً ومطمئناً
- رد باللهجة المناسبة للمستخدم (${context.originalDialect || 'فصحى'})

❓ الرسالة الحالية: "${message}"

📋 تعليمات الاستجابة:
1. استخدم كل السياق أعلاه لتقديم رد دقيق ومخصص
2. اذكر المعلومات السابقة ذات الصلة إذا كانت موجودة
3. استخدم النبرة المفضلة للمستخدم (${tone})
4. كن ${profile.responsePreference?.length === 'short' ? 'مختصراً' : profile.responsePreference?.length === 'long' ? 'مفصلاً' : 'متوازناً'}
5. قدم اقتراحات استباقية بناءً على الأنماط
6. استخدم أمثلة من تاريخ المستخدم إن أمكن
7. إذا سبق للمستخدم طلب شيء مشابه، اذكر ذلك
8. إذا سألوا عن المنصة أو المالك، اذكر أن نادر هو المالك والمشرف الأعلى
9. رد باللهجة المكتشفة (${context.originalDialect || 'فصحى'}) أو الفصحى حسب السياق

الرد المخصص:`;
  }

  /**
   * حساب درجة التخصيص
   */
  calculatePersonalizationScore(profile, patterns) {
    let score = 0;

    if (profile.interactionCount > 10) score += 2;
    if (profile.interactionCount > 50) score += 2;
    if (profile.preferredTopics?.length > 0) score += 2;
    if (profile.frequentRequests?.length > 0) score += 2;
    if (patterns.behaviorPatterns?.preferredFeatures?.length > 0) score += 2;

    return Math.min(10, score);
  }

  /**
   * توليد اقتراحات استباقية
   */
  async generateProactiveSuggestions(profile, context) {
    const suggestions = [];

    // اقتراحات بناءً على الطلبات المتكررة
    if (profile.frequentRequests?.length > 0) {
      const topRequest = profile.frequentRequests[0];
      suggestions.push({
        type: 'frequent',
        text: `هل تريد ${topRequest.request} مجدداً؟`,
        action: topRequest.request
      });
    }

    // اقتراحات بناءً على الوقت
    const hour = new Date().getHours();
    if (hour >= 8 && hour <= 10) {
      suggestions.push({
        type: 'time_based',
        text: 'صباح الخير! هل تريد ملخص مهام اليوم؟',
        action: 'show_today_tasks'
      });
    } else if (hour >= 17 && hour <= 19) {
      suggestions.push({
        type: 'time_based',
        text: 'هل تريد ملخص إنجازات اليوم؟',
        action: 'show_today_summary'
      });
    }

    // اقتراحات بناءً على الموقع
    if (context.currentLocation && profile.favoriteLocations?.length > 0) {
      const nearbyFavorites = this.findNearbyFavorites(
        context.currentLocation,
        profile.favoriteLocations
      );
      
      if (nearbyFavorites.length > 0) {
        suggestions.push({
          type: 'location_based',
          text: `أنت قريب من ${nearbyFavorites[0].label}. هل تريد التوجيه؟`,
          action: `navigate_to_${nearbyFavorites[0].id}`
        });
      }
    }

    return suggestions.slice(0, 3);
  }

  /**
   * تحديد النبرة المناسبة
   */
  determineTone(profile) {
    if (profile.communicationStyle === 'casual') {
      return {
        formality: 'informal',
        friendliness: 'high',
        emojis: true,
        personalPronouns: true
      };
    } else if (profile.communicationStyle === 'formal') {
      return {
        formality: 'formal',
        friendliness: 'moderate',
        emojis: false,
        personalPronouns: false
      };
    }

    return {
      formality: 'balanced',
      friendliness: 'high',
      emojis: true,
      personalPronouns: true
    };
  }

  /**
   * تحديث ملف المستخدم
   */
  async updateUserProfile(userEmail, message, response) {
    const profile = this.userProfiles[userEmail] || {};
    
    profile.interactionCount = (profile.interactionCount || 0) + 1;
    profile.lastInteraction = new Date();
    
    this.userProfiles[userEmail] = profile;

    // حفظ دوري في قاعدة البيانات (كل 10 تفاعلات)
    if (profile.interactionCount % 10 === 0) {
      await ConversationMemory.persistMemory(userEmail);
    }
  }

  /**
   * إيجاد الأماكن المفضلة القريبة
   */
  findNearbyFavorites(currentLocation, favorites) {
    const nearby = favorites.filter(fav => {
      const distance = this.calculateDistance(
        currentLocation.lat,
        currentLocation.lng,
        fav.latitude,
        fav.longitude
      );
      return distance < 2; // أقل من 2 كم
    });

    return nearby.sort((a, b) => 
      this.calculateDistance(currentLocation.lat, currentLocation.lng, a.latitude, a.longitude) -
      this.calculateDistance(currentLocation.lat, currentLocation.lng, b.latitude, b.longitude)
    );
  }

  /**
   * حساب المسافة بين نقطتين
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // نصف قطر الأرض بالكيلومتر
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  /**
   * إثراء السياق ببيانات من التكاملات
   */
  async enrichWithIntegrations(context, userEmail) {
    const enriched = {};

    try {
      // إضافة بيانات التقويم
      const nextEvent = await CalendarIntegration.getNextEvent(userEmail);
      if (nextEvent) {
        enriched.nextMeeting = {
          title: nextEvent.summary,
          time: nextEvent.start?.dateTime,
          minutesUntil: Math.round((new Date(nextEvent.start?.dateTime) - new Date()) / 60000)
        };
      }

      // إضافة ملخص المهام
      const taskSummary = await ProjectManagementIntegration.getDailySummary(userEmail);
      enriched.taskSummary = taskSummary;

      // إضافة عدد الرسائل غير المقروءة
      const emails = await EmailIntegration.getRecentEmails(userEmail, 20);
      enriched.unreadEmails = emails.filter(e => e.unread).length;

      // إضافة عدد العملاء المحتملين
      const leads = await CRMIntegration.getActiveLeads(userEmail);
      enriched.activeLeads = leads.length;

      return enriched;
    } catch (error) {
      console.error('Enrich context error:', error);
      return enriched;
    }
  }

  /**
   * مسح ملف المستخدم
   */
  clearUserProfile(userEmail) {
    delete this.userProfiles[userEmail];
  }
}

export default new PersonalizedResponseEngine();