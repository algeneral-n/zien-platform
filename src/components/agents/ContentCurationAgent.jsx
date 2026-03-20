import React from "react";
import { base44 } from "@/api/base44Client";

export default class ContentCurationAgent {
  
  static async suggestContent(userContext) {
    try {
      const { currentPage, userRole, recentActivity } = userContext;
      
      // Get relevant documents based on context
      const suggestions = await this.getCuratedContent(currentPage, userRole, recentActivity);
      
      return {
        success: true,
        suggestions: suggestions
      };
    } catch (error) {
      console.error('Content Curation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  static async getCuratedContent(currentPage, userRole, recentActivity) {
    const suggestions = [];
    
    // Page-specific content
    const pageContent = {
      'Invoices': [
        {
          type: 'guide',
          title: 'دليل إنشاء الفواتير الاحترافية',
          description: 'تعلم كيفية إنشاء فواتير احترافية بسهولة',
          url: '/help/invoices-guide',
          icon: '📄'
        },
        {
          type: 'template',
          title: 'قوالب فواتير جاهزة',
          description: 'استخدم قوالب جاهزة لتسريع عملك',
          url: '/templates/invoices',
          icon: '📋'
        },
        {
          type: 'video',
          title: 'فيديو: إدارة الفواتير',
          description: 'شرح مفصل بالفيديو لإدارة الفواتير',
          url: '/tutorials/invoices-video',
          icon: '🎥'
        }
      ],
      'Dashboard': [
        {
          type: 'article',
          title: 'فهم لوحة التحكم',
          description: 'دليل شامل لفهم جميع مؤشرات لوحة التحكم',
          url: '/help/dashboard-guide',
          icon: '📊'
        },
        {
          type: 'tips',
          title: 'نصائح لتحسين الأداء',
          description: 'نصائح لتحسين إنتاجيتك في المنصة',
          url: '/tips/productivity',
          icon: '💡'
        }
      ],
      'HRSystem': [
        {
          type: 'guide',
          title: 'إدارة الموارد البشرية',
          description: 'دليل شامل لإدارة الموظفين والرواتب',
          url: '/help/hr-guide',
          icon: '👥'
        },
        {
          type: 'checklist',
          title: 'قائمة التحقق لتعيين موظف جديد',
          description: 'خطوات تعيين موظف جديد',
          url: '/checklists/new-employee',
          icon: '✅'
        }
      ],
      'Payments': [
        {
          type: 'guide',
          title: 'إدارة المدفوعات والتحصيل',
          description: 'أفضل الممارسات لإدارة المدفوعات',
          url: '/help/payments-guide',
          icon: '💳'
        }
      ]
    };
    
    // Get page-specific content
    if (pageContent[currentPage]) {
      suggestions.push(...pageContent[currentPage]);
    }
    
    // Role-specific content
    if (userRole === 'admin') {
      suggestions.push({
        type: 'admin',
        title: 'دليل المدير',
        description: 'صلاحيات المدير وأدواته المتقدمة',
        url: '/help/admin-guide',
        icon: '🔐'
      });
    }
    
    // AI-powered contextual suggestions
    if (recentActivity?.includes('search')) {
      suggestions.push({
        type: 'search',
        title: 'نصائح البحث المتقدم',
        description: 'استخدم البحث المتقدم للعثور على ما تريد بسرعة',
        url: '/help/search-tips',
        icon: '🔍'
      });
    }
    
    // General helpful content
    suggestions.push({
      type: 'faq',
      title: 'الأسئلة الشائعة',
      description: 'إجابات للأسئلة الأكثر شيوعاً',
      url: '/help/faq',
      icon: '❓'
    });
    
    return suggestions;
  }

  static async searchKnowledgeBase(query) {
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `ابحث في قاعدة المعرفة عن: "${query}"

قدم أفضل 3-5 مقالات أو موارد ذات صلة بهذا الاستفسار.`,
        add_context_from_internet: false
      });

      return {
        success: true,
        results: response
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}