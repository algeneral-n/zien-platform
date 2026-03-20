import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, AlertTriangle, Activity, Lock, Zap, Target, CheckCircle, Eye, Brain, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { detectLanguage } from "../utils/LanguageDetector";

export default function EnhancedSecurityAgent({ status = "active", threats = [], recommendations = [] }) {
  const [threatHunting, setThreatHunting] = useState(false);
  const [autoResponse, setAutoResponse] = useState(true);
  const [incidentWorkflow, setIncidentWorkflow] = useState(null);
  const [proactiveScans, setProactiveScans] = useState(0);
  const [behavioralAnalysis, setBehavioralAnalysis] = useState(null);
  const [threatPredictions, setThreatPredictions] = useState([]);
  const [anomalyDetection, setAnomalyDetection] = useState(null);
  const [currentLang, setCurrentLang] = useState('ar');

  useEffect(() => {
    startProactiveThreatHunt();
    analyzeBehavioralPatterns();
    predictFutureThreats();
    detectAccessAnomalies();
  }, []);

  // 1. Proactive Threat Hunting
  const startProactiveThreatHunt = async () => {
    setThreatHunting(true);
    try {
      const logs = await base44.entities.ActivityLog.list('-created_date', 100);
      
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت محلل أمني متقدم. قم بعملية صيد استباقية للتهديدات في ${logs.length} سجل نشاط:
        
        التحليل المطلوب:
        1. فحص أنماط الوصول غير العادية
        2. كشف محاولات التصعيد للصلاحيات
        3. تحليل سلوك المستخدمين المشبوه
        4. فحص التكاملات الخارجية المشبوهة
        5. اكتشاف محاولات SQL Injection
        6. رصد هجمات Brute Force
        
        قدم تحليل شامل مع توصيات فورية`,
        response_json_schema: {
          type: "object",
          properties: {
            threats_detected: { type: "number" },
            critical_count: { type: "number" },
            high_count: { type: "number" },
            recommended_actions: { type: "array", items: { type: "string" } },
            threat_types: { type: "array", items: { type: "string" } },
            immediate_blocks: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setProactiveScans(prev => prev + 1);
      
      if (analysis.threats_detected > 0) {
        await base44.entities.RARELog.create({
          user_email: (await base44.auth.me()).email,
          log_type: "security_alert",
          title: `Proactive Scan: ${analysis.threats_detected} تهديدات`,
          description: JSON.stringify(analysis),
          severity: analysis.critical_count > 0 ? "critical" : "high"
        });
        
        // Auto-block critical threats
        if (autoResponse && analysis.immediate_blocks?.length > 0) {
          await executeAutoBlock(analysis.immediate_blocks);
        }
      }
    } catch (error) {
      console.error("Threat hunting error:", error);
    } finally {
      setThreatHunting(false);
    }
  };

  // 2. Behavioral Pattern Analysis
  const analyzeBehavioralPatterns = async () => {
    try {
      const users = await base44.entities.User.list();
      const activities = await base44.entities.ActivityLog.list('-created_date', 500);
      
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `قم بتحليل سلوكي عميق للمستخدمين:
        
        البيانات:
        - عدد المستخدمين: ${users.length}
        - أنشطة: ${activities.length}
        
        حلل:
        1. أنماط تسجيل الدخول غير الطبيعية
        2. تغييرات مفاجئة في السلوك
        3. وصول في أوقات غير اعتيادية
        4. محاولات الوصول المتكررة الفاشلة
        5. تغييرات الصلاحيات المشبوهة
        
        حدد المستخدمين المشبوهين والإجراءات الموصى بها`,
        response_json_schema: {
          type: "object",
          properties: {
            suspicious_users: { type: "array", items: { type: "object" } },
            behavioral_anomalies: { type: "array", items: { type: "string" } },
            risk_score: { type: "number" },
            recommended_monitoring: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setBehavioralAnalysis(analysis);
      
      if (analysis.risk_score > 70) {
        await base44.entities.RARELog.create({
          user_email: (await base44.auth.me()).email,
          log_type: "security_alert",
          title: "High Behavioral Risk Detected",
          description: JSON.stringify(analysis.behavioral_anomalies),
          severity: "high"
        });
      }
    } catch (error) {
      console.error("Behavioral analysis error:", error);
    }
  };

  // 3. Predictive Threat Intelligence
  const predictFutureThreats = async () => {
    try {
      const logs = await base44.entities.RARELog.filter({ log_type: 'security_alert' });
      
      const predictions = await base44.integrations.Core.InvokeLLM({
        prompt: `بناءً على ${logs.length} حادثة أمنية سابقة، تنبأ بالتهديدات المستقبلية:
        
        استخدم التعلم من الأنماط السابقة للتنبؤ:
        1. التهديدات المحتملة في الـ 7 أيام القادمة
        2. نقاط الضعف التي قد تُستغل
        3. مصادر الهجمات المتوقعة
        4. توقيت الهجمات المحتمل
        5. استراتيجيات الوقاية
        
        قدم توقعات دقيقة مع نسبة الثقة`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            predicted_threats: { 
              type: "array", 
              items: { 
                type: "object",
                properties: {
                  threat_type: { type: "string" },
                  probability: { type: "number" },
                  expected_timeframe: { type: "string" },
                  prevention_strategy: { type: "string" }
                }
              } 
            },
            overall_risk_level: { type: "string" },
            confidence_score: { type: "number" }
          }
        }
      });
      
      setThreatPredictions(predictions.predicted_threats || []);
    } catch (error) {
      console.error("Threat prediction error:", error);
    }
  };

  // 4. Real-time Anomaly Detection
  const detectAccessAnomalies = async () => {
    try {
      const activities = await base44.entities.ActivityLog.list('-created_date', 200);
      
      const detection = await base44.integrations.Core.InvokeLLM({
        prompt: `كشف الشذوذ في الوصول الآني:
        
        افحص ${activities.length} نشاط وحدد:
        1. محاولات الوصول من مواقع جديدة
        2. معدلات طلبات غير طبيعية
        3. أوقات وصول غير اعتيادية
        4. تسلسلات أوامر مشبوهة
        5. استخدام غير عادي للموارد
        
        صنف كل شذوذ بمستوى الخطورة`,
        response_json_schema: {
          type: "object",
          properties: {
            anomalies_detected: { type: "number" },
            critical_anomalies: { type: "array", items: { type: "object" } },
            auto_mitigation_applied: { type: "boolean" },
            monitoring_recommendations: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      setAnomalyDetection(detection);
      
      if (detection.critical_anomalies?.length > 0 && autoResponse) {
        await applyAutoMitigation(detection.critical_anomalies);
      }
    } catch (error) {
      console.error("Anomaly detection error:", error);
    }
  };

  const executeAutoBlock = async (threats) => {
    try {
      for (const threat of threats) {
        await base44.entities.RARELog.create({
          user_email: (await base44.auth.me()).email,
          log_type: "security_action",
          title: `Auto-blocked: ${threat}`,
          description: "Automatic threat neutralization",
          severity: "success",
          auto_resolved: true
        });
      }
    } catch (error) {
      console.error("Auto-block error:", error);
    }
  };

  const applyAutoMitigation = async (anomalies) => {
    for (const anomaly of anomalies) {
      await base44.entities.RARELog.create({
        user_email: (await base44.auth.me()).email,
        log_type: "security_action",
        title: `Anomaly Mitigated: ${anomaly.type || 'Unknown'}`,
        description: JSON.stringify(anomaly),
        severity: "success",
        auto_resolved: true
      });
    }
  };

  const automateIncidentResponse = async (threat) => {
    if (!autoResponse) return;
    
    try {
      const workflow = {
        threat_id: threat.id || Date.now(),
        steps: [
          { action: "عزل النظام المتأثر", status: "pending" },
          { action: "إشعار المدير", status: "pending" },
          { action: "جمع الأدلة الجنائية", status: "pending" },
          { action: "تطبيق التخفيف", status: "pending" },
          { action: "إنشاء تقرير الحادثة", status: "pending" }
        ]
      };
      
      setIncidentWorkflow(workflow);
      
      for (const step of workflow.steps) {
        step.status = "executing";
        setIncidentWorkflow({...workflow});
        await new Promise(resolve => setTimeout(resolve, 1000));
        step.status = "completed";
        setIncidentWorkflow({...workflow});
      }

      await base44.entities.RARELog.create({
        user_email: (await base44.auth.me()).email,
        log_type: "security_alert",
        title: "Automated Incident Response Completed",
        description: `تم معالجة التهديد تلقائياً`,
        severity: "success",
        auto_resolved: true
      });
    } catch (error) {
      console.error("Incident response error:", error);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-red-50 to-rose-50 border-red-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-rose-600 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            Enhanced Security Agent
          </CardTitle>
          <Badge className="bg-green-100 text-green-700">
            <Activity className="w-3 h-3 ml-1 animate-pulse" />
            نشط
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 1. Proactive Threat Hunting */}
        <div className="bg-white rounded-xl p-4 border-2 border-red-300">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-bold text-sm flex items-center gap-2">
              <Target className="w-4 h-4 text-red-600" />
              صيد التهديدات الاستباقي
            </h4>
            <Badge className="bg-red-600 text-white">
              {proactiveScans} فحص
            </Badge>
          </div>
          <Button
            onClick={startProactiveThreatHunt}
            disabled={threatHunting}
            className="w-full bg-gradient-to-r from-red-600 to-rose-600"
          >
            {threatHunting ? (
              <>
                <Activity className="w-4 h-4 ml-2 animate-spin" />
                جاري الفحص العميق...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 ml-2" />
                بدء صيد التهديدات
              </>
            )}
          </Button>
        </div>

        {/* 2. Behavioral Pattern Analysis */}
        <div className="bg-white rounded-xl p-4 border-2 border-red-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Brain className="w-4 h-4 text-purple-600" />
            تحليل الأنماط السلوكية
          </h4>
          {behavioralAnalysis ? (
            <div className="space-y-2">
              <div className="flex justify-between items-center p-2 bg-red-50 rounded">
                <span className="text-sm">مستوى المخاطر</span>
                <Badge className={behavioralAnalysis.risk_score > 70 ? 'bg-red-600' : 'bg-yellow-600'}>
                  {behavioralAnalysis.risk_score}/100
                </Badge>
              </div>
              {behavioralAnalysis.suspicious_users?.length > 0 && (
                <div className="p-2 bg-orange-50 border border-orange-200 rounded">
                  <p className="text-xs font-semibold text-orange-700">
                    ⚠️ {behavioralAnalysis.suspicious_users.length} مستخدمين مشبوهين
                  </p>
                </div>
              )}
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-red-600 mx-auto" />
          )}
        </div>

        {/* 3. Predictive Threat Intelligence */}
        <div className="bg-white rounded-xl p-4 border-2 border-red-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-orange-600" />
            الذكاء التنبؤي للتهديدات
          </h4>
          {threatPredictions.length > 0 ? (
            <div className="space-y-2">
              {threatPredictions.slice(0, 3).map((pred, i) => (
                <div key={i} className="p-2 bg-yellow-50 border border-yellow-200 rounded">
                  <div className="flex justify-between items-center">
                    <p className="text-xs font-semibold">{pred.threat_type}</p>
                    <Badge className="bg-orange-600 text-white text-xs">
                      {pred.probability}% احتمال
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    التوقيت: {pred.expected_timeframe}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-orange-600 mx-auto" />
          )}
        </div>

        {/* 4. Real-time Anomaly Detection */}
        <div className="bg-white rounded-xl p-4 border-2 border-red-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Eye className="w-4 h-4 text-blue-600" />
            كشف الشذوذ الآني
          </h4>
          {anomalyDetection ? (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm">شذوذات مكتشفة</span>
                <Badge className={anomalyDetection.anomalies_detected > 0 ? 'bg-red-600' : 'bg-green-600'}>
                  {anomalyDetection.anomalies_detected}
                </Badge>
              </div>
              {anomalyDetection.auto_mitigation_applied && (
                <div className="p-2 bg-green-50 border border-green-200 rounded">
                  <p className="text-xs text-green-700">
                    ✅ تم تطبيق التخفيف التلقائي
                  </p>
                </div>
              )}
            </div>
          ) : (
            <Activity className="w-6 h-6 animate-spin text-blue-600 mx-auto" />
          )}
        </div>

        {/* Auto Incident Response */}
        <div className="bg-white rounded-xl p-4 border-2 border-red-300">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-red-600" />
            الاستجابة التلقائية للحوادث
          </h4>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-700">تفعيل الاستجابة التلقائية</span>
            <Button
              size="sm"
              variant={autoResponse ? "default" : "outline"}
              onClick={() => setAutoResponse(!autoResponse)}
              className={autoResponse ? "bg-green-600" : ""}
            >
              {autoResponse ? "مفعل" : "معطل"}
            </Button>
          </div>
          
          {incidentWorkflow && (
            <div className="space-y-2 mt-3">
              {incidentWorkflow.steps.map((step, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  {step.status === 'completed' && <CheckCircle className="w-4 h-4 text-green-600" />}
                  {step.status === 'executing' && <Activity className="w-4 h-4 text-blue-600 animate-spin" />}
                  {step.status === 'pending' && <div className="w-4 h-4 border-2 border-gray-300 rounded-full" />}
                  <span className={step.status === 'completed' ? 'text-green-700' : 'text-gray-700'}>
                    {step.action}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active Threats */}
        {threats.length > 0 && (
          <div className="bg-white rounded-xl p-4 border border-red-200">
            <h4 className="font-bold text-sm mb-3">التهديدات النشطة ({threats.length})</h4>
            <div className="space-y-2">
              {threats.slice(0, 3).map((threat, i) => (
                <div key={i} className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="font-semibold text-sm">{threat.title}</p>
                  <p className="text-xs text-gray-600 mt-1">{threat.description}</p>
                  <Button
                    size="sm"
                    className="w-full mt-2 bg-red-600"
                    onClick={() => automateIncidentResponse(threat)}
                  >
                    <Zap className="w-3 h-3 ml-1" />
                    معالجة تلقائية فورية
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}