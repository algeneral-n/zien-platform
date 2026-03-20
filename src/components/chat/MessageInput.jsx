import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Send, Paperclip, Smile, X, AtSign, Loader2, Image as ImageIcon 
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export default function MessageInput({ 
  channelId, 
  onSend, 
  replyTo, 
  onCancelReply,
  channelMembers 
}) {
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionSearch, setMentionSearch] = useState("");
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadPromises = files.map(async (file) => {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        return {
          url: file_url,
          name: file.name,
          size: file.size,
          type: file.type.startsWith('image/') ? 'image' : 'file'
        };
      });
      
      const uploaded = await Promise.all(uploadPromises);
      setUploadedFiles([...uploadedFiles, ...uploaded]);
    } catch (error) {
      console.error("Error uploading files:", error);
      alert("حدث خطأ أثناء رفع الملفات");
    } finally {
      setUploading(false);
    }
  };

  const handleSend = () => {
    if (!message.trim() && uploadedFiles.length === 0) return;

    // Extract mentions from message
    const mentionRegex = /@(\w+)/g;
    const mentions = [];
    let match;
    while ((match = mentionRegex.exec(message)) !== null) {
      mentions.push(match[1]);
    }

    if (uploadedFiles.length > 0) {
      // Send files as separate messages
      uploadedFiles.forEach(file => {
        onSend({
          message: message,
          message_type: file.type,
          file_url: file.url,
          file_name: file.name,
          file_size: file.size,
          mentions: mentions.length > 0 ? mentions : undefined,
          reply_to: replyTo?.id
        });
      });
    } else {
      // Send text message
      onSend({
        message: message,
        message_type: "text",
        mentions: mentions.length > 0 ? mentions : undefined,
        reply_to: replyTo?.id
      });
    }

    setMessage("");
    setUploadedFiles([]);
    if (onCancelReply) onCancelReply();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }

    // Check for @ mention
    if (e.key === '@') {
      setShowMentions(true);
    }
  };

  const insertMention = (userName) => {
    const textarea = textareaRef.current;
    const cursorPosition = textarea.selectionStart;
    const textBeforeCursor = message.substring(0, cursorPosition);
    const textAfterCursor = message.substring(cursorPosition);
    
    // Find the last @ symbol
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');
    const newText = textBeforeCursor.substring(0, lastAtIndex) + `@${userName} ` + textAfterCursor;
    
    setMessage(newText);
    setShowMentions(false);
    textarea.focus();
  };

  const filteredMembers = channelMembers?.filter(member => 
    member.user_name.toLowerCase().includes(mentionSearch.toLowerCase())
  ) || [];

  return (
    <div className="border-t border-pink-100 bg-white p-4">
      {/* Reply To */}
      {replyTo && (
        <div className="flex items-center justify-between mb-3 p-2 bg-pink-50 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="w-1 h-8 bg-pink-500 rounded"></div>
            <div>
              <p className="text-xs text-gray-600">الرد على {replyTo.sender_name}</p>
              <p className="text-sm text-gray-900 truncate max-w-md">
                {replyTo.message}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onCancelReply}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Uploaded Files Preview */}
      {uploadedFiles.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {uploadedFiles.map((file, idx) => (
            <div key={idx} className="flex items-center gap-2 bg-pink-50 px-3 py-2 rounded-lg">
              {file.type === 'image' ? (
                <ImageIcon className="w-4 h-4 text-pink-600" />
              ) : (
                <Paperclip className="w-4 h-4 text-pink-600" />
              )}
              <span className="text-sm">{file.name}</span>
              <button
                onClick={() => setUploadedFiles(uploadedFiles.filter((_, i) => i !== idx))}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="flex items-end gap-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          className="hidden"
          multiple
          accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
        />

        <Button
          variant="ghost"
          size="icon"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="hover:bg-pink-50"
        >
          {uploading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Paperclip className="w-5 h-5" />
          )}
        </Button>

        <Popover open={showMentions} onOpenChange={setShowMentions}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-pink-50"
            >
              <AtSign className="w-5 h-5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64" align="start">
            <div className="space-y-2">
              <p className="text-sm font-semibold">الإشارة إلى عضو</p>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {filteredMembers.map((member) => (
                  <button
                    key={member.id}
                    onClick={() => insertMention(member.user_name)}
                    className="w-full text-right px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <p className="text-sm font-medium">{member.user_name}</p>
                    <p className="text-xs text-gray-600">{member.user_email}</p>
                  </button>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <div className="flex-1">
          <Textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="اكتب رسالتك... (@ للإشارة، Enter للإرسال)"
            className="min-h-[60px] max-h-[200px] resize-none"
          />
        </div>

        <Button
          onClick={handleSend}
          disabled={!message.trim() && uploadedFiles.length === 0}
          className="bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700"
        >
          <Send className="w-5 h-5" />
        </Button>
      </div>

      <p className="text-xs text-gray-500 mt-2">
        اضغط Enter للإرسال، Shift+Enter لسطر جديد
      </p>
    </div>
  );
}