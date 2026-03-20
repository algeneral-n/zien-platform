import { base44 } from "@/api/base44Client";
import SentimentAnalyzer from "./SentimentAnalyzer";
import MultiStepCommandProcessor from "./MultiStepCommandProcessor";

class VoiceToVoiceEngine {
  constructor() {
    this.isListening = false;
    this.isSpeaking = false;
    this.audioContext = null;
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.speechRecognition = null;
    this.silenceTimeout = null;
    this.silenceThreshold = 1500; // ms of silence before stopping
    this.interruptionEnabled = true;
    this.currentAudioElement = null;
    this.energyLevel = 0;
    this.wakeWordListening = false;
    this.wakeWordRecognition = null;
    this.onWakeWordDetected = null;
    this.currentSentiment = null;
    this.voiceMetrics = null;
    
    this.initializeSpeechRecognition();
    this.initializeWakeWordDetection();
  }

  initializeSpeechRecognition() {
    console.log('🎤 Initializing Speech Recognition...');
    
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      this.speechRecognition = new SpeechRecognition();
      this.speechRecognition.continuous = false;
      this.speechRecognition.interimResults = true;
      this.speechRecognition.lang = 'ar-SA';
      this.speechRecognition.maxAlternatives = 5; // زيادة البدائل للهجات
      console.log('✅ ✅ ✅ Speech recognition initialized - READY! ✅ ✅ ✅');
      console.log('🌍 Supported dialects: Egyptian, UAE, Gulf, Levantine, Algerian, Tunisian, Moroccan, Iraqi');
    } else {
      console.error('❌ ❌ ❌ Speech recognition NOT supported! ❌ ❌ ❌');
      alert('❌ متصفحك لا يدعم التعرف على الصوت!\n\nالحل:\n1. استخدم Chrome أو Edge (أحدث إصدار)\n2. تأكد من أنك على موقع آمن (HTTPS)\n\nYour browser does not support speech recognition!\nPlease use Chrome or Edge (latest version) on HTTPS');
    }
  }

  initializeWakeWordDetection() {
    if ('webkitSpeechRecognition' in window) {
      this.wakeWordRecognition = new webkitSpeechRecognition();
      this.wakeWordRecognition.continuous = true;
      this.wakeWordRecognition.interimResults = true;
      this.wakeWordRecognition.lang = 'ar-SA';

      this.wakeWordRecognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0].transcript)
          .join('')
          .toLowerCase()
          .trim();

        // Extended wake words with dialectical variations
        const wakeWords = [
          'يا رير', 'يارير', 'يا ريير', 'هاي رير', 'هي رير',
          'rare', 'hey rare', 'hi rare',
          'يالله رير', 'تعال رير', 'اسمع رير'
        ];
        const detected = wakeWords.some(word => transcript.includes(word));

        if (detected && this.onWakeWordDetected) {
          console.log('Wake word detected:', transcript);
          this.onWakeWordDetected();
        }
      };

      this.wakeWordRecognition.onerror = (error) => {
        console.error('Wake word detection error:', error);
        // Auto-restart on error (except for InvalidStateError)
        if (this.wakeWordListening && error.error !== 'aborted') {
          setTimeout(() => {
            if (this.wakeWordListening) {
              try {
                this.wakeWordRecognition.start();
              } catch (e) {
                if (e.name !== 'InvalidStateError') {
                  console.error('Restart error:', e);
                }
              }
            }
          }, 1000);
        }
      };

      this.wakeWordRecognition.onend = () => {
        // Auto-restart if still listening
        if (this.wakeWordListening) {
          setTimeout(() => {
            if (this.wakeWordListening) {
              try {
                this.wakeWordRecognition.start();
              } catch (error) {
                if (error.name !== 'InvalidStateError') {
                  console.error('Restart error:', error);
                }
              }
            }
          }, 100);
        }
      };
    }
  }

  startWakeWordListening(callback) {
    if (!this.wakeWordRecognition) {
      console.error('Wake word recognition not supported');
      return;
    }

    this.wakeWordListening = true;
    this.onWakeWordDetected = callback;

    try {
      this.wakeWordRecognition.start();
      console.log('Wake word listening started');
    } catch (error) {
      if (error.name === 'InvalidStateError') {
        console.log('Wake word recognition already running');
      } else {
        console.error('Error starting wake word detection:', error);
      }
    }
  }

  stopWakeWordListening() {
    if (!this.wakeWordRecognition) return;

    this.wakeWordListening = false;
    this.onWakeWordDetected = null;

    try {
      this.wakeWordRecognition.stop();
      console.log('Wake word listening stopped');
    } catch (error) {
      console.error('Error stopping wake word detection:', error);
    }
  }

  isWakeWordListening() {
    return this.wakeWordListening;
  }

  async startListening(onTranscript, onInterruption) {
    console.log('🎤 ========= STARTING LISTENING ==========');

    if (this.isListening) {
      console.log('⚠️ Already listening, stopping first...');
      this.stopListening();
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    // If RARE is speaking and user starts talking, interrupt immediately
    if (this.isSpeaking && this.interruptionEnabled) {
      console.log('⏹️ User interrupted - stopping speech');
      this.stopSpeaking();
      if (onInterruption) onInterruption();
      await new Promise(resolve => setTimeout(resolve, 300));
    }

    console.log('🎤 Setting isListening = true');
    this.isListening = true;
    this.audioChunks = [];

    try {
      // Request microphone with enhanced settings
      console.log('🎤 Requesting microphone permission...');

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.error('❌ MediaDevices API not available');
        alert('❌ متصفحك لا يدعم الميكروفون!\n\nالحل:\n1. استخدم Chrome أو Edge (أحدث إصدار)\n2. تأكد من أنك على HTTPS\n3. تحقق من صلاحيات المتصفح\n\nYour browser does not support microphone!\nPlease use Chrome or Edge on HTTPS');
        this.isListening = false;
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 48000,
          channelCount: 1
        } 
      });
      console.log('✅ ✅ ✅ Microphone access GRANTED! ✅ ✅ ✅');
      console.log('🎤 Stream active:', stream.active, 'Tracks:', stream.getTracks().length);

      // Start Web Speech API for real-time transcription
      if (!this.speechRecognition) {
        console.error('❌ ❌ ❌ Speech recognition NOT initialized! ❌ ❌ ❌');
        alert('❌ متصفحك لا يدعم التعرف على الصوت!\n\nالحل:\n1. استخدم Chrome أو Edge\n2. تأكد من السماح بالميكروفون\n\nYour browser does not support speech recognition!\nPlease use Chrome or Edge');
        this.isListening = false;
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      
      console.log('🎤 Speech Recognition is READY');
      
      // Reset any previous state
      try {
        this.speechRecognition.stop();
      } catch (e) {
        // Ignore
      }

      await new Promise(resolve => setTimeout(resolve, 200));

      this.speechRecognition.onstart = () => {
        console.log('✅ Speech recognition STARTED!');
      };

      this.speechRecognition.onresult = (event) => {
          const result = event.results[event.results.length - 1];
          const transcript = result[0].transcript;
          const isFinal = result.isFinal;
          const confidence = result[0].confidence;

          console.log('📝 GOT:', transcript, 'Final:', isFinal, 'Confidence:', confidence);

          if (onTranscript && transcript.trim()) {
            onTranscript(transcript, isFinal);
          }

          // إيقاف تلقائي عند الانتهاء من الكلام
          if (isFinal && transcript.trim()) {
            console.log('✅ Final transcript received, stopping in 500ms');
            setTimeout(() => {
              if (this.isListening) {
                console.log('🛑 Auto-stopping after final result');
                this.stopListening();
              }
            }, 500);
        }
      };

      this.speechRecognition.onerror = (error) => {
        console.error('❌ Speech error:', error.error);
        
        if (error.error === 'not-allowed' || error.error === 'service-not-allowed') {
          alert('⚠️ يرجى السماح بالوصول للميكروفون!\n\n1. اضغط على أيقونة القفل 🔒 في شريط العنوان\n2. اسمح بالميكروفون\n3. أعد تحميل الصفحة\n\nPlease allow microphone access!');
        }
        
        if (error.error === 'no-speech') {
          console.log('⚠️ No speech detected');
        }
        
        if (error.error !== 'aborted') {
          this.stopListening();
        }
      };

      this.speechRecognition.onend = () => {
        console.log('🛑 Speech ended');
        this.isListening = false;
      };

      try {
        console.log('🎤 Starting speech recognition...');
        this.speechRecognition.start();
        console.log('✅ Speech recognition ACTIVE!');
      } catch (error) {
        if (error.name === 'InvalidStateError') {
          console.log('⚠️ Already running, restarting...');
          try {
            this.speechRecognition.stop();
            await new Promise(resolve => setTimeout(resolve, 200));
            this.speechRecognition.start();
          } catch (retryError) {
            console.error('❌ Restart failed:', retryError);
          }
        } else {
          console.error('❌ Start failed:', error);
          throw error;
        }
      }

      // Also start audio recording
      this.mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm'
      });

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = async () => {
        console.log('🛑 Recording stopped');
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
        this.audioChunks = [];
        
        stream.getTracks().forEach(track => {
          track.stop();
          console.log('🛑 Track stopped');
        });
      };

      this.mediaRecorder.start(100); // Collect data every 100ms
      console.log('🎙️ Recording ACTIVE!');

      // Start monitoring audio levels
      this.monitorAudioLevel(stream);

    } catch (error) {
      console.error("❌ CRITICAL ERROR:", error);
      if (error.name === 'NotAllowedError') {
        alert('⚠️ تم رفض الوصول للميكروفون!\n\nالحل:\n1. اضغط 🔒 في شريط العنوان\n2. اسمح بالميكروفون\n3. أعد تحميل الصفحة ↻\n\nMicrophone access DENIED!\n\nSolution:\n1. Click 🔒 in address bar\n2. Allow microphone\n3. Reload page ↻');
      } else {
        alert('❌ خطأ: ' + error.message);
      }
      this.isListening = false;
    }
  }

  monitorAudioLevel(stream) {
    this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = this.audioContext.createAnalyser();
    const microphone = this.audioContext.createMediaStreamSource(stream);
    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    microphone.connect(analyser);
    analyser.fftSize = 512;

    const checkLevel = () => {
      if (!this.isListening) return;

      analyser.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
      this.energyLevel = average;

      // If energy is very low, start silence timer
      if (average < 15) {
        this.resetSilenceTimer(() => {
          this.stopListening();
        });
      }

      requestAnimationFrame(checkLevel);
    };

    checkLevel();
  }

  resetSilenceTimer(callback) {
    if (this.silenceTimeout) {
      clearTimeout(this.silenceTimeout);
    }

    this.silenceTimeout = setTimeout(() => {
      callback();
    }, this.silenceThreshold);
  }

  stopListening() {
    if (!this.isListening) return;

    this.isListening = false;

    if (this.speechRecognition) {
      try {
        this.speechRecognition.stop();
      } catch (error) {
        if (error.name !== 'InvalidStateError') {
          console.error('Error stopping speech recognition:', error);
        }
      }
    }

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.stop();
      } catch (error) {
        console.error('Error stopping media recorder:', error);
      }
    }

    if (this.audioContext) {
      try {
        this.audioContext.close();
      } catch (error) {
        console.error('Error closing audio context:', error);
      }
      this.audioContext = null;
    }

    if (this.silenceTimeout) {
      clearTimeout(this.silenceTimeout);
      this.silenceTimeout = null;
    }
  }

  async processAudioBlob(audioBlob, onTranscript) {
    try {
      // Convert blob to base64 for API
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      
      reader.onloadend = async () => {
        const base64Audio = reader.result.split(',')[1];
        
        try {
          // Call Google Speech-to-Text function
          const response = await base44.functions.invoke('googleSpeechToText', {
            audio: base64Audio,
            language: this.speechRecognition?.lang || 'ar-SA'
          });

          if (response.data?.transcript && onTranscript) {
            onTranscript(response.data.transcript, true);
          }
        } catch (error) {
          console.error("Google STT error:", error);
          // Already have Web Speech API fallback
        }
      };
    } catch (error) {
      console.error("Error processing audio:", error);
    }
  }

  async speak(text, language = 'ar', sentiment = null) {
    return new Promise(async (resolve) => {
      if (!text) {
        resolve();
        return;
      }

      // Stop any ongoing speech immediately
      if (this.isSpeaking) {
        this.stopSpeaking();
      }

      // Cancel any queued speech
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }

      this.isSpeaking = true;

      // تطبيق المشاعر على الرد
      if (sentiment && sentiment.primary_emotion) {
        text = SentimentAnalyzer.generateEmpatheticResponse(sentiment, text);
      }

      try {
        // استخدام ElevenLabs للجودة العالية
        const response = await base44.functions.invoke('elevenLabsTTS', {
          text,
          language
        });

        if (response.data?.audio_url) {
          this.currentAudioElement = new Audio(response.data.audio_url);
          
          // إضافة معالجة أفضل للأخطاء
          this.currentAudioElement.onended = () => {
            console.log('✅ Audio playback completed');
            this.isSpeaking = false;
            this.currentAudioElement = null;
            resolve();
          };

          this.currentAudioElement.onerror = (error) => {
            console.error("Audio playback error:", error);
            this.isSpeaking = false;
            this.currentAudioElement = null;
            // تجربة النطق بالمتصفح كبديل
            this.speakWithBrowserTTS(text, language, resolve);
          };

          // محاولة التشغيل مع معالجة الأخطاء
          try {
            await this.currentAudioElement.play();
            console.log('✅ Audio playing...');
          } catch (playError) {
            console.error('Play error:', playError);
            // Fallback فوري
            this.speakWithBrowserTTS(text, language, resolve);
          }
        } else {
          console.log('⚠️ No audio URL, using browser TTS');
          this.speakWithBrowserTTS(text, language, resolve);
        }
      } catch (error) {
        console.error("ElevenLabs TTS error:", error);
        // Fallback to browser TTS
        this.speakWithBrowserTTS(text, language, resolve);
      }
    });
  }

  cleanTextForSpeech(text) {
    if (!text) return '';
    
    let cleaned = text;
    
    // Remove emojis
    cleaned = cleaned.replace(/[\u{1F600}-\u{1F64F}]/gu, '');
    cleaned = cleaned.replace(/[\u{1F300}-\u{1F5FF}]/gu, '');
    cleaned = cleaned.replace(/[\u{1F680}-\u{1F6FF}]/gu, '');
    cleaned = cleaned.replace(/[\u{1F1E0}-\u{1F1FF}]/gu, '');
    cleaned = cleaned.replace(/[\u{2600}-\u{26FF}]/gu, '');
    cleaned = cleaned.replace(/[\u{2700}-\u{27BF}]/gu, '');
    cleaned = cleaned.replace(/[\u{1F900}-\u{1F9FF}]/gu, '');
    cleaned = cleaned.replace(/[\u{1FA00}-\u{1FA6F}]/gu, '');
    
    // Remove special symbols
    cleaned = cleaned.replace(/[•●○◆◇★☆♦♥♠♣✓✔✕✖]/g, '');
    cleaned = cleaned.replace(/[【】「」『』〖〗《》]/g, '');
    cleaned = cleaned.replace(/[…—–]/g, ' ');
    
    // Clean multiple punctuation
    cleaned = cleaned.replace(/\.{2,}/g, '.');
    cleaned = cleaned.replace(/!{2,}/g, '!');
    cleaned = cleaned.replace(/\?{2,}/g, '?');
    
    // Remove markdown symbols
    cleaned = cleaned.replace(/[*_~`#]/g, '');
    
    // Keep only letters, numbers, and basic punctuation
    cleaned = cleaned.replace(/[^\u0600-\u06FFa-zA-Z0-9\s.,!?،؛]/g, '');
    
    // Clean extra spaces
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
    
    return cleaned;
  }

  speakWithBrowserTTS(text, language, resolve) {
    const cleanedText = this.cleanTextForSpeech(text);
    
    if (!cleanedText) {
      console.log('⚠️ No text to speak after cleaning');
      this.isSpeaking = false;
      resolve();
      return;
    }
    
    console.log('🔊 Using browser TTS for:', cleanedText.substring(0, 50));
    
    window.speechSynthesis.cancel();

    setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(cleanedText);
      
      const langMap = {
        'ar': 'ar-SA',
        'en': 'en-US',
        'fr': 'fr-FR',
        'es': 'es-ES',
        'de': 'de-DE',
        'zh': 'zh-CN',
        'hi': 'hi-IN',
        'ur': 'ur-PK',
        'ru': 'ru-RU',
        'tr': 'tr-TR',
        'ja': 'ja-JP',
        'ko': 'ko-KR',
        'pt': 'pt-PT',
        'it': 'it-IT',
        'ml': 'ml-IN'
      };
      
      utterance.lang = langMap[language] || 'ar-SA';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      
      utterance.onstart = () => {
        console.log('✅ Browser TTS started');
        if (window.rareStateCallback) {
          window.rareStateCallback('speaking');
        }
      };

      utterance.onend = () => {
        console.log('✅ Browser TTS completed');
        this.isSpeaking = false;
        if (window.rareStateCallback) {
          window.rareStateCallback('idle');
        }
        resolve();
      };

      utterance.onerror = (error) => {
        console.error("Browser TTS error:", error);
        this.isSpeaking = false;
        if (window.rareStateCallback) {
          window.rareStateCallback('error');
        }
        resolve();
      };

      try {
        window.speechSynthesis.speak(utterance);
        console.log('✅ Browser TTS speaking...');
      } catch (error) {
        console.error('Browser TTS speak error:', error);
        this.isSpeaking = false;
        resolve();
      }
    }, 100);
  }

  stopSpeaking() {
    if (this.currentAudioElement) {
      this.currentAudioElement.pause();
      this.currentAudioElement.currentTime = 0;
      this.currentAudioElement = null;
    }
    
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
    
    this.isSpeaking = false;
    
    if (window.rareStateCallback) {
      window.rareStateCallback('idle');
    }
  }

  isSpeakingNow() {
    return this.isSpeaking || window.speechSynthesis?.speaking;
  }

  toggleInterruption(enabled) {
    this.interruptionEnabled = enabled;
  }

  setLanguage(language) {
    if (this.speechRecognition) {
      const langMap = {
        'ar': 'ar-SA',
        'en': 'en-US',
        'fr': 'fr-FR',
        'es': 'es-ES',
        'de': 'de-DE',
        'zh': 'zh-CN',
        'hi': 'hi-IN',
        'ur': 'ur-PK',
        'ru': 'ru-RU',
        'tr': 'tr-TR',
        'ja': 'ja-JP',
        'ko': 'ko-KR',
        'pt': 'pt-PT',
        'it': 'it-IT',
        'ml': 'ml-IN'
      };
      this.speechRecognition.lang = langMap[language] || 'ar-SA';
      console.log('🌐 Language set to:', this.speechRecognition.lang);
    }
  }

  isCurrentlyListening() {
    return this.isListening;
  }

  isCurrentlySpeaking() {
    return this.isSpeaking;
  }

  getEnergyLevel() {
    return this.energyLevel;
  }

  /**
   * تحليل مشاعر المستخدم من النص والصوت
   */
  async analyzeSentiment(text) {
    const sentiment = await SentimentAnalyzer.analyzeSentiment(text, this.voiceMetrics);
    this.currentSentiment = sentiment;
    return sentiment;
  }

  /**
   * معالجة أمر متعدد الخطوات
   */
  async processMultiStepCommand(command, userEmail, context) {
    return await MultiStepCommandProcessor.processMultiStepCommand(command, userEmail, context);
  }

  /**
   * الحصول على المشاعر الحالية
   */
  getCurrentSentiment() {
    return this.currentSentiment;
  }
}

export default new VoiceToVoiceEngine();