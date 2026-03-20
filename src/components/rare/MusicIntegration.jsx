import { base44 } from "@/api/base44Client";

/**
 * تكامل الموسيقى الذكي - قوائم تشغيل مخصصة حسب المزاج والنشاط
 */
class MusicIntegration {
  constructor() {
    this.moodToGenre = {
      // أمزجة عربية
      'سعيد': ['pop', 'dance', 'happy'],
      'حزين': ['sad', 'emotional', 'slow'],
      'هادئ': ['chill', 'ambient', 'relaxed'],
      'نشيط': ['energetic', 'workout', 'upbeat'],
      'رومانسي': ['romantic', 'love', 'soft'],
      'مركز': ['focus', 'instrumental', 'classical'],
      
      // English moods
      'happy': ['pop', 'dance', 'happy'],
      'sad': ['sad', 'emotional', 'slow'],
      'relaxed': ['chill', 'ambient', 'relaxed'],
      'energetic': ['energetic', 'workout', 'upbeat'],
      'romantic': ['romantic', 'love', 'soft'],
      'focused': ['focus', 'instrumental', 'classical']
    };

    this.activityToGenre = {
      'قيادة': ['driving', 'road trip', 'chill'],
      'رياضة': ['workout', 'gym', 'energetic'],
      'دراسة': ['study', 'focus', 'classical'],
      'عمل': ['work', 'productive', 'instrumental'],
      'استرخاء': ['relaxation', 'spa', 'ambient'],
      'حفلة': ['party', 'dance', 'upbeat'],
      
      'driving': ['driving', 'road trip', 'chill'],
      'workout': ['workout', 'gym', 'energetic'],
      'studying': ['study', 'focus', 'classical'],
      'working': ['work', 'productive', 'instrumental'],
      'relaxing': ['relaxation', 'spa', 'ambient'],
      'party': ['party', 'dance', 'upbeat']
    };
  }

  /**
   * إنشاء قائمة تشغيل مخصصة
   */
  async createPersonalizedPlaylist(mood, activity, userEmail, language = 'ar') {
    try {
      // تحليل تفضيلات المستخدم
      const userPrefs = await this.getUserMusicPreferences(userEmail);

      // بناء قائمة تشغيل ذكية
      const playlist = await base44.integrations.Core.InvokeLLM({
        prompt: `أنشئ قائمة تشغيل موسيقية مخصصة باللغة ${language === 'ar' ? 'العربية' : 'الإنجليزية'}:

المزاج: ${mood}
النشاط: ${activity}
تفضيلات المستخدم السابقة: ${JSON.stringify(userPrefs)}

قدم:
1. اسم مبتكر للقائمة
2. وصف جذاب
3. 15-20 أغنية مع:
   - اسم الأغنية
   - الفنان
   - سبب الاختيار (كيف تناسب المزاج/النشاط)
   - الألبوم
   - مدة تقريبية

ركز على:
- التنوع الموسيقي
- الانسجام مع المزاج
- الملاءمة للنشاط
- خلط بين الأغاني المشهورة والاكتشافات الجديدة`,
        response_json_schema: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            mood: { type: 'string' },
            total_duration: { type: 'string' },
            songs: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  artist: { type: 'string' },
                  album: { type: 'string' },
                  duration: { type: 'string' },
                  reason: { type: 'string' },
                  genre: { type: 'string' }
                }
              }
            },
            vibe: { type: 'string' }
          }
        }
      });

      // حفظ القائمة في قاعدة البيانات
      await base44.entities.Playlist?.create({
        user_email: userEmail,
        name: playlist.name,
        songs: playlist.songs.map(s => ({
          title: s.title,
          artist: s.artist,
          album: s.album || '',
          duration: s.duration || '3:30',
          url: '' // يمكن ربطه لاحقاً بـ Spotify/Apple Music
        })),
        mood: mood,
        auto_generated: true,
        play_count: 0
      });

      return playlist;

    } catch (error) {
      console.error('Playlist creation error:', error);
      return null;
    }
  }

  /**
   * الحصول على تفضيلات الموسيقى للمستخدم
   */
  async getUserMusicPreferences(userEmail) {
    try {
      // جلب قوائم التشغيل السابقة
      const playlists = await base44.entities.Playlist?.filter(
        { user_email: userEmail },
        '-play_count',
        10
      ).catch(() => []);

      if (!playlists || playlists.length === 0) {
        return { genres: [], artists: [], moods: [] };
      }

      // استخلاص الأنماط
      const genres = {};
      const artists = {};
      const moods = {};

      playlists.forEach(pl => {
        if (pl.mood) {
          moods[pl.mood] = (moods[pl.mood] || 0) + (pl.play_count || 1);
        }

        pl.songs?.forEach(song => {
          if (song.artist) {
            artists[song.artist] = (artists[song.artist] || 0) + 1;
          }
        });
      });

      return {
        moods: Object.keys(moods).sort((a, b) => moods[b] - moods[a]),
        artists: Object.keys(artists).sort((a, b) => artists[b] - artists[a]).slice(0, 10),
        genres: []
      };

    } catch (error) {
      console.error('Music preferences error:', error);
      return { genres: [], artists: [], moods: [] };
    }
  }

  /**
   * التوصية بأغاني بناءً على السياق
   */
  async recommendSongsForContext(context, userEmail, language = 'ar') {
    try {
      const { time, location, weather, activity, mood } = context;

      const recommendations = await base44.integrations.Core.InvokeLLM({
        prompt: `أوصِ بأغاني مناسبة للسياق الحالي باللغة ${language === 'ar' ? 'العربية' : 'الإنجليزية'}:

الوقت: ${time || new Date().toLocaleTimeString()}
الطقس: ${weather || 'معتدل'}
النشاط: ${activity || 'قيادة'}
المزاج: ${mood || 'عادي'}

اقترح 5 أغاني مثالية لهذا السياق مع السبب.`,
        response_json_schema: {
          type: 'object',
          properties: {
            recommendations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  artist: { type: 'string' },
                  reason: { type: 'string' },
                  perfect_for: { type: 'string' }
                }
              }
            }
          }
        }
      });

      return recommendations.recommendations || [];
    } catch (error) {
      console.error('Music recommendations error:', error);
      return [];
    }
  }

  /**
   * بحث عن أغنية
   */
  async searchSong(query, userEmail) {
    try {
      const results = await base44.integrations.Core.InvokeLLM({
        prompt: `ابحث عن أغاني تطابق: "${query}"

قدم 10 نتائج مع التفاصيل الكاملة.`,
        add_context_from_internet: true,
        response_json_schema: {
          type: 'object',
          properties: {
            results: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  artist: { type: 'string' },
                  album: { type: 'string' },
                  year: { type: 'string' },
                  genre: { type: 'string' }
                }
              }
            }
          }
        }
      });

      return results.results || [];
    } catch (error) {
      console.error('Song search error:', error);
      return [];
    }
  }

  /**
   * تحديث عدد مرات التشغيل
   */
  async trackPlaylistPlay(playlistId) {
    try {
      const playlist = await base44.entities.Playlist?.filter({ id: playlistId });
      
      if (playlist && playlist.length > 0) {
        await base44.entities.Playlist.update(playlistId, {
          play_count: (playlist[0].play_count || 0) + 1
        });
      }
    } catch (error) {
      console.error('Track play error:', error);
    }
  }

  /**
   * الحصول على قائمة تشغيل لوقت القيادة
   */
  async getDrivingPlaylist(timeOfDay, weather, userEmail) {
    const mood = this.determineMoodByContext(timeOfDay, weather);
    
    return await this.createPersonalizedPlaylist(
      mood,
      'driving',
      userEmail,
      'ar'
    );
  }

  /**
   * تحديد المزاج بناءً على السياق
   */
  determineMoodByContext(timeOfDay, weather) {
    const hour = new Date().getHours();

    // صباح مشمس = نشيط
    if (hour >= 6 && hour <= 10 && weather?.includes('sunny')) {
      return 'energetic';
    }

    // مساء هادئ = استرخاء
    if (hour >= 18 && hour <= 22) {
      return 'relaxed';
    }

    // ليل = هادئ
    if (hour >= 22 || hour <= 6) {
      return 'calm';
    }

    return 'relaxed';
  }
}

export default new MusicIntegration();