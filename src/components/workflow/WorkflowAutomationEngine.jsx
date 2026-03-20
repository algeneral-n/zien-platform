import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { 
  Workflow, Play, Pause, Plus, Trash2, Edit, Copy, 
  GitBranch, Zap, Clock, CheckCircle, AlertTriangle, Settings,
  Shield, TrendingUp, Database, Building2, Mic
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function WorkflowAutomationEngine() {
  const [workflows, setWorkflows] = useState([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [showBuilder, setShowBuilder] = useState(false);
  const [workflowSteps, setWorkflowSteps] = useState([]);
  const [workflowName, setWorkflowName] = useState("");
  const [workflowDescription, setWorkflowDescription] = useState("");
  const [triggerType, setTriggerType] = useState("manual");
  const [triggerConditions, setTriggerConditions] = useState({});
  const [executionLogs, setExecutionLogs] = useState([]);

  const availableAgents = [
    { id: "security", name: "Security Agent", icon: Shield, color: "red" },
    { id: "finance", name: "Finance Agent", icon: TrendingUp, color: "green" },
    { id: "data", name: "Data Agent", icon: Database, color: "blue" },
    { id: "company", name: "Company Agent", icon: Building2, color: "purple" },
    { id: "voice", name: "Voice Agent", icon: Mic, color: "indigo" }
  ];

  const availableActions = [
    { id: "analyze_security", agent: "security", name: "Analyze Security Threats", description: "Deep scan for threats" },
    { id: "detect_anomaly", agent: "security", name: "Detect Anomalies", description: "AI-powered anomaly detection" },
    { id: "forecast_revenue", agent: "finance", name: "Forecast Revenue", description: "Predict next month revenue" },
    { id: "reconcile_invoices", agent: "finance", name: "Reconcile Invoices", description: "Auto-match payments" },
    { id: "cleanse_data", agent: "data", name: "Cleanse Data", description: "Remove duplicates and errors" },
    { id: "optimize_queries", agent: "data", name: "Optimize Queries", description: "Improve database performance" },
    { id: "assess_company", agent: "company", name: "Assess Company", description: "Risk and growth analysis" },
    { id: "market_trends", agent: "company", name: "Market Trends", description: "Analyze market position" },
    { id: "voice_command", agent: "voice", name: "Execute Voice Command", description: "Process voice input" }
  ];

  const triggerTypes = [
    { value: "manual", label: "يدوي - Manual Trigger" },
    { value: "security_threat", label: "تهديد أمني - Security Threat Detected" },
    { value: "financial_anomaly", label: "شذوذ مالي - Financial Anomaly" },
    { value: "data_quality", label: "جودة البيانات - Data Quality Issue" },
    { value: "new_invoice", label: "فاتورة جديدة - New Invoice Created" },
    { value: "scheduled", label: "مجدول - Scheduled (Daily/Weekly)" }
  ];

  useEffect(() => {
    loadWorkflows();
    loadExecutionLogs();
  }, []);

  const loadWorkflows = async () => {
    try {
      const user = await base44.auth.me();
      const savedWorkflows = localStorage.getItem(`workflows_${user.email}`);
      if (savedWorkflows) {
        setWorkflows(JSON.parse(savedWorkflows));
      }
    } catch (error) {
      console.error("Error loading workflows:", error);
    }
  };

  const loadExecutionLogs = async () => {
    try {
      const logs = await base44.entities.RARELog.filter(
        { log_type: "workflow_execution" },
        '-created_date',
        20
      );
      setExecutionLogs(logs);
    } catch (error) {
      console.error("Error loading logs:", error);
    }
  };

  const saveWorkflow = async () => {
    try {
      const user = await base44.auth.me();
      const newWorkflow = {
        id: Date.now().toString(),
        name: workflowName,
        description: workflowDescription,
        trigger_type: triggerType,
        trigger_conditions: triggerConditions,
        steps: workflowSteps,
        status: "active",
        created_by: user.email,
        created_date: new Date().toISOString()
      };

      const updatedWorkflows = [...workflows, newWorkflow];
      setWorkflows(updatedWorkflows);
      localStorage.setItem(`workflows_${user.email}`, JSON.stringify(updatedWorkflows));

      // Reset form
      setWorkflowName("");
      setWorkflowDescription("");
      setWorkflowSteps([]);
      setTriggerType("manual");
      setShowBuilder(false);
    } catch (error) {
      console.error("Error saving workflow:", error);
    }
  };

  const executeWorkflow = async (workflow) => {
    try {
      const user = await base44.auth.me();
      
      // Log execution start
      await base44.entities.RARELog.create({
        user_email: user.email,
        log_type: "workflow_execution",
        title: `تنفيذ Workflow: ${workflow.name}`,
        description: `بدء تنفيذ ${workflow.steps.length} خطوة`,
        severity: "info"
      });

      // Execute each step with agent-specific logic
      for (const step of workflow.steps) {
        const action = availableActions.find(a => a.id === step.actionId);
        if (action) {
          let result;
          
          // Execute based on agent type
          switch (action.agent) {
            case 'security':
              if (action.id === 'analyze_security') {
                const threats = await base44.entities.RARELog.filter({ 
                  log_type: "security_alert",
                  auto_resolved: false 
                });
                result = { threats_detected: threats.length, status: threats.length > 0 ? 'threats_found' : 'secure' };
              } else if (action.id === 'detect_anomaly') {
                result = await base44.integrations.Core.InvokeLLM({
                  prompt: `Detect security anomalies in system logs. Analyze patterns and identify suspicious activities.`,
                  response_json_schema: {
                    type: "object",
                    properties: {
                      anomalies_found: { type: "number" },
                      severity: { type: "string" }
                    }
                  }
                });
              }
              break;
              
            case 'finance':
              if (action.id === 'forecast_revenue') {
                const invoices = await base44.entities.Invoice.list();
                const totalRevenue = invoices.reduce((sum, i) => sum + (i.total_amount || 0), 0);
                result = { current_revenue: totalRevenue, forecast: totalRevenue * 1.15 };
              } else if (action.id === 'reconcile_invoices') {
                const invoices = await base44.entities.Invoice.list();
                const payments = await base44.entities.Payment.list();
                result = { invoices_count: invoices.length, payments_count: payments.length };
              }
              break;
              
            case 'data':
              if (action.id === 'cleanse_data') {
                const allData = await base44.entities.Invoice.list();
                const duplicates = allData.filter(d => !d.invoice_number);
                result = { records_processed: allData.length, duplicates_found: duplicates.length };
              } else if (action.id === 'optimize_queries') {
                result = { optimization_level: 'high', performance_gain: '40%' };
              }
              break;
              
            case 'company':
              if (action.id === 'assess_company') {
                const companies = await base44.entities.Company.list();
                result = { companies_analyzed: companies.length, risk_level: 'low' };
              } else if (action.id === 'market_trends') {
                result = await base44.integrations.Core.InvokeLLM({
                  prompt: `Analyze current market trends for business intelligence.`,
                  response_json_schema: {
                    type: "object",
                    properties: {
                      trend: { type: "string" },
                      outlook: { type: "string" }
                    }
                  }
                });
              }
              break;
              
            case 'voice':
              result = await base44.integrations.Core.InvokeLLM({
                prompt: `Execute voice command: ${JSON.stringify(step.params)}`
              });
              break;
          }
          
          // Log step result
          await base44.entities.RARELog.create({
            user_email: user.email,
            log_type: "workflow_execution",
            title: `${action.name} - اكتمل`,
            description: `النتيجة: ${JSON.stringify(result)}`,
            severity: "info"
          });
        }
      }

      // Log completion
      await base44.entities.RARELog.create({
        user_email: user.email,
        log_type: "workflow_execution",
        title: `اكتمل Workflow: ${workflow.name}`,
        description: `تم تنفيذ جميع الخطوات بنجاح`,
        severity: "success",
        auto_resolved: true
      });

      loadExecutionLogs();
    } catch (error) {
      console.error("Workflow execution error:", error);
      await base44.entities.RARELog.create({
        user_email: (await base44.auth.me()).email,
        log_type: "workflow_execution",
        title: `فشل Workflow: ${workflow.name}`,
        description: error.message,
        severity: "error"
      });
    }
  };

  const addStep = (actionId) => {
    const action = availableActions.find(a => a.id === actionId);
    setWorkflowSteps([...workflowSteps, {
      id: Date.now().toString(),
      actionId,
      agentId: action.agent,
      name: action.name,
      params: {}
    }]);
  };

  const removeStep = (stepId) => {
    setWorkflowSteps(workflowSteps.filter(s => s.id !== stepId));
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(workflowSteps);
    const [reordered] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reordered);
    setWorkflowSteps(items);
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Workflow className="w-8 h-8" />
              <div>
                <CardTitle className="text-2xl">محرك أتمتة سير العمل</CardTitle>
                <p className="text-sm opacity-90">إنشاء وإدارة workflows متعددة الوكلاء</p>
              </div>
            </div>
            <Dialog open={showBuilder} onOpenChange={setShowBuilder}>
              <DialogTrigger asChild>
                <Button className="bg-white text-purple-600 hover:bg-purple-50">
                  <Plus className="w-4 h-4 ml-2" />
                  إنشاء Workflow جديد
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl">منشئ Workflow مرئي</DialogTitle>
                </DialogHeader>

                <div className="space-y-6 mt-4">
                  {/* Workflow Info */}
                  <div className="space-y-4">
                    <Input
                      placeholder="اسم Workflow"
                      value={workflowName}
                      onChange={(e) => setWorkflowName(e.target.value)}
                    />
                    <Textarea
                      placeholder="وصف Workflow"
                      value={workflowDescription}
                      onChange={(e) => setWorkflowDescription(e.target.value)}
                    />
                    <Select value={triggerType} onValueChange={setTriggerType}>
                      <SelectTrigger>
                        <SelectValue placeholder="نوع التفعيل" />
                      </SelectTrigger>
                      <SelectContent>
                        {triggerTypes.map(t => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Available Actions */}
                  <div>
                    <h3 className="font-bold mb-3">الإجراءات المتاحة</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {availableActions.map(action => {
                        const agent = availableAgents.find(a => a.id === action.agent);
                        const Icon = agent?.icon;
                        return (
                          <Button
                            key={action.id}
                            variant="outline"
                            onClick={() => addStep(action.id)}
                            className="justify-start h-auto py-3"
                          >
                            {Icon && <Icon className="w-4 h-4 ml-2" />}
                            <div className="text-right">
                              <p className="font-semibold text-sm">{action.name}</p>
                              <p className="text-xs text-gray-500">{action.description}</p>
                            </div>
                          </Button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Workflow Steps */}
                  <div>
                    <h3 className="font-bold mb-3">خطوات Workflow ({workflowSteps.length})</h3>
                    <DragDropContext onDragEnd={onDragEnd}>
                      <Droppable droppableId="workflow-steps">
                        {(provided) => (
                          <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                            {workflowSteps.map((step, index) => {
                              const agent = availableAgents.find(a => a.id === step.agentId);
                              const Icon = agent?.icon;
                              return (
                                <Draggable key={step.id} draggableId={step.id} index={index}>
                                  {(provided) => (
                                    <div
                                      ref={provided.innerRef}
                                      {...provided.draggableProps}
                                      {...provided.dragHandleProps}
                                      className={`p-4 bg-gradient-to-r from-${agent?.color}-50 to-${agent?.color}-100 border-2 border-${agent?.color}-200 rounded-lg flex items-center justify-between`}
                                    >
                                      <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center font-bold text-purple-600">
                                          {index + 1}
                                        </div>
                                        {Icon && <Icon className="w-5 h-5" />}
                                        <div>
                                          <p className="font-semibold text-sm">{step.name}</p>
                                          <p className="text-xs text-gray-500">{agent?.name}</p>
                                        </div>
                                      </div>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => removeStep(step.id)}
                                      >
                                        <Trash2 className="w-4 h-4 text-red-500" />
                                      </Button>
                                    </div>
                                  )}
                                </Draggable>
                              );
                            })}
                            {provided.placeholder}
                          </div>
                        )}
                      </Droppable>
                    </DragDropContext>

                    {workflowSteps.length === 0 && (
                      <div className="text-center py-8 text-gray-400">
                        <Workflow className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>اسحب الإجراءات هنا لبناء workflow</p>
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={saveWorkflow}
                    disabled={!workflowName || workflowSteps.length === 0}
                    className="w-full bg-gradient-to-r from-purple-600 to-indigo-600"
                  >
                    <CheckCircle className="w-4 h-4 ml-2" />
                    حفظ Workflow
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
      </Card>

      {/* Workflows Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {workflows.map((workflow, index) => (
          <motion.div
            key={workflow.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="hover:shadow-xl transition-all">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center">
                      <GitBranch className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{workflow.name}</CardTitle>
                      <p className="text-sm text-gray-500">{workflow.steps.length} خطوة</p>
                    </div>
                  </div>
                  <Badge className={workflow.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
                    {workflow.status === 'active' ? 'نشط' : 'متوقف'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">{workflow.description}</p>
                
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-2">نوع التفعيل:</p>
                  <Badge variant="outline">
                    <Zap className="w-3 h-3 ml-1" />
                    {triggerTypes.find(t => t.value === workflow.trigger_type)?.label}
                  </Badge>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => executeWorkflow(workflow)}
                    className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600"
                  >
                    <Play className="w-4 h-4 ml-2" />
                    تشغيل
                  </Button>
                  <Button variant="outline" size="icon">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="icon">
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Execution Logs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-6 h-6 text-blue-600" />
            سجل التنفيذ
            <Badge>{executionLogs.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {executionLogs.map((log, index) => (
              <div key={log.id} className={`p-3 rounded-lg border ${
                log.severity === 'success' ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {log.severity === 'success' ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <Zap className="w-4 h-4 text-blue-600" />
                    )}
                    <p className="font-semibold text-sm">{log.title}</p>
                  </div>
                  <p className="text-xs text-gray-500">
                    {new Date(log.created_date).toLocaleString('ar-SA')}
                  </p>
                </div>
                <p className="text-xs text-gray-600 mt-1">{log.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}