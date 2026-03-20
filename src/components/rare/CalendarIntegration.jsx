import { base44 } from "@/api/base44Client";

/**
 * تكامل التقويم الذكي - إدارة المواعيد والأحداث
 */
class CalendarIntegration {
  constructor() {
    this.eventsCache = null;
    this.cacheExpiry = 5 * 60 * 1000; // 5 دقائق
    this.lastFetch = null;
  }

  /**
   * الحصول على أحداث اليوم
   */
  async getTodayEvents(userEmail) {
    // التحقق من الكاش
    if (this.eventsCache && 
        this.lastFetch && 
        Date.now() - this.lastFetch < this.cacheExpiry) {
      return this.eventsCache;
    }

    try {
      const now = new Date();
      const endOfDay = new Date(now);
      endOfDay.setHours(23, 59, 59, 999);

      const response = await base44.functions.invoke('getCalendarEvents', {
        timeMin: now.toISOString(),
        timeMax: endOfDay.toISOString(),
        maxResults: 20
      });

      this.eventsCache = response.data?.events || [];
      this.lastFetch = Date.now();

      return this.eventsCache;
    } catch (error) {
      console.error('Calendar events error:', error);
      return [];
    }
  }

  /**
   * الحصول على الحدث القادم
   */
  async getNextEvent(userEmail) {
    const events = await this.getTodayEvents(userEmail);
    
    if (events.length === 0) return null;

    const now = new Date();
    const upcoming = events.filter(e => {
      const eventTime = new Date(e.start?.dateTime || e.start?.date);
      return eventTime > now;
    });

    return upcoming.length > 0 ? upcoming[0] : null;
  }

  /**
   * التحقق من التعارضات في الجدول
   */
  async checkScheduleConflicts(proposedTime, duration, userEmail) {
    try {
      const events = await this.getTodayEvents(userEmail);
      
      const proposedStart = new Date(proposedTime);
      const proposedEnd = new Date(proposedStart.getTime() + duration * 60000);

      const conflicts = events.filter(e => {
        const eventStart = new Date(e.start?.dateTime || e.start?.date);
        const eventEnd = new Date(e.end?.dateTime || e.end?.date);

        return (proposedStart < eventEnd && proposedEnd > eventStart);
      });

      return {
        hasConflicts: conflicts.length > 0,
        conflicts: conflicts.map(c => ({
          title: c.summary,
          start: c.start?.dateTime || c.start?.date,
          end: c.end?.dateTime || c.end?.date
        })),
        suggestion: conflicts.length > 0 
          ? this.suggestAlternativeTime(events, duration)
          : null
      };
    } catch (error) {
      console.error('Schedule conflict check error:', error);
      return { hasConflicts: false, conflicts: [] };
    }
  }

  /**
   * اقتراح وقت بديل
   */
  suggestAlternativeTime(events, duration) {
    const now = new Date();
    const endOfDay = new Date(now);
    endOfDay.setHours(18, 0, 0, 0); // حتى الساعة 6 مساءً

    // إيجاد فجوات في الجدول
    const gaps = [];
    let currentTime = now;

    events.forEach(event => {
      const eventStart = new Date(event.start?.dateTime || event.start?.date);
      
      if (eventStart > currentTime) {
        const gapDuration = (eventStart - currentTime) / 60000; // بالدقائق
        
        if (gapDuration >= duration) {
          gaps.push({
            start: new Date(currentTime),
            end: eventStart,
            duration: gapDuration
          });
        }
      }

      currentTime = new Date(event.end?.dateTime || event.end?.date);
    });

    // إضافة الفجوة بعد آخر حدث
    if (currentTime < endOfDay) {
      const gapDuration = (endOfDay - currentTime) / 60000;
      if (gapDuration >= duration) {
        gaps.push({
          start: new Date(currentTime),
          end: endOfDay,
          duration: gapDuration
        });
      }
    }

    return gaps.length > 0 ? gaps[0] : null;
  }

  /**
   * إنشاء ملخص يومي للمواعيد
   */
  async generateDailySummary(userEmail, language = 'ar') {
    try {
      const events = await this.getTodayEvents(userEmail);

      if (events.length === 0) {
        return language === 'ar' 
          ? '📅 لا توجد مواعيد مجدولة اليوم. يومك خالي!'
          : '📅 No scheduled events today. Your day is free!';
      }

      const summary = await base44.integrations.Core.InvokeLLM({
        prompt: `أنشئ ملخصاً يومياً ذكياً للمواعيد التالية باللغة ${language === 'ar' ? 'العربية' : 'الإنجليزية'}:

${events.map((e, i) => `${i + 1}. ${e.summary} - ${new Date(e.start?.dateTime || e.start?.date).toLocaleTimeString()}`).join('\n')}

قدم:
- عدد المواعيد
- أول موعد ووقته
- آخر موعد ووقته
- الوقت الحر المتاح
- نصائح لإدارة اليوم بفعالية`
      });

      return summary;
    } catch (error) {
      console.error('Daily summary error:', error);
      return language === 'ar' 
        ? 'عذراً، لا يمكنني إنشاء الملخص حالياً'
        : 'Sorry, cannot generate summary now';
    }
  }

  /**
   * تنبيه استباقي قبل الموعد
   */
  async getUpcomingEventReminder(userEmail, minutesBefore = 15) {
    try {
      const nextEvent = await this.getNextEvent(userEmail);
      
      if (!nextEvent) return null;

      const eventTime = new Date(nextEvent.start?.dateTime || nextEvent.start?.date);
      const now = new Date();
      const minutesUntil = (eventTime - now) / 60000;

      if (minutesUntil > 0 && minutesUntil <= minutesBefore) {
        return {
          title: nextEvent.summary,
          time: eventTime,
          minutesUntil: Math.round(minutesUntil),
          location: nextEvent.location,
          description: nextEvent.description,
          reminder: `⏰ لديك "${nextEvent.summary}" بعد ${Math.round(minutesUntil)} دقيقة`
        };
      }

      return null;
    } catch (error) {
      console.error('Event reminder error:', error);
      return null;
    }
  }

  /**
   * تحليل أنماط الاجتماعات
   */
  async analyzeMeetingPatterns(userEmail) {
    try {
      // جلب آخر 30 يوم من الأحداث
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const response = await base44.functions.invoke('getCalendarEvents', {
        timeMin: thirtyDaysAgo.toISOString(),
        timeMax: new Date().toISOString(),
        maxResults: 100
      });

      const events = response.data?.events || [];

      // تحليل الأنماط
      const patterns = {
        busyDays: {},
        busyHours: {},
        averageMeetingsPerDay: 0,
        longestMeetingDuration: 0,
        mostFrequentAttendees: {},
        totalMeetings: events.length
      };

      events.forEach(event => {
        const eventDate = new Date(event.start?.dateTime || event.start?.date);
        const day = eventDate.toLocaleDateString('ar-SA', { weekday: 'long' });
        const hour = eventDate.getHours();

        patterns.busyDays[day] = (patterns.busyDays[day] || 0) + 1;
        patterns.busyHours[hour] = (patterns.busyHours[hour] || 0) + 1;

        // حساب مدة الاجتماع
        if (event.end?.dateTime) {
          const duration = (new Date(event.end.dateTime) - eventDate) / 60000;
          if (duration > patterns.longestMeetingDuration) {
            patterns.longestMeetingDuration = duration;
          }
        }
      });

      patterns.averageMeetingsPerDay = events.length / 30;

      return patterns;
    } catch (error) {
      console.error('Meeting patterns error:', error);
      return null;
    }
  }

  /**
   * اقتراح أفضل وقت للاجتماع
   */
  async suggestBestMeetingTime(duration, userEmail) {
    try {
      const events = await this.getTodayEvents(userEmail);
      const suggestion = this.suggestAlternativeTime(events, duration);

      if (suggestion) {
        return {
          suggested_time: suggestion.start,
          available_duration: suggestion.duration,
          reason: `هذا أفضل وقت متاح مع ${Math.round(suggestion.duration)} دقيقة متاحة`
        };
      }

      return null;
    } catch (error) {
      console.error('Best meeting time error:', error);
      return null;
    }
  }

  /**
   * مسح الكاش
   */
  clearCache() {
    this.eventsCache = null;
    this.lastFetch = null;
  }
}

export default new CalendarIntegration();