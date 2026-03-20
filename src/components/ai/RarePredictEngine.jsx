import { base44 } from "@/api/base44Client";

export default class RarePredictEngine {
  
  static async predictRisks(context = {}) {
    try {
      const predictions = [];
      
      // Financial risk prediction
      const financialRisks = await this.predictFinancialRisks();
      predictions.push(...financialRisks);
      
      // Operational risk prediction
      const operationalRisks = await this.predictOperationalRisks();
      predictions.push(...operationalRisks);
      
      // Security risk prediction
      const securityRisks = await this.predictSecurityRisks();
      predictions.push(...securityRisks);
      
      // Sort by risk score
      predictions.sort((a, b) => b.risk_score - a.risk_score);
      
      return {
        success: true,
        predictions: predictions.slice(0, 10),
        summary: this.generateRiskSummary(predictions)
      };
    } catch (error) {
      console.error('Risk prediction error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  static async predictFinancialRisks() {
    const risks = [];
    
    try {
      // Get financial data
      const invoices = await base44.entities.Invoice.list('-created_date', 100);
      const payments = await base44.entities.Payment.list('-created_date', 100);
      
      // Calculate metrics
      const overdueInvoices = invoices.filter(i => {
        if (!i.due_date || i.status === 'مدفوعة') return false;
        return new Date(i.due_date) < new Date();
      });
      
      const totalOutstanding = overdueInvoices.reduce((sum, i) => sum + (i.total_amount || 0), 0);
      
      // Predict overdue risk
      if (overdueInvoices.length > 5) {
        risks.push({
          type: 'financial',
          category: 'overdue_invoices',
          severity: 'high',
          risk_score: 0.8,
          title: 'مخاطر الفواتير المتأخرة',
          description: `لديك ${overdueInvoices.length} فاتورة متأخرة بقيمة ${totalOutstanding.toFixed(2)}`,
          impact: 'قد يؤثر على التدفق النقدي',
          recommendation: 'تفعيل التذكيرات التلقائية للعملاء',
          predicted_outcome: 'انخفاض السيولة المالية بنسبة 15-20%',
          timeframe: '30-60 يوم'
        });
      }
      
      // Cash flow prediction
      const recentPayments = payments.filter(p => {
        const date = new Date(p.payment_date || p.created_date);
        return date > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      });
      
      const avgMonthlyRevenue = recentPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
      const projectedRevenue = avgMonthlyRevenue * 0.85; // Conservative estimate
      
      if (projectedRevenue < totalOutstanding) {
        risks.push({
          type: 'financial',
          category: 'cash_flow',
          severity: 'medium',
          risk_score: 0.65,
          title: 'مخاطر التدفق النقدي',
          description: `الإيرادات المتوقعة (${projectedRevenue.toFixed(2)}) أقل من المستحقات`,
          impact: 'صعوبة في تغطية المصاريف التشغيلية',
          recommendation: 'مراجعة سياسات الائتمان وتحصيل المستحقات',
          predicted_outcome: 'نقص سيولة محتمل',
          timeframe: '30-45 يوم'
        });
      }
      
      // Revenue trend prediction using AI
      const revenueAnalysis = await base44.integrations.Core.InvokeLLM({
        prompt: `حلل اتجاه الإيرادات بناءً على هذه البيانات:

إجمالي الفواتير: ${invoices.length}
الفواتير المتأخرة: ${overdueInvoices.length}
إجمالي المدفوعات الشهرية: ${avgMonthlyRevenue}

توقع المخاطر المالية للأشهر الثلاثة القادمة.`,
        response_json_schema: {
          type: "object",
          properties: {
            trend: { type: "string" },
            risk_level: { type: "string" },
            prediction: { type: "string" },
            actions: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      if (revenueAnalysis.risk_level === 'high') {
        risks.push({
          type: 'financial',
          category: 'revenue_trend',
          severity: 'high',
          risk_score: 0.75,
          title: 'اتجاه الإيرادات السلبي',
          description: revenueAnalysis.prediction,
          impact: 'انخفاض محتمل في الإيرادات',
          recommendation: revenueAnalysis.actions.join(', '),
          predicted_outcome: revenueAnalysis.trend,
          timeframe: '90 يوم'
        });
      }
      
    } catch (error) {
      console.error('Financial risk prediction error:', error);
    }
    
    return risks;
  }

  static async predictOperationalRisks() {
    const risks = [];
    
    try {
      // Check system performance
      const logs = await base44.entities.RARELog.filter({
        log_type: 'error'
      }, '-created_date', 100);
      
      const recentErrors = logs.filter(l => {
        const date = new Date(l.created_date);
        return date > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      });
      
      if (recentErrors.length > 20) {
        risks.push({
          type: 'operational',
          category: 'system_errors',
          severity: 'high',
          risk_score: 0.7,
          title: 'معدل أخطاء مرتفع في النظام',
          description: `${recentErrors.length} خطأ في الأسبوع الماضي`,
          impact: 'قد يؤثر على إنتاجية المستخدمين',
          recommendation: 'مراجعة سجلات الأخطاء وإصلاح المشاكل',
          predicted_outcome: 'انخفاض الإنتاجية بنسبة 10-15%',
          timeframe: '7-14 يوم'
        });
      }
      
      // Check project delays (if projects exist)
      try {
        const projects = await base44.entities.Project.list();
        const delayedProjects = projects.filter(p => {
          if (!p.end_date || p.status === 'completed') return false;
          return new Date(p.end_date) < new Date() && p.progress < 100;
        });
        
        if (delayedProjects.length > 0) {
          risks.push({
            type: 'operational',
            category: 'project_delays',
            severity: 'medium',
            risk_score: 0.6,
            title: 'تأخيرات في المشاريع',
            description: `${delayedProjects.length} مشروع متأخر عن الموعد`,
            impact: 'عدم رضا العملاء وخسارة محتملة',
            recommendation: 'إعادة تقييم الموارد والجداول الزمنية',
            predicted_outcome: 'تأخيرات إضافية في المشاريع الجديدة',
            timeframe: '30 يوم'
          });
        }
      } catch (e) {
        // Projects entity might not exist
      }
      
    } catch (error) {
      console.error('Operational risk prediction error:', error);
    }
    
    return risks;
  }

  static async predictSecurityRisks() {
    const risks = [];
    
    try {
      // Check security logs
      const securityLogs = await base44.entities.RARELog.filter({
        log_type: 'security_alert',
        severity: { $in: ['high', 'critical'] }
      }, '-created_date', 50);
      
      const recentAlerts = securityLogs.filter(l => {
        const date = new Date(l.created_date);
        return date > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      });
      
      if (recentAlerts.length > 5) {
        risks.push({
          type: 'security',
          category: 'security_alerts',
          severity: 'critical',
          risk_score: 0.9,
          title: 'نشاط أمني مشبوه متزايد',
          description: `${recentAlerts.length} تنبيه أمني في الأسبوع الماضي`,
          impact: 'احتمالية اختراق أو تسريب بيانات',
          recommendation: 'مراجعة فورية للسجلات وتفعيل المصادقة الثنائية',
          predicted_outcome: 'خطر اختراق أمني خلال 30 يوم',
          timeframe: '7-30 يوم'
        });
      }
      
      // Check failed login attempts
      const failedLogins = securityLogs.filter(l => 
        l.title?.includes('login') || l.description?.includes('failed')
      );
      
      if (failedLogins.length > 10) {
        risks.push({
          type: 'security',
          category: 'failed_logins',
          severity: 'high',
          risk_score: 0.75,
          title: 'محاولات دخول فاشلة متعددة',
          description: `${failedLogins.length} محاولة دخول فاشلة`,
          impact: 'محاولة اختراق محتملة للحسابات',
          recommendation: 'تفعيل حظر IP بعد محاولات فاشلة متعددة',
          predicted_outcome: 'اختراق محتمل لحساب مستخدم',
          timeframe: '14 يوم'
        });
      }
      
    } catch (error) {
      console.error('Security risk prediction error:', error);
    }
    
    return risks;
  }

  static generateRiskSummary(predictions) {
    const critical = predictions.filter(p => p.severity === 'critical').length;
    const high = predictions.filter(p => p.severity === 'high').length;
    const medium = predictions.filter(p => p.severity === 'medium').length;
    const low = predictions.filter(p => p.severity === 'low').length;
    
    const avgRiskScore = predictions.length > 0
      ? predictions.reduce((sum, p) => sum + p.risk_score, 0) / predictions.length
      : 0;
    
    return {
      total_risks: predictions.length,
      critical,
      high,
      medium,
      low,
      average_risk_score: avgRiskScore,
      overall_risk_level: avgRiskScore > 0.7 ? 'high' : avgRiskScore > 0.4 ? 'medium' : 'low'
    };
  }
}