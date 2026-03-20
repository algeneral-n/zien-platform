import { base44 } from "@/api/base44Client";

/**
 * محلل المشاعر للتفاعل الصوتي
 */
class SentimentAnalyzer {
  constructor() {
    this.emotionPatterns = {
      happy: /(?:سعيد|مبسوط|فرحان|رائع|ممتاز|جميل|حلو|تمام)/i,
      sad: /(?:حزين|زعلان|مو|ما زين|سيء|مشكلة)/i,
      angry: /(?:زعلان|غضبان|مزعج|مو عاجبني|سيء)/i,
      excited: /(?:متحمس|يلا|هيا|بسرعة|عاجل)/i,
      stressed: /(?:متوتر|ضغط|مستعجل|ضروري|مهم)/i,
      calm: /(?:هادي|مرتاح|عادي|تمام)/i
    };

    this.sentimentCache = {};
  }

  /**
   * تحليل المشاعر من النص
   */
  async analyzeSentiment(text, voiceMetrics = null) {
    try {
      // تحليل سريع بناءً على الأنماط
      const quickEmotion = this.quickEmotionDetection(text);

      // تحليل عميق باستخدام LLM
      const deepAnalysis = await base44.integrations.Core.InvokeLLM({
        prompt: `حلل المشاعر في هذا النص بدقة:

"${text}"

${voiceMetrics ? `مقاييس الصوت:
- سرعة الكلام: ${voiceMetrics.speechRate}
- علو الصوت: ${voiceMetrics.volume}
- طبقة الصوت: ${voiceMetrics.pitch}
` : ''}

قدم تحليلاً دقيقاً للمشاعر:`,
        response_json_schema: {
          type: 'object',
          properties: {
            primary_emotion: { 
              type: 'string',
              enum: ['happy', 'sad', 'angry', 'excited', 'stressed', 'calm', 'neutral', 'frustrated', 'confused']
            },
            intensity: { 
              type: 'number',
              description: 'من 0 إلى 1'
            },
            secondary_emotions: {
              type: 'array',
              items: { type: 'string' }
            },
            urgency_level: {
              type: 'string',
              enum: ['low', 'medium', 'high', 'critical']
            },
            tone: {
              type: 'string',
              enum: ['formal', 'casual', 'friendly', 'demanding', 'polite']
            },
            confidence: { type: 'number' }
          }
        }
      });

      return {
        ...deepAnalysis,
        quickEmotion,
        voiceMetrics
      };

    } catch (error) {
      console.error('Sentiment analysis error:', error);
      return {
        primary_emotion: 'neutral',
        intensity: 0.5,
        urgency_level: 'medium',
        tone: 'casual'
      };
    }
  }

  /**
   * كشف سريع للمشاعر
   */
  quickEmotionDetection(text) {
    for (const [emotion, pattern] of Object.entries(this.emotionPatterns)) {
      if (pattern.test(text)) {
        return emotion;
      }
    }
    return 'neutral';
  }

  /**
   * توليد رد مناسب للمشاعر
   */
  generateEmpatheticResponse(sentiment, baseResponse) {
    const empathyPrefixes = {
      happy: 'يسعدني أن أساعدك! 😊 ',
      sad: 'أتفهم شعورك. دعني أساعدك. 💙 ',
      angry: 'أعتذر عن أي إزعاج. سأحل هذا فوراً. ',
      excited: 'رائع! دعنا نبدأ! 🚀 ',
      stressed: 'لا تقلق، أنا هنا للمساعدة. دعني أبسط الأمر. ',
      calm: 'حسناً، ',
      frustrated: 'أفهم إحباطك. دعني أجد حلاً سريعاً. ',
      confused: 'دعني أوضح الأمر بطريقة أفضل. '
    };

    const prefix = empathyPrefixes[sentiment.primary_emotion] || '';
    
    // تعديل نبرة الرد حسب الحالة
    if (sentiment.urgency_level === 'high' || sentiment.urgency_level === 'critical') {
      return prefix + baseResponse.replace(/\./g, '! ');
    }

    return prefix + baseResponse;
  }

  /**
   * تحليل مقاييس الصوت
   */
  analyzeVoiceMetrics(audioData) {
    // هذا سيتم تحسينه لاحقاً باستخدام Web Audio API
    return {
      speechRate: 1.0, // كلمة/ثانية
      volume: 0.7,     // 0-1
      pitch: 1.0       // Hz
    };
  }
}

export default new SentimentAnalyzer();