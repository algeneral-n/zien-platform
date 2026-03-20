import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Users, MessageSquare, History, Send, Eye, Edit } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function ContractCollaboration({ contractId }) {
  const [user, setUser] = useState(null);
  const [newComment, setNewComment] = useState("");
  const [activeUsers, setActiveUsers] = useState([]);
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
    
    // Simulate real-time presence
    const interval = setInterval(() => {
      updatePresence();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const { data: contract } = useQuery({
    queryKey: ['contract', contractId],
    queryFn: () => base44.entities.Contract.filter({ id: contractId }).then(r => r[0])
  });

  const { data: versions = [] } = useQuery({
    queryKey: ['contract_versions', contractId],
    queryFn: () => base44.entities.ContractVersion.filter({ contract_id: contractId }, '-created_date')
  });

  const { data: comments = [] } = useQuery({
    queryKey: ['contract_comments', contractId],
    queryFn: async () => {
      // Fetch from metadata or separate entity
      const contract = await base44.entities.Contract.filter({ id: contractId }).then(r => r[0]);
      return contract?.metadata?.comments || [];
    },
    refetchInterval: 5000 // Real-time updates every 5 seconds
  });

  const addCommentMutation = useMutation({
    mutationFn: async (comment) => {
      const contract = await base44.entities.Contract.filter({ id: contractId }).then(r => r[0]);
      const newComments = [
        ...(contract.metadata?.comments || []),
        {
          id: Date.now().toString(),
          user: user.full_name,
          user_email: user.email,
          comment,
          timestamp: new Date().toISOString()
        }
      ];

      return base44.entities.Contract.update(contractId, {
        metadata: {
          ...contract.metadata,
          comments: newComments
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contract_comments', contractId] });
      setNewComment("");
      toast.success("تم إضافة التعليق");
    }
  });

  const updatePresence = async () => {
    if (!user) return;
    
    try {
      const contract = await base44.entities.Contract.filter({ id: contractId }).then(r => r[0]);
      const now = new Date().toISOString();
      
      const presence = contract.metadata?.presence || {};
      presence[user.email] = {
        user: user.full_name,
        last_seen: now
      };

      // Remove inactive users (more than 2 minutes)
      Object.keys(presence).forEach(email => {
        const lastSeen = new Date(presence[email].last_seen);
        const diff = (new Date() - lastSeen) / 1000 / 60;
        if (diff > 2) delete presence[email];
      });

      await base44.entities.Contract.update(contractId, {
        metadata: {
          ...contract.metadata,
          presence
        }
      });

      setActiveUsers(Object.values(presence));
    } catch (error) {
      console.error("Error updating presence:", error);
    }
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    addCommentMutation.mutate(newComment);
  };

  return (
    <div className="space-y-6">
      {/* Active Users */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-6 h-6 text-green-600" />
            المستخدمون النشطون الآن ({activeUsers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {activeUsers.map((u, i) => (
              <Badge key={i} className="bg-green-100 text-green-800 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                {u.user}
              </Badge>
            ))}
            {activeUsers.length === 0 && (
              <p className="text-sm text-gray-500">لا يوجد مستخدمون نشطون حالياً</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Comments Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-blue-600" />
            التعليقات والملاحظات ({comments.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add Comment */}
          <div className="space-y-2">
            <Textarea
              placeholder="أضف تعليق أو ملاحظة..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows={3}
            />
            <Button
              onClick={handleAddComment}
              disabled={!newComment.trim()}
              className="bg-blue-600"
            >
              <Send className="w-5 h-5 ml-2" />
              إضافة تعليق
            </Button>
          </div>

          {/* Comments List */}
          <div className="space-y-3 max-h-96 overflow-y-auto">
            <AnimatePresence>
              {comments.map((comment) => (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="border-l-4 border-blue-500 pl-4 py-2 bg-blue-50 rounded-r-lg"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-gray-900">{comment.user}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(comment.timestamp).toLocaleString('ar-SA')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{comment.comment}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>

      {/* Version History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-6 h-6 text-purple-600" />
            سجل الإصدارات ({versions.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {versions.map((version, i) => (
              <div key={version.id} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg border border-purple-200">
                <div className="flex items-center gap-3">
                  <Badge className="bg-purple-600 text-white">
                    v{version.version_number}
                  </Badge>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {version.changes_description || 'تم التحديث'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(version.created_date).toLocaleString('ar-SA')} - {version.created_by}
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="outline">
                  <Eye className="w-4 h-4 ml-2" />
                  عرض
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}