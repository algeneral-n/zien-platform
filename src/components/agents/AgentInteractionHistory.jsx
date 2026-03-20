import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ThumbsUp, ThumbsDown, MessageSquare, Clock, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { GamificationHelper } from "../gamification/EnhancedGamification";

export default function AgentInteractionHistory({ agentId, user }) {
  const [expandedId, setExpandedId] = useState(null);
  const [feedbackText, setFeedbackText] = useState("");

  const { data: history = [], refetch } = useQuery({
    queryKey: ['agent_history', agentId, user?.email],
    queryFn: () => base44.entities.AgentInteractionHistory.filter({ 
      agent_id: agentId,
      user_email: user.email 
    }, '-created_date', 50),
    enabled: !!user && !!agentId
  });

  const handleRating = async (interactionId, rating) => {
    try {
      await base44.entities.AgentInteractionHistory.update(interactionId, { rating });
      refetch();
      toast.success(rating === 'like' ? '👍 شكراً لتقييمك!' : '👎 شكراً لملاحظاتك');
      
      // Award points for providing feedback
      if (user && rating === 'like') {
        await GamificationHelper.awardPoints(user.email, 5, 'feedback_provided');
      }
    } catch (error) {
      toast.error('فشل حفظ التقييم');
    }
  };

  const handleFeedback = async (interactionId) => {
    if (!feedbackText.trim()) return;
    
    try {
      await base44.entities.AgentInteractionHistory.update(interactionId, { 
        feedback: feedbackText 
      });
      setFeedbackText("");
      setExpandedId(null);
      refetch();
      toast.success('تم حفظ ملاحظاتك');
    } catch (error) {
      toast.error('فشل حفظ الملاحظات');
    }
  };

  const stats = {
    total: history.length,
    likes: history.filter(h => h.rating === 'like').length,
    dislikes: history.filter(h => h.rating === 'dislike').length,
    avgDuration: history.length > 0 
      ? (history.reduce((sum, h) => sum + (h.duration_seconds || 0), 0) / history.length).toFixed(1)
      : 0
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <MessageSquare className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs text-gray-500">تفاعلات</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <ThumbsUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{stats.likes}</p>
            <p className="text-xs text-gray-500">إعجاب</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <ThumbsDown className="w-8 h-8 text-red-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{stats.dislikes}</p>
            <p className="text-xs text-gray-500">عدم إعجاب</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{stats.avgDuration}s</p>
            <p className="text-xs text-gray-500">متوسط الوقت</p>
          </CardContent>
        </Card>
      </div>

      {/* History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-600" />
            سجل التفاعلات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            <AnimatePresence>
              {history.map((interaction, index) => (
                <motion.div
                  key={interaction.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-2 border-gray-200 rounded-xl p-4"
                >
                  {/* Query */}
                  <div className="mb-3">
                    <p className="text-xs text-gray-500 mb-1">سؤالك:</p>
                    <p className="text-sm font-semibold text-gray-900">{interaction.query}</p>
                  </div>

                  {/* Response */}
                  <div className="bg-blue-50 rounded-lg p-3 mb-3">
                    <p className="text-xs text-blue-600 mb-1">رد الوكيل:</p>
                    <p className="text-sm text-gray-700">{interaction.response}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRating(interaction.id, 'like')}
                        className={interaction.rating === 'like' ? 'text-green-600 bg-green-50' : ''}
                      >
                        <ThumbsUp className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRating(interaction.id, 'dislike')}
                        className={interaction.rating === 'dislike' ? 'text-red-600 bg-red-50' : ''}
                      >
                        <ThumbsDown className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setExpandedId(expandedId === interaction.id ? null : interaction.id)}
                      >
                        <MessageSquare className="w-4 h-4 ml-1" />
                        ملاحظات
                      </Button>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      {interaction.duration_seconds && (
                        <Badge variant="outline">{interaction.duration_seconds}s</Badge>
                      )}
                      <span>{new Date(interaction.created_date).toLocaleString('ar-SA', { 
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                      })}</span>
                    </div>
                  </div>

                  {/* Feedback */}
                  {expandedId === interaction.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="mt-3 pt-3 border-t"
                    >
                      {interaction.feedback ? (
                        <div className="bg-gray-50 rounded-lg p-3">
                          <p className="text-xs text-gray-500 mb-1">ملاحظاتك:</p>
                          <p className="text-sm text-gray-700">{interaction.feedback}</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Textarea
                            placeholder="أضف ملاحظاتك هنا..."
                            value={feedbackText}
                            onChange={(e) => setFeedbackText(e.target.value)}
                            className="text-sm"
                          />
                          <Button
                            onClick={() => handleFeedback(interaction.id)}
                            size="sm"
                            className="w-full"
                          >
                            حفظ الملاحظات
                          </Button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {history.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>لا توجد تفاعلات سابقة</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}