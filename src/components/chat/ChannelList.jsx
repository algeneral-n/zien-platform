import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Hash, Lock, Plus, Search, MessageSquare, FileText, 
  FileSignature, Users, Archive, ChevronDown 
} from "lucide-react";
import { motion } from "framer-motion";

export default function ChannelList({ 
  channels, 
  selectedChannel, 
  onSelectChannel, 
  onCreateChannel,
  currentUser 
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  const getChannelIcon = (channel) => {
    if (channel.type === "private") return <Lock className="w-4 h-4" />;
    if (channel.linked_entity_type === "invoice") return <FileText className="w-4 h-4" />;
    if (channel.linked_entity_type === "contract") return <FileSignature className="w-4 h-4" />;
    if (channel.type === "direct") return <Users className="w-4 h-4" />;
    return <Hash className="w-4 h-4" />;
  };

  const filteredChannels = channels.filter(channel => {
    const matchesSearch = channel.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesArchived = showArchived || !channel.is_archived;
    return matchesSearch && matchesArchived;
  });

  const publicChannels = filteredChannels.filter(c => c.type === "public");
  const privateChannels = filteredChannels.filter(c => c.type === "private");
  const directMessages = filteredChannels.filter(c => c.type === "direct");

  const ChannelItem = ({ channel }) => {
    const isActive = selectedChannel?.id === channel.id;
    const unreadCount = 0; // TODO: Calculate unread messages

    return (
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => onSelectChannel(channel)}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all group ${
          isActive 
            ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg" 
            : "hover:bg-gray-50 text-gray-700"
        }`}
      >
        <div className={`${isActive ? "text-white" : "text-gray-500 group-hover:text-pink-600"}`}>
          {getChannelIcon(channel)}
        </div>
        <div className="flex-1 text-right truncate">
          <p className={`text-sm font-medium truncate ${isActive ? "text-white" : ""}`}>
            {channel.name}
          </p>
        </div>
        {unreadCount > 0 && (
          <Badge className="bg-red-500 text-white text-xs px-2">
            {unreadCount}
          </Badge>
        )}
      </motion.button>
    );
  };

  return (
    <Card className="h-full bg-white/80 backdrop-blur-xl border-pink-100 shadow-xl">
      <CardContent className="p-4 h-full flex flex-col">
        {/* Search */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="البحث عن قناة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
        </div>

        {/* Create Channel Button */}
        <Button
          onClick={onCreateChannel}
          className="w-full mb-4 bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700"
        >
          <Plus className="w-4 h-4 ml-2" />
          قناة جديدة
        </Button>

        {/* Channels List */}
        <ScrollArea className="flex-1">
          <div className="space-y-6">
            {/* Public Channels */}
            {publicChannels.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-gray-500 mb-2 px-3 flex items-center gap-2">
                  <Hash className="w-3 h-3" />
                  القنوات العامة
                </h3>
                <div className="space-y-1">
                  {publicChannels.map(channel => (
                    <ChannelItem key={channel.id} channel={channel} />
                  ))}
                </div>
              </div>
            )}

            {/* Private Channels */}
            {privateChannels.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-gray-500 mb-2 px-3 flex items-center gap-2">
                  <Lock className="w-3 h-3" />
                  القنوات الخاصة
                </h3>
                <div className="space-y-1">
                  {privateChannels.map(channel => (
                    <ChannelItem key={channel.id} channel={channel} />
                  ))}
                </div>
              </div>
            )}

            {/* Direct Messages */}
            {directMessages.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-gray-500 mb-2 px-3 flex items-center gap-2">
                  <Users className="w-3 h-3" />
                  الرسائل المباشرة
                </h3>
                <div className="space-y-1">
                  {directMessages.map(channel => (
                    <ChannelItem key={channel.id} channel={channel} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Show Archived Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowArchived(!showArchived)}
          className="mt-4 text-gray-600 hover:text-gray-900"
        >
          <Archive className="w-4 h-4 ml-2" />
          {showArchived ? "إخفاء المؤرشف" : "إظهار المؤرشف"}
        </Button>
      </CardContent>
    </Card>
  );
}