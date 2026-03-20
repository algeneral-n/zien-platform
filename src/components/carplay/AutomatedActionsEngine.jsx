import { base44 } from "@/api/base44Client";

class AutomatedActionsEngine {
  constructor() {
    this.activeMonitoring = false;
    this.currentLocation = null;
    this.destination = null;
    this.userEmail = null;
    this.checkInterval = null;
    this.dangerThreshold = 120; // km/h for danger detection
  }

  startMonitoring(userEmail, currentLocation, destination) {
    this.userEmail = userEmail;
    this.currentLocation = currentLocation;
    this.destination = destination;
    this.activeMonitoring = true;

    // Check every 10 seconds
    this.checkInterval = setInterval(() => {
      this.performChecks();
    }, 10000);

    console.log('Automated actions engine started');
  }

  stopMonitoring() {
    this.activeMonitoring = false;
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }
    console.log('Automated actions engine stopped');
  }

  updateLocation(location) {
    this.currentLocation = location;
  }

  updateDestination(destination) {
    this.destination = destination;
  }

  async performChecks() {
    if (!this.activeMonitoring) return;

    // Check for arrival
    if (this.destination && this.currentLocation) {
      const arrived = await this.checkArrival();
      if (arrived) {
        await this.handleArrival();
      }
    }

    // Check for danger (high speed)
    const speed = await this.getCurrentSpeed();
    if (speed > this.dangerThreshold) {
      await this.handleDangerDetection(speed);
    }

    // Check for low battery (simulated)
    const batteryLow = await this.checkBatteryStatus();
    if (batteryLow) {
      await this.handleLowBattery();
    }
  }

  async checkArrival() {
    if (!this.destination || !this.currentLocation) return false;

    // Calculate distance to destination
    const distance = this.calculateDistance(
      this.currentLocation.lat,
      this.currentLocation.lng,
      this.destination.lat,
      this.destination.lng
    );

    // If within 100 meters, consider arrived
    return distance < 0.1; // km
  }

  calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  async handleArrival() {
    console.log('User has arrived at destination');

    // Send automated message
    try {
      await base44.entities.ClientMessage.create({
        client_email: this.userEmail,
        sender_email: this.userEmail,
        sender_name: 'CarPlay Auto',
        sender_type: 'system',
        message: 'وصلت إلى الوجهة بنجاح! 🎯',
        conversation_id: `carplay_auto_${Date.now()}`
      });

      // Log the action
      await base44.entities.UserActivityLog.create({
        user_email: this.userEmail,
        action: 'auto_arrival_message',
        details: 'Automated arrival message sent',
        timestamp: new Date().toISOString()
      });

      // Reset destination
      this.destination = null;

      return {
        success: true,
        action: 'arrival_notification',
        message: 'تم إرسال رسالة تلقائية بالوصول'
      };
    } catch (error) {
      console.error('Arrival notification error:', error);
      return { success: false, error: error.message };
    }
  }

  async getCurrentSpeed() {
    // In real implementation, get from GPS
    return new Promise((resolve) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const speedMps = position.coords.speed || 0;
            const speedKmh = speedMps * 3.6;
            resolve(speedKmh);
          },
          () => resolve(0)
        );
      } else {
        resolve(0);
      }
    });
  }

  async handleDangerDetection(speed) {
    console.log('Danger detected - high speed:', speed);

    try {
      // Create alert
      await base44.entities.UserActivityLog.create({
        user_email: this.userEmail,
        action: 'danger_alert',
        details: `High speed detected: ${speed.toFixed(0)} km/h`,
        timestamp: new Date().toISOString()
      });

      // Send emergency message
      await base44.entities.ClientMessage.create({
        client_email: this.userEmail,
        sender_email: this.userEmail,
        sender_name: 'CarPlay Safety',
        sender_type: 'system',
        message: `⚠️ تحذير: سرعة عالية مكتشفة (${speed.toFixed(0)} كم/س). الرجاء تخفيف السرعة للسلامة.`,
        conversation_id: `carplay_danger_${Date.now()}`
      });

      return {
        success: true,
        action: 'danger_alert',
        message: 'تم إرسال تنبيه السلامة'
      };
    } catch (error) {
      console.error('Danger alert error:', error);
      return { success: false, error: error.message };
    }
  }

  async checkBatteryStatus() {
    try {
      const vehicles = await base44.entities.VehicleStatus.filter({
        user_email: this.userEmail
      });

      if (vehicles.length > 0) {
        const vehicle = vehicles[0];
        return vehicle.battery_voltage < 11.5; // Low battery threshold
      }
    } catch (error) {
      console.error('Battery check error:', error);
    }
    return false;
  }

  async handleLowBattery() {
    console.log('Low battery detected');

    try {
      await base44.entities.ClientMessage.create({
        client_email: this.userEmail,
        sender_email: this.userEmail,
        sender_name: 'CarPlay Maintenance',
        sender_type: 'system',
        message: '🔋 تحذير: بطارية السيارة منخفضة. يُنصح بفحصها قريباً.',
        conversation_id: `carplay_battery_${Date.now()}`
      });

      return {
        success: true,
        action: 'battery_alert',
        message: 'تم إرسال تنبيه البطارية'
      };
    } catch (error) {
      console.error('Battery alert error:', error);
      return { success: false, error: error.message };
    }
  }

  // Manual action triggers
  async sendCustomMessage(message, recipient) {
    try {
      await base44.entities.ClientMessage.create({
        client_email: recipient || this.userEmail,
        sender_email: this.userEmail,
        sender_name: 'Me',
        sender_type: 'client',
        message: message,
        conversation_id: `carplay_manual_${Date.now()}`
      });

      return {
        success: true,
        action: 'message_sent',
        message: 'تم إرسال الرسالة'
      };
    } catch (error) {
      console.error('Send message error:', error);
      return { success: false, error: error.message };
    }
  }

  async controlCarFeature(feature, action, value = null) {
    try {
      const vehicles = await base44.entities.VehicleStatus.filter({
        user_email: this.userEmail
      });

      if (vehicles.length === 0) {
        // Create default vehicle status
        await base44.entities.VehicleStatus.create({
          user_email: this.userEmail,
          engine_status: 'stopped',
          ac_status: 'off',
          ac_temp: 22
        });
        return await this.controlCarFeature(feature, action, value);
      }

      const vehicle = vehicles[0];
      const updates = {};

      switch (feature) {
        case 'ac':
          if (action === 'on') {
            updates.ac_status = 'on';
            if (value) updates.ac_temp = value;
          } else if (action === 'off') {
            updates.ac_status = 'off';
          } else if (action === 'temp') {
            updates.ac_temp = value;
          }
          break;

        case 'windows':
          if (!vehicle.windows_status) {
            updates.windows_status = {
              front_left: 'closed',
              front_right: 'closed',
              rear_left: 'closed',
              rear_right: 'closed'
            };
          } else {
            updates.windows_status = { ...vehicle.windows_status };
          }

          if (action === 'open_all') {
            Object.keys(updates.windows_status).forEach(key => {
              updates.windows_status[key] = 'open';
            });
          } else if (action === 'close_all') {
            Object.keys(updates.windows_status).forEach(key => {
              updates.windows_status[key] = 'closed';
            });
          }
          break;

        case 'doors':
          if (!vehicle.doors_status) {
            updates.doors_status = {
              front_left: 'locked',
              front_right: 'locked',
              rear_left: 'locked',
              rear_right: 'locked'
            };
          } else {
            updates.doors_status = { ...vehicle.doors_status };
          }

          if (action === 'lock_all') {
            Object.keys(updates.doors_status).forEach(key => {
              updates.doors_status[key] = 'locked';
            });
          } else if (action === 'unlock_all') {
            Object.keys(updates.doors_status).forEach(key => {
              updates.doors_status[key] = 'unlocked';
            });
          }
          break;

        case 'engine':
          updates.engine_status = action === 'start' ? 'running' : 'stopped';
          break;
      }

      await base44.entities.VehicleStatus.update(vehicle.id, updates);

      return {
        success: true,
        action: `${feature}_${action}`,
        message: `تم ${action === 'on' || action === 'start' || action === 'open_all' ? 'تشغيل' : 'إيقاف'} ${feature}`
      };
    } catch (error) {
      console.error('Car control error:', error);
      return { success: false, error: error.message };
    }
  }
}

export default new AutomatedActionsEngine();