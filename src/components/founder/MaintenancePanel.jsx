import React from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function MaintenancePanel() {
  const [result, setResult] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  const run = async (action) => {
    setLoading(true);
    setResult(null);
    try {
      const res = await base44.functions.invoke('founderMaintenance', { action });
      setResult(res.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-2">
      <CardContent className="p-4 space-y-3">
        <h3 className="font-bold text-lg">Maintenance</h3>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => run('deactivateExpiredTrials')} disabled={loading}>Deactivate expired trials</Button>
          <Button onClick={() => run('cleanupLogs')} variant="outline" disabled={loading}>Cleanup old logs</Button>
        </div>
        {result && (
          <pre className="bg-slate-50 border rounded p-3 text-xs overflow-auto max-h-64">
{JSON.stringify(result, null, 2)}
          </pre>
        )}
      </CardContent>
    </Card>
  );
}