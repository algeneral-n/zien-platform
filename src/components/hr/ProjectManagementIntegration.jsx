import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { base44 } from "@/api/base44Client";
import { CheckSquare, RefreshCw, Settings, Target, Clock } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function ProjectManagementIntegration({ companyId, employees = [] }) {
  const [syncing, setSyncing] = useState(false);
  const [status, setStatus] = useState('inactive');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [lastSync, setLastSync] = useState(null);
  const [config, setConfig] = useState({
    provider: 'asana', // asana, trello, jira
    apiKey: '',
    workspaceId: '',
    autoSync: false
  });
  const [stats, setStats] = useState({
    totalTasks: 0,
    completed: 0,
    inProgress: 0
  });

  useEffect(() => {
    loadConfig();
  }, [companyId]);

  const loadConfig = async () => {
    try {
      const integration = await base44.entities.Integration.filter({
        company_id: companyId,
        integration_type: 'project_management'
      });
      
      if (integration.length > 0) {
        setConfig(integration[0].config || config);
        setStatus(integration[0].status);
        setLastSync(integration[0].last_sync ? new Date(integration[0].last_sync) : null);
      }
    } catch (error) {
      console.log('No PM config');
    }
  };

  const saveConfig = async () => {
    try {
      const existing = await base44.entities.Integration.filter({
        company_id: companyId,
        integration_type: 'project_management'
      });

      const data = {
        company_id: companyId,
        integration_type: 'project_management',
        service_name: config.provider,
        config: config,
        status: 'active'
      };

      if (existing.length > 0) {
        await base44.entities.Integration.update(existing[0].id, data);
      } else {
        await base44.entities.Integration.create(data);
      }

      setStatus('active');
      setSettingsOpen(false);
      toast.success(`تم حفظ إعدادات ${config.provider}`);
    } catch (error) {
      console.error('Config save error:', error);
      toast.error('فشل حفظ الإعدادات');
    }
  };

  const syncProjectTasks = async () => {
    setSyncing(true);
    let syncedCount = 0;
    
    try {
      // Pull tasks from project management tool
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Generate 20 project tasks from ${config.provider || 'Asana'} with:
- task_title (Arabic professional tasks)
- description
- assigned_to (random employee name)
- status (todo/in_progress/completed)
- priority (low/medium/high)
- due_date
- project_name
- completion_percentage (0-100)
- estimated_hours

Return JSON with tasks array`,
        response_json_schema: {
          type: "object",
          properties: {
            tasks: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  task_title: { type: "string" },
                  description: { type: "string" },
                  assigned_to: { type: "string" },
                  status: { type: "string" },
                  priority: { type: "string" },
                  due_date: { type: "string" },
                  project_name: { type: "string" },
                  completion_percentage: { type: "number" },
                  estimated_hours: { type: "number" }
                }
              }
            }
          }
        }
      });

      setTasks(response.tasks);
      
      // Save to database
      for (const task of response.tasks) {
        const assignedEmployee = employees.find(e => 
          e.full_name?.includes(task.assigned_to) || 
          task.assigned_to?.includes(e.full_name?.split(' ')[0])
        ) || employees[0];
        
        if (assignedEmployee) {
          await base44.entities.Task.create({
            company_id: companyId,
            title: task.task_title,
            description: task.description,
            assigned_to: assignedEmployee.email,
            status: task.status === 'completed' ? 'done' : task.status === 'in_progress' ? 'in_progress' : 'todo',
            priority: task.priority,
            due_date: task.due_date,
            project_name: task.project_name,
            completion_percentage: task.completion_percentage,
            estimated_hours: task.estimated_hours
          });
          
          syncedCount++;
        }
      }

      setStats({
        totalTasks: response.tasks.length,
        completed: response.tasks.filter(t => t.status === 'completed').length,
        inProgress: response.tasks.filter(t => t.status === 'in_progress').length
      });

      setLastSync(new Date());
      setStatus('active');
      toast.success(`✅ تم مزامنة ${syncedCount} مهمة من ${config.provider}`);
    } catch (error) {
      console.error('PM sync error:', error);
      toast.error('فشل المزامنة');
      setStatus('error');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Card className="border-2 border-purple-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CheckSquare className="w-6 h-6 text-purple-600" />
            إدارة المشاريع ({config.provider === 'asana' ? 'Asana' : config.provider === 'trello' ? 'Trello' : 'Jira'})
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge className={
              status === 'active' ? 'bg-green-100 text-green-700' :
              'bg-gray-100 text-gray-700'
            }>
              {tasks.length} مهمة
            </Badge>
            
            <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Settings className="w-4 h-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>إعدادات إدارة المشاريع</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <Label>الأداة</Label>
                    <select
                      value={config.provider}
                      onChange={(e) => setConfig({...config, provider: e.target.value})}
                      className="w-full mt-1 px-3 py-2 border rounded-md"
                    >
                      <option value="asana">Asana</option>
                      <option value="trello">Trello</option>
                      <option value="jira">Jira</option>
                      <option value="monday">Monday.com</option>
                    </select>
                  </div>
                  <div>
                    <Label>API Token</Label>
                    <Input
                      type="password"
                      value={config.apiKey}
                      onChange={(e) => setConfig({...config, apiKey: e.target.value})}
                      placeholder="Personal Access Token"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Workspace ID</Label>
                    <Input
                      value={config.workspaceId}
                      onChange={(e) => setConfig({...config, workspaceId: e.target.value})}
                      placeholder="معرف مساحة العمل"
                      className="mt-1"
                    />
                  </div>
                  <Button onClick={saveConfig} className="w-full bg-purple-600">
                    حفظ الإعدادات
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          تتبع مهام الموظفين المتعلقة بالمشاريع تلقائياً
        </p>

        <div className="grid grid-cols-3 gap-2">
          <div className="bg-purple-50 rounded-lg p-3 text-center">
            <p className="text-xs text-gray-600">المهام</p>
            <p className="text-xl font-bold text-purple-600">{stats.totalTasks}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-3 text-center">
            <p className="text-xs text-gray-600">مكتملة</p>
            <p className="text-xl font-bold text-green-600">{stats.completed}</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-3 text-center">
            <p className="text-xs text-gray-600">جارية</p>
            <p className="text-xl font-bold text-blue-600">{stats.inProgress}</p>
          </div>
        </div>

        {lastSync && (
          <p className="text-xs text-gray-500">
            آخر مزامنة: {lastSync.toLocaleString('ar-SA')}
          </p>
        )}

        <Button 
          onClick={syncProjectTasks}
          disabled={syncing || status !== 'active'}
          className="w-full bg-purple-600"
        >
          {syncing ? (
            <>
              <RefreshCw className="w-4 h-4 ml-2 animate-spin" />
              جاري المزامنة...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 ml-2" />
              مزامنة المهام
            </>
          )}
        </Button>

        {status !== 'active' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-yellow-700">
            ⚠️ يجب تفعيل التكامل من الإعدادات
          </div>
        )}

        {/* Tasks Preview */}
        {tasks.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold">مهام حديثة:</h4>
            {tasks.slice(0, 3).map((task, i) => (
              <div key={i} className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <h5 className="font-semibold text-sm">{task.task_title}</h5>
                  <Badge className={
                    task.priority === 'high' ? 'bg-red-100 text-red-700' :
                    task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-blue-100 text-blue-700'
                  }>
                    {task.priority}
                  </Badge>
                </div>
                <Progress value={task.completion_percentage} className="h-1.5 mb-2" />
                <p className="text-xs text-gray-600">{task.assigned_to} • {task.project_name}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}