import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "../components/hooks/useLanguage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Users, Sparkles, Hash, Settings, UserPlus, Loader2 } from "lucide-react";
import SentimentBadge from "../components/ai/SentimentBadge";
import { motion } from "framer-motion";
import ChannelList from "../components/chat/ChannelList";
import MessageList from "../components/chat/MessageList";
import MessageInput from "../components/chat/MessageInput";
import CreateChannelDialog from "../components/chat/CreateChannelDialog";

export default function Chat() {
  const { t, isRTL } = useLanguage();
  const [selectedCompany, setSelectedCompany] = useState("");
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [channelSentiment, setChannelSentiment] = useState(null);
  const [channelSentimentLoading, setChannelSentimentLoading] = useState(false);

  const analyzeChannelSentiment = async () => {
    try {
      setChannelSentimentLoading(true);
      const texts = (messages || []).map(m => m.message).filter(Boolean).slice(0, 200).join("\n---\n");
      if (!texts) { setChannelSentiment(null); return; }
      const { data } = await base44.functions.invoke('nlpAnalyze', { text: texts, language: 'ar', features: ['sentiment'] });
      const doc = data?.data?.sentiment?.documentSentiment || data?.data?.documentSentiment || null;
      setChannelSentiment(doc);
    } finally {
      setChannelSentimentLoading(false);
    }
  };

  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const user = await base44.auth.me();
      setCurrentUser(user);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const { data: channels } = useQuery({
    queryKey: ['channels', selectedCompany],
    queryFn: () => {
      if (!selectedCompany) return [];
      return base44.entities.Channel.filter({ 
        company_id: selectedCompany 
      }, '-last_message_at');
    },
    initialData: [],
    enabled: !!selectedCompany
  });

  const { data: messages } = useQuery({
    queryKey: ['messages', selectedChannel?.id],
    queryFn: () => {
      if (!selectedChannel) return [];
      return base44.entities.ChatMessage.filter({ 
        channel_id: selectedChannel.id 
      }, 'created_date');
    },
    initialData: [],
    enabled: !!selectedChannel,
    refetchInterval: 3000 // Poll every 3 seconds for new messages
  });

  const { data: channelMembers } = useQuery({
    queryKey: ['channel_members', selectedChannel?.id],
    queryFn: () => {
      if (!selectedChannel) return [];
      return base44.entities.ChannelMember.filter({ 
        channel_id: selectedChannel.id 
      });
    },
    initialData: [],
    enabled: !!selectedChannel
  });

  const { data: invoices } = useQuery({
    queryKey: ['invoices', selectedCompany],
    queryFn: () => {
      if (!selectedCompany) return [];
      return base44.entities.Invoice.filter({ company_id: selectedCompany });
    },
    initialData: [],
    enabled: !!selectedCompany
  });

  const { data: contracts } = useQuery({
    queryKey: ['contracts', selectedCompany],
    queryFn: () => {
      if (!selectedCompany) return [];
      return base44.entities.Contract.filter({ company_id: selectedCompany });
    },
    initialData: [],
    enabled: !!selectedCompany
  });

  const { data: quotes } = useQuery({
    queryKey: ['quotes', selectedCompany],
    queryFn: () => {
      if (!selectedCompany) return [];
      return base44.entities.Quote.filter({ company_id: selectedCompany });
    },
    initialData: [],
    enabled: !!selectedCompany
  });

  const createChannelMutation = useMutation({
    mutationFn: async (data) => {
      const channel = await base44.entities.Channel.create({
        ...data,
        company_id: selectedCompany,
        last_message_at: new Date().toISOString()
      });

      // Add current user as admin member
      await base44.entities.ChannelMember.create({
        channel_id: channel.id,
        user_email: currentUser.email,
        user_name: currentUser.full_name,
        role: "admin",
        last_read_at: new Date().toISOString()
      });

      return channel;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['channels'] });
    }
  });

  const sendMessageMutation = useMutation({
    mutationFn: (data) => base44.entities.ChatMessage.create({
      ...data,
      channel_id: selectedChannel.id,
      sender_email: currentUser.email,
      sender_name: currentUser.full_name
    }),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      
      // Update channel's last message time
      await base44.entities.Channel.update(selectedChannel.id, {
        ...selectedChannel,
        last_message_at: new Date().toISOString()
      });
    }
  });

  const deleteMessageMutation = useMutation({
    mutationFn: (id) => base44.entities.ChatMessage.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
    }
  });

  const handleSendMessage = (messageData) => {
    sendMessageMutation.mutate(messageData);
    setReplyTo(null);
  };

  const handleCreateChannel = async (data) => {
    await createChannelMutation.mutateAsync(data);
  };

  const handleDeleteMessage = (message) => {
    if (confirm(t('confirmDeleteMessage'))) {
      deleteMessageMutation.mutate(message.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-pink-500 via-rose-500 to-red-500 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
            <MessageSquare className="w-10 h-10 text-white" />
          </div>
          <div className={isRTL ? 'text-right' : 'text-left'}>
            <h1 className={`text-4xl font-bold mb-2 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              {t('internalChat')}
              <Sparkles className="w-8 h-8" />
            </h1>
            <p className="text-lg text-white/90">
              {t('chatDescription')}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Company Selection */}
      <Card className="bg-white/80 backdrop-blur-xl border-pink-100 shadow-lg">
        <CardContent className="py-4">
          <div className="flex items-center gap-4">
            <Label className="text-base font-semibold">اختر الشركة:</Label>
            <Select value={selectedCompany} onValueChange={setSelectedCompany}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="اختر شركة للمتابعة" />
              </SelectTrigger>
              <SelectContent>
                {companies.map((company) => (
                  <SelectItem key={company.id} value={company.id}>
                    {company.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {!selectedCompany ? (
        <Card className="bg-white/80 backdrop-blur-xl border-pink-100 shadow-xl">
          <CardContent className="py-20 text-center">
            <MessageSquare className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">{t('selectCompanyToStart')}</h3>
            <p className="text-gray-600">{t('selectCompanyToAccessChat')}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-12 gap-6 h-[600px]">
          {/* Channels Sidebar */}
          <div className="col-span-3">
            <ChannelList
              channels={channels}
              selectedChannel={selectedChannel}
              onSelectChannel={setSelectedChannel}
              onCreateChannel={() => setCreateDialogOpen(true)}
              currentUser={currentUser}
            />
          </div>

          {/* Chat Area */}
          <div className="col-span-9">
            {!selectedChannel ? (
              <Card className="h-full bg-white/80 backdrop-blur-xl border-pink-100 shadow-xl flex items-center justify-center">
                <CardContent className="text-center">
                  <Hash className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{t('selectChannelOrCreate')}</h3>
                  <p className="text-gray-600 mb-6">{t('startConversation')}</p>
                  <Button
                    onClick={() => setCreateDialogOpen(true)}
                    className="bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700"
                  >
                    <Hash className="w-4 h-4 ml-2" />
                    {t('createNewChannel')}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="h-full bg-white/80 backdrop-blur-xl border-pink-100 shadow-xl flex flex-col">
                {/* Channel Header */}
                <CardHeader className="border-b border-pink-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg"
                        style={{ backgroundColor: selectedChannel.color }}
                      >
                        <Hash className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{selectedChannel.name}</CardTitle>
                        {selectedChannel.description && (
                          <p className="text-sm text-gray-600">{selectedChannel.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {channelMembers.length}
                      </Badge>
                      <Button variant="outline" size="sm" onClick={analyzeChannelSentiment} disabled={channelSentimentLoading}>
                        {channelSentimentLoading ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" /> تحليل</>) : 'تحليل المشاعر'}
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Settings className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>

                  {/* Linked Entity Badge */}
                  {selectedChannel.linked_entity_type !== "none" && (
                    <div className="mt-3">
                      <Badge className="bg-gradient-to-r from-pink-500 to-rose-600 text-white">
                        مرتبط ب{" "}
                        {selectedChannel.linked_entity_type === "invoice" ? "فاتورة" :
                         selectedChannel.linked_entity_type === "contract" ? "عقد" :
                         selectedChannel.linked_entity_type === "quote" ? "عرض سعر" : "مشروع"}
                      </Badge>
                    </div>
                  )}
                </CardHeader>

                {channelSentiment && (
                  <div className="px-6 py-3 border-b border-pink-100">
                    <SentimentBadge score={channelSentiment.score || 0} magnitude={channelSentiment.magnitude || 0} />
                  </div>
                )}

                {/* Messages */}
                <MessageList
                  messages={messages}
                  currentUser={currentUser}
                  onReply={setReplyTo}
                  onEdit={() => {}}
                  onDelete={handleDeleteMessage}
                />

                {/* Message Input */}
                <MessageInput
                  channelId={selectedChannel.id}
                  onSend={handleSendMessage}
                  replyTo={replyTo}
                  onCancelReply={() => setReplyTo(null)}
                  channelMembers={channelMembers}
                />
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Create Channel Dialog */}
      <CreateChannelDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onCreateChannel={handleCreateChannel}
        invoices={invoices}
        contracts={contracts}
        quotes={quotes}
      />
    </div>
  );
}