import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Brain, Send, Loader2, Sparkles, Zap, TrendingUp, BarChart3 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import RAREAnalyticsDashboard from "./RAREAnalyticsDashboard";
import RAREActionExecutor from "./RAREActionExecutor";
import { toast } from "sonner";

export default function RARECommandCenter({ initialQuery = "" }) {
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [conversationHistory, setConversationHistory] = useState([]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    
    // Add user message to history
    const userMessage = { role: 'user', content: query, timestamp: new Date() };
    setConversationHistory(prev => [...prev, userMessage]);

    try {
      // Import and use EnhancedRAREChat
      const { default: EnhancedRAREChat } = await import("./EnhancedRAREChat");
      const result = await EnhancedRAREChat.process(query, {
        conversationHistory,
        timestamp: new Date().toISOString()
      });

      // Add AI response to history
      const aiMessage = { role: 'assistant', content: result, timestamp: new Date() };
      setConversationHistory(prev => [...prev, aiMessage]);

      setResponse(result);

      // Execute actions if needed
      if (result.action && ['create_record', 'update_record'].includes(result.action)) {
        const actionResult = await RAREActionExecutor.executeAction({
          action: result.action,
          entity_type: result.entityType,
          parameters: result.data || result.parameters
        });

        if (actionResult.success) {
          toast.success(actionResult.message);
        } else {
          toast.error(actionResult.message);
        }
      }

      // Navigate if needed
      if (result.action === 'navigate' && result.page) {
        setTimeout(() => {
          window.location.href = `/` + result.page;
        }, 1000);
      }

      setQuery('');
    } catch (error) {
      console.error('RARE processing error:', error);
      toast.error('حدث خطأ في معالجة الطلب');
      
      const errorMessage = { 
        role: 'assistant', 
        content: { message: 'عذراً، حدث خطأ في معالجة طلبك. حاول مرة أخرى.' },
        timestamp: new Date() 
      };
      setConversationHistory(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { label: '📊 تقرير مالي شامل', query: 'أنشئ تقرير مالي شامل' },
    { label: '📈 حساب KPIs', query: 'احسب مؤشرات الأداء الرئيسية' },
    { label: '🔮 تنبؤ الإيرادات', query: 'تنبؤ بالإيرادات للشهر القادم' },
    { label: '📋 فواتير متأخرة', query: 'اعرض الفواتير المتأخرة' },
    { label: '✏️ مهمة جديدة', query: 'أنشئ مهمة جديدة' },
    { label: '🔍 تحليل العقود', query: 'حلل أداء العقود' }
  ];

  return (
    <div className="space-y-6">
      {/* Command Input */}
      <Card className="bg-gradient-to-br from-blue-50 via-cyan-50 to-white border-2 border-[#00B4D8] shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-lg flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-2xl font-bold bg-gradient-to-r from-[#00B4D8] to-[#0077B6] bg-clip-text text-transparent">
                RARE Command Center
              </span>
              <p className="text-sm text-gray-600 font-normal">اسأل أي شيء أو اطلب أي إجراء</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="مثال: أنشئ تقرير مالي شامل لآخر 3 أشهر مع التنبؤات..."
                className="min-h-[100px] pr-4 text-base resize-none"
                disabled={loading}
              />
            </div>

            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={loading || !query.trim()}
                className="flex-1 bg-gradient-to-r from-[#00B4D8] to-[#0077B6] h-12 text-lg font-bold"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                    جاري المعالجة...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 ml-2" />
                    تنفيذ الأمر
                  </>
                )}
              </Button>
            </div>
          </form>

          {/* Quick Actions */}
          <div className="mt-4">
            <p className="text-sm font-semibold text-gray-700 mb-2">إجراءات سريعة:</p>
            <div className="flex flex-wrap gap-2">
              {quickActions.map((action, i) => (
                <Button
                  key={i}
                  variant="outline"
                  size="sm"
                  onClick={() => setQuery(action.query)}
                  className="text-xs hover:bg-blue-50 hover:border-[#00B4D8]"
                  disabled={loading}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Response Display */}
      <AnimatePresence>
        {response && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {/* Message Response */}
            {response.message && (
              <Card className="bg-white border-[#00B4D8] shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-full flex items-center justify-center flex-shrink-0">
                      <Brain className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-lg font-semibold text-gray-900 mb-2">RARE AI</p>
                      <p className="text-gray-700">{response.message}</p>
                      
                      {response.suggestions && response.suggestions.length > 0 && (
                        <div className="mt-4">
                          <p className="text-sm font-semibold text-gray-600 mb-2">اقتراحات:</p>
                          <div className="flex flex-wrap gap-2">
                            {response.suggestions.map((sug, i) => (
                              <Badge 
                                key={i} 
                                className="bg-blue-100 text-blue-700 cursor-pointer hover:bg-blue-200"
                                onClick={() => setQuery(sug)}
                              >
                                {sug}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Analytics Dashboard */}
            {(response.data || response.intent === 'kpi_calculation' || response.intent === 'financial_report' || response.intent === 'prediction') && (
              <RAREAnalyticsDashboard
                analysisData={response.intent === 'data_analysis' ? response.data : null}
                reportData={response.intent === 'financial_report' ? response.data : null}
                kpisData={response.intent === 'kpi_calculation' ? response.data : null}
                predictionsData={response.intent === 'prediction' ? response.data : null}
              />
            )}

            {/* Query Results */}
            {response.intent === 'query_result' && response.data && (
              <Card>
                <CardHeader>
                  <CardTitle>نتائج البحث ({response.count || 0})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {response.data.slice(0, 10).map((item, i) => (
                      <div key={i} className="p-3 bg-gray-50 rounded-lg">
                        <p className="font-semibold">{item.title || item.name || item.invoice_number || item.contract_number}</p>
                        <p className="text-sm text-gray-600">{item.description || item.client_name || ''}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Conversation History */}
      {conversationHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">سجل المحادثة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {conversationHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-lg ${
                    msg.role === 'user' 
                      ? 'bg-[#00B4D8] text-white' 
                      : 'bg-gray-100 text-gray-900'
                  }`}>
                    <p className="text-sm">{msg.role === 'user' ? msg.content : msg.content.message}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {new Date(msg.timestamp).toLocaleTimeString('ar-SA')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}