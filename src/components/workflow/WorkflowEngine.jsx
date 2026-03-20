import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Workflow, Plus, Play, Pause, CheckCircle, XCircle, 
  Settings, Zap, FileText, Database, Mail, Bell 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import WorkflowBuilder from "./WorkflowBuilder";
import DocumentAnalyzer from "../ai/DocumentAnalyzer";
import ExternalAPIConnector from "../ai/ExternalAPIConnector";
import RarePredictEngine from "../ai/RarePredictEngine";

export default function WorkflowEngine() {
  const [showBuilder, setShowBuilder] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const queryClient = useQueryClient();

  const { data: workflows } = useQuery({
    queryKey: ['workflows'],
    queryFn: () => base44.entities.Workflow.list(),
    initialData: []
  });

  const executeWorkflowMutation = useMutation({
    mutationFn: async (workflowId) => {
      const workflow = workflows.find(w => w.id === workflowId);
      if (!workflow) return;

      const execution = await base44.entities.WorkflowExecution.create({
        workflow_id: workflowId,
        status: 'running',
        started_at: new Date().toISOString()
      });

      try {
        let context = {};
        
        for (const step of workflow.steps) {
          await executeStep(step, context, execution.id);
        }

        await base44.entities.WorkflowExecution.update(execution.id, {
          status: 'completed',
          completed_at: new Date().toISOString()
        });
      } catch (error) {
        await base44.entities.WorkflowExecution.update(execution.id, {
          status: 'failed',
          error: error.message,
          completed_at: new Date().toISOString()
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflow_executions'] });
    }
  });

  const executeStep = async (step, context, executionId) => {
    let result;

    switch (step.type) {
      case 'document_analysis':
        result = await DocumentAnalyzer.analyzeDocument(context.file);
        break;
      
      case 'api_call':
        result = await ExternalAPIConnector.connect(
          step.config.system_type,
          step.config.action,
          step.config.credentials,
          step.config.data
        );
        break;
      
      case 'risk_prediction':
        result = await RarePredictEngine.predictRisks();
        break;
      
      case 'send_email':
        result = await base44.integrations.Core.SendEmail({
          to: step.config.to,
          subject: step.config.subject,
          body: step.config.body
        });
        break;
      
      case 'create_entity':
        result = await base44.entities[step.config.entity_name].create(step.config.data);
        break;
      
      case 'llm_processing':
        result = await base44.integrations.Core.InvokeLLM({
          prompt: step.config.prompt,
          response_json_schema: step.config.schema
        });
        break;

      default:
        throw new Error(`Unknown step type: ${step.type}`);
    }

    context[step.id] = result;
    
    await base44.entities.WorkflowStepLog.create({
      execution_id: executionId,
      step_id: step.id,
      status: 'completed',
      result: JSON.stringify(result),
      completed_at: new Date().toISOString()
    });

    return result;
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Workflow className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl">محرك أتمتة سير العمل</CardTitle>
                <p className="text-sm text-gray-600 mt-1">أتمت مهامك بخطوات ذكية متعددة</p>
              </div>
            </div>
            <Button
              onClick={() => setShowBuilder(true)}
              className="bg-gradient-to-r from-indigo-500 to-purple-600"
            >
              <Plus className="w-4 h-4 ml-2" />
              إنشاء سير عمل
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workflows.map((workflow, idx) => (
              <motion.div
                key={workflow.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-bold text-gray-900 mb-1">{workflow.name}</h4>
                        <p className="text-xs text-gray-600">{workflow.description}</p>
                      </div>
                      <Badge className={
                        workflow.status === 'active' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-gray-100 text-gray-700'
                      }>
                        {workflow.status === 'active' ? 'نشط' : 'متوقف'}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="outline" className="text-xs">
                        {workflow.steps?.length || 0} خطوات
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {workflow.trigger_type}
                      </Badge>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => executeWorkflowMutation.mutate(workflow.id)}
                        disabled={workflow.status !== 'active'}
                        className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600"
                      >
                        <Play className="w-3 h-3 ml-1" />
                        تشغيل
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedWorkflow(workflow);
                          setShowBuilder(true);
                        }}
                        className="flex-1"
                      >
                        <Settings className="w-3 h-3 ml-1" />
                        تعديل
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {workflows.length === 0 && (
            <div className="text-center py-12">
              <Workflow className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">لم تقم بإنشاء أي سير عمل بعد</p>
              <Button
                onClick={() => setShowBuilder(true)}
                className="bg-gradient-to-r from-indigo-500 to-purple-600"
              >
                إنشاء أول سير عمل
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <AnimatePresence>
        {showBuilder && (
          <WorkflowBuilder
            workflow={selectedWorkflow}
            onClose={() => {
              setShowBuilder(false);
              setSelectedWorkflow(null);
            }}
            onSave={() => {
              queryClient.invalidateQueries({ queryKey: ['workflows'] });
              setShowBuilder(false);
              setSelectedWorkflow(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}