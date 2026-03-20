import { base44 } from "@/api/base44Client";

class AnalyticsTracker {
  constructor() {
    this.sessionId = this.generateSessionId();
    this.startTime = Date.now();
  }

  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async trackEvent(eventType, eventData = {}) {
    try {
      const user = await base44.auth.me();
      
      await base44.entities.AnalyticsEvent.create({
        user_email: user.email,
        event_type: eventType,
        event_name: eventData.name,
        page_name: eventData.page,
        feature_name: eventData.feature,
        metadata: eventData.metadata || {},
        duration_seconds: eventData.duration,
        success: eventData.success !== false,
        session_id: this.sessionId
      });
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  }

  trackPageView(pageName) {
    this.trackEvent('page_view', { page: pageName });
  }

  trackFeatureUse(featureName, metadata = {}) {
    this.trackEvent('feature_used', { feature: featureName, metadata });
  }

  trackSearch(query, resultsCount) {
    this.trackEvent('search_performed', { 
      name: query,
      metadata: { results_count: resultsCount }
    });
  }

  trackDocumentAction(action, documentType) {
    this.trackEvent(action === 'create' ? 'document_created' : 'document_exported', {
      metadata: { document_type: documentType }
    });
  }

  trackButtonClick(buttonName, context = {}) {
    this.trackEvent('button_clicked', {
      name: buttonName,
      metadata: context
    });
  }

  trackFormSubmit(formName, success = true) {
    this.trackEvent('form_submitted', {
      name: formName,
      success,
      metadata: { form_name: formName }
    });
  }

  trackIntegrationUse(integrationName) {
    this.trackEvent('integration_used', {
      feature: integrationName
    });
  }

  trackAIQuery(query, responseTime) {
    this.trackEvent('ai_query', {
      name: query,
      duration: responseTime / 1000,
      metadata: { query }
    });
  }
}

export default new AnalyticsTracker();