import { base44 } from "@/api/base44Client";

class ContextLearningEngine {
  constructor() {
    this.preferences = {};
    this.patterns = [];
    this.feedback = [];
  }

  async analyzeUserHistory(userEmail) {
    try {
      // Fetch user activity logs
      const [activities, interactions, feedbacks] = await Promise.all([
        base44.entities.UserActivityLog.filter({ user_email: userEmail }, '-created_date', 200),
        base44.entities.AgentInteractionHistory.filter({ user_email: userEmail }, '-created_date', 100),
        base44.entities.RAREFeedback.filter({ user_email: userEmail }, '-created_date', 100)
      ]);

      // Analyze patterns
      this.preferences = this.extractPreferences(activities, interactions);
      this.patterns = this.identifyPatterns(activities);
      this.feedback = this.processFeedback(feedbacks);

      return {
        preferences: this.preferences,
        patterns: this.patterns,
        suggestionScore: this.calculateSuggestionScore()
      };
    } catch (error) {
      console.error('Context learning error:', error);
      return { preferences: {}, patterns: [], suggestionScore: 0 };
    }
  }

  extractPreferences(activities, interactions) {
    const preferences = {
      frequentDestinations: {},
      preferredTimes: {},
      communicationPatterns: {},
      routePreferences: {},
      commandStyle: 'direct',
      responseLength: 'concise'
    };

    // Analyze frequent destinations
    activities.forEach(activity => {
      if (activity.activity_type === 'navigation') {
        const dest = activity.metadata?.destination;
        if (dest) {
          preferences.frequentDestinations[dest] = 
            (preferences.frequentDestinations[dest] || 0) + 1;
        }
      }

      // Analyze time patterns
      const hour = new Date(activity.created_date).getHours();
      const timeSlot = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
      preferences.preferredTimes[timeSlot] = 
        (preferences.preferredTimes[timeSlot] || 0) + 1;
    });

    // Analyze interaction style
    interactions.forEach(interaction => {
      if (interaction.query?.length < 50) {
        preferences.commandStyle = 'direct';
      } else {
        preferences.commandStyle = 'conversational';
      }
    });

    return preferences;
  }

  identifyPatterns(activities) {
    const patterns = [];
    const grouped = this.groupByTimeAndAction(activities);

    // Identify recurring patterns
    Object.entries(grouped).forEach(([key, items]) => {
      if (items.length >= 3) {
        patterns.push({
          type: 'recurring',
          action: items[0].activity_type,
          frequency: items.length,
          timePattern: key,
          confidence: items.length / activities.length,
          metadata: items[0].metadata
        });
      }
    });

    // Identify sequential patterns
    for (let i = 0; i < activities.length - 2; i++) {
      const sequence = [activities[i], activities[i+1], activities[i+2]];
      const actionSequence = sequence.map(a => a.activity_type).join('->');
      
      if (this.isSignificantSequence(actionSequence)) {
        patterns.push({
          type: 'sequential',
          sequence: actionSequence,
          actions: sequence,
          confidence: 0.7
        });
      }
    }

    return patterns;
  }

  groupByTimeAndAction(activities) {
    const grouped = {};
    
    activities.forEach(activity => {
      const date = new Date(activity.created_date);
      const hour = date.getHours();
      const day = date.getDay();
      const key = `${day}-${hour}-${activity.activity_type}`;
      
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(activity);
    });

    return grouped;
  }

  isSignificantSequence(sequence) {
    const significantSequences = [
      'navigation->search->message',
      'search->navigation->call',
      'message->navigation->search'
    ];
    
    return significantSequences.some(sig => sequence.includes(sig));
  }

  processFeedback(feedbacks) {
    return feedbacks.map(fb => ({
      suggestionType: fb.suggestion_type,
      accepted: fb.action === 'accepted',
      score: fb.rating || (fb.action === 'accepted' ? 1 : -1),
      context: fb.context
    }));
  }

  calculateSuggestionScore() {
    if (this.feedback.length === 0) return 0.5;
    
    const accepted = this.feedback.filter(f => f.accepted).length;
    return accepted / this.feedback.length;
  }

  async generateProactiveSuggestions(context) {
    const suggestions = [];
    const now = new Date();
    const hour = now.getHours();

    // Time-based suggestions
    if (this.patterns.some(p => p.timePattern?.includes(`${now.getDay()}-${hour}`))) {
      const pattern = this.patterns.find(p => p.timePattern?.includes(`${now.getDay()}-${hour}`));
      suggestions.push({
        type: 'time_based',
        message: `Based on your routine, you usually ${pattern.action} around this time.`,
        action: pattern.action,
        metadata: pattern.metadata,
        confidence: pattern.confidence
      });
    }

    // Frequent destination suggestions
    const topDestinations = Object.entries(this.preferences.frequentDestinations)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    if (topDestinations.length > 0 && hour >= 16 && hour <= 19) {
      suggestions.push({
        type: 'destination',
        message: `Would you like directions to ${topDestinations[0][0]}? You often go there at this time.`,
        action: 'navigate',
        destination: topDestinations[0][0],
        confidence: 0.8
      });
    }

    return suggestions;
  }

  async recordFeedback(suggestionId, action, context, userEmail) {
    try {
      await base44.entities.RAREFeedback.create({
        user_email: userEmail,
        suggestion_type: context.type,
        suggestion_id: suggestionId,
        action: action,
        context: JSON.stringify(context),
        rating: action === 'accepted' ? 1 : action === 'rejected' ? -1 : 0
      });

      // Update internal feedback
      this.feedback.push({
        suggestionType: context.type,
        accepted: action === 'accepted',
        score: action === 'accepted' ? 1 : -1,
        context: context
      });

      return true;
    } catch (error) {
      console.error('Feedback recording error:', error);
      return false;
    }
  }

  async identifyAutomationOpportunities(userEmail) {
    const opportunities = [];

    // Analyze for repetitive tasks
    const repetitiveTasks = this.patterns.filter(p => p.frequency >= 5);
    
    repetitiveTasks.forEach(task => {
      opportunities.push({
        type: 'automation',
        title: `Automate ${task.action}`,
        description: `You perform this action ${task.frequency} times. Would you like to automate it?`,
        automation: {
          trigger: task.timePattern,
          action: task.action,
          metadata: task.metadata
        },
        priority: task.frequency > 10 ? 'high' : 'medium',
        estimatedTimeSaved: `${task.frequency * 2} minutes/week`
      });
    });

    // Workflow optimization suggestions
    const sequentialPatterns = this.patterns.filter(p => p.type === 'sequential');
    sequentialPatterns.forEach(pattern => {
      opportunities.push({
        type: 'workflow',
        title: 'Optimize workflow',
        description: `I noticed you often ${pattern.sequence}. I can combine these steps.`,
        optimization: {
          current: pattern.sequence,
          optimized: this.suggestOptimizedWorkflow(pattern)
        },
        priority: 'medium'
      });
    });

    return opportunities;
  }

  suggestOptimizedWorkflow(pattern) {
    // Simplified workflow optimization logic
    const steps = pattern.sequence.split('->');
    return steps.length > 2 ? `${steps[0]}->${steps[steps.length-1]} (automated)` : pattern.sequence;
  }
}

export default new ContextLearningEngine();