import { base44 } from "@/api/base44Client";

/**
 * محرك صوت متفوق - تعرف ونطق محسّن جداً
 */
class SuperiorVoiceEngine {
  constructor() {
    this.isListening = false;
    this.isSpeaking = false;
    this.recognition = null;
    this.synthesis = window.speechSynthesis;
    this.currentUtterance = null;
    this.audioQueue = [];
    this.confidence = 0;
    this.language = 'ar-SA';
    
    // إعدادات متقدمة
    this.settings = {
      // التعرف على الصوت
      continuous: true,
      interimResults: true,
      maxAlternatives: 5,
      
      // النطق
      rate: 1.0,
      pitch: 1.0,
      volume: 1.0,
      
      // معالجة الصوت
      noiseReduction: true,
      echoCancel: true,
      autoGainControl: true,
      
      // Wake Word
      wakeWords: [
        'يا رير', 'هاي رير', 'رير', 'هالو رير',
        'rare', 'hey rare', 'hi rare',
        'يا ريير', 'هي رير', 'يالله رير'
      ],
      wakeWordSensitivity: 0.7
    };
    
    this.initRecognition();
  }

  /**
   * تهيئة محسّنة للتعرف على الصوت
   */
  initRecognition() {
    const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
    
    if (!SpeechRecognition) {
      console.error('❌ Speech Recognition NOT supported!');
      return;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = this.settings.continuous;
    this.recognition.interimResults = this.settings.interimResults;
    this.recognition.maxAlternatives = this.settings.maxAlternatives;
    this.recognition.lang = this.language;
    
    console.log('✅ Superior Voice Engine initialized');
  }

  /**
   * بدء الاستماع المحسّن
   */
  async startListening(onResult, onError) {
    if (this.isListening) {
      console.log('⚠️ Already listening');
      return;
    }

    try {
      // طلب الميكروفون بإعدادات محسّنة
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: this.settings.echoCancel,
          noiseSuppression: this.settings.noiseReduction,
          autoGainControl: this.settings.autoGainControl,
          sampleRate: 48000,
          channelCount: 1
        }
      });

      console.log('🎤 Microphone ACTIVE with enhanced settings');

      this.isListening = true;
      let finalTranscript = '';
      let lastSpeechTime = Date.now();
      const silenceTimeout = 2000;

      // معالج النتائج
      this.recognition.onresult = (event) => {
        lastSpeechTime = Date.now();
        
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcript = result[0].transcript;
          const confidence = result[0].confidence;

          if (result.isFinal) {
            finalTranscript += transcript + ' ';
            this.confidence = confidence;
            
            console.log(`📝 FINAL: "${transcript}" (${(confidence * 100).toFixed(0)}%)`);
            
            if (onResult) {
              onResult({
                text: transcript.trim(),
                isFinal: true,
                confidence: confidence,
                alternatives: this.getAlternatives(result)
              });
            }
          } else {
            interimTranscript += transcript;
            
            if (onResult) {
              onResult({
                text: interimTranscript.trim(),
                isFinal: false,
                confidence: confidence,
                alternatives: []
              });
            }
          }
        }
      };

      // معالج الأخطاء المحسّن
      this.recognition.onerror = (event) => {
        console.error('❌ Recognition error:', event.error);
        
        if (event.error === 'not-allowed') {
          if (onError) onError(new Error('يرجى السماح بالوصول للميكروفون'));
        } else if (event.error === 'no-speech') {
          console.log('⚠️ No speech detected, continuing...');
        } else {
          if (onError) onError(new Error(event.error));
        }
      };

      // معالج الانتهاء
      this.recognition.onend = () => {
        console.log('🛑 Recognition ended');
        this.isListening = false;
        stream.getTracks().forEach(track => track.stop());
      };

      // بدء التعرف
      this.recognition.start();
      console.log('✅ Recognition STARTED');

      // مراقبة الصمت التلقائي
      const silenceChecker = setInterval(() => {
        if (this.isListening && Date.now() - lastSpeechTime > silenceTimeout) {
          console.log('⏱️ Silence detected, stopping...');
          this.stopListening();
          clearInterval(silenceChecker);
        }
      }, 500);

    } catch (error) {
      console.error('❌ Failed to start listening:', error);
      this.isListening = false;
      if (onError) onError(error);
    }
  }

  /**
   * إيقاف الاستماع
   */
  stopListening() {
    if (!this.isListening) return;
    
    try {
      this.recognition?.stop();
      this.isListening = false;
      console.log('🛑 Listening stopped');
    } catch (error) {
      console.error('Error stopping:', error);
    }
  }

  /**
   * النطق المحسّن مع ElevenLabs
   */
  async speak(text, options = {}) {
    if (!text) return;

    try {
      // إيقاف أي كلام حالي
      this.stopSpeaking();
      
      this.isSpeaking = true;
      console.log('🔊 Speaking:', text.substring(0, 50));

      // محاولة ElevenLabs أولاً
      try {
        const response = await base44.functions.invoke('elevenLabsTTS', {
          text,
          language: options.language || 'ar',
          speed: options.speed || this.settings.rate,
          stability: options.stability || 0.5,
          similarity_boost: options.similarity || 0.75
        });

        if (response.data?.audio_url) {
          return await this.playAudio(response.data.audio_url);
        }
      } catch (error) {
        console.log('⚠️ ElevenLabs failed, using browser TTS');
      }

      // Fallback للمتصفح
      return await this.speakWithBrowser(text, options);

    } catch (error) {
      console.error('❌ Speech error:', error);
      this.isSpeaking = false;
    }
  }

  /**
   * تشغيل الصوت
   */
  playAudio(url) {
    return new Promise((resolve, reject) => {
      const audio = new Audio(url);
      
      audio.onended = () => {
        this.isSpeaking = false;
        resolve();
      };
      
      audio.onerror = (error) => {
        this.isSpeaking = false;
        reject(error);
      };
      
      audio.play();
    });
  }

  /**
   * النطق باستخدام المتصفح
   */
  speakWithBrowser(text, options = {}) {
    return new Promise((resolve) => {
      // إلغاء أي نطق سابق
      this.synthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = options.language === 'ar' ? 'ar-SA' : 'en-US';
      utterance.rate = options.speed || this.settings.rate;
      utterance.pitch = options.pitch || this.settings.pitch;
      utterance.volume = options.volume || this.settings.volume;
      
      // اختيار صوت عربي إن وجد
      const voices = this.synthesis.getVoices();
      const arabicVoice = voices.find(v => v.lang.startsWith('ar'));
      if (arabicVoice) {
        utterance.voice = arabicVoice;
      }

      utterance.onend = () => {
        this.isSpeaking = false;
        this.currentUtterance = null;
        resolve();
      };

      utterance.onerror = (error) => {
        console.error('Browser TTS error:', error);
        this.isSpeaking = false;
        resolve();
      };

      this.currentUtterance = utterance;
      this.synthesis.speak(utterance);
    });
  }

  /**
   * إيقاف النطق
   */
  stopSpeaking() {
    this.synthesis.cancel();
    this.currentUtterance = null;
    this.isSpeaking = false;
  }

  /**
   * كشف كلمة الاستيقاظ
   */
  startWakeWordDetection(callback) {
    if (!this.recognition) {
      console.error('❌ Recognition not initialized');
      return;
    }

    const wakeRecognition = new (window.webkitSpeechRecognition || window.SpeechRecognition)();
    wakeRecognition.continuous = true;
    wakeRecognition.interimResults = true;
    wakeRecognition.lang = this.language;

    wakeRecognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(r => r[0].transcript)
        .join('')
        .toLowerCase();

      const detected = this.settings.wakeWords.some(word => {
        const similarity = this.calculateSimilarity(transcript, word);
        return similarity >= this.settings.wakeWordSensitivity;
      });

      if (detected) {
        console.log('✅ WAKE WORD DETECTED:', transcript);
        if (callback) callback(transcript);
      }
    };

    wakeRecognition.onerror = (error) => {
      console.error('Wake word error:', error);
      // إعادة تشغيل تلقائي
      setTimeout(() => {
        try {
          wakeRecognition.start();
        } catch (e) {
          console.error('Restart failed:', e);
        }
      }, 1000);
    };

    wakeRecognition.onend = () => {
      // إعادة تشغيل تلقائي
      setTimeout(() => {
        try {
          wakeRecognition.start();
        } catch (e) {
          console.error('Restart failed:', e);
        }
      }, 100);
    };

    try {
      wakeRecognition.start();
      console.log('✅ Wake word detection ACTIVE');
      return wakeRecognition;
    } catch (error) {
      console.error('Wake word start error:', error);
      return null;
    }
  }

  /**
   * حساب التشابه بين نصين
   */
  calculateSimilarity(str1, str2) {
    const len1 = str1.length;
    const len2 = str2.length;
    const matrix = Array(len1 + 1).fill(null).map(() => Array(len2 + 1).fill(0));

    for (let i = 0; i <= len1; i++) matrix[i][0] = i;
    for (let j = 0; j <= len2; j++) matrix[0][j] = j;

    for (let i = 1; i <= len1; i++) {
      for (let j = 1; j <= len2; j++) {
        const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + cost
        );
      }
    }

    const distance = matrix[len1][len2];
    const maxLen = Math.max(len1, len2);
    return 1 - (distance / maxLen);
  }

  /**
   * الحصول على البدائل
   */
  getAlternatives(result) {
    const alternatives = [];
    for (let i = 1; i < result.length && i < 3; i++) {
      alternatives.push({
        text: result[i].transcript,
        confidence: result[i].confidence
      });
    }
    return alternatives;
  }

  /**
   * تغيير اللغة
   */
  setLanguage(lang) {
    const langMap = {
      'ar': 'ar-SA',
      'en': 'en-US',
      'fr': 'fr-FR',
      'de': 'de-DE'
    };
    
    this.language = langMap[lang] || 'ar-SA';
    if (this.recognition) {
      this.recognition.lang = this.language;
    }
    console.log('🌐 Language set to:', this.language);
  }

  /**
   * تحديث الإعدادات
   */
  updateSettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
    console.log('⚙️ Settings updated:', newSettings);
  }

  /**
   * الحصول على الحالة
   */
  getStatus() {
    return {
      isListening: this.isListening,
      isSpeaking: this.isSpeaking,
      confidence: this.confidence,
      language: this.language,
      available: !!this.recognition
    };
  }
}

export default new SuperiorVoiceEngine();