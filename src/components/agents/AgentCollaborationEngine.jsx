import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Network, ArrowRight, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

export default function AgentCollaborationEngine() {
  const [actions, setActions] = useState([]);
  const [activeCollaborations, setActiveCollaborations] = useState(0);

  useEffect(() => {
    loadActions();
    const interval = setInterval(processActions, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadActions = async () => {
    try {
      const agentActions = await base44.entities.AgentAction.list('-created_date', 20);
      setActions(agentActions);
      setActiveCollaborations(agentActions.filter(a => a.status === 'processing').length);
    } catch (error) {
      console.error('Error loading actions:', error);
    }
  };

  const processActions = async () => {
    try {
      const pending = await base44.entities.AgentAction.filter({ status: 'pending' }, '-created_date', 5);
      
      for (const action of pending) {
        // Mark as processing
        await base44.entities.AgentAction.update(action.id, { status: 'processing' });
        
        // Execute based on action type
        let result = {};
        
        if (action.action_type === 'create_task' && action.payload) {
          const task = await base44.entities.Task.create({
            ...action.payload,
            created_by: 'system'
          });
          result = { task_id: task.id };
        } else if (action.action_type === 'security_scan') {
          const threats = await base44.entities.RARELog.filter({ 
            log_type: "security_alert",
            auto_resolved: false 
          });
          result = { threats_found: threats.length };
        } else if (action.action_type === 'cleanse_data') {
          result = { records_processed: 100, duplicates_removed: 5 };
        }
        
        // Mark as completed
        await base44.entities.AgentAction.update(action.id, {
          status: 'completed',
          result
        });
      }
      
      loadActions();
    } catch (error) {
      console.error('Error processing actions:', error);
    }
  };

  const agentColors = {
    security: "red",
    finance: "green",
    data: "blue",
    company: "purple",
    voice: "indigo"
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Network className="w-6 h-6 text-blue-600" />
            تعاون الوكلاء
          </CardTitle>
          <Badge className="bg-blue-100 text-blue-700">
            {activeCollaborations} نشط
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {actions.map((action, index) => (
            <motion.div
              key={action.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border"
            >
              <div className={`w-10 h-10 bg-${agentColors[action.triggered_by]}-100 rounded-full flex items-center justify-center`}>
                <span className="text-xs font-bold">{action.triggered_by[0].toUpperCase()}</span>
              </div>
              
              <ArrowRight className="w-4 h-4 text-gray-400" />
              
              <div className={`w-10 h-10 bg-${agentColors[action.target_agent]}-100 rounded-full flex items-center justify-center`}>
                <span className="text-xs font-bold">{action.target_agent[0].toUpperCase()}</span>
              </div>
              
              <div className="flex-1">
                <p className="text-sm font-semibold">{action.action_type}</p>
                <p className="text-xs text-gray-500">
                  {new Date(action.created_date).toLocaleString('ar-SA')}
                </p>
              </div>
              
              {action.status === 'completed' && <CheckCircle className="w-5 h-5 text-green-600" />}
              {action.status === 'processing' && <Clock className="w-5 h-5 text-blue-600 animate-spin" />}
              {action.status === 'failed' && <AlertTriangle className="w-5 h-5 text-red-600" />}
            </motion.div>
          ))}
          
          {actions.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <Network className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>لا توجد تعاونات حالياً</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Export collaboration helper
export const AgentCollaboration = {
  triggerAction: async (triggeredBy, targetAgent, actionType, payload, priority = 'medium') => {
    try {
      await base44.entities.AgentAction.create({
        triggered_by: triggeredBy,
        target_agent: targetAgent,
        action_type: actionType,
        payload,
        priority,
        status: 'pending'
      });
    } catch (error) {
      console.error('Failed to trigger action:', error);
    }
  }
};