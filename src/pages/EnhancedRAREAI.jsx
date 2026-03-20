import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, FileText, Mic, MessageSquare, Calendar, 
  FileSignature, Shield, Users, Sparkles
} from "lucide-react";
import { motion } from "framer-motion";
import DocumentAnalyzer from "../components/rare/DocumentAnalyzer";
import MeetingSummarizer from "../components/rare/MeetingSummarizer";
import AutoResponseGenerator from "../components/rare/AutoResponseGenerator";
import CalendarIntegration from "../components/integrations/CalendarIntegration";
import PermissionMatrix from "../components/permissions/PermissionMatrix";
import { useLanguage } from "../components/hooks/useLanguage";

/**
 * RARE AI المحسن
 * مركز شامل للذكاء الاصطناعي والتكاملات
 */
export default function EnhancedRAREAI() {
  const { t, currentLang } = useLanguage();
  const [activeTab, setActiveTab] = useState("documents");
  const [company, setCompany] = useState(null);

  React.useEffect(() => {
    loadCompany();
  }, []);

  const loadCompany = async () => {
    try {
      const { base44 } = await import("@/api/base44Client");
      const user = await base44.auth.me();
      const companies = await base44.entities.Company.filter({ admin_email: user.email });
      if (companies.length > 0) {
        setCompany(companies[0]);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const tabs = currentLang === 'ar' ? [
    { id: "documents", label: "تحليل المستندات", icon: FileText, color: "blue" },
    { id: "meetings", label: "ملخصات الاجتماعات", icon: Mic, color: "purple" },
    { id: "responses", label: "الردود الآلية", icon: MessageSquare, color: "green" },
    { id: "calendar", label: "التقويم", icon: Calendar, color: "orange" },
    { id: "permissions", label: "الصلاحيات", icon: Shield, color: "red" }
  ] : [
    { id: "documents", label: "Document Analysis", icon: FileText, color: "blue" },
    { id: "meetings", label: "Meeting Summaries", icon: Mic, color: "purple" },
    { id: "responses", label: "Auto Responses", icon: MessageSquare, color: "green" },
    { id: "calendar", label: "Calendar", icon: Calendar, color: "orange" },
    { id: "permissions", label: "Permissions", icon: Shield, color: "red" }
  ];

  return (
    <div className="space-y-6" dir={currentLang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Brain className="w-10 h-10" />
              {currentLang === 'ar' ? 'RARE AI المحسن' : 'Enhanced RARE AI'}
            </h1>
            <p className="opacity-90 mt-1">
              {currentLang === 'ar' 
                ? '🤖 مركز الذكاء الاصطناعي الشامل'
                : '🤖 Comprehensive AI Center'}
            </p>
          </div>
          <Badge className="bg-white/20 text-white px-4 py-2">
            <Sparkles className="w-5 h-5 ml-2" />
            AI Powered
          </Badge>
        </div>
      </div>

      {/* RARE Full-body Character */}
      <img
        src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6915e18c2e5fc6059e036114/260895ee5_6414f8da-c185-480f-96ea-54810e90ca2a.png"
        alt="RARE Character"
        className="pointer-events-none select-none fixed bottom-0 right-4 w-[220px] md:w-[340px] lg:w-[420px] drop-shadow-[0_20px_60px_rgba(0,180,216,0.25)]"
      />

       {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: currentLang === 'ar' ? 'تحليل المستندات' : 'Document Analysis', value: "AI", color: "from-blue-500 to-cyan-500" },
          { label: currentLang === 'ar' ? 'ملخصات صوتية' : 'Audio Summaries', value: "AI", color: "from-purple-500 to-pink-500" },
          { label: currentLang === 'ar' ? 'ردود ذكية' : 'Smart Responses', value: "AI", color: "from-green-500 to-emerald-500" },
          { label: currentLang === 'ar' ? 'التقويم' : 'Calendar', value: "✓", color: "from-orange-500 to-red-500" },
          { label: currentLang === 'ar' ? 'الصلاحيات' : 'Permissions', value: "✓", color: "from-red-500 to-pink-500" }
        ].map((stat, i) => (
          <Card key={i} className={`bg-gradient-to-br ${stat.color} text-white border-0`}>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs opacity-90">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-3 md:grid-cols-5 w-full">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <TabsTrigger key={tab.id} value={tab.id} className="gap-2">
                <Icon className="w-4 h-4" />
                <span className="hidden md:inline">{tab.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value="documents">
          <DocumentAnalyzer />
        </TabsContent>

        <TabsContent value="meetings">
          <MeetingSummarizer />
        </TabsContent>

        <TabsContent value="responses">
          <AutoResponseGenerator />
        </TabsContent>

        <TabsContent value="calendar">
          <CalendarIntegration />
        </TabsContent>

        <TabsContent value="permissions">
          <PermissionMatrix companyId={company?.id} />
        </TabsContent>
      </Tabs>

      {/* Footer Note */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardContent className="p-4 text-center">
          <p className="text-sm text-gray-700">
            💡 {currentLang === 'ar' 
              ? 'RARE AI يتعلم من تفاعلاتك ويتحسن مع كل استخدام'
              : 'RARE AI learns from your interactions and improves with every use'}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}