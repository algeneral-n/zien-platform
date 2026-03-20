import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, MessageSquare, Database, Sparkles, Trash2, Edit,
  Clock, TrendingUp, Calendar, Cloud, Music, Mail, Users,
  CheckCircle, X, Settings, Eye, EyeOff, RefreshCw
} from "lucide-react";
import ConversationMemory from "./ConversationMemory";
import SmartIntegrationsManager from "./SmartIntegrationsManager";

export default function RAREConversationInterface({ userEmail, language = 'ar', onClose }) {
  const [activeTab, setActiveTab] = useState('conversation');
  const [memoryStats, setMemoryStats] = useState(null);
  const [conversationContext, setConversationContext] = useState(null);
  const [enabledIntegrations, setEnabledIntegrations] = useState([]);
  const [showMemoryDetails, setShowMemoryDetails] = useState(false);
  const [editingMemory, setEditingMemory] = useState(null);

  useEffect(() => {
    loadConversationData();
  }, [userEmail]);

  const loadConversationData = async () => {
    try {
      await ConversationMemory.loadMemory(userEmail);
      const stats = ConversationMemory.getMemoryStats();
      const context = ConversationMemory.getConversationContext(20);
      const integrations = await SmartIntegrationsManager.loadEnabledIntegrations(userEmail);

      setMemoryStats(stats);
      setConversationContext(context);
      setEnabledIntegrations(integrations);
    } catch (error) {
      console.error('Load conversation data error:', error);
    }
  };

  const handleDeleteMessage = async (index) => {
    try {
      ConversationMemory.shortTermMemory.splice(index, 1);
      await ConversationMemory.persistMemory(userEmail);
      loadConversationData();
    } catch (error) {
      console.error('Delete message error:', error);
    }
  };

  const handleClearMemory = async (memoryType) => {
    if (!confirm(language === 'ar' ? 'هل أنت متأكد من مسح الذاكرة؟' : 'Clear memory?')) {
      return;
    }

    try {
      if (memoryType === 'short') {
        ConversationMemory.shortTermMemory = [];
      } else if (memoryType === 'long') {
        ConversationMemory.longTermMemory = {};
      } else if (memoryType === 'all') {
        ConversationMemory.clearAll();
      }

      await ConversationMemory.persistMemory(userEmail);
      loadConversationData();
    } catch (error) {
      console.error('Clear memory error:', error);
    }
  };

  const integrationIcons = {
    weather: Cloud,
    calendar: Calendar,
    music: Music,
    email: Mail,
    crm: Users,
    traffic: TrendingUp,
    tasks: CheckCircle
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-4 md:inset-10 z-50 flex items-center justify-center"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>
      
      <Card className="relative w-full max-w-4xl max-h-[90vh] bg-gradient-to-br from-gray-900 to-gray-800 border-purple-500/30 shadow-2xl">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Brain className="w-8 h-8 text-purple-400" />
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {language === 'ar' ? 'واجهة RARE الذكية' : 'RARE Smart Interface'}
                </h2>
                <p className="text-sm text-gray-400">
                  {language === 'ar' ? 'السياق، الذاكرة، والتكاملات' : 'Context, Memory & Integrations'}
                </p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5 text-white" />
            </Button>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid grid-cols-4 bg-gray-800 mb-4">
              <TabsTrigger value="conversation" className="text-xs">
                <MessageSquare className="w-4 h-4 ml-1" />
                {language === 'ar' ? 'المحادثة' : 'Chat'}
              </TabsTrigger>
              <TabsTrigger value="memory" className="text-xs">
                <Database className="w-4 h-4 ml-1" />
                {language === 'ar' ? 'الذاكرة' : 'Memory'}
              </TabsTrigger>
              <TabsTrigger value="integrations" className="text-xs">
                <Sparkles className="w-4 h-4 ml-1" />
                {language === 'ar' ? 'التكاملات' : 'Integrations'}
              </TabsTrigger>
              <TabsTrigger value="stats" className="text-xs">
                <TrendingUp className="w-4 h-4 ml-1" />
                {language === 'ar' ? 'الإحصائيات' : 'Stats'}
              </TabsTrigger>
            </TabsList>

            {/* محادثة */}
            <TabsContent value="conversation" className="mt-0">
              <ScrollArea className="h-[60vh] bg-gray-800/50 rounded-lg p-4">
                {conversationContext?.recentMessages?.length > 0 ? (
                  <div className="space-y-3">
                    {conversationContext.recentMessages.map((msg, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: msg.role === 'user' ? -20 : 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-[80%] relative group`}>
                          <div className={`p-3 rounded-lg ${
                            msg.role === 'user' 
                              ? 'bg-purple-600 text-white' 
                              : 'bg-gray-700 text-gray-100'
                          }`}>
                            <p className="text-sm">{msg.content}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <span className="text-xs opacity-70">
                                {new Date(msg.timestamp).toLocaleTimeString()}
                              </span>
                              {msg.metadata?.importance > 7 && (
                                <Badge className="bg-yellow-500 text-black text-xs">
                                  {language === 'ar' ? 'مهم' : 'Important'}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteMessage(i)}
                            className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 bg-red-500 hover:bg-red-600 rounded-full w-6 h-6 p-0"
                          >
                            <Trash2 className="w-3 h-3 text-white" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-400">
                    <MessageSquare className="w-16 h-16 mx-auto mb-3 opacity-30" />
                    <p>{language === 'ar' ? 'لا توجد محادثات بعد' : 'No conversations yet'}</p>
                  </div>
                )}
              </ScrollArea>
            </TabsContent>

            {/* الذاكرة */}
            <TabsContent value="memory" className="mt-0">
              <ScrollArea className="h-[60vh]">
                <div className="space-y-4">
                  {/* ذاكرة قصيرة المدى */}
                  <Card className="bg-gray-800/50 border-cyan-500/30">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          {language === 'ar' ? 'ذاكرة قصيرة المدى' : 'Short-term Memory'}
                        </h3>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleClearMemory('short')}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                      <p className="text-white text-xs mb-2">
                        {conversationContext?.recentMessages?.length || 0} {language === 'ar' ? 'رسالة' : 'messages'}
                      </p>
                      <div className="space-y-2">
                        {conversationContext?.recentMessages?.slice(-5).map((msg, i) => (
                          <div key={i} className="bg-gray-700/50 p-2 rounded text-xs text-gray-300">
                            <span className="font-bold text-purple-400">{msg.role}:</span> {msg.content.slice(0, 50)}...
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* ذاكرة طويلة المدى */}
                  <Card className="bg-gray-800/50 border-purple-500/30">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-bold text-purple-400 flex items-center gap-2">
                          <Database className="w-4 h-4" />
                          {language === 'ar' ? 'ذاكرة طويلة المدى' : 'Long-term Memory'}
                        </h3>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setShowMemoryDetails(!showMemoryDetails)}
                        >
                          {showMemoryDetails ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </Button>
                      </div>
                      
                      {showMemoryDetails && (
                        <div className="space-y-3 text-xs">
                          {conversationContext?.longTermContext?.topics?.length > 0 && (
                            <div>
                              <p className="text-purple-300 font-bold mb-1">
                                {language === 'ar' ? 'المواضيع:' : 'Topics:'}
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {conversationContext.longTermContext.topics.slice(-10).map((topic, i) => (
                                  <Badge key={i} className="bg-purple-600 text-white text-xs">
                                    {topic}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {conversationContext?.longTermContext?.decisions?.length > 0 && (
                            <div>
                              <p className="text-green-300 font-bold mb-1">
                                {language === 'ar' ? 'القرارات:' : 'Decisions:'}
                              </p>
                              {conversationContext.longTermContext.decisions.slice(-5).map((dec, i) => (
                                <p key={i} className="text-gray-300 text-xs">• {dec}</p>
                              ))}
                            </div>
                          )}

                          {conversationContext?.longTermContext?.facts?.length > 0 && (
                            <div>
                              <p className="text-blue-300 font-bold mb-1">
                                {language === 'ar' ? 'الحقائق:' : 'Facts:'}
                              </p>
                              {conversationContext.longTermContext.facts.slice(-5).map((fact, i) => (
                                <p key={i} className="text-gray-300 text-xs">• {fact}</p>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleClearMemory('long')}
                        className="w-full mt-3 border-red-500/30 text-red-400 hover:bg-red-500/20"
                      >
                        <Trash2 className="w-3 h-3 ml-1" />
                        {language === 'ar' ? 'مسح الذاكرة الطويلة' : 'Clear Long-term'}
                      </Button>
                    </CardContent>
                  </Card>

                  {/* الأحداث المهمة */}
                  {conversationContext?.importantEvents?.length > 0 && (
                    <Card className="bg-gray-800/50 border-yellow-500/30">
                      <CardContent className="p-4">
                        <h3 className="text-sm font-bold text-yellow-400 mb-3 flex items-center gap-2">
                          <Sparkles className="w-4 h-4" />
                          {language === 'ar' ? 'أحداث مهمة' : 'Important Events'}
                        </h3>
                        <div className="space-y-2">
                          {conversationContext.importantEvents.map((event, i) => (
                            <div key={i} className="bg-gray-700/50 p-2 rounded text-xs text-gray-300">
                              <p>{event.content}</p>
                              <span className="text-yellow-400">
                                {new Date(event.timestamp).toLocaleString()}
                              </span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            {/* التكاملات */}
            <TabsContent value="integrations" className="mt-0">
              <ScrollArea className="h-[60vh]">
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    {['weather', 'calendar', 'music', 'email', 'crm', 'traffic', 'tasks'].map(integration => {
                      const Icon = integrationIcons[integration];
                      const isEnabled = enabledIntegrations.includes(integration);

                      return (
                        <Card 
                          key={integration}
                          className={`${isEnabled ? 'bg-gradient-to-br from-green-900/50 to-emerald-900/50 border-green-500/30' : 'bg-gray-800/50 border-gray-700'}`}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-2">
                              {Icon && <Icon className={`w-5 h-5 ${isEnabled ? 'text-green-400' : 'text-gray-400'}`} />}
                              {isEnabled && <CheckCircle className="w-4 h-4 text-green-400" />}
                            </div>
                            <h4 className="text-sm font-bold text-white capitalize mb-1">
                              {integration}
                            </h4>
                            <p className="text-xs text-gray-400">
                              {isEnabled 
                                ? (language === 'ar' ? 'مفعّل' : 'Enabled')
                                : (language === 'ar' ? 'غير مفعّل' : 'Disabled')}
                            </p>
                            <Button
                              size="sm"
                              className={`w-full mt-2 ${isEnabled ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
                              onClick={async () => {
                                if (isEnabled) {
                                  await SmartIntegrationsManager.disableIntegration(integration, userEmail);
                                  setEnabledIntegrations(prev => prev.filter(i => i !== integration));
                                } else {
                                  await SmartIntegrationsManager.enableIntegration(integration, userEmail);
                                  setEnabledIntegrations(prev => [...prev, integration]);
                                }
                              }}
                            >
                              {isEnabled 
                                ? (language === 'ar' ? 'تعطيل' : 'Disable')
                                : (language === 'ar' ? 'تفعيل' : 'Enable')}
                            </Button>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>

            {/* الإحصائيات */}
            <TabsContent value="stats" className="mt-0">
              <ScrollArea className="h-[60vh]">
                <div className="space-y-4">
                  {memoryStats && (
                    <>
                      <Card className="bg-gradient-to-r from-blue-900/50 to-cyan-900/50 border-cyan-500/30">
                        <CardContent className="p-4">
                          <h3 className="text-sm font-bold text-cyan-400 mb-3">
                            {language === 'ar' ? 'إحصائيات الذاكرة' : 'Memory Statistics'}
                          </h3>
                          <div className="grid grid-cols-2 gap-3 text-center">
                            <div>
                              <div className="text-2xl font-bold text-white">{memoryStats.shortTermCount}</div>
                              <div className="text-xs text-gray-400">{language === 'ar' ? 'رسائل قصيرة' : 'Short Messages'}</div>
                            </div>
                            <div>
                              <div className="text-2xl font-bold text-white">{memoryStats.longTermTopics}</div>
                              <div className="text-xs text-gray-400">{language === 'ar' ? 'مواضيع طويلة' : 'Long Topics'}</div>
                            </div>
                            <div>
                              <div className="text-2xl font-bold text-white">{memoryStats.episodicEvents}</div>
                              <div className="text-xs text-gray-400">{language === 'ar' ? 'أحداث مهمة' : 'Important Events'}</div>
                            </div>
                            <div>
                              <div className="text-2xl font-bold text-white">{memoryStats.semanticConcepts}</div>
                              <div className="text-xs text-gray-400">{language === 'ar' ? 'مفاهيم' : 'Concepts'}</div>
                            </div>
                          </div>
                          <div className="mt-3 text-center">
                            <p className="text-xs text-gray-400">
                              {language === 'ar' ? 'حجم الذاكرة:' : 'Memory Size:'} <span className="text-white font-bold">{memoryStats.totalMemorySize}</span>
                            </p>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 border-purple-500/30">
                        <CardContent className="p-4">
                          <h3 className="text-sm font-bold text-purple-400 mb-3">
                            {language === 'ar' ? 'التكاملات النشطة' : 'Active Integrations'}
                          </h3>
                          <div className="grid grid-cols-3 gap-2">
                            {enabledIntegrations.map(integration => {
                              const Icon = integrationIcons[integration];
                              return (
                                <div key={integration} className="bg-white/10 rounded-lg p-2 text-center">
                                  {Icon && <Icon className="w-5 h-5 text-purple-400 mx-auto mb-1" />}
                                  <p className="text-xs text-white capitalize">{integration}</p>
                                </div>
                              );
                            })}
                          </div>
                          {enabledIntegrations.length === 0 && (
                            <p className="text-center text-gray-400 text-sm py-4">
                              {language === 'ar' ? 'لا توجد تكاملات مفعلة' : 'No active integrations'}
                            </p>
                          )}
                        </CardContent>
                      </Card>

                      <div className="flex gap-2">
                        <Button
                          onClick={() => loadConversationData()}
                          className="flex-1 bg-blue-600 hover:bg-blue-700"
                        >
                          <RefreshCw className="w-4 h-4 ml-1" />
                          {language === 'ar' ? 'تحديث' : 'Refresh'}
                        </Button>
                        <Button
                          onClick={() => handleClearMemory('all')}
                          variant="outline"
                          className="flex-1 border-red-500/30 text-red-400 hover:bg-red-500/20"
                        >
                          <Trash2 className="w-4 h-4 ml-1" />
                          {language === 'ar' ? 'مسح الكل' : 'Clear All'}
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </motion.div>
  );
}