import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, X, TrendingUp, Zap, Target } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ActivityTracker from "./ActivityTracker";
import CustomerSupportAgent from "../agents/CustomerSupportAgent";
import ContentCurationAgent from "../agents/ContentCurationAgent";

export default function ProactiveSuggestions({ currentPage, userRole }) {
  const [suggestions, setSuggestions] = useState([]);
  const [dismissedIds, setDismissedIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSuggestions();
  }, [currentPage]);

  const loadSuggestions = async () => {
    setLoading(true);
    try {
      const user = await base44.auth.me();
      
      // Get activity-based suggestions
      const activitySuggestions = await ActivityTracker.getContextAwareSuggestions(user.email);
      
      // Get content suggestions
      const contentSuggestions = await ContentCurationAgent.suggestContent({
        currentPage,
        userRole,
        recentActivity: []
      });
      
      // Combine and filter
      const allSuggestions = [
        ...activitySuggestions,
        ...(contentSuggestions.success ? contentSuggestions.suggestions.slice(0, 2) : [])
      ];
      
      // Filter dismissed
      const filteredSuggestions = allSuggestions.filter(s => 
        !dismissedIds.includes(s.title)
      );
      
      setSuggestions(filteredSuggestions.slice(0, 3));
    } catch (error) {
      console.error('Load suggestions error:', error);
    } finally {
      setLoading(false);
    }
  };

  const dismissSuggestion = (title) => {
    setDismissedIds(prev => [...prev, title]);
    setSuggestions(prev => prev.filter(s => s.title !== title));
  };

  const handleSuggestionAction = async (suggestion) => {
    switch (suggestion.action) {
      case 'setup_shortcuts':
        window.location.href = '/RARESettings';
        break;
      case 'save_searches':
        // Implement save searches
        break;
      default:
        if (suggestion.url) {
          window.location.href = suggestion.url;
        }
    }
  };

  if (loading || suggestions.length === 0) return null;

  return (
    <div className="fixed bottom-24 right-6 z-40 max-w-sm">
      <AnimatePresence>
        {suggestions.map((suggestion, index) => (
          <motion.div
            key={suggestion.title}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ delay: index * 0.1 }}
            className="mb-3"
          >
            <Card className="bg-gradient-to-br from-cyan-50 to-sky-50 border-2 border-cyan-200 shadow-xl">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    {suggestion.type === 'workflow' && <Zap className="w-5 h-5 text-white" />}
                    {suggestion.type === 'search' && <Target className="w-5 h-5 text-white" />}
                    {suggestion.type === 'guide' && <Lightbulb className="w-5 h-5 text-white" />}
                    {!['workflow', 'search', 'guide'].includes(suggestion.type) && <TrendingUp className="w-5 h-5 text-white" />}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-1">
                      <h4 className="font-bold text-gray-900 text-sm">{suggestion.title}</h4>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => dismissSuggestion(suggestion.title)}
                        className="h-6 w-6 -mt-1"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <p className="text-xs text-gray-600 mb-3">{suggestion.description}</p>
                    
                    {suggestion.priority && (
                      <Badge 
                        className={`text-xs mb-2 ${
                          suggestion.priority === 'high' 
                            ? 'bg-red-100 text-red-700' 
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {suggestion.priority === 'high' ? '🔥 أولوية عالية' : '💡 مقترح'}
                      </Badge>
                    )}
                    
                    {(suggestion.action || suggestion.url) && (
                      <Button
                        onClick={() => handleSuggestionAction(suggestion)}
                        size="sm"
                        className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs"
                      >
                        {suggestion.action === 'setup_shortcuts' && 'إعداد الاختصارات'}
                        {suggestion.action === 'save_searches' && 'حفظ البحث'}
                        {!suggestion.action && suggestion.url && 'عرض المزيد'}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}