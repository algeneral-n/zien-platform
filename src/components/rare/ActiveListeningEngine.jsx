import { base44 } from "@/api/base44Client";

export default class ActiveListeningEngine {
  
  static isListening = false;
  static listeners = [];
  
  static async startActiveListening(onTrigger) {
    if (this.isListening) return;
    
    this.isListening = true;
    this.listeners.push(onTrigger);
    
    // Monitor system events
    this.monitorSystemAlerts();
    this.monitorUserActivity();
    this.monitorCriticalEvents();
  }
  
  static stopActiveListening() {
    this.isListening = false;
    this.listeners = [];
  }
  
  static async monitorSystemAlerts() {
    const checkInterval = setInterval(async () => {
      if (!this.isListening) {
        clearInterval(checkInterval);
        return;
      }
      
      try {
        // Check for critical alerts
        const criticalAlerts = await base44.entities.RARELog.filter({
          severity: 'critical',
          auto_resolved: false
        }, '-created_date', 5);
        
        if (criticalAlerts.length > 0) {
          this.triggerListeners({
            type: 'critical_alert',
            message: `⚠️ تنبيه حرج: ${criticalAlerts[0].title}`,
            action: 'show_alert',
            data: criticalAlerts[0]
          });
        }
      } catch (error) {
        console.error('Monitor alerts error:', error);
      }
    }, 30000); // Check every 30 seconds
  }
  
  static async monitorUserActivity() {
    let lastActivity = Date.now();
    
    const activityEvents = ['mousemove', 'keydown', 'click', 'scroll'];
    
    activityEvents.forEach(event => {
      document.addEventListener(event, () => {
        lastActivity = Date.now();
      });
    });
    
    // Check for inactivity
    const inactivityCheck = setInterval(() => {
      if (!this.isListening) {
        clearInterval(inactivityCheck);
        return;
      }
      
      const inactiveTime = Date.now() - lastActivity;
      
      // After 5 minutes of inactivity, check for pending tasks
      if (inactiveTime > 5 * 60 * 1000) {
        this.checkPendingWork();
        lastActivity = Date.now(); // Reset to avoid repeated checks
      }
    }, 60000); // Check every minute
  }
  
  static async checkPendingWork() {
    try {
      const user = await base44.auth.me();
      
      // Check pending invoices
      const pendingInvoices = await base44.entities.Invoice.filter({
        status: 'مسودة',
        created_by: user.email
      });
      
      if (pendingInvoices.length > 0) {
        this.triggerListeners({
          type: 'pending_work',
          message: `💼 لديك ${pendingInvoices.length} فاتورة معلقة. هل تريد المتابعة؟`,
          action: 'suggest_completion',
          data: { type: 'invoices', count: pendingInvoices.length }
        });
      }
      
      // Check overdue tasks
      try {
        const tasks = await base44.entities.Task.filter({
          status: { $ne: 'done' }
        });
        
        const overdue = tasks.filter(t => {
          if (!t.due_date) return false;
          return new Date(t.due_date) < new Date();
        });
        
        if (overdue.length > 0) {
          this.triggerListeners({
            type: 'overdue_tasks',
            message: `⏰ لديك ${overdue.length} مهمة متأخرة. هل تريد مراجعتها؟`,
            action: 'show_tasks',
            data: { type: 'tasks', count: overdue.length }
          });
        }
      } catch (e) {
        // Tasks entity might not exist
      }
    } catch (error) {
      console.error('Check pending work error:', error);
    }
  }
  
  static async monitorCriticalEvents() {
    const checkInterval = setInterval(async () => {
      if (!this.isListening) {
        clearInterval(checkInterval);
        return;
      }
      
      try {
        const user = await base44.auth.me();
        
        // Check for payment reminders
        const invoices = await base44.entities.Invoice.filter({
          status: 'معلقة'
        });
        
        const dueToday = invoices.filter(i => {
          if (!i.due_date) return false;
          const dueDate = new Date(i.due_date);
          const today = new Date();
          return dueDate.toDateString() === today.toDateString();
        });
        
        if (dueToday.length > 0) {
          this.triggerListeners({
            type: 'payment_due',
            message: `💰 ${dueToday.length} فاتورة مستحقة اليوم`,
            action: 'show_invoices',
            data: { invoices: dueToday }
          });
        }
      } catch (error) {
        console.error('Monitor events error:', error);
      }
    }, 3600000); // Check every hour
  }
  
  static triggerListeners(event) {
    this.listeners.forEach(listener => {
      try {
        listener(event);
      } catch (error) {
        console.error('Listener error:', error);
      }
    });
  }
}