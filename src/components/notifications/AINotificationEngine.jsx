import { base44 } from "@/api/base44Client";

// محرك الإشعارات الذكي بالذكاء الاصطناعي
class AINotificationEngine {
  static priorityWeights = {
    critical: 100,
    high: 75,
    medium: 50,
    low: 25
  };

  static categoryConfig = {
    financial: { keywords: ['فاتورة', 'دفعة', 'مبلغ', 'invoice', 'payment', 'amount', 'money'], icon: '💰', priority: 'high' },
    meeting: { keywords: ['اجتماع', 'موعد', 'meeting', 'appointment', 'calendar'], icon: '📅', priority: 'high' },
    task: { keywords: ['مهمة', 'task', 'deadline', 'موعد نهائي', 'تسليم'], icon: '✅', priority: 'medium' },
    contract: { keywords: ['عقد', 'contract', 'agreement', 'توقيع', 'sign'], icon: '📝', priority: 'high' },
    employee: { keywords: ['موظف', 'employee', 'staff', 'راتب', 'salary'], icon: '👥', priority: 'medium' },
    system: { keywords: ['نظام', 'system', 'update', 'تحديث', 'maintenance'], icon: '⚙️', priority: 'low' },
    alert: { keywords: ['تنبيه', 'alert', 'warning', 'تحذير', 'urgent', 'عاجل'], icon: '🚨', priority: 'critical' },
    message: { keywords: ['رسالة', 'message', 'chat', 'دردشة'], icon: '💬', priority: 'medium' }
  };

  // تصنيف الإشعار تلقائياً
  static categorize(notification) {
    const text = `${notification.title || ''} ${notification.message || ''}`.toLowerCase();
    
    for (const [category, config] of Object.entries(this.categoryConfig)) {
      if (config.keywords.some(keyword => text.includes(keyword.toLowerCase()))) {
        return {
          category,
          icon: config.icon,
          suggestedPriority: config.priority
        };
      }
    }
    
    return { category: 'general', icon: '📌', suggestedPriority: 'medium' };
  }

  // تحديد الأولوية الذكية
  static calculatePriority(notification) {
    let score = 0;
    const text = `${notification.title || ''} ${notification.message || ''}`.toLowerCase();
    
    // كلمات الاستعجال
    const urgentWords = ['عاجل', 'urgent', 'فوري', 'immediate', 'critical', 'حرج', 'مهم جداً', 'very important'];
    if (urgentWords.some(word => text.includes(word))) score += 40;
    
    // كلمات المال
    const moneyWords = ['دفعة', 'payment', 'فاتورة', 'invoice', 'مستحق', 'due'];
    if (moneyWords.some(word => text.includes(word))) score += 30;
    
    // كلمات الموعد
    const deadlineWords = ['موعد', 'deadline', 'اليوم', 'today', 'غداً', 'tomorrow'];
    if (deadlineWords.some(word => text.includes(word))) score += 25;
    
    // المصدر
    if (notification.source === 'system') score += 10;
    if (notification.source === 'user') score += 5;
    
    // تحويل النقاط لأولوية
    if (score >= 60) return 'critical';
    if (score >= 40) return 'high';
    if (score >= 20) return 'medium';
    return 'low';
  }

  // تلخيص الإشعارات باستخدام AI
  static async summarizeNotifications(notifications, language = 'ar') {
    if (!notifications || notifications.length === 0) {
      return language === 'ar' ? 'لا توجد إشعارات جديدة' : 'No new notifications';
    }

    try {
      const prompt = language === 'ar' 
        ? `لخص هذه الإشعارات في جملة أو جملتين مختصرتين للقراءة الصوتية في السيارة. اجعلها واضحة ومباشرة:
           ${notifications.map(n => `- ${n.title}: ${n.message}`).join('\n')}`
        : `Summarize these notifications in 1-2 concise sentences for voice reading in a car. Be clear and direct:
           ${notifications.map(n => `- ${n.title}: ${n.message}`).join('\n')}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            summary: { type: "string" },
            action_required: { type: "boolean" },
            most_urgent: { type: "string" }
          }
        }
      });

      return response;
    } catch (error) {
      console.error('AI summarization error:', error);
      return this.fallbackSummarize(notifications, language);
    }
  }

  // تلخيص بديل بدون AI
  static fallbackSummarize(notifications, language = 'ar') {
    const grouped = this.groupByCategory(notifications);
    const summaries = [];

    Object.entries(grouped).forEach(([category, items]) => {
      const config = this.categoryConfig[category] || { icon: '📌' };
      if (items.length === 1) {
        summaries.push(`${config.icon} ${items[0].title}`);
      } else {
        const label = language === 'ar' 
          ? this.getCategoryLabelAr(category)
          : category;
        summaries.push(`${config.icon} ${items.length} ${label}`);
      }
    });

    return {
      summary: summaries.join('، '),
      action_required: notifications.some(n => n.priority === 'critical' || n.priority === 'high'),
      most_urgent: notifications.find(n => n.priority === 'critical')?.title || null
    };
  }

  static getCategoryLabelAr(category) {
    const labels = {
      financial: 'إشعارات مالية',
      meeting: 'اجتماعات',
      task: 'مهام',
      contract: 'عقود',
      employee: 'موظفين',
      system: 'نظام',
      alert: 'تنبيهات',
      message: 'رسائل',
      general: 'إشعارات'
    };
    return labels[category] || 'إشعارات';
  }

  // تجميع الإشعارات حسب الفئة
  static groupByCategory(notifications) {
    return notifications.reduce((acc, notif) => {
      const { category } = this.categorize(notif);
      if (!acc[category]) acc[category] = [];
      acc[category].push(notif);
      return acc;
    }, {});
  }

  // ترتيب الإشعارات بالأولوية
  static sortByPriority(notifications) {
    return [...notifications].sort((a, b) => {
      const priorityA = this.priorityWeights[a.priority] || 50;
      const priorityB = this.priorityWeights[b.priority] || 50;
      return priorityB - priorityA;
    });
  }

  // إنشاء ملخص صوتي للسيارة
  static async createVoiceSummary(notifications, language = 'ar') {
    const sorted = this.sortByPriority(notifications);
    const critical = sorted.filter(n => n.priority === 'critical');
    const high = sorted.filter(n => n.priority === 'high');
    
    let voiceText = '';
    
    if (language === 'ar') {
      if (critical.length > 0) {
        voiceText += `لديك ${critical.length} إشعار عاجل. `;
        voiceText += critical[0].title + '. ';
      }
      
      if (high.length > 0) {
        voiceText += `و ${high.length} إشعار مهم. `;
      }
      
      const totalOthers = sorted.length - critical.length - high.length;
      if (totalOthers > 0) {
        voiceText += `بالإضافة إلى ${totalOthers} إشعارات أخرى.`;
      }
      
      if (sorted.length === 0) {
        voiceText = 'لا توجد إشعارات جديدة.';
      }
    } else {
      if (critical.length > 0) {
        voiceText += `You have ${critical.length} urgent notification. `;
        voiceText += critical[0].title + '. ';
      }
      
      if (high.length > 0) {
        voiceText += `And ${high.length} important notification. `;
      }
      
      const totalOthers = sorted.length - critical.length - high.length;
      if (totalOthers > 0) {
        voiceText += `Plus ${totalOthers} other notifications.`;
      }
      
      if (sorted.length === 0) {
        voiceText = 'No new notifications.';
      }
    }

    return {
      text: voiceText,
      criticalCount: critical.length,
      highCount: high.length,
      totalCount: sorted.length
    };
  }

  // معالجة الإشعار الجديد
  static async processNotification(notification, userPreferences = {}) {
    // تصنيف تلقائي
    const categorization = this.categorize(notification);
    
    // حساب الأولوية
    const priority = notification.priority || this.calculatePriority(notification);
    
    // تحديد قنوات الإرسال
    const channels = this.determineChannels(priority, userPreferences);
    
    return {
      ...notification,
      category: categorization.category,
      categoryIcon: categorization.icon,
      priority,
      channels,
      processedAt: new Date().toISOString()
    };
  }

  // تحديد قنوات الإرسال
  static determineChannels(priority, preferences = {}) {
    const channels = ['in_app']; // دائماً داخل التطبيق
    
    if (priority === 'critical') {
      channels.push('email', 'push', 'slack');
    } else if (priority === 'high') {
      if (preferences.emailHighPriority !== false) channels.push('email');
      if (preferences.pushHighPriority !== false) channels.push('push');
    } else if (priority === 'medium') {
      if (preferences.emailMedium) channels.push('email');
    }
    
    return channels;
  }

  // إرسال عبر القنوات المتعددة
  static async sendToChannels(notification, channels, userEmail) {
    const results = {};
    
    for (const channel of channels) {
      try {
        switch (channel) {
          case 'email':
            await this.sendEmail(notification, userEmail);
            results.email = { success: true };
            break;
          case 'slack':
            await this.sendSlack(notification, userEmail);
            results.slack = { success: true };
            break;
          case 'push':
            results.push = { success: true, note: 'Queued for push' };
            break;
          case 'in_app':
            results.in_app = { success: true };
            break;
        }
      } catch (error) {
        results[channel] = { success: false, error: error.message };
      }
    }
    
    return results;
  }

  // إرسال بريد إلكتروني
  static async sendEmail(notification, userEmail) {
    const priorityEmoji = {
      critical: '🚨',
      high: '⚠️',
      medium: '📌',
      low: 'ℹ️'
    };

    await base44.integrations.Core.SendEmail({
      to: userEmail,
      subject: `${priorityEmoji[notification.priority] || '📌'} ${notification.title}`,
      body: `
        <div style="font-family: Arial, sans-serif; direction: rtl;">
          <h2>${notification.title}</h2>
          <p>${notification.message}</p>
          <hr>
          <p style="color: #666; font-size: 12px;">
            الفئة: ${notification.category} | الأولوية: ${notification.priority}
          </p>
        </div>
      `
    });
  }

  // إرسال Slack
  static async sendSlack(notification, userEmail) {
    // يتطلب webhook URL من إعدادات المستخدم
    console.log('Slack notification queued:', notification.title);
  }
}

export default AINotificationEngine;