import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Brain, X, Send, Loader2, Mic, MessageSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import MobileVoiceController from "../voice/MobileVoiceController";

export default function MobileRAREButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentLanguage] = useState(() => localStorage.getItem('language') || 'ar');
  const [mode, setMode] = useState('chat'); // 'chat' or 'voice'
  const [voiceActive, setVoiceActive] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input;
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput("");
    setLoading(true);

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: currentLanguage === 'ar'
          ? `أنت RARE - مساعد ذكي في منصة ZIEN. أجب بشكل مختصر ومفيد باللغة العربية أو اللهجة المحلية.

السؤال: ${userMessage}

RARE:`
          : `You are RARE - Smart assistant in ZIEN Platform. Answer concisely and helpfully in English.

Question: ${userMessage}

RARE:`,
        add_context_from_internet: false
      });

      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (error) {
      toast.error(currentLanguage === 'ar' ? 'حدث خطأ' : 'Error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Toggle RARE Button - Mobile Only */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            onClick={() => setIsOpen(true)}
            className="lg:hidden fixed bottom-24 left-4 z-40 w-14 h-14 rounded-full shadow-2xl border-2 border-cyan-400"
            whileTap={{ scale: 0.9 }}
            style={{
              backgroundImage: 'url(https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6915e18c2e5fc6059e036114/48ece0a9e_openart-image_crw6aly2_1766918352642_raw.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundColor: '#0d2847'
            }}
            aria-label="Open RARE"
          />
        )}
      </AnimatePresence>

      {/* RARE Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="lg:hidden fixed inset-x-4 bottom-24 z-50 h-[500px]"
          >
            <Card className="h-full shadow-2xl border-2 border-purple-400 dark:bg-gray-900 3d-mode:floating-effect">
              <CardHeader className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Brain className="w-5 h-5" />
                    <CardTitle className="text-base">RARE AI</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setMode(mode === 'chat' ? 'voice' : 'chat')}
                      className="text-white hover:bg-white/20 h-7 w-7 p-0"
                    >
                      {mode === 'chat' ? <Mic className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsOpen(false)}
                      className="text-white hover:bg-white/20 h-7 w-7 p-0"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-0 flex flex-col h-[calc(100%-60px)]">
                {mode === 'chat' ? (
                  <>
                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900">
                      {messages.length === 0 && (
                        <div className="text-center py-8">
                          <Brain className="w-12 h-12 text-purple-500 mx-auto mb-2" />
                          <p className="text-sm text-gray-600 dark:text-white">
                            {currentLanguage === 'ar' ? 'مرحباً! كيف يمكنني مساعدتك؟' : 'Hello! How can I help you?'}
                          </p>
                        </div>
                      )}
                      
                      {messages.map((msg, i) => (
                        <div
                          key={i}
                          className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl px-3 py-2 ${
                              msg.role === 'user'
                                ? 'bg-purple-600 text-white'
                                : 'bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white'
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                          </div>
                        </div>
                      ))}

                      {loading && (
                        <div className="flex justify-start">
                          <div className="bg-white dark:bg-gray-800 border-2 border-gray-200 rounded-2xl px-4 py-3">
                            <Loader2 className="w-5 h-5 text-purple-600 animate-spin" />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Input */}
                    <div className="p-3 border-t dark:border-gray-700 bg-white dark:bg-gray-900">
                      <div className="flex gap-2">
                        <Input
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                          placeholder={currentLanguage === 'ar' ? 'اكتب رسالتك...' : 'Type your message...'}
                          disabled={loading}
                          className="flex-1 dark:bg-gray-800 dark:text-white"
                        />
                        <Button
                          onClick={handleSend}
                          disabled={loading || !input.trim()}
                          className="bg-purple-600 hover:bg-purple-700"
                          size="icon"
                        >
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center bg-gradient-to-b from-purple-50 to-white dark:from-gray-800 dark:to-gray-900">
                    <MobileVoiceController 
                      isActive={true}
                      onActiveChange={(active) => {
                        if (!active) setMode('chat');
                      }}
                      onMessage={(msg) => {
                        setMessages(prev => [...prev, { role: 'user', content: msg }]);
                      }}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}