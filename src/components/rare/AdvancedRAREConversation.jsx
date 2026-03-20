import React, { useState, useEffect, useRef } from 'react';
import { Send, FileText, Loader2, Brain, Paperclip, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import DocumentQueryEngine from './DocumentQueryEngine';
import EnhancedRAREBrain from './EnhancedRAREBrain';
import ConversationMemory from './ConversationMemory';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function AdvancedRAREConversation({ userEmail, language = 'ar' }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [attachedDocument, setAttachedDocument] = useState(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadConversationHistory();
  }, [userEmail]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversationHistory = async () => {
    try {
      await ConversationMemory.loadMemory(userEmail);
      const history = ConversationMemory.getConversationContext(20);
      
      const formattedHistory = history.workingContext.map(msg => ({
        role: msg.role,
        content: msg.content,
        timestamp: msg.metadata?.timestamp || new Date(),
        confidence: msg.metadata?.confidence
      }));

      setMessages(formattedHistory);
    } catch (error) {
      console.error('Load history error:', error);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingDoc(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      setAttachedDocument({
        url: file_url,
        name: file.name,
        type: detectDocumentType(file.name)
      });

      toast.success('تم رفع المستند');
    } catch (error) {
      toast.error('خطأ في رفع المستند');
    } finally {
      setUploadingDoc(false);
    }
  };

  const detectDocumentType = (filename) => {
    const lower = filename.toLowerCase();
    if (lower.includes('عقد') || lower.includes('contract')) return 'contract';
    if (lower.includes('تقرير') || lower.includes('report')) return 'report';
    if (lower.includes('فاتورة') || lower.includes('invoice')) return 'invoice';
    return 'general';
  };

  const handleSendMessage = async () => {
    if (!input.trim() && !attachedDocument) return;

    const userMessage = {
      role: 'user',
      content: input,
      timestamp: new Date(),
      attachedDocument: attachedDocument ? { ...attachedDocument } : null
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      let response;

      // إذا كان هناك مستند مرفق، استخدم DocumentQueryEngine
      if (attachedDocument) {
        console.log('📄 Processing document query...');
        
        response = await DocumentQueryEngine.queryDocument(
          attachedDocument.url,
          input,
          attachedDocument.type,
          language
        );

        const aiMessage = {
          role: 'assistant',
          content: response.answer,
          timestamp: new Date(),
          confidence: response.confidence,
          source: response.source,
          relatedData: response.relatedData,
          suggestions: response.suggestions,
          documentBased: true
        };

        setMessages(prev => [...prev, aiMessage]);
        
        // مسح المستند المرفق بعد المعالجة
        setAttachedDocument(null);

      } else {
        // معالجة عادية مع RARE Brain
        console.log('🧠 Processing with RARE Brain...');
        
        const result = await EnhancedRAREBrain.processMessage(input, userEmail, {
          language,
          needsInternet: true
        });

        const aiMessage = {
          role: 'assistant',
          content: result.response?.text || result.response,
          timestamp: new Date(),
          confidence: result.confidence,
          intent: result.intent,
          suggestions: result.suggestions,
          memoryStats: result.memoryStats
        };

        setMessages(prev => [...prev, aiMessage]);
      }

    } catch (error) {
      console.error('Send message error:', error);
      toast.error('خطأ في المعالجة');
      
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'عذراً، حدث خطأ في معالجة رسالتك. حاول مرة أخرى',
        timestamp: new Date(),
        isError: true
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-gradient-to-br from-gray-900 to-black rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Brain className="w-6 h-6 text-white" />
          <div>
            <h3 className="font-bold text-white">RARE AI - محادثة متقدمة</h3>
            <p className="text-xs text-white/80">
              {ConversationMemory.getMemoryStats().totalMessages} رسالة في الذاكرة
            </p>
          </div>
        </div>
        {attachedDocument && (
          <Badge className="bg-blue-500 text-white">
            📄 {attachedDocument.name}
          </Badge>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl p-4 ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white'
                    : msg.isError
                    ? 'bg-red-900/50 text-red-200 border border-red-500'
                    : 'bg-gray-800 text-white border border-gray-700'
                }`}
              >
                <p className="text-sm leading-relaxed">{msg.content}</p>
                
                {msg.attachedDocument && (
                  <div className="mt-2 flex items-center gap-2 text-xs bg-white/10 rounded-lg p-2">
                    <FileText className="w-4 h-4" />
                    <span>{msg.attachedDocument.name}</span>
                  </div>
                )}

                {msg.confidence && (
                  <div className="mt-2 text-xs opacity-70">
                    ثقة: {(msg.confidence * 100).toFixed(0)}%
                  </div>
                )}

                {msg.source && (
                  <div className="mt-2 text-xs bg-white/10 rounded p-2">
                    📌 المصدر: {msg.source}
                  </div>
                )}

                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="mt-3 space-y-1">
                    <p className="text-xs opacity-70">أسئلة مقترحة:</p>
                    {msg.suggestions.map((sug, i) => (
                      <button
                        key={i}
                        onClick={() => setInput(sug)}
                        className="block w-full text-right text-xs bg-white/10 hover:bg-white/20 rounded p-2 transition-all"
                      >
                        💡 {sug}
                      </button>
                    ))}
                  </div>
                )}

                {msg.relatedData && Object.keys(msg.relatedData).length > 0 && (
                  <div className="mt-3 bg-white/10 rounded-lg p-2">
                    <p className="text-xs font-bold mb-2">📊 بيانات إضافية:</p>
                    <pre className="text-xs overflow-auto max-h-32">
                      {JSON.stringify(msg.relatedData, null, 2)}
                    </pre>
                  </div>
                )}

                <p className="text-xs opacity-50 mt-2">
                  {new Date(msg.timestamp).toLocaleTimeString('ar-SA')}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-gray-800 rounded-2xl p-4 flex items-center gap-3">
              <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />
              <span className="text-white text-sm">RARE يفكر...</span>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Attached Document Preview */}
      {attachedDocument && (
        <div className="px-4 pb-2">
          <div className="bg-blue-900/50 border border-blue-500 rounded-lg p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-400" />
              <div>
                <p className="text-white text-sm font-bold">{attachedDocument.name}</p>
                <p className="text-blue-300 text-xs">نوع: {attachedDocument.type}</p>
              </div>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setAttachedDocument(null)}
              className="text-red-400 hover:bg-red-900/30"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 bg-gray-800/50 border-t border-gray-700">
        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.txt"
            onChange={handleFileUpload}
            className="hidden"
          />
          
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadingDoc}
            variant="outline"
            size="icon"
            className="border-gray-600 hover:bg-gray-700"
          >
            {uploadingDoc ? (
              <Loader2 className="w-5 h-5 animate-spin text-white" />
            ) : (
              <Paperclip className="w-5 h-5 text-white" />
            )}
          </Button>

          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !loading && handleSendMessage()}
            placeholder={
              attachedDocument
                ? 'اسأل عن المستند...'
                : 'اكتب سؤالك أو ارفع مستند...'
            }
            className="flex-1 bg-gray-700 border-gray-600 text-white placeholder-gray-400"
            disabled={loading}
          />

          <Button
            onClick={handleSendMessage}
            disabled={loading || (!input.trim() && !attachedDocument)}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </div>

        <div className="mt-2 text-xs text-gray-400 text-center">
          💡 جرب: "حلل العقد"، "ما المخاطر؟"، "اشرح البند الثالث"
        </div>
      </div>
    </div>
  );
}