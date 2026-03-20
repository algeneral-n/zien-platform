import { base44 } from "@/api/base44Client";

/**
 * تكامل الطقس الذكي - تنبيهات طقس مخصصة
 */
class WeatherIntegration {
  constructor() {
    this.weatherCache = {};
    this.cacheExpiry = 30 * 60 * 1000; // 30 دقيقة
    this.userPreferences = {};
  }

  /**
   * الحصول على بيانات طقس مفصلة ومخصصة
   */
  async getDetailedWeather(location, userEmail, language = 'ar') {
    const cacheKey = `${location.lat}_${location.lng}`;
    
    // التحقق من الكاش
    if (this.weatherCache[cacheKey] && 
        Date.now() - this.weatherCache[cacheKey].timestamp < this.cacheExpiry) {
      return this.weatherCache[cacheKey].data;
    }

    try {
      const weatherData = await base44.integrations.Core.InvokeLLM({
        prompt: `احصل على بيانات طقس دقيقة ومفصلة للموقع:
خط العرض: ${location.lat}
خط الطول: ${location.lng}

قدم معلومات شاملة باللغة ${language === 'ar' ? 'العربية' : 'الإنجليزية'}:
1. درجة الحرارة الحالية والمحسوسة
2. الحالة الجوية (مشمس، غائم، ممطر، إلخ)
3. الرطوبة وسرعة الرياح
4. التوقعات للـ 24 ساعة القادمة
5. التوقعات للـ 7 أيام القادمة
6. نصائح مخصصة (ماذا أرتدي، هل آخذ مظلة، إلخ)
7. جودة الهواء ومؤشر الأشعة فوق البنفسجية
8. أفضل وقت للأنشطة الخارجية اليوم`,
        add_context_from_internet: true,
        response_json_schema: {
          type: 'object',
          properties: {
            current: {
              type: 'object',
              properties: {
                temp: { type: 'number' },
                feels_like: { type: 'number' },
                condition: { type: 'string' },
                humidity: { type: 'number' },
                wind_speed: { type: 'number' },
                description: { type: 'string' }
              }
            },
            forecast_24h: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  time: { type: 'string' },
                  temp: { type: 'number' },
                  condition: { type: 'string' }
                }
              }
            },
            forecast_7d: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  day: { type: 'string' },
                  high: { type: 'number' },
                  low: { type: 'number' },
                  condition: { type: 'string' }
                }
              }
            },
            advice: {
              type: 'object',
              properties: {
                clothing: { type: 'string' },
                umbrella_needed: { type: 'boolean' },
                outdoor_activities: { type: 'string' },
                driving_conditions: { type: 'string' }
              }
            },
            air_quality: { type: 'string' },
            uv_index: { type: 'number' },
            alerts: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      // حفظ في الكاش
      this.weatherCache[cacheKey] = {
        data: weatherData,
        timestamp: Date.now()
      };

      return weatherData;

    } catch (error) {
      console.error('Weather error:', error);
      return null;
    }
  }

  /**
   * الحصول على تنبيهات طقس استباقية
   */
  async getProactiveWeatherAlerts(userEmail, location) {
    try {
      const weather = await this.getDetailedWeather(location, userEmail);
      
      if (!weather) return [];

      const alerts = [];

      // تنبيه أمطار
      if (weather.current.condition.includes('rain') || 
          weather.current.condition.includes('مطر')) {
        alerts.push({
          type: 'rain',
          severity: 'medium',
          title: language === 'ar' ? '☔ أمطار متوقعة' : '☔ Rain Expected',
          message: weather.advice.umbrella_needed 
            ? (language === 'ar' ? 'لا تنسى المظلة!' : "Don't forget your umbrella!")
            : (language === 'ar' ? 'أمطار خفيفة' : 'Light rain'),
          action: 'remind'
        });
      }

      // تنبيه حرارة عالية
      if (weather.current.temp > 40) {
        alerts.push({
          type: 'heat',
          severity: 'high',
          title: language === 'ar' ? '🔥 حرارة مرتفعة' : '🔥 High Temperature',
          message: language === 'ar' 
            ? `الحرارة ${weather.current.temp}°C. ابق رطباً وتجنب الشمس.`
            : `Temperature ${weather.current.temp}°C. Stay hydrated and avoid sun.`,
          action: 'warn'
        });
      }

      // تنبيه جودة هواء سيئة
      if (weather.air_quality && weather.air_quality.includes('poor')) {
        alerts.push({
          type: 'air_quality',
          severity: 'medium',
          title: language === 'ar' ? '😷 جودة هواء سيئة' : '😷 Poor Air Quality',
          message: language === 'ar' 
            ? 'يُفضل البقاء في الداخل أو ارتداء كمامة.'
            : 'Better to stay indoors or wear a mask.',
          action: 'inform'
        });
      }

      // تنبيه أشعة UV عالية
      if (weather.uv_index > 8) {
        alerts.push({
          type: 'uv',
          severity: 'medium',
          title: language === 'ar' ? '☀️ أشعة UV عالية' : '☀️ High UV Index',
          message: language === 'ar' 
            ? 'استخدم واقي شمس وارتدي نظارات شمسية.'
            : 'Use sunscreen and wear sunglasses.',
          action: 'recommend'
        });
      }

      return alerts;

    } catch (error) {
      console.error('Proactive weather alerts error:', error);
      return [];
    }
  }

  /**
   * توقع طقس لرحلة قادمة
   */
  async predictWeatherForTrip(destination, departureTime, userEmail) {
    try {
      const forecast = await base44.integrations.Core.InvokeLLM({
        prompt: `توقع الطقس للرحلة:

الوجهة: ${destination}
وقت المغادرة: ${departureTime}

احسب:
- الطقس المتوقع عند الوصول
- هل الظروف مناسبة للقيادة؟
- نصائح للرحلة`,
        add_context_from_internet: true,
        response_json_schema: {
          type: 'object',
          properties: {
            weather_on_arrival: { type: 'string' },
            driving_conditions: { type: 'string' },
            recommendations: { type: 'string' },
            is_safe: { type: 'boolean' }
          }
        }
      });

      return forecast;
    } catch (error) {
      console.error('Trip weather forecast error:', error);
      return null;
    }
  }

  /**
   * مسح الكاش
   */
  clearCache() {
    this.weatherCache = {};
  }
}

export default new WeatherIntegration();