import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, Cloud, Calendar, Music, Navigation, 
  X, CheckCircle, ArrowRight, TrendingUp
} from "lucide-react";
import SmartIntegrationsManager from "../rare/SmartIntegrationsManager";

export default function IntegrationSuggestionsPanel({ userEmail, language = 'ar', onClose }) {
  const [suggestions, setSuggestions] = useState([]);
  const [autoEnabled, setAutoEnabled] = useState([]);
  const [loading, setLoading] = useState(true);
  const [patterns, setPatterns] = useState(null);

  useEffect(() => {
    loadSuggestions();
  }, [userEmail]);

  const loadSuggestions = async () => {
    setLoading(true);
    try {
      const analysis = await SmartIntegrationsManager.analyzeUsagePatternsAndSuggest(userEmail);
      setSuggestions(analysis.suggestions || []);
      setAutoEnabled(analysis.autoEnabled || []);
      setPatterns(analysis.patterns || {});
    } catch (error) {
      console.error('Load suggestions error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnableIntegration = async (integration) => {
    try {
      await SmartIntegrationsManager.enableIntegration(integration, userEmail);
      setSuggestions(prev => prev.filter(s => s.integration !== integration));
      setAutoEnabled(prev => [...prev, integration]);
    } catch (error) {
      console.error('Enable integration error:', error);
    }
  };

  const integrationIcons = {
    weather: Cloud,
    calendar: Calendar,
    music: Music,
    traffic: Navigation
  };

  const integrationColors = {
    weather: 'from-blue-500 to-cyan-500',
    calendar: 'from-purple-500 to-pink-500',
    music: 'from-green-500 to-emerald-500',
    traffic: 'from-orange-500 to-red-500'
  };

  if (loading) {
    return (
      <Card className="bg-gradient-to-br from-purple-900/50 to-blue-900/50 border-purple-500/30">
        <CardContent className="p-6 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-3"></div>
          <p className="text-white text-sm">
            {language === 'ar' ? 'جاري تحليل أنماط الاستخدام...' : 'Analyzing usage patterns...'}
          </p>
        </CardContent>
      </Card>
    );
  }

  if (suggestions.length === 0 && autoEnabled.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 50 }}
      className="fixed bottom-4 right-4 left-4 md:left-auto md:w-96 z-50"
    >
      <Card className="bg-gradient-to-br from-purple-900/95 to-blue-900/95 backdrop-blur-xl border-purple-500/50 shadow-2xl">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <h3 className="text-lg font-bold text-white">
                {language === 'ar' ? '✨ تكاملات ذكية مقترحة' : '✨ Smart Integrations'}
              </h3>
            </div>
            {onClose && (
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="w-4 h-4 text-white" />
              </Button>
            )}
          </div>

          {autoEnabled.length > 0 && (
            <div className="mb-4 p-3 bg-green-500/20 border border-green-500/30 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <p className="text-sm font-bold text-green-300">
                  {language === 'ar' ? 'تم التفعيل تلقائياً' : 'Auto-enabled'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {autoEnabled.map(integration => {
                  const Icon = integrationIcons[integration];
                  return (
                    <Badge key={integration} className="bg-green-600 text-white">
                      {Icon && <Icon className="w-3 h-3 ml-1" />}
                      {integration}
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}

          {patterns && (
            <div className="mb-4 p-3 bg-white/10 rounded-lg">
              <p className="text-xs text-purple-300 mb-2 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                {language === 'ar' ? 'أنماط استخدامك:' : 'Your usage patterns:'}
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {patterns.weatherQueries > 0 && (
                  <div className="text-white">☁️ طقس: {patterns.weatherQueries}×</div>
                )}
                {patterns.scheduleQueries > 0 && (
                  <div className="text-white">📅 جدول: {patterns.scheduleQueries}×</div>
                )}
                {patterns.musicRequests > 0 && (
                  <div className="text-white">🎵 موسيقى: {patterns.musicRequests}×</div>
                )}
                {patterns.navigationRequests > 0 && (
                  <div className="text-white">🗺️ ملاحة: {patterns.navigationRequests}×</div>
                )}
              </div>
            </div>
          )}

          <AnimatePresence>
            <div className="space-y-3">
              {suggestions.map((sug, i) => {
                const Icon = integrationIcons[sug.integration];
                const color = integrationColors[sug.integration];

                return (
                  <motion.div
                    key={sug.integration}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: i * 0.1 }}
                    className={`p-4 bg-gradient-to-r ${color} rounded-lg`}
                  >
                    <div className="flex items-start gap-3">
                      {Icon && (
                        <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-sm font-bold text-white capitalize">
                            {sug.integration}
                          </h4>
                          {sug.priority === 'high' && (
                            <Badge className="bg-yellow-500 text-black text-xs">
                              {language === 'ar' ? 'مهم' : 'High'}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-white/90 mb-3">{sug.reason}</p>
                        <Button
                          size="sm"
                          onClick={() => handleEnableIntegration(sug.integration)}
                          className="bg-white/20 hover:bg-white/30 text-white text-xs"
                        >
                          {language === 'ar' ? 'تفعيل الآن' : 'Enable Now'}
                          <ArrowRight className="w-3 h-3 mr-1" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}