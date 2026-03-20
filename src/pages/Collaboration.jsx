import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageSquare, CheckSquare, Users } from "lucide-react";
import TeamChat from "../components/collaboration/TeamChat";
import TeamTaskBoard from "../components/collaboration/TeamTaskBoard";

export default function Collaboration() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  if (!user) return <div className="text-center py-12">جاري التحميل...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl p-8 text-white shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
            <Users className="w-10 h-10 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold mb-2">تعاون الفريق</h1>
            <p className="text-lg text-white/90">دردشة ومهام ومشاريع مشتركة</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="chat" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="chat" className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            الدردشة
          </TabsTrigger>
          <TabsTrigger value="tasks" className="flex items-center gap-2">
            <CheckSquare className="w-4 h-4" />
            المهام
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chat">
          <TeamChat user={user} />
        </TabsContent>

        <TabsContent value="tasks">
          <TeamTaskBoard user={user} />
        </TabsContent>
      </Tabs>
    </div>
  );
}