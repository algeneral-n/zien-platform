import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Eye, Edit, Save, Share2, Download, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { getTranslation, getCurrentLanguage } from "../utils/translations";

export default function RealtimeDocumentEditor({ documentId, documentType, onClose }) {
  const [document, setDocument] = useState(null);
  const [content, setContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [activeUsers, setActiveUsers] = useState([]);
  const [user, setUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());
  const queryClient = useQueryClient();
  const editorRef = useRef(null);
  const presenceInterval = useRef(null);

  const t = (key) => getTranslation(key, currentLanguage);
  const tSimple = (ar, en) => currentLanguage === 'ar' ? ar : en;

  useEffect(() => {
    loadDocument();
    loadUser();
    startPresenceTracking();

    const interval = setInterval(() => {
      loadActiveUsers();
    }, 3000);

    return () => {
      clearInterval(interval);
      stopPresenceTracking();
    };
  }, [documentId]);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const loadDocument = async () => {
    try {
      const docs = await base44.entities.DocumentCollaboration.filter({ document_id: documentId });
      if (docs.length > 0) {
        setDocument(docs[0]);
        setContent(docs[0].document_content || "");
      }
    } catch (error) {
      console.error("Error loading document:", error);
    }
  };

  const loadActiveUsers = async () => {
    try {
      const presence = await base44.entities.UserPresence.filter({ document_id: documentId });
      const now = new Date();
      const activePresence = presence.filter(p => {
        const lastSeen = new Date(p.last_seen);
        return (now - lastSeen) < 30000; // Active if seen in last 30 seconds
      });
      setActiveUsers(activePresence);
    } catch (error) {
      console.error("Error loading active users:", error);
    }
  };

  const startPresenceTracking = async () => {
    if (!user) return;

    const updatePresence = async () => {
      try {
        const existing = await base44.entities.UserPresence.filter({
          user_email: user.email,
          document_id: documentId
        });

        const presenceData = {
          user_email: user.email,
          user_name: user.full_name,
          document_id: documentId,
          action: isEditing ? "editing" : "viewing",
          last_seen: new Date().toISOString()
        };

        if (existing.length > 0) {
          await base44.entities.UserPresence.update(existing[0].id, presenceData);
        } else {
          await base44.entities.UserPresence.create(presenceData);
        }
      } catch (error) {
        console.error("Error updating presence:", error);
      }
    };

    updatePresence();
    presenceInterval.current = setInterval(updatePresence, 10000);
  };

  const stopPresenceTracking = async () => {
    if (presenceInterval.current) {
      clearInterval(presenceInterval.current);
    }

    if (user) {
      try {
        const existing = await base44.entities.UserPresence.filter({
          user_email: user.email,
          document_id: documentId
        });
        if (existing.length > 0) {
          await base44.entities.UserPresence.delete(existing[0].id);
        }
      } catch (error) {
        console.error("Error cleaning up presence:", error);
      }
    }
  };

  const handleSave = async () => {
    if (!document) return;

    setSaving(true);
    try {
      await base44.entities.DocumentCollaboration.update(document.id, {
        document_content: content,
        last_edited_by: user.email,
        last_edited_at: new Date().toISOString(),
        version: (document.version || 1) + 1
      });

      toast.success(tSimple("تم الحفظ بنجاح", "Saved successfully"));
      queryClient.invalidateQueries(['document', documentId]);
      loadDocument();
    } catch (error) {
      toast.error(tSimple("فشل الحفظ", "Save failed"));
    } finally {
      setSaving(false);
    }
  };

  const handleContentChange = (e) => {
    setContent(e.target.value);
    setIsEditing(true);
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || '??';
  };

  const getUserColor = (email) => {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-orange-500'];
    const hash = email.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-md z-[60] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-cyan-500 to-blue-500 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">{tSimple('تعاون فوري', 'Real-time Collaboration')}</h2>
              <p className="text-sm opacity-90">
                {tSimple('المستند:', 'Document:')} {documentType}
              </p>
            </div>
            
            {/* Active Users */}
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {activeUsers.map((presence, i) => (
                  <motion.div
                    key={presence.id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="relative"
                  >
                    <Avatar className={`w-10 h-10 border-2 border-white ${getUserColor(presence.user_email)}`}>
                      <AvatarFallback>{getInitials(presence.user_name)}</AvatarFallback>
                    </Avatar>
                    {presence.action === 'editing' && (
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                        className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"
                      >
                        <Edit className="w-2 h-2 text-white m-auto mt-0.5" />
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </div>
              <Badge variant="secondary" className="bg-white/20 text-white">
                <Users className="w-4 h-4 mr-1" />
                {activeUsers.length}
              </Badge>
            </div>
          </div>

          {/* User Status Bar */}
          <div className="mt-4 flex gap-2 overflow-x-auto">
            {activeUsers.map((presence) => (
              <Badge key={presence.id} className="bg-white/10 text-white">
                {presence.user_name}
                {presence.action === 'editing' ? (
                  <Edit className="w-3 h-3 ml-1 text-green-400" />
                ) : (
                  <Eye className="w-3 h-3 ml-1 text-blue-400" />
                )}
              </Badge>
            ))}
          </div>
        </div>

        {/* Document Info */}
        {document && (
          <div className="px-6 py-3 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-4">
                <span className="text-gray-600 dark:text-gray-400">
                  <Clock className="w-4 h-4 inline mr-1" />
                  {tSimple('آخر تحديث:', 'Last updated:')} {new Date(document.last_edited_at).toLocaleString(currentLanguage)}
                </span>
                <span className="text-gray-600 dark:text-gray-400">
                  {tSimple('الإصدار:', 'Version:')} {document.version}
                </span>
              </div>
              <Button onClick={handleSave} disabled={saving || !isEditing} size="sm" className="bg-green-500 hover:bg-green-600">
                <Save className="w-4 h-4 mr-2" />
                {saving ? tSimple('جاري الحفظ...', 'Saving...') : tSimple('حفظ', 'Save')}
              </Button>
            </div>
          </div>
        )}

        {/* Editor */}
        <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 250px)' }}>
          <Textarea
            ref={editorRef}
            value={content}
            onChange={handleContentChange}
            className="min-h-[400px] text-base leading-relaxed border-2 border-gray-200 dark:border-gray-700 focus:border-cyan-500 dark:focus:border-cyan-400"
            placeholder={tSimple('ابدأ الكتابة أو التعديل...', 'Start writing or editing...')}
          />
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {isEditing && (
              <span className="text-orange-500 font-bold">
                ⚠ {tSimple('لديك تغييرات غير محفوظة', 'You have unsaved changes')}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Share2 className="w-4 h-4 mr-2" />
              {tSimple('مشاركة', 'Share')}
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              {tSimple('تصدير', 'Export')}
            </Button>
            <Button onClick={onClose} variant="outline" size="sm">
              {tSimple('إغلاق', 'Close')}
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}