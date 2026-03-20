export default class WakeWordDetector {
  
  static isListening = false;
  static callbacks = [];
  static recognition = null;

  static async initialize() {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      console.error('Speech Recognition not supported');
      return false;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new SpeechRecognition();
    
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = 'ar-SA';

    this.recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(result => result[0].transcript)
        .join('');
      
      this.checkForWakeWord(transcript.toLowerCase());
    };

    this.recognition.onerror = (event) => {
      console.error('Wake word detection error:', event.error);
      if (event.error === 'no-speech') {
        // Restart if no speech detected
        setTimeout(() => {
          if (this.isListening) this.recognition.start();
        }, 1000);
      }
    };

    this.recognition.onend = () => {
      // Auto-restart if still listening
      if (this.isListening) {
        setTimeout(() => this.recognition.start(), 100);
      }
    };

    return true;
  }

  static checkForWakeWord(transcript) {
    const wakeWords = [
      'يا رير',
      'هاي رير',
      'hey rare',
      'hi rare',
      'يا ريري',
      'رير'
    ];

    const detected = wakeWords.some(word => transcript.includes(word));
    
    if (detected) {
      this.triggerCallbacks();
    }
  }

  static async start() {
    if (this.isListening) return;

    const initialized = await this.initialize();
    if (!initialized) return;

    this.isListening = true;
    
    try {
      this.recognition.start();
      console.log('Wake word detection started');
    } catch (error) {
      console.error('Failed to start wake word detection:', error);
    }
  }

  static stop() {
    this.isListening = false;
    if (this.recognition) {
      this.recognition.stop();
    }
  }

  static onWakeWordDetected(callback) {
    this.callbacks.push(callback);
  }

  static triggerCallbacks() {
    console.log('Wake word detected!');
    this.callbacks.forEach(callback => {
      try {
        callback();
      } catch (error) {
        console.error('Wake word callback error:', error);
      }
    });
  }

  static removeCallback(callback) {
    this.callbacks = this.callbacks.filter(cb => cb !== callback);
  }
}