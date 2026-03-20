import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Send, Paperclip, User, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function ClientMessages({ clientEmail, clientName, accountManagerEmail, companyId }) {
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['client-messages', clientEmail],
    queryFn: () => base44.entities.ClientMessage.filter({ client_email: clientEmail }, 'created_date'),
    enabled: !!clientEmail,
    refetchInterval: 5000,
    initialData: []
  });

  const sendMutation = useMutation({
    mutationFn: (data) => base44.entities.ClientMessage.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['client-messages'] });
      setMessage("");
      toast.success('تم إرسال الرسالة');
    }
  });

  const markAsReadMutation = useMutation({
    mutationFn: (id) => base44.entities.ClientMessage.update(id, { is_read: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['client-messages'] });
    }
  });

  useEffect(() => {
    // Mark unread messages as read
    messages.forEach((msg) => {
      if (!msg.is_read && msg.sender_type === 'manager') {
        markAsReadMutation.mutate(msg.id);
      }
    });
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!message.trim()) return;

    await sendMutation.mutateAsync({
      client_email: clientEmail,
      sender_email: clientEmail,
      sender_name: clientName,
      sender_type: 'client',
      message: message,
      company_id: companyId,
      conversation_id: clientEmail
    });
  };

  if (isLoading) {
    return <div className="text-center py-20">جاري التحميل...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>المحادثة مع مدير الحساب</CardTitle>
            {accountManagerEmail && (
              <Badge variant="outline">{accountManagerEmail}</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {/* Messages Container */}
          <div className="space-y-4 mb-6 max-h-[500px] overflow-y-auto p-4 bg-gray-50 rounded-lg">
            <AnimatePresence>
              {messages.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  لا توجد رسائل بعد. ابدأ محادثة جديدة!
                </div>
              ) : (
                messages.map((msg, index) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ delay: index * 0.02 }}
                    className={`flex ${msg.sender_type === 'client' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-2xl p-4 ${
                        msg.sender_type === 'client'
                          ? 'bg-blue-600 text-white'
                          : 'bg-white border border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <User className="w-4 h-4" />
                        <span className="font-semibold text-sm">{msg.sender_name}</span>
                      </div>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                      <div className="flex items-center gap-1 mt-2 text-xs opacity-70">
                        <Clock className="w-3 h-3" />
                        {new Date(msg.created_date).toLocaleString('ar-SA')}
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="flex gap-2">
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="اكتب رسالتك هنا..."
              className="flex-1 resize-none"
              rows={2}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <Button
              onClick={handleSend}
              disabled={!message.trim() || sendMutation.isLoading}
              className="bg-gradient-to-r from-blue-600 to-cyan-600"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            اضغط Enter للإرسال، Shift+Enter للسطر الجديد
          </p>
        </CardContent>
      </Card>
    </div>
  );
}