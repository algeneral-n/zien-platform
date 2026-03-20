import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { 
  Briefcase, Heart, Sparkles, Shield, Zap, Users,
  FileText, TrendingUp, Brain, Calendar, Clock,
  MessageSquare, Send, Star, Activity, BarChart3,
  Lightbulb, ArrowRight, Play
} from "lucide-react";
import { toast } from "sonner";

const personalityIcons = {
  professional: Briefcase,
  friendly: Heart,
  witty: Sparkles,
  mentor: Users,
  concise: Zap,
  strategic: Shield
};

const personalityColors = {
  professional: 'from-blue-600 to-indigo-600',
  friendly: 'from-pink-500 to-rose-500',
  witty: 'from-purple-500 to-pink-500',
  mentor: 'from-green-500 to-emerald-500',
  concise: 'from-orange-500 to-red-500',
  strategic: 'from-cyan-500 to-blue-500'
};

export default function PersonalizedDashboard({ 
  userPreferences, 
  onServiceSelect, 
  onPersonalityChange,
  language = 'ar' 
}) {
  const [recentDocs, setRecentDocs] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ docs: 0, meetings: 0, reports: 0 });

  const t = (ar, en) => language === 'ar' ? ar : en;

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const user = await base44.auth.me();

      // Load recent documents
      const docs = await base44.entities.ClientDocument.filter(
        { client_email: user.email },
        '-created_date',
        5
      );
      setRecentDocs(docs);

      // Load stats
      const allDocs = await base44.entities.ClientDocument.filter({ client_email: user.email });
      const meetings = await base44.entities.Meeting.filter({ user_email: user.email });
      const problems = await base44.entities.MathProblem.filter({ created_by: user.email });
      
      setStats({
        docs: allDocs.length,
        meetings: meetings.length,
        reports: problems.length
      });

      // Generate AI suggestions
      await generateSuggestions(user, userPreferences);

    } catch (error) {
      console.error('Dashboard load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateSuggestions = async (user, prefs) => {
    try {
      const history = prefs?.interaction_history || [];
      const recentTopics = history.slice(-5).map(h => h.topic).join(', ');

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `بناءً على نشاط المستخدم الأخير: ${recentTopics || 'لا يوجد'}
المجال: ${prefs?.industry || 'عام'}
الاهتمامات: ${prefs?.interests?.join(', ') || 'غير محدد'}

اقترح 3 مهام أو إجراءات ذكية يمكن أن تساعد المستخدم اليوم.
كل اقتراح يجب أن يكون:
- عملي ومباشر
- مرتبط باهتماماته
- قابل للتنفيذ فوراً

رد بـ JSON:`,
        response_json_schema: {
          type: "object",
          properties: {
            suggestions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  action: { type: "string" },
                  priority: { type: "string" },
                  icon: { type: "string" }
                }
              }
            }
          }
        }
      });

      setSuggestions(result.suggestions || []);
    } catch (error) {
      console.error('Suggestions error:', error);
    }
  };

  const quickActions = [
    { 
      id: 'report', 
      icon: FileText, 
      label: t('إنشاء تقرير مالي', 'Generate Financial Report'),
      color: 'from-blue-500 to-cyan-500',
      action: () => onServiceSelect('reports')
    },
    { 
      id: 'analyze', 
      icon: Brain, 
      label: t('تحليل ملف جديد', 'Analyze New File'),
      color: 'from-purple-500 to-pink-500',
      action: () => onServiceSelect('analysis')
    },
    { 
      id: 'document', 
      icon: FileText, 
      label: t('إنشاء مستند', 'Create Document'),
      color: 'from-green-500 to-emerald-500',
      action: () => onServiceSelect('documents')
    },
    { 
      id: 'meeting', 
      icon: Calendar, 
      label: t('اجتماع جديد', 'New Meeting'),
      color: 'from-orange-500 to-red-500',
      action: () => onServiceSelect('meetings')
    }
  ];

  const PersonalityIcon = personalityIcons[userPreferences?.rare_personality] || Heart;
  const personalityColor = personalityColors[userPreferences?.rare_personality] || 'from-pink-500 to-rose-500';

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-2">
          {t('مرحباً بك في RARE AI', 'Welcome to RARE AI')}
        </h1>
        <p className="text-gray-400 text-sm">
          {t('مساعدك الذكي الشخصي جاهز للعمل', 'Your personal AI assistant ready to help')}
        </p>
      </motion.div>

      {/* Current Settings */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-cyan-500/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${personalityColor} flex items-center justify-center`}>
                <PersonalityIcon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-400">{t('الشخصية', 'Personality')}</p>
                <p className="font-bold text-white">{userPreferences?.rare_personality || 'friendly'}</p>
              </div>
              <Button size="sm" variant="ghost" onClick={onPersonalityChange}>
                <ArrowRight className="w-4 h-4 text-cyan-400" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-cyan-500/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-400">{t('اللغة', 'Language')}</p>
                <p className="font-bold text-white">{language.toUpperCase()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="bg-gray-800/50 border-gray-700">
          <CardContent className="p-4 text-center">
            <FileText className="w-8 h-8 text-blue-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{stats.docs}</p>
            <p className="text-xs text-gray-400">{t('مستندات', 'Documents')}</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800/50 border-gray-700">
          <CardContent className="p-4 text-center">
            <Calendar className="w-8 h-8 text-green-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{stats.meetings}</p>
            <p className="text-xs text-gray-400">{t('اجتماعات', 'Meetings')}</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800/50 border-gray-700">
          <CardContent className="p-4 text-center">
            <BarChart3 className="w-8 h-8 text-purple-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{stats.reports}</p>
            <p className="text-xs text-gray-400">{t('تقارير', 'Reports')}</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-cyan-500/30">
        <CardHeader>
          <CardTitle className="text-lg text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-cyan-400" />
            {t('إجراءات سريعة', 'Quick Actions')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <motion.button
                  key={action.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={action.action}
                  className={`p-4 rounded-xl bg-gradient-to-br ${action.color} text-white text-left`}
                >
                  <Icon className="w-6 h-6 mb-2" />
                  <p className="text-sm font-bold">{action.label}</p>
                </motion.button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* AI Proactive Suggestions */}
      {suggestions.length > 0 && (
        <Card className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 border-purple-500/30">
          <CardHeader>
            <CardTitle className="text-lg text-white flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-400 animate-pulse" />
              {t('اقتراحات ذكية لك اليوم', 'Smart Suggestions for You Today')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {suggestions.map((suggestion, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white/10 rounded-lg p-3 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl">{suggestion.icon || '💡'}</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-white text-sm">{suggestion.title}</p>
                    <p className="text-xs text-gray-300">{suggestion.description}</p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => {
                      if (suggestion.action === 'generate_report') onServiceSelect('reports');
                      else if (suggestion.action === 'analyze_data') onServiceSelect('analysis');
                      else if (suggestion.action === 'create_document') onServiceSelect('documents');
                      toast.success(t('جاري التنفيذ...', 'Executing...'));
                    }}
                    className="bg-cyan-500 hover:bg-cyan-600"
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Documents */}
      {recentDocs.length > 0 && (
        <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-cyan-500/30">
          <CardHeader>
            <CardTitle className="text-lg text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-cyan-400" />
              {t('آخر المستندات', 'Recent Documents')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 cursor-pointer transition-all"
                >
                  <FileText className="w-5 h-5 text-blue-400" />
                  <div className="flex-1">
                    <p className="font-semibold text-white text-sm">{doc.file_name}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(doc.created_date).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}
                    </p>
                  </div>
                  <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30">
                    {doc.document_type}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Activity Timeline */}
      {userPreferences?.interaction_history?.length > 0 && (
        <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-cyan-500/30">
          <CardHeader>
            <CardTitle className="text-lg text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              {t('النشاط الأخير', 'Recent Activity')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {userPreferences.interaction_history.slice(-4).reverse().map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-white">{item.topic}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(item.date).toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">
                    {item.personality || 'friendly'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}