import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import KnowledgeBaseManager from "../components/knowledge/KnowledgeBaseManager";
import AnalyticsTracker from "../components/analytics/AnalyticsTracker";
import { BookOpen } from "lucide-react";

export default function KnowledgeBasePage() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
    AnalyticsTracker.trackPageView('KnowledgeBase');
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 rounded-3xl p-8 text-white shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
            <BookOpen className="w-10 h-10 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold mb-2">📚 قاعدة المعرفة</h1>
            <p className="text-lg text-white/90">
              ابحث واستكشف جميع الموارد والوثائق بذكاء اصطناعي
            </p>
          </div>
        </div>
      </div>

      {user && <KnowledgeBaseManager user={user} />}
    </div>
  );
}