import React, { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";
import { Bot, Send, Loader2, Sparkles, Mic, Volume2, Globe } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function RealtimeGPT4Assistant({ 
  companyId, 
  context = {},
  supportedLanguages = ['ar', 'en', 'ml', 'hi', 'ur']
}) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('ar');
  const [streamingMessage, setStreamingMessage] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setMessages([{
      role: 'assistant',
      content: getWelcomeMessage(selectedLanguage),
      timestamp: new Date()
    }]);
  }, [selectedLanguage]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingMessage]);

  const getWelcomeMessage = (lang) => {
    const welcomes = {
      ar: 'مرحباً! أنا مساعد ZIEN الذكي المدعوم بـ GPT-4o. يمكنني مساعدتك في إدارة الموارد البشرية، السياسات، التحليلات، وأكثر. كيف يمكنني مساعدتك؟',
      en: 'Hello! I am ZIEN Smart Assistant powered by GPT-4o. I can help you with HR management, policies, analytics, and more. How can I help you?',
      ml: 'ഹലോ! ഞാൻ GPT-4o ആണ് പവർ ചെയ്യുന്ന ZIEN സ്മാർട്ട് അസിസ്റ്റന്റ്. HR മാനേജ്മെന്റ്, നയങ്ങൾ, വിശകലനം എന്നിവയിൽ ഞാൻ സഹായിക്കാം. എങ്ങനെ സഹായിക്കാം?',
      hi: 'नमस्ते! मैं GPT-4o द्वारा संचालित ZIEN स्मार्ट असिस्टेंट हूं। मैं HR प्रबंधन, नीतियों, विश्लेषण में मदद कर सकता हूं। मैं आपकी कैसे मदद कर सकता हूं?',
      ur: 'ہیلو! میں GPT-4o سے چلنے والا ZIEN سمارٹ اسسٹنٹ ہوں۔ میں HR مینجمنٹ، پالیسیوں، تجزیات میں مدد کر سکتا ہوں۔ میں آپ کی کیسے مدد کر سکتا ہوں؟'
    };
    return welcomes[lang] || welcomes['ar'];
  };

  const handleVoiceInput = async () => {
    if (!('webkitSpeechRecognition' in window)) {
      toast.error('المتصفح لا يدعم التعرف على الصوت');
      return;
    }

    const recognition = new webkitSpeechRecognition();
    recognition.lang = selectedLanguage === 'ar' ? 'ar-SA' : 
                       selectedLanguage === 'ml' ? 'ml-IN' :
                       selectedLanguage === 'hi' ? 'hi-IN' :
                       selectedLanguage === 'ur' ? 'ur-PK' : 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    setIsListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
      toast.error('فشل التعرف على الصوت');
    };

    recognition.start();
  };

  const speakResponse = async (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = selectedLanguage === 'ar' ? 'ar-SA' : 
                       selectedLanguage === 'ml' ? 'ml-IN' :
                       selectedLanguage === 'hi' ? 'hi-IN' :
                       selectedLanguage === 'ur' ? 'ur-PK' : 'en-US';
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    const userInput = input;
    setInput("");
    setLoading(true);
    setStreamingMessage("");

    try {
      // Build comprehensive context
      let contextPrompt = `أنت مساعد ذكي متقدم من ZIEN مدعوم بـ GPT-4o.

اللغة المفضلة: ${selectedLanguage === 'ar' ? 'العربية' : 
                    selectedLanguage === 'ml' ? 'Malayalam' :
                    selectedLanguage === 'hi' ? 'Hindi' :
                    selectedLanguage === 'ur' ? 'Urdu' : 'English'}

معلومات السياق:
${JSON.stringify(context, null, 2)}

قدم إجابات:
1. دقيقة ومفصلة
2. بناءً على البيانات الحقيقية إن وُجدت
3. مهنية وعملية
4. باللغة المطلوبة

السؤال: ${userInput}`;

      // Use GPT-4o with streaming simulation
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: contextPrompt,
        add_context_from_internet: userInput.includes('آخر') || userInput.includes('latest') || userInput.includes('current')
      });

      // Simulate streaming effect
      const words = response.split(' ');
      let currentText = '';
      
      for (let i = 0; i < words.length; i++) {
        currentText += words[i] + ' ';
        setStreamingMessage(currentText);
        await new Promise(resolve => setTimeout(resolve, 30));
      }

      const assistantMessage = {
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        model: 'gpt-4o'
      };

      setMessages(prev => [...prev, assistantMessage]);
      setStreamingMessage("");
      
      // Auto-speak response if enabled
      if (selectedLanguage !== 'en') {
        speakResponse(response);
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('حدث خطأ في المعالجة');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-2 border-purple-200">
      <CardHeader className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-6 h-6" />
            RARE AI Assistant (GPT-4o Real-time)
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge className="bg-white/20 text-white">
              <Globe className="w-3 h-3 ml-1" />
              {selectedLanguage === 'ar' ? 'عربي' : 
               selectedLanguage === 'ml' ? 'മലയാളം' :
               selectedLanguage === 'hi' ? 'हिन्दी' :
               selectedLanguage === 'ur' ? 'اردو' : 'English'}
            </Badge>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="bg-white/20 text-white border-white/30 rounded px-2 py-1 text-xs"
            >
              <option value="ar">العربية</option>
              <option value="en">English</option>
              <option value="ml">മലയാളം</option>
              <option value="hi">हिन्दी</option>
              <option value="ur">اردو</option>
            </select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {/* Messages */}
        <div className="h-[500px] overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-white">
          <AnimatePresence>
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] rounded-2xl p-4 ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg' 
                    : 'bg-white border-2 border-purple-200 shadow-md'
                }`}>
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  
                  {msg.model && (
                    <Badge className="mt-2 bg-purple-100 text-purple-700 text-xs">
                      ⚡ {msg.model}
                    </Badge>
                  )}
                  
                  <p className={`text-xs mt-2 ${msg.role === 'user' ? 'text-purple-100' : 'text-gray-500'}`}>
                    {msg.timestamp.toLocaleTimeString(selectedLanguage === 'ar' ? 'ar-SA' : 'en-US', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </p>
                </div>
              </motion.div>
            ))}
            
            {/* Streaming Message */}
            {streamingMessage && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="max-w-[85%] bg-white border-2 border-purple-200 rounded-2xl p-4 shadow-md">
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{streamingMessage}</p>
                  <span className="inline-block w-2 h-4 bg-purple-600 animate-pulse ml-1"></span>
                </div>
              </motion.div>
            )}
            
            {loading && !streamingMessage && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="bg-white border-2 border-purple-200 rounded-2xl p-4">
                  <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t bg-white">
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={handleVoiceInput}
              disabled={isListening || loading}
              className={isListening ? 'bg-red-50 border-red-300' : ''}
            >
              {isListening ? (
                <Volume2 className="w-4 h-4 text-red-600 animate-pulse" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </Button>
            
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={
                selectedLanguage === 'ar' ? 'اسأل أي سؤال...' :
                selectedLanguage === 'ml' ? 'എന്തെങ്കിലും ചോദിക്കുക...' :
                selectedLanguage === 'hi' ? 'कुछ भी पूछें...' :
                selectedLanguage === 'ur' ? 'کچھ بھی پوچھیں...' :
                'Ask anything...'
              }
              className="flex-1"
              disabled={loading}
            />
            
            <Button 
              onClick={handleSendMessage} 
              disabled={loading || !input.trim()}
              className="bg-gradient-to-r from-purple-600 to-indigo-600"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-2 mt-2">
            <Badge className="bg-purple-100 text-purple-700 text-xs">
              ⚡ GPT-4o Real-time
            </Badge>
            <Badge className="bg-blue-100 text-blue-700 text-xs">
              🌍 Multi-language
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}