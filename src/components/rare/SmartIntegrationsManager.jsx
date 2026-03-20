import { base44 } from "@/api/base44Client";
import EmailIntegration from "./EmailIntegration";
import CRMIntegration from "./CRMIntegration";
import ProjectManagementIntegration from "./ProjectManagementIntegration";

/**
 * مدير التكاملات الذكية - يدمج RARE مع الخدمات الخارجية تلقائياً
 */
class SmartIntegrationsManager {
  constructor() {
    this.enabledIntegrations = new Set();
    this.integrationUsage = {};
    this.userPreferences = {};
  }

  /**
   * تحليل أنماط الاستخدام واقتراح تكاملات
   */
  async analyzeUsagePatternsAndSuggest(userEmail) {
    try {
      // جلب سجل التفاعلات
      const logs = await base44.entities.RARELog?.filter(
        { user_email: userEmail },
        '-created_date',
        100
      ).catch(() => []);

      if (!logs || logs.length === 0) {
        return { suggestions: [], autoEnabled: [] };
      }

      const patterns = this.detectPatterns(logs);
      const suggestions = [];
      const autoEnabled = [];

      // اقتراح تكامل الطقس
      if (patterns.weatherQueries > 5) {
        suggestions.push({
          integration: 'weather',
          reason: `لقد سألت عن الطقس ${patterns.weatherQueries} مرة. يمكنني تفعيل تنبيهات طقس مخصصة.`,
          priority: 'high',
          autoEnable: patterns.weatherQueries > 10
        });

        if (patterns.weatherQueries > 10) {
          autoEnabled.push('weather');
          await this.enableIntegration('weather', userEmail);
        }
      }

      // اقتراح تكامل التقويم
      if (patterns.scheduleQueries > 3 || patterns.meetingMentions > 2) {
        suggestions.push({
          integration: 'calendar',
          reason: `تستخدم RARE لإدارة جدولك. يمكنني الاتصال بـ Google Calendar لإدارة مواعيدك تلقائياً.`,
          priority: 'high',
          autoEnable: patterns.scheduleQueries > 8
        });

        if (patterns.scheduleQueries > 8) {
          autoEnabled.push('calendar');
          await this.enableIntegration('calendar', userEmail);
        }
      }

      // اقتراح تكامل الموسيقى
      if (patterns.musicRequests > 5) {
        suggestions.push({
          integration: 'music',
          reason: `تطلب موسيقى بشكل متكرر. يمكنني الاتصال بـ Spotify لتشغيل قوائم مخصصة.`,
          priority: 'medium',
          autoEnable: false // يتطلب موافقة
        });
      }

      // اقتراح تكامل الملاحة
      if (patterns.navigationRequests > 8) {
        suggestions.push({
          integration: 'traffic',
          reason: `تستخدم الملاحة كثيراً. يمكنني تفعيل تنبيهات الزحام في الوقت الفعلي.`,
          priority: 'high',
          autoEnable: true
        });

        autoEnabled.push('traffic');
        await this.enableIntegration('traffic', userEmail);
      }

      return { suggestions, autoEnabled, patterns };

    } catch (error) {
      console.error('Usage analysis error:', error);
      return { suggestions: [], autoEnabled: [] };
    }
  }

  /**
   * كشف الأنماط في السجلات
   */
  detectPatterns(logs) {
    const patterns = {
      weatherQueries: 0,
      scheduleQueries: 0,
      meetingMentions: 0,
      musicRequests: 0,
      navigationRequests: 0,
      taskManagement: 0,
      emailRequests: 0
    };

    logs.forEach(log => {
      const text = (log.command_text || '').toLowerCase();
      
      if (text.includes('طقس') || text.includes('weather') || 
          text.includes('حرارة') || text.includes('temperature')) {
        patterns.weatherQueries++;
      }

      if (text.includes('موعد') || text.includes('schedule') || 
          text.includes('تقويم') || text.includes('calendar')) {
        patterns.scheduleQueries++;
      }

      if (text.includes('اجتماع') || text.includes('meeting') || 
          text.includes('لقاء') || text.includes('appointment')) {
        patterns.meetingMentions++;
      }

      if (text.includes('موسيقى') || text.includes('music') || 
          text.includes('أغنية') || text.includes('song') ||
          text.includes('شغل') || text.includes('play')) {
        patterns.musicRequests++;
      }

      if (text.includes('خذني') || text.includes('navigate') || 
          text.includes('وجهة') || text.includes('destination') ||
          text.includes('طريق') || text.includes('route')) {
        patterns.navigationRequests++;
      }

      if (text.includes('مهمة') || text.includes('task') || 
          text.includes('todo') || text.includes('تذكير')) {
        patterns.taskManagement++;
      }

      if (text.includes('بريد') || text.includes('email') || 
          text.includes('رسالة') || text.includes('message')) {
        patterns.emailRequests++;
      }
    });

    return patterns;
  }

  /**
   * تفعيل تكامل معين
   */
  async enableIntegration(integrationType, userEmail) {
    this.enabledIntegrations.add(integrationType);
    
    try {
      // حفظ في الإعدادات
      const settings = await base44.entities.RARESettings?.filter({ user_email: userEmail }).catch(() => []);
      
      const currentSettings = settings?.[0] || {};
      const enabledIntegrations = currentSettings.enabled_integrations || [];
      
      if (!enabledIntegrations.includes(integrationType)) {
        enabledIntegrations.push(integrationType);
        
        if (currentSettings.id) {
          await base44.entities.RARESettings.update(currentSettings.id, {
            enabled_integrations: enabledIntegrations
          });
        } else {
          await base44.entities.RARESettings.create({
            user_email: userEmail,
            enabled_integrations: enabledIntegrations
          });
        }
      }

      console.log(`✅ Integration "${integrationType}" enabled for ${userEmail}`);
    } catch (error) {
      console.error('Enable integration error:', error);
    }
  }

  /**
   * الحصول على بيانات الطقس المخصصة
   */
  async getPersonalizedWeather(location, userEmail) {
    if (!this.enabledIntegrations.has('weather')) {
      return null;
    }

    try {
      // تتبع الاستخدام
      this.trackUsage('weather', userEmail);

      const weatherData = await base44.integrations.Core.InvokeLLM({
        prompt: `احصل على بيانات الطقس الحالية للموقع (${location.lat}, ${location.lng}).
        
قدم تحليلاً مخصصاً يشمل:
- درجة الحرارة الحالية والمتوقعة
- الحالة الجوية
- نصائح شخصية (مثل: خذ معك مظلة، ارتدي ملابس خفيفة، إلخ)
- تنبيهات إذا كان هناك طقس سيء متوقع`,
        add_context_from_internet: true,
        response_json_schema: {
          type: 'object',
          properties: {
            current_temp: { type: 'number' },
            condition: { type: 'string' },
            forecast: { type: 'string' },
            personalized_advice: { type: 'string' },
            alerts: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      return weatherData;
    } catch (error) {
      console.error('Weather integration error:', error);
      return null;
    }
  }

  /**
   * دمج مع Google Calendar
   */
  async manageCalendarEvent(action, userEmail, eventData = {}) {
    if (!this.enabledIntegrations.has('calendar')) {
      return { success: false, message: 'Calendar integration not enabled' };
    }

    try {
      this.trackUsage('calendar', userEmail);

      if (action === 'list_today') {
        // استخدام OAuth المتاح
        const response = await base44.functions.invoke('getCalendarEvents', {
          timeMin: new Date().toISOString(),
          timeMax: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          maxResults: 10
        });

        return {
          success: true,
          events: response.data?.events || [],
          count: response.data?.events?.length || 0
        };
      }

      // إجراءات أخرى يمكن إضافتها
      return { success: false, message: 'Action not implemented yet' };

    } catch (error) {
      console.error('Calendar integration error:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * تشغيل موسيقى مخصصة (Spotify-like)
   */
  async playPersonalizedMusic(mood, activity, userEmail) {
    if (!this.enabledIntegrations.has('music')) {
      return null;
    }

    try {
      this.trackUsage('music', userEmail);

      // توليد قائمة تشغيل مخصصة باستخدام AI
      const playlist = await base44.integrations.Core.InvokeLLM({
        prompt: `أنشئ قائمة تشغيل موسيقية مخصصة:
        
المزاج: ${mood}
النشاط: ${activity}
المستخدم: ${userEmail}

اقترح 10 أغاني مناسبة تماماً مع:
- أسماء الأغاني والفنانين
- سبب الاختيار
- ترتيب مقترح للتشغيل`,
        response_json_schema: {
          type: 'object',
          properties: {
            playlist_name: { type: 'string' },
            description: { type: 'string' },
            songs: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  artist: { type: 'string' },
                  reason: { type: 'string' }
                }
              }
            }
          }
        }
      });

      // حفظ القائمة
      await base44.entities.Playlist?.create({
        user_email: userEmail,
        name: playlist.playlist_name,
        songs: playlist.songs.map(s => ({
          title: s.title,
          artist: s.artist,
          album: '',
          duration: '3:30',
          url: ''
        })),
        mood: mood,
        auto_generated: true
      });

      return playlist;

    } catch (error) {
      console.error('Music integration error:', error);
      return null;
    }
  }

  /**
   * تنبيهات زحام مرور ذكية
   */
  async getTrafficAlerts(currentLocation, destination, userEmail) {
    if (!this.enabledIntegrations.has('traffic')) {
      return [];
    }

    try {
      this.trackUsage('traffic', userEmail);

      const alerts = await base44.integrations.Core.InvokeLLM({
        prompt: `قدم تنبيهات مرور ذكية للمستخدم:

الموقع الحالي: ${currentLocation?.lat}, ${currentLocation?.lng}
الوجهة: ${destination || 'غير محدد'}
الوقت: ${new Date().toLocaleTimeString('ar-SA')}

حلل:
- حالة الزحام الحالية
- الطرق البديلة
- الوقت المتوقع للوصول
- نصائح للقيادة`,
        add_context_from_internet: true,
        response_json_schema: {
          type: 'object',
          properties: {
            alerts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: { type: 'string' },
                  severity: { type: 'string' },
                  message: { type: 'string' },
                  suggestion: { type: 'string' }
                }
              }
            },
            alternativeRoutes: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      return alerts.alerts || [];
    } catch (error) {
      console.error('Traffic alerts error:', error);
      return [];
    }
  }

  /**
   * تتبع استخدام التكاملات
   */
  trackUsage(integrationType, userEmail) {
    const key = `${userEmail}_${integrationType}`;
    
    if (!this.integrationUsage[key]) {
      this.integrationUsage[key] = {
        count: 0,
        lastUsed: null,
        firstUsed: new Date()
      };
    }

    this.integrationUsage[key].count++;
    this.integrationUsage[key].lastUsed = new Date();
  }

  /**
   * الحصول على إحصائيات الاستخدام
   */
  getUsageStats(userEmail) {
    const userStats = {};
    
    Object.entries(this.integrationUsage).forEach(([key, stats]) => {
      if (key.startsWith(userEmail)) {
        const integration = key.split('_')[1];
        userStats[integration] = stats;
      }
    });

    return userStats;
  }

  /**
   * تحميل التكاملات المفعلة
   */
  async loadEnabledIntegrations(userEmail) {
    try {
      const settings = await base44.entities.RARESettings?.filter({ user_email: userEmail });
      
      if (settings && settings.length > 0) {
        const enabledList = settings[0].enabled_integrations || [];
        this.enabledIntegrations = new Set(enabledList);
      }

      return Array.from(this.enabledIntegrations);
    } catch (error) {
      console.error('Load integrations error:', error);
      return [];
    }
  }

  /**
   * تعطيل تكامل
   */
  async disableIntegration(integrationType, userEmail) {
    this.enabledIntegrations.delete(integrationType);
    
    try {
      const settings = await base44.entities.RARESettings?.filter({ user_email: userEmail });
      
      if (settings && settings.length > 0) {
        const enabledList = Array.from(this.enabledIntegrations);
        await base44.entities.RARESettings.update(settings[0].id, {
          enabled_integrations: enabledList
        });
      }
    } catch (error) {
      console.error('Disable integration error:', error);
    }
  }

  /**
   * معالجة طلب بناءً على التكاملات المتاحة
   */
  async processIntegratedRequest(intent, parameters, userEmail, context = {}) {
    const results = {
      weather: null,
      calendar: null,
      music: null,
      traffic: null
    };

    try {
      // معالجة استعلامات الطقس
      if (intent.type === 'weather' || parameters.includeWeather) {
        if (context.currentLocation) {
          results.weather = await this.getPersonalizedWeather(context.currentLocation, userEmail);
        }
      }

      // معالجة طلبات التقويم
      if (intent.type === 'schedule' || intent.type === 'calendar') {
        results.calendar = await this.manageCalendarEvent('list_today', userEmail);
      }

      // معالجة طلبات الموسيقى
      if (intent.type === 'music') {
        results.music = await this.playPersonalizedMusic(
          parameters.mood || 'relaxed',
          parameters.activity || 'driving',
          userEmail
        );
      }

      // معالجة طلبات الملاحة
      if (intent.type === 'navigation' && context.currentLocation) {
        results.traffic = await this.getTrafficAlerts(
          context.currentLocation,
          parameters.destination,
          userEmail
        );
      }

      return results;

    } catch (error) {
      console.error('Integrated request error:', error);
      return results;
    }
  }

  /**
   * توليد رد شامل مع جميع التكاملات
   */
  async generateIntegratedResponse(message, userEmail, context = {}) {
    try {
      // تحليل النية
      const intent = await this.quickIntentAnalysis(message);
      
      // معالجة مع التكاملات
      const integrationResults = await this.processIntegratedRequest(
        intent,
        intent.parameters || {},
        userEmail,
        context
      );

      // بناء رد شامل
      let response = '';

      if (integrationResults.weather) {
        response += `🌤️ الطقس: ${integrationResults.weather.condition}, ${integrationResults.weather.current_temp}°C. ${integrationResults.weather.personalized_advice}\n\n`;
      }

      if (integrationResults.calendar?.events?.length > 0) {
        response += `📅 لديك ${integrationResults.calendar.events.length} موعد اليوم:\n`;
        integrationResults.calendar.events.forEach(e => {
          response += `  • ${e.summary || e.title}\n`;
        });
        response += '\n';
      }

      if (integrationResults.music) {
        response += `🎵 أنشأت قائمة تشغيل "${integrationResults.music.playlist_name}" لك.\n\n`;
      }

      if (integrationResults.traffic?.length > 0) {
        response += `🚗 تنبيهات مرور: ${integrationResults.traffic[0].message}\n\n`;
      }

      return {
        response: response || 'تم المعالجة بنجاح',
        integrations: integrationResults,
        intent
      };

    } catch (error) {
      console.error('Integrated response error:', error);
      return {
        response: 'حدث خطأ في معالجة طلبك',
        integrations: {},
        intent: { type: 'error' }
      };
    }
  }

  /**
   * تحليل نية سريع
   */
  async quickIntentAnalysis(message) {
    const lowerMsg = message.toLowerCase();
    
    const patterns = [
      { type: 'weather', keywords: ['طقس', 'weather', 'حرارة', 'temperature', 'مطر', 'rain'] },
      { type: 'calendar', keywords: ['موعد', 'schedule', 'تقويم', 'calendar', 'اجتماع', 'meeting'] },
      { type: 'music', keywords: ['موسيقى', 'music', 'أغنية', 'song', 'شغل', 'play'] },
      { type: 'navigation', keywords: ['خذني', 'navigate', 'وجهة', 'destination', 'طريق', 'route'] }
    ];

    for (const pattern of patterns) {
      if (pattern.keywords.some(kw => lowerMsg.includes(kw))) {
        return { type: pattern.type, parameters: {} };
      }
    }

    return { type: 'general', parameters: {} };
  }
}

export default new SmartIntegrationsManager();