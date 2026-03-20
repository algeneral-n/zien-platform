import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Activity, Shield, TrendingUp, Database, Building2,
  AlertTriangle, CheckCircle, ArrowUp, ArrowDown, Zap, Bell, X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function RealTimeMonitor() {
  const [agentStatus, setAgentStatus] = useState({
    security: { active: true, alerts: 0, lastUpdate: Date.now() },
    finance: { active: true, alerts: 0, lastUpdate: Date.now() },
    data: { active: true, alerts: 0, lastUpdate: Date.now() },
    company: { active: true, alerts: 0, lastUpdate: Date.now() }
  });

  const [securityMetrics, setSecurityMetrics] = useState({ threats: 0, blocked: 0, pending: 0 });
  const [financialMetrics, setFinancialMetrics] = useState({ revenue: 0, outstanding: 0, cashFlow: 0 });
  const [dataMetrics, setDataMetrics] = useState({ quality: 95, processing: 0, errors: 0 });
  const [companyMetrics, setCompanyMetrics] = useState({ performance: 85, growth: 12, risk: 3 });
  
  const [recentChanges, setRecentChanges] = useState([]);
  const [performanceData, setPerformanceData] = useState([]);
  const [criticalAlerts, setCriticalAlerts] = useState([]);
  const [showAlertPanel, setShowAlertPanel] = useState(false);

  useEffect(() => {
    // Initial load
    loadAllMetrics();

    // Set up real-time polling (simulate WebSocket)
    const interval = setInterval(() => {
      loadAllMetrics();
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const loadAllMetrics = async () => {
    try {
      // Load security metrics
      const threats = await base44.entities.RARELog.filter({ 
        log_type: "security_alert",
        auto_resolved: false 
      });
      setSecurityMetrics({ 
        threats: threats.length,
        blocked: threats.filter(t => t.severity === 'critical').length,
        pending: threats.filter(t => t.severity === 'high').length
      });

      // Load financial metrics
      const invoices = await base44.entities.Invoice.list();
      const payments = await base44.entities.Payment.list();
      const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
      const outstanding = invoices.filter(i => i.status === 'معلقة').reduce((sum, i) => sum + (i.total_amount || 0), 0);
      
      setFinancialMetrics({
        revenue: totalRevenue,
        outstanding,
        cashFlow: totalRevenue - outstanding
      });

      // Load data quality metrics
      const allInvoices = await base44.entities.Invoice.list();
      const validInvoices = allInvoices.filter(i => i.client_name && i.invoice_number);
      const quality = Math.round((validInvoices.length / Math.max(allInvoices.length, 1)) * 100);
      
      setDataMetrics({
        quality,
        processing: allInvoices.filter(i => i.status === 'مسودة').length,
        errors: allInvoices.length - validInvoices.length
      });

      // Load company metrics
      const companies = await base44.entities.Company.list();
      const activeCompanies = companies.filter(c => c.status === 'نشط');
      
      setCompanyMetrics({
        performance: Math.round((activeCompanies.length / Math.max(companies.length, 1)) * 100),
        growth: 12, // Mock
        risk: companies.filter(c => c.subscription_status === 'expired').length
      });

      // Add to performance timeline
      setPerformanceData(prev => {
        const newData = [...prev, {
          time: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
          security: 100 - threats.length,
          finance: Math.min(100, totalRevenue / 1000),
          data: quality,
          company: Math.round((activeCompanies.length / Math.max(companies.length, 1)) * 100)
        }];
        return newData.slice(-10); // Keep last 10 data points
      });

      // Track changes
      detectChanges(threats.length, totalRevenue, quality);

    } catch (error) {
      console.error("Error loading metrics:", error);
    }
  };

  const detectChanges = async (threats, revenue, quality) => {
    const changes = [];
    const alerts = [];
    
    // Load user alert configurations
    let alertConfigs = [];
    try {
      const user = await base44.auth.me();
      alertConfigs = await base44.entities.AlertConfiguration.filter({ 
        user_email: user.email,
        is_active: true 
      });
    } catch (error) {
      console.log('No alert configs');
    }
    
    // Check custom thresholds
    for (const config of alertConfigs) {
      let currentValue = 0;
      let shouldAlert = false;
      
      if (config.alert_type === 'security_threats') {
        currentValue = threats;
      } else if (config.alert_type === 'data_quality') {
        currentValue = quality;
      } else if (config.alert_type === 'outstanding_payments') {
        currentValue = (financialMetrics.outstanding / Math.max(revenue, 1)) * 100;
      }
      
      if (config.comparison === 'greater_than' && currentValue > config.threshold) {
        shouldAlert = true;
      } else if (config.comparison === 'less_than' && currentValue < config.threshold) {
        shouldAlert = true;
      } else if (config.comparison === 'equals' && currentValue === config.threshold) {
        shouldAlert = true;
      }
      
      if (shouldAlert) {
        const alert = {
          id: Date.now() + Math.random(),
          type: config.alert_type,
          title: `⚠️ تنبيه مخصص`,
          message: `${config.alert_type}: ${currentValue}`,
          severity: "critical",
          timestamp: Date.now(),
          channels: config.notification_channels
        };
        alerts.push(alert);
        
        // Trigger agent collaboration for critical security threats
        if (config.alert_type === 'security_threats' && currentValue > 10) {
          await AgentCollaboration.triggerAction(
            'security',
            'data',
            'cleanse_data',
            { reason: 'Security threat detected' },
            'critical'
          );
        }
        
        // Send notifications based on channels
        if (config.notification_channels.includes('app')) {
          toast.error(alert.message, {
            duration: 10000,
            action: { label: 'عرض', onClick: () => setShowAlertPanel(true) }
          });
        }
        
        if (config.notification_channels.includes('email')) {
          try {
            await base44.integrations.Core.SendEmail({
              to: user.email,
              subject: alert.title,
              body: alert.message
            });
          } catch (e) {
            console.log('Email send failed');
          }
        }
        
        // Update last triggered
        await base44.entities.AlertConfiguration.update(config.id, {
          last_triggered: new Date().toISOString()
        });
      }
    }
    
    // Security threshold: more than 3 threats
    if (threats > securityMetrics.threats && threats > 3) {
      const alert = {
        id: Date.now(),
        type: "security",
        title: "⚠️ تهديد أمني حرج",
        message: `اكتشاف ${threats} تهديدات أمنية - يتطلب اهتمام فوري!`,
        severity: "critical",
        timestamp: Date.now()
      };
      changes.push(alert);
      alerts.push(alert);
      
      // Show toast notification
      toast.error(alert.message, {
        duration: 10000,
        action: {
          label: 'عرض',
          onClick: () => setShowAlertPanel(true)
        }
      });
    } else if (threats > securityMetrics.threats) {
      changes.push({
        type: "security",
        message: `تهديد جديد! اكتشف ${threats - securityMetrics.threats} تهديد`,
        severity: "high",
        timestamp: Date.now()
      });
    }

    if (revenue > financialMetrics.revenue) {
      changes.push({
        type: "finance",
        message: `إيراد جديد! +${revenue - financialMetrics.revenue} AED`,
        severity: "success",
        timestamp: Date.now()
      });
    }

    // Data quality threshold: below 80%
    if (quality < 80 && quality < dataMetrics.quality) {
      const alert = {
        id: Date.now() + 1,
        type: "data",
        title: "⚠️ تحذير جودة البيانات",
        message: `جودة البيانات انخفضت إلى ${quality}% - يتطلب معالجة`,
        severity: "warning",
        timestamp: Date.now()
      };
      changes.push(alert);
      alerts.push(alert);
      
      toast.warning(alert.message, {
        duration: 8000,
        action: {
          label: 'عرض',
          onClick: () => setShowAlertPanel(true)
        }
      });
    } else if (quality < dataMetrics.quality - 5) {
      changes.push({
        type: "data",
        message: `تنبيه: انخفاض جودة البيانات إلى ${quality}%`,
        severity: "warning",
        timestamp: Date.now()
      });
    }

    // Financial anomaly: outstanding > 50% of revenue
    const outstandingRatio = (financialMetrics.outstanding / Math.max(revenue, 1)) * 100;
    if (outstandingRatio > 50 && revenue > 0) {
      const alert = {
        id: Date.now() + 2,
        type: "finance",
        title: "💰 تحذير مالي",
        message: `المدفوعات المعلقة تشكل ${Math.round(outstandingRatio)}% من الإيرادات`,
        severity: "warning",
        timestamp: Date.now()
      };
      alerts.push(alert);
      
      toast.warning(alert.message, {
        duration: 8000,
        action: {
          label: 'عرض',
          onClick: () => setShowAlertPanel(true)
        }
      });
    }

    if (changes.length > 0) {
      setRecentChanges(prev => [...changes, ...prev].slice(0, 20));
    }
    
    if (alerts.length > 0) {
      setCriticalAlerts(prev => [...alerts, ...prev].slice(0, 10));
    }
  };
  
  const dismissAlert = (alertId) => {
    setCriticalAlerts(prev => prev.filter(a => a.id !== alertId));
  };

  const MetricCard = ({ title, value, change, icon: Icon, color, trend }) => (
    <Card className={`bg-gradient-to-br from-${color}-50 to-${color}-100 border-${color}-200 hover:shadow-lg transition-all`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <Icon className={`w-8 h-8 text-${color}-600`} />
          {trend && (
            <div className={`flex items-center gap-1 text-sm ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend > 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
              {Math.abs(trend)}%
            </div>
          )}
        </div>
        <p className="text-sm text-gray-600 mb-1">{title}</p>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
        {change && <p className="text-xs text-gray-500 mt-2">{change}</p>}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 text-white shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="w-8 h-8 animate-pulse" />
              <div>
                <CardTitle className="text-2xl">المراقبة الحية</CardTitle>
                <p className="text-sm opacity-90">تحديثات فورية لجميع المقاييس الحرجة</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {criticalAlerts.length > 0 && (
                <Button
                  onClick={() => setShowAlertPanel(!showAlertPanel)}
                  className="bg-red-600 hover:bg-red-700 text-white relative"
                >
                  <Bell className="w-4 h-4 ml-2 animate-bounce" />
                  تنبيهات حرجة
                  <Badge className="absolute -top-2 -right-2 bg-white text-red-600">
                    {criticalAlerts.length}
                  </Badge>
                </Button>
              )}
              <Badge className="bg-white text-cyan-600 text-lg px-4 py-2">
                <Zap className="w-4 h-4 ml-2 animate-pulse" />
                LIVE
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>
      
      {/* Critical Alerts Panel */}
      <AnimatePresence>
        {showAlertPanel && criticalAlerts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="bg-red-50 border-4 border-red-500 shadow-2xl">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-red-900 flex items-center gap-2">
                    <AlertTriangle className="w-6 h-6 animate-bounce" />
                    تنبيهات حرجة تتطلب اهتمام فوري
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowAlertPanel(false)}
                  >
                    <X className="w-5 h-5 text-red-700" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {criticalAlerts.map((alert) => (
                    <motion.div
                      key={alert.id}
                      initial={{ scale: 0.95 }}
                      animate={{ scale: 1 }}
                      className={`p-4 rounded-xl border-2 ${
                        alert.severity === 'critical' 
                          ? 'bg-red-100 border-red-400' 
                          : 'bg-orange-100 border-orange-400'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-bold text-lg mb-1">{alert.title}</h4>
                          <p className="text-sm text-gray-700 mb-2">{alert.message}</p>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {alert.type}
                            </Badge>
                            <Badge className={
                              alert.severity === 'critical' 
                                ? 'bg-red-600 text-white' 
                                : 'bg-orange-600 text-white'
                            }>
                              {alert.severity === 'critical' ? 'حرج' : 'تحذير'}
                            </Badge>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => dismissAlert(alert.id)}
                          className="text-gray-500 hover:text-gray-700"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Real-Time Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="أمن النظام"
          value={`${securityMetrics.threats} تهديد`}
          icon={Shield}
          color="red"
          trend={-5}
        />
        <MetricCard
          title="الإيرادات الشهرية"
          value={`${financialMetrics.revenue.toLocaleString()} AED`}
          icon={TrendingUp}
          color="green"
          trend={15}
        />
        <MetricCard
          title="جودة البيانات"
          value={`${dataMetrics.quality}%`}
          icon={Database}
          color="blue"
          trend={2}
        />
        <MetricCard
          title="أداء الشركات"
          value={`${companyMetrics.performance}%`}
          icon={Building2}
          color="purple"
          trend={8}
        />
      </div>

      {/* Performance Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>الأداء في الوقت الفعلي</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="security" stroke="#ef4444" strokeWidth={2} />
              <Line type="monotone" dataKey="finance" stroke="#22c55e" strokeWidth={2} />
              <Line type="monotone" dataKey="data" stroke="#3b82f6" strokeWidth={2} />
              <Line type="monotone" dataKey="company" stroke="#a855f7" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent Changes Feed */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-6 h-6 text-yellow-600 animate-pulse" />
            التغييرات الحية
            <Badge className="bg-yellow-100 text-yellow-700">{recentChanges.length} جديد</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            <AnimatePresence>
              {recentChanges.map((change, index) => (
                <motion.div
                  key={`${change.timestamp}-${index}`}
                  initial={{ opacity: 0, x: -20, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 20 }}
                  className={`p-3 rounded-lg border-2 ${
                    change.severity === 'high' ? 'bg-red-50 border-red-300' :
                    change.severity === 'success' ? 'bg-green-50 border-green-300' :
                    'bg-yellow-50 border-yellow-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {change.severity === 'high' && <AlertTriangle className="w-4 h-4 text-red-600" />}
                      {change.severity === 'success' && <CheckCircle className="w-4 h-4 text-green-600" />}
                      {change.severity === 'warning' && <Activity className="w-4 h-4 text-yellow-600" />}
                      <p className="text-sm font-semibold">{change.message}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {change.type}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    منذ {Math.round((Date.now() - change.timestamp) / 1000)} ثانية
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {recentChanges.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>لا توجد تغييرات حديثة</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}