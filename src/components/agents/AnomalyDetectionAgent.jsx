import React from "react";
import { base44 } from "@/api/base44Client";

export default class AnomalyDetectionAgent {
  
  static async monitorSystem() {
    try {
      const anomalies = [];
      
      // Check security anomalies
      const securityAnomalies = await this.detectSecurityAnomalies();
      anomalies.push(...securityAnomalies);
      
      // Check performance anomalies
      const performanceAnomalies = await this.detectPerformanceAnomalies();
      anomalies.push(...performanceAnomalies);
      
      // Check user behavior anomalies
      const behaviorAnomalies = await this.detectBehaviorAnomalies();
      anomalies.push(...behaviorAnomalies);
      
      // Check data anomalies
      const dataAnomalies = await this.detectDataAnomalies();
      anomalies.push(...dataAnomalies);
      
      return {
        success: true,
        anomalies: anomalies,
        summary: this.generateSummary(anomalies)
      };
    } catch (error) {
      console.error('Anomaly Detection error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  static async detectSecurityAnomalies() {
    const anomalies = [];
    
    try {
      // Check failed login attempts
      const logs = await base44.entities.RARELog.filter({
        log_type: "security_alert",
        severity: "critical"
      }, '-created_date', 50);
      
      // Detect patterns
      const recentLogs = logs.filter(l => 
        new Date(l.created_date) > new Date(Date.now() - 3600000) // Last hour
      );
      
      if (recentLogs.length > 10) {
        anomalies.push({
          type: 'security',
          severity: 'high',
          title: 'نشاط أمني مشبوه',
          description: `تم رصد ${recentLogs.length} محاولة أمنية مشبوهة في الساعة الأخيرة`,
          timestamp: new Date().toISOString(),
          action_required: true
        });
      }
      
      // Check for suspicious access patterns
      const suspiciousPatterns = recentLogs.filter(l => 
        l.details?.source === 'unknown' || l.details?.multiple_locations
      );
      
      if (suspiciousPatterns.length > 0) {
        anomalies.push({
          type: 'security',
          severity: 'critical',
          title: 'أنماط وصول غير طبيعية',
          description: 'تم اكتشاف محاولات دخول من مواقع متعددة أو غير معروفة',
          timestamp: new Date().toISOString(),
          action_required: true
        });
      }
    } catch (error) {
      console.error('Security anomaly detection error:', error);
    }
    
    return anomalies;
  }

  static async detectPerformanceAnomalies() {
    const anomalies = [];
    
    try {
      // Check response times (simulated - in real app would use actual metrics)
      const avgResponseTime = Math.random() * 1000; // Simulated
      
      if (avgResponseTime > 500) {
        anomalies.push({
          type: 'performance',
          severity: 'medium',
          title: 'بطء في الاستجابة',
          description: `متوسط وقت الاستجابة: ${avgResponseTime.toFixed(0)}ms`,
          timestamp: new Date().toISOString(),
          action_required: false
        });
      }
      
      // Check error rates
      const errorLogs = await base44.entities.RARELog.filter({
        log_type: "error"
      }, '-created_date', 100);
      
      const recentErrors = errorLogs.filter(l => 
        new Date(l.created_date) > new Date(Date.now() - 3600000)
      );
      
      if (recentErrors.length > 20) {
        anomalies.push({
          type: 'performance',
          severity: 'high',
          title: 'معدل أخطاء مرتفع',
          description: `${recentErrors.length} خطأ في الساعة الأخيرة`,
          timestamp: new Date().toISOString(),
          action_required: true
        });
      }
    } catch (error) {
      console.error('Performance anomaly detection error:', error);
    }
    
    return anomalies;
  }

  static async detectBehaviorAnomalies() {
    const anomalies = [];
    
    try {
      const activityLogs = await base44.entities.UserActivityLog.list('-created_date', 1000);
      
      // Detect unusual activity patterns
      const userActivity = {};
      activityLogs.forEach(log => {
        if (!userActivity[log.user_email]) {
          userActivity[log.user_email] = [];
        }
        userActivity[log.user_email].push(log);
      });
      
      // Check for unusual access times
      for (const [email, logs] of Object.entries(userActivity)) {
        const nightAccess = logs.filter(l => {
          const hour = new Date(l.timestamp || l.created_date).getHours();
          return hour >= 0 && hour <= 5;
        });
        
        if (nightAccess.length > 10) {
          anomalies.push({
            type: 'behavior',
            severity: 'medium',
            title: 'نشاط غير عادي في أوقات متأخرة',
            description: `المستخدم ${email} لديه نشاط غير عادي في ساعات الليل المتأخرة`,
            timestamp: new Date().toISOString(),
            action_required: false
          });
        }
      }
    } catch (error) {
      console.error('Behavior anomaly detection error:', error);
    }
    
    return anomalies;
  }

  static async detectDataAnomalies() {
    const anomalies = [];
    
    try {
      // Check for unusual invoice amounts
      const invoices = await base44.entities.Invoice.list('-created_date', 100);
      
      if (invoices.length > 0) {
        const amounts = invoices.map(i => i.total_amount);
        const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
        const stdDev = Math.sqrt(
          amounts.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / amounts.length
        );
        
        const outliers = invoices.filter(i => 
          Math.abs(i.total_amount - avg) > 3 * stdDev
        );
        
        if (outliers.length > 0) {
          anomalies.push({
            type: 'data',
            severity: 'low',
            title: 'قيم فواتير غير عادية',
            description: `تم رصد ${outliers.length} فاتورة بقيم غير اعتيادية`,
            timestamp: new Date().toISOString(),
            action_required: false,
            details: outliers.map(i => `فاتورة #${i.invoice_number}: ${i.total_amount}`)
          });
        }
      }
    } catch (error) {
      console.error('Data anomaly detection error:', error);
    }
    
    return anomalies;
  }

  static generateSummary(anomalies) {
    const critical = anomalies.filter(a => a.severity === 'critical').length;
    const high = anomalies.filter(a => a.severity === 'high').length;
    const medium = anomalies.filter(a => a.severity === 'medium').length;
    const low = anomalies.filter(a => a.severity === 'low').length;
    
    return {
      total: anomalies.length,
      critical,
      high,
      medium,
      low,
      requires_action: anomalies.filter(a => a.action_required).length
    };
  }
}