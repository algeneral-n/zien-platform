import React, { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Download, File, Image as ImageIcon, 
  Reply, Pin, MoreVertical, Edit2, Trash2 
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

export default function MessageList({ messages, currentUser, onReply, onEdit, onDelete }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const formatTime = (date) => {
    return format(new Date(date), "HH:mm", { locale: ar });
  };

  const formatDate = (date) => {
    return format(new Date(date), "dd MMMM yyyy", { locale: ar });
  };

  const renderMessage = (message) => {
    const isOwnMessage = message.sender_email === currentUser?.email;
    const isSystem = message.message_type === "system";

    if (isSystem) {
      return (
        <div className="flex justify-center my-4">
          <p className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            {message.message}
          </p>
        </div>
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex gap-3 group ${isOwnMessage ? "flex-row-reverse" : ""}`}
      >
        {/* Avatar */}
        <div className="flex-shrink-0">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-white font-bold shadow-lg">
            {message.sender_name?.charAt(0) || "U"}
          </div>
        </div>

        {/* Message Content */}
        <div className={`flex-1 max-w-[70%] ${isOwnMessage ? "items-end" : ""}`}>
          <div className="flex items-center gap-2 mb-1">
            <p className={`text-sm font-semibold ${isOwnMessage ? "text-left" : ""}`}>
              {message.sender_name}
            </p>
            <p className="text-xs text-gray-500">
              {formatTime(message.created_date)}
            </p>
            {message.is_edited && (
              <Badge variant="outline" className="text-xs">معدلة</Badge>
            )}
          </div>

          <div className={`relative ${isOwnMessage ? "text-left" : ""}`}>
            {/* Message Bubble */}
            <div className={`rounded-2xl px-4 py-3 ${
              isOwnMessage 
                ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white" 
                : "bg-gray-100 text-gray-900"
            }`}>
              {/* Reply To */}
              {message.reply_to && (
                <div className={`text-xs mb-2 pb-2 border-b ${
                  isOwnMessage ? "border-white/20" : "border-gray-300"
                }`}>
                  <Reply className="w-3 h-3 inline ml-1" />
                  الرد على رسالة...
                </div>
              )}

              {/* Mentions */}
              {message.mentions && message.mentions.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {message.mentions.map((mention, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      @{mention}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Text Message */}
              {message.message_type === "text" && (
                <p className="text-sm whitespace-pre-wrap break-words">
                  {message.message}
                </p>
              )}

              {/* File Message */}
              {(message.message_type === "file" || message.message_type === "image") && (
                <div className="space-y-2">
                  {message.message && (
                    <p className="text-sm">{message.message}</p>
                  )}
                  <div className={`flex items-center gap-2 p-3 rounded-lg ${
                    isOwnMessage ? "bg-white/10" : "bg-white"
                  }`}>
                    {message.message_type === "image" ? (
                      <ImageIcon className="w-5 h-5" />
                    ) : (
                      <File className="w-5 h-5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {message.file_name || "ملف مرفق"}
                      </p>
                      {message.file_size && (
                        <p className="text-xs opacity-75">
                          {(message.file_size / 1024).toFixed(1)} KB
                        </p>
                      )}
                    </div>
                    {message.file_url && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => window.open(message.file_url, '_blank')}
                        className={isOwnMessage ? "text-white hover:bg-white/10" : ""}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Message Actions */}
            <div className={`absolute top-0 opacity-0 group-hover:opacity-100 transition-opacity ${
              isOwnMessage ? "left-full ml-2" : "right-full mr-2"
            }`}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onReply(message)}>
                    <Reply className="w-4 h-4 ml-2" />
                    رد
                  </DropdownMenuItem>
                  {isOwnMessage && (
                    <>
                      <DropdownMenuItem onClick={() => onEdit(message)}>
                        <Edit2 className="w-4 h-4 ml-2" />
                        تعديل
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => onDelete(message)}
                        className="text-red-600"
                      >
                        <Trash2 className="w-4 h-4 ml-2" />
                        حذف
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuItem>
                    <Pin className="w-4 h-4 ml-2" />
                    تثبيت
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const date = formatDate(message.created_date);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {});

  return (
    <ScrollArea className="flex-1 p-6" ref={scrollRef}>
      <div className="space-y-6">
        {Object.entries(groupedMessages).map(([date, dateMessages]) => (
          <div key={date}>
            {/* Date Divider */}
            <div className="flex items-center justify-center my-6">
              <div className="bg-gray-100 px-4 py-1 rounded-full">
                <p className="text-xs text-gray-600 font-medium">{date}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="space-y-4">
              {dateMessages.map((message) => (
                <div key={message.id}>
                  {renderMessage(message)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}