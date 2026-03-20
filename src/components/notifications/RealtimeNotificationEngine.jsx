import { base44 } from "@/api/base44Client";
import { toast } from "sonner";

class RealtimeNotificationEngine {
  static subscribers = [];
  static pollingInterval = null; // legacy
  static timerId = null;
  static baseDelay = 120000; // 120s base interval to further reduce load
  static maxDelay = 300000;  // cap at 300s on backoff
  static currentDelay = 90000;
  static lastCheck = Date.now();
  static visibilityHooked = false;
  static userEmailRef = null;

  // Start listening for notifications
  static startListening(userEmail) {
    // Avoid duplicate loops
    if (this.timerId) return;
    this.userEmailRef = userEmail;

    // Hook visibility pause/resume once
    if (!this.visibilityHooked && typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.stopListening();
        } else if (this.userEmailRef) {
          this.startListening(this.userEmailRef);
        }
      });
      this.visibilityHooked = true;
    }

    this.currentDelay = this.baseDelay;

    const poll = async () => {
      try {
        // Cross-tab throttle via localStorage lock
        const LOCK_KEY = 'B44_NOTIF_LOCK';
        const now = Date.now();
        const last = Number(localStorage.getItem(LOCK_KEY) || 0);
        if (now - last < Math.max(5000, this.currentDelay - 1000)) {
          // Another tab polled recently, skip network call
          return;
        }
        localStorage.setItem(LOCK_KEY, String(now));

        const notifications = await base44.entities.Notification.filter({
          user_email: userEmail,
          is_read: false
        }, '-created_date', 5);

        const newNotifications = notifications.filter(n => new Date(n.created_date).getTime() > this.lastCheck);

        if (newNotifications.length > 0) {
          this.lastCheck = Date.now();
          newNotifications.forEach(notification => {
            this.showNotification(notification);
            this.subscribers.forEach(callback => callback(notification));
          });
        }

        // Success => reset backoff
        this.currentDelay = this.baseDelay;
      } catch (error) {
        const msg = String(error?.message || error);
        // Backoff on rate limits
        if (/rate limit/i.test(msg) || /429/.test(msg)) {
          this.currentDelay = Math.min(this.maxDelay, this.currentDelay * 2);
        } else {
          this.currentDelay = Math.min(this.maxDelay, this.currentDelay + 5000);
        }
        console.error('Notification polling error:', error);
      } finally {
        if (!this.stopped) {
          const jitter = Math.floor(Math.random() * 1500);
          this.timerId = setTimeout(poll, this.currentDelay + jitter);
        }
      }
    };

    this.stopped = false;
    const initialJitter = 500 + Math.floor(Math.random() * 1500);
    this.timerId = setTimeout(poll, initialJitter);
  }

  // Stop listening
  static stopListening() {
    this.stopped = true;
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  // Subscribe to notifications
  static subscribe(callback) {
    this.subscribers.push(callback);
    
    return () => {
      this.subscribers = this.subscribers.filter(cb => cb !== callback);
    };
  }

  // Show notification toast
  static showNotification(notification) {
    const types = {
      info: toast.info,
      success: toast.success,
      warning: toast.warning,
      error: toast.error
    };

    const toastFn = types[notification.type] || toast.info;
    
    toastFn(notification.title, {
      description: notification.message,
      duration: notification.priority === 'urgent' ? 10000 : 5000,
      action: notification.action_url ? {
        label: 'عرض',
        onClick: () => {
          window.location.href = notification.action_url;
        }
      } : undefined
    });

    // Browser notification (if permission granted)
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/icon-192.png',
        badge: '/icon-72.png',
        tag: notification.id
      });
    }
  }

  // Request browser notification permission
  static async requestPermission() {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return Notification.permission === 'granted';
  }

  // Send notification to user
  static async sendNotification(userEmail, title, message, type = 'info', priority = 'medium', actionUrl = null) {
    try {
      await base44.entities.Notification.create({
        user_email: userEmail,
        title,
        message,
        type,
        priority,
        action_url: actionUrl
      });
      return { success: true };
    } catch (error) {
      console.error('Failed to send notification:', error);
      return { success: false, error: error.message };
    }
  }
}

export default RealtimeNotificationEngine;