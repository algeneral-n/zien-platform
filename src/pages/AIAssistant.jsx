import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import RAREChat from "../components/rare/RAREChat";
import RAREReportGenerator from "../components/rare/RAREReportGenerator";
import RAREIntegrationSuggestions from "../components/rare/RAREIntegrationSuggestions";
import RAREUserManagement from "../components/rare/RAREUserManagement";
import MeetingSummarizer from "../components/ai/MeetingSummarizer";
import FollowUpEmailGenerator from "../components/ai/FollowUpEmailGenerator";
import WorkflowOptimizer from "../components/ai/WorkflowOptimizer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bot, FileText, Plug, UserCog, Calendar, Mail, Zap } from "lucide-react";

export default function AIAssistant() {
  const [user, setUser] = useState(null);
  const [company, setCompany] = useState(null);
  const [currentLanguage, setCurrentLanguage] = useState(() => localStorage.getItem('language') || 'ar');
  
  const t = (ar, en) => currentLanguage === 'ar' ? ar : en;

  useEffect(() => {
    loadData();
    
    const handleLanguageChange = () => {
      setCurrentLanguage(localStorage.getItem('language') || 'ar');
    };
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  const loadData = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      
      const companies = await base44.entities.Company.filter({ admin_email: userData.email });
      if (companies.length > 0) setCompany(companies[0]);
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{t('مساعد RARE الذكي', 'RARE AI Assistant')}</h1>
        <p className="text-gray-600 mt-2">{t('مساعد ذكاء اصطناعي شامل لإدارة أعمالك', 'Comprehensive AI assistant for your business')}</p>
      </div>
      
      <Tabs defaultValue="chat" className="w-full">
        <TabsList className="grid w-full grid-cols-7 gap-1">
          <TabsTrigger value="chat" className="flex items-center gap-2">
            <Bot className="w-4 h-4" />
            <span className="hidden md:inline">{t('محادثة', 'Chat')}</span>
          </TabsTrigger>
          <TabsTrigger value="meeting" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span className="hidden md:inline">{t('اجتماعات', 'Meetings')}</span>
          </TabsTrigger>
          <TabsTrigger value="email" className="flex items-center gap-2">
            <Mail className="w-4 h-4" />
            <span className="hidden md:inline">{t('رسائل', 'Emails')}</span>
          </TabsTrigger>
          <TabsTrigger value="workflow" className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            <span className="hidden md:inline">{t('تحسين', 'Optimize')}</span>
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            <span className="hidden md:inline">{t('تقارير', 'Reports')}</span>
          </TabsTrigger>
          <TabsTrigger value="integrations" className="flex items-center gap-2">
            <Plug className="w-4 h-4" />
            <span className="hidden md:inline">{t('تكاملات', 'Integrations')}</span>
          </TabsTrigger>
          <TabsTrigger value="management" className="flex items-center gap-2">
            <UserCog className="w-4 h-4" />
            <span className="hidden md:inline">{t('إدارة', 'Management')}</span>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="chat" className="mt-6">
          <div className="h-[calc(100vh-300px)]">
            <RAREChat user={user} />
          </div>
        </TabsContent>

        <TabsContent value="meeting" className="mt-6">
          <MeetingSummarizer currentLanguage={currentLanguage} />
        </TabsContent>

        <TabsContent value="email" className="mt-6">
          <FollowUpEmailGenerator currentLanguage={currentLanguage} />
        </TabsContent>

        <TabsContent value="workflow" className="mt-6">
          <WorkflowOptimizer currentLanguage={currentLanguage} />
        </TabsContent>
        
        <TabsContent value="reports" className="mt-6">
          {company ? (
            <RAREReportGenerator companyId={company.id} />
          ) : (
            <div className="text-center p-12 text-gray-500">
              {t('الرجاء تسجيل شركة أولاً', 'Please register a company first')}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="integrations" className="mt-6">
          {company ? (
            <RAREIntegrationSuggestions companyId={company.id} />
          ) : (
            <div className="text-center p-12 text-gray-500">
              {t('الرجاء تسجيل شركة أولاً', 'Please register a company first')}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="management" className="mt-6">
          <RAREUserManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
}