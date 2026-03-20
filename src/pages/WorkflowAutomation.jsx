import React from "react";
import WorkflowAutomationEngine from "../components/workflow/WorkflowAutomationEngine";
import RealTimeMonitor from "../components/monitoring/RealTimeMonitor";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Workflow, Activity } from "lucide-react";

export default function WorkflowAutomation() {
  return (
    <div className="space-y-6">
      <Tabs defaultValue="workflows">
        <TabsList className="grid grid-cols-2 w-full max-w-md">
          <TabsTrigger value="workflows" className="flex items-center gap-2">
            <Workflow className="w-4 h-4" />
            Workflows
          </TabsTrigger>
          <TabsTrigger value="monitoring" className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            المراقبة الحية
          </TabsTrigger>
        </TabsList>

        <TabsContent value="workflows" className="mt-6">
          <WorkflowAutomationEngine />
        </TabsContent>

        <TabsContent value="monitoring" className="mt-6">
          <RealTimeMonitor />
        </TabsContent>
      </Tabs>
    </div>
  );
}