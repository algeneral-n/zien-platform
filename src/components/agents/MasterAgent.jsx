import { base44 } from "@/api/base44Client";
import CustomerSupportAgent from "./CustomerSupportAgent";
import AnomalyDetectionAgent from "./AnomalyDetectionAgent";
import ContentCurationAgent from "./ContentCurationAgent";

export default class MasterAgent {
  
  static agentRegistry = {
    'customer_support': CustomerSupportAgent,
    'anomaly_detection': AnomalyDetectionAgent,
    'content_curation': ContentCurationAgent
  };
  
  static activeAgents = new Map();
  static taskQueue = [];
  static coordinationLog = [];

  static async orchestrateTask(task) {
    try {
      // Analyze task and determine required agents
      const analysis = await this.analyzeTask(task);
      
      // Route to appropriate agent(s)
      if (analysis.requires_collaboration) {
        return await this.coordinateMultipleAgents(task, analysis.agents);
      } else {
        return await this.delegateToSingleAgent(task, analysis.primary_agent);
      }
    } catch (error) {
      console.error('Orchestration error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  static async analyzeTask(task) {
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `حلل هذه المهمة وحدد الوكلاء المطلوبين:

المهمة: "${task.description || task.query}"

الوكلاء المتاحون:
1. customer_support: دعم العملاء والإجابة على الاستفسارات
2. anomaly_detection: كشف الشذوذ والمخاطر
3. content_curation: اقتراح المحتوى والمستندات

حدد:
- الوكيل الأساسي
- هل تحتاج تعاون (requires_collaboration: true/false)
- قائمة الوكلاء المطلوبين
- ترتيب التنفيذ`,
      response_json_schema: {
        type: "object",
        properties: {
          primary_agent: { type: "string" },
          requires_collaboration: { type: "boolean" },
          agents: { type: "array", items: { type: "string" } },
          execution_order: { type: "array", items: { type: "string" } },
          coordination_strategy: { type: "string" }
        }
      }
    });
    
    return response;
  }

  static async delegateToSingleAgent(task, agentName) {
    const AgentClass = this.agentRegistry[agentName];
    
    if (!AgentClass) {
      return {
        success: false,
        error: `Agent ${agentName} not found`
      };
    }

    this.coordinationLog.push({
      timestamp: new Date().toISOString(),
      task: task.description || task.query,
      agent: agentName,
      type: 'single_delegation'
    });

    const result = await AgentClass.handleQuery?.(task.query || task.description, task.context);
    
    return {
      success: true,
      agent: agentName,
      result
    };
  }

  static async coordinateMultipleAgents(task, agentNames) {
    const results = [];
    const sharedContext = { task };

    this.coordinationLog.push({
      timestamp: new Date().toISOString(),
      task: task.description || task.query,
      agents: agentNames,
      type: 'multi_agent_coordination'
    });

    for (const agentName of agentNames) {
      const AgentClass = this.agentRegistry[agentName];
      
      if (!AgentClass) continue;

      // Share context from previous agents
      const agentContext = {
        ...task.context,
        previous_results: results,
        shared_context: sharedContext
      };

      const result = await AgentClass.handleQuery?.(
        task.query || task.description, 
        agentContext
      );

      results.push({
        agent: agentName,
        result
      });

      // Update shared context
      sharedContext[agentName] = result;
    }

    // Synthesize results
    const synthesis = await this.synthesizeResults(results, task);

    return {
      success: true,
      coordination_type: 'multi_agent',
      agents: agentNames,
      individual_results: results,
      synthesized_result: synthesis
    };
  }

  static async synthesizeResults(results, task) {
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `اجمع نتائج الوكلاء المتعددين في إجابة متماسكة:

المهمة الأصلية: ${task.description || task.query}

نتائج الوكلاء:
${results.map(r => `- ${r.agent}: ${JSON.stringify(r.result)}`).join('\n')}

قدم إجابة شاملة ومتكاملة تجمع كل المعلومات.`
    });
    
    return response;
  }

  static async monitorAgentPerformance() {
    const performance = {
      total_tasks: this.coordinationLog.length,
      single_delegations: this.coordinationLog.filter(l => l.type === 'single_delegation').length,
      multi_agent_coordinations: this.coordinationLog.filter(l => l.type === 'multi_agent_coordination').length,
      agent_usage: {}
    };

    this.coordinationLog.forEach(log => {
      if (log.agent) {
        performance.agent_usage[log.agent] = (performance.agent_usage[log.agent] || 0) + 1;
      }
      if (log.agents) {
        log.agents.forEach(agent => {
          performance.agent_usage[agent] = (performance.agent_usage[agent] || 0) + 1;
        });
      }
    });

    return performance;
  }

  static async optimizeAgentAllocation() {
    const performance = await this.monitorAgentPerformance();
    
    // Identify bottlenecks and suggest optimizations
    const suggestions = [];
    
    Object.entries(performance.agent_usage).forEach(([agent, count]) => {
      if (count > performance.total_tasks * 0.5) {
        suggestions.push({
          agent,
          issue: 'high_load',
          recommendation: 'Consider load balancing or creating specialized sub-agents'
        });
      }
    });

    return {
      performance,
      suggestions
    };
  }
}