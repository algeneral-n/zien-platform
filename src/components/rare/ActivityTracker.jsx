import { base44 } from "@/api/base44Client";

export default class ActivityTracker {
  
  static async trackActivity(activityData) {
    try {
      const user = await base44.auth.me();
      if (!user?.email) return;
      
      await base44.entities.UserActivityLog.create({
        user_email: user.email,
        timestamp: new Date().toISOString(),
        ...activityData
      });
    } catch (error) {
      console.error('Activity tracking error:', error);
    }
  }

  static async trackPageView(pageName) {
    await this.trackActivity({
      activity_type: 'page_view',
      page_name: pageName
    });
  }

  static async trackSearch(query) {
    await this.trackActivity({
      activity_type: 'search',
      search_query: query
    });
  }

  static async trackAction(action, details = {}) {
    await this.trackActivity({
      activity_type: 'action',
      action_details: details
    });
  }

  static async getActivitySummary(userEmail, days = 7) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);
      
      const activities = await base44.entities.UserActivityLog.filter({
        user_email: userEmail
      }, '-timestamp', 1000);
      
      const recentActivities = activities.filter(a => 
        new Date(a.timestamp || a.created_date) > cutoffDate
      );
      
      return {
        total_activities: recentActivities.length,
        page_views: recentActivities.filter(a => a.activity_type === 'page_view').length,
        searches: recentActivities.filter(a => a.activity_type === 'search').length,
        actions: recentActivities.filter(a => a.activity_type === 'action').length,
        most_visited_pages: this.getMostVisitedPages(recentActivities),
        common_searches: this.getCommonSearches(recentActivities)
      };
    } catch (error) {
      console.error('Get activity summary error:', error);
      return null;
    }
  }

  static getMostVisitedPages(activities) {
    const pageViews = activities.filter(a => a.activity_type === 'page_view');
    const pageCounts = {};
    
    pageViews.forEach(a => {
      pageCounts[a.page_name] = (pageCounts[a.page_name] || 0) + 1;
    });
    
    return Object.entries(pageCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([page, count]) => ({ page, count }));
  }

  static getCommonSearches(activities) {
    const searches = activities.filter(a => a.activity_type === 'search' && a.search_query);
    const searchCounts = {};
    
    searches.forEach(a => {
      searchCounts[a.search_query] = (searchCounts[a.search_query] || 0) + 1;
    });
    
    return Object.entries(searchCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([query, count]) => ({ query, count }));
  }

  static async getContextAwareSuggestions(userEmail) {
    try {
      const summary = await this.getActivitySummary(userEmail, 7);
      
      if (!summary) return [];
      
      const suggestions = [];
      
      // Suggest based on most visited pages
      if (summary.most_visited_pages.length > 0) {
        const topPage = summary.most_visited_pages[0];
        suggestions.push({
          type: 'workflow',
          title: `تسريع عملك في ${topPage.page}`,
          description: 'استخدم الاختصارات الصوتية لتوفير الوقت',
          action: 'setup_shortcuts',
          priority: 'high'
        });
      }
      
      // Suggest based on search patterns
      if (summary.common_searches.length > 0) {
        suggestions.push({
          type: 'search',
          title: 'حفظ عمليات البحث المتكررة',
          description: 'احفظ عمليات البحث الشائعة للوصول السريع',
          action: 'save_searches',
          priority: 'medium'
        });
      }
      
      return suggestions;
    } catch (error) {
      console.error('Get suggestions error:', error);
      return [];
    }
  }
}