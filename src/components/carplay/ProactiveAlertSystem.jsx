import { base44 } from "@/api/base44Client";

class ProactiveAlertSystem {
  constructor() {
    this.alerts = [];
    this.activeMonitoring = false;
  }

  async startMonitoring(userEmail, currentLocation) {
    this.activeMonitoring = true;
    this.userEmail = userEmail;
    this.currentLocation = currentLocation;

    // Check for alerts every 2 minutes
    this.monitoringInterval = setInterval(() => {
      this.checkForAlerts();
    }, 120000);

    // Initial check
    await this.checkForAlerts();
  }

  stopMonitoring() {
    this.activeMonitoring = false;
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }
  }

  async checkForAlerts() {
    if (!this.activeMonitoring) return;

    const alerts = [];
    const now = new Date();

    try {
      // Check calendar events
      const calendarAlerts = await this.checkCalendarEvents(now);
      alerts.push(...calendarAlerts);

      // Check traffic conditions
      if (this.currentLocation) {
        const trafficAlerts = await this.checkTrafficConditions();
        alerts.push(...trafficAlerts);
      }

      // Check pending messages
      const messageAlerts = await this.checkPendingMessages();
      alerts.push(...messageAlerts);

      // Check contracts and deadlines
      const deadlineAlerts = await this.checkDeadlines(now);
      alerts.push(...deadlineAlerts);

      // Priority sort
      this.alerts = alerts.sort((a, b) => {
        const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      });

      return this.alerts;
    } catch (error) {
      console.error('Alert checking error:', error);
      return [];
    }
  }

  async checkCalendarEvents(now) {
    const alerts = [];
    const twoHoursFromNow = new Date(now.getTime() + 2 * 60 * 60000);

    try {
      // Fetch real Google Calendar events
      const { data } = await base44.functions.invoke('getCalendarEvents', {
        timeMin: now.toISOString(),
        timeMax: twoHoursFromNow.toISOString(),
        maxResults: 10
      });

      if (data.success && data.events) {
        data.events.forEach(event => {
          const eventStart = new Date(event.start?.dateTime || event.start?.date);
          const minutesUntil = Math.round((eventStart - now) / 60000);

          if (minutesUntil > 0 && minutesUntil <= 120) {
            const priority = minutesUntil <= 30 ? 'critical' : minutesUntil <= 60 ? 'high' : 'medium';
            
            alerts.push({
              type: 'calendar',
              priority: priority,
              title: minutesUntil <= 30 ? 'Meeting Starting Soon!' : 'Upcoming Meeting',
              message: `"${event.summary}" في ${minutesUntil} دقيقة${event.location ? ` - الموقع: ${event.location}` : ''}`,
              action: event.location ? 'navigate' : null,
              actionData: {
                destination: event.location,
                eventTime: eventStart
              },
              timestamp: now
            });
          }
        });
      }
    } catch (error) {
      console.log('Calendar check skipped:', error);
    }

    return alerts;
  }

  async checkTrafficConditions() {
    const alerts = [];

    // Simulate traffic analysis
    // In production, this would call Google Maps Traffic API
    const mockTrafficData = {
      condition: Math.random() > 0.7 ? 'heavy' : 'normal',
      delay: Math.floor(Math.random() * 20)
    };

    if (mockTrafficData.condition === 'heavy' && mockTrafficData.delay > 10) {
      alerts.push({
        type: 'traffic',
        priority: 'medium',
        title: 'Heavy Traffic Alert',
        message: `Heavy traffic ahead. Expect ${mockTrafficData.delay} minutes delay`,
        action: 'show_alternate_routes',
        timestamp: new Date()
      });
    }

    return alerts;
  }

  async checkPendingMessages() {
    const alerts = [];

    try {
      // Check for unread messages
      const messages = await base44.entities.ClientMessage.filter({
        client_email: this.userEmail,
        is_read: false
      }, '-created_date', 5);

      if (messages.length > 0) {
        alerts.push({
          type: 'message',
          priority: 'medium',
          title: 'Unread Messages',
          message: `You have ${messages.length} unread message${messages.length > 1 ? 's' : ''}`,
          action: 'read_messages',
          actionData: { messages },
          timestamp: new Date()
        });
      }
    } catch (error) {
      console.log('Message check skipped');
    }

    return alerts;
  }

  async checkDeadlines(now) {
    const alerts = [];
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60000);

    try {
      // Check contract deadlines
      const contracts = await base44.entities.Contract.filter({
        status: 'نشط'
      }, '-end_date', 20);

      contracts.forEach(contract => {
        const endDate = new Date(contract.end_date);
        if (endDate > now && endDate <= tomorrow) {
          alerts.push({
            type: 'deadline',
            priority: 'high',
            title: 'Contract Expiring Soon',
            message: `Contract "${contract.title}" expires tomorrow`,
            action: 'view_contract',
            actionData: { contractId: contract.id },
            timestamp: now
          });
        }
      });

      // Check invoice deadlines
      const invoices = await base44.entities.Invoice.filter({
        status: 'معلقة'
      }, '-due_date', 20);

      invoices.forEach(invoice => {
        const dueDate = new Date(invoice.due_date);
        if (dueDate > now && dueDate <= tomorrow) {
          alerts.push({
            type: 'deadline',
            priority: 'high',
            title: 'Invoice Due Tomorrow',
            message: `Invoice #${invoice.invoice_number} is due tomorrow`,
            action: 'view_invoice',
            actionData: { invoiceId: invoice.id },
            timestamp: now
          });
        }
      });
    } catch (error) {
      console.log('Deadline check skipped');
    }

    return alerts;
  }

  async analyzeRouteWithEvents(origin, destination, departureTime) {
    // Analyze route considering calendar events and traffic
    const analysis = {
      shouldLeaveNow: false,
      reason: '',
      suggestedDepartureTime: null,
      trafficDelay: 0
    };

    try {
      // Check if there are calendar events at destination
      const events = await this.checkCalendarEvents(new Date());
      const relevantEvent = events.find(e => 
        e.actionData?.destination?.toLowerCase().includes(destination.toLowerCase())
      );

      if (relevantEvent) {
        // Calculate with traffic
        const baseTime = 30; // minutes (would be calculated by Maps API)
        const trafficDelay = Math.floor(Math.random() * 20);
        const totalTime = baseTime + trafficDelay;
        const eventTime = new Date(relevantEvent.timestamp);
        const timeUntilEvent = (eventTime - new Date()) / 60000;

        if (timeUntilEvent <= totalTime + 10) {
          analysis.shouldLeaveNow = true;
          analysis.reason = `Heavy traffic detected. You should leave now to arrive on time for "${relevantEvent.title}"`;
          analysis.trafficDelay = trafficDelay;
        }
      }
    } catch (error) {
      console.error('Route analysis error:', error);
    }

    return analysis;
  }

  getActiveAlerts() {
    return this.alerts;
  }

  dismissAlert(alertId) {
    this.alerts = this.alerts.filter(a => a.timestamp.getTime() !== alertId);
  }
}

export default new ProactiveAlertSystem();