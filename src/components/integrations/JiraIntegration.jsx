import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";
import { CheckCircle, RefreshCw, Plus } from "lucide-react";

export default function JiraIntegration() {
  const [jiraUrl, setJiraUrl] = useState("");
  const [apiToken, setApiToken] = useState("");
  const [email, setEmail] = useState("");
  const [connected, setConnected] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const handleConnect = () => {
    if (jiraUrl && apiToken && email) {
      localStorage.setItem('jira_url', jiraUrl);
      localStorage.setItem('jira_token', apiToken);
      localStorage.setItem('jira_email', email);
      setConnected(true);
    }
  };

  const syncTasks = async () => {
    setSyncing(true);
    try {
      const url = localStorage.getItem('jira_url');
      const token = localStorage.getItem('jira_token');
      const userEmail = localStorage.getItem('jira_email');

      const response = await fetch(`${url}/rest/api/3/search?jql=assignee=currentUser()`, {
        headers: {
          'Authorization': `Basic ${btoa(`${userEmail}:${token}`)}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      // Sync tasks to ZIEN
      for (const issue of data.issues || []) {
        await base44.entities.Task.create({
          title: issue.fields.summary,
          description: issue.fields.description || "",
          status: issue.fields.status.name === "Done" ? "completed" : "in_progress",
          priority: issue.fields.priority?.name.toLowerCase() || "medium"
        });
      }

      alert("تمت مزامنة المهام من Jira بنجاح!");
    } catch (error) {
      console.error("Jira sync error:", error);
      alert("فشلت المزامنة");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
            <span className="text-white text-xs font-bold">J</span>
          </div>
          Jira Integration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Badge className={connected ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}>
            {connected ? "Connected" : "Not Connected"}
          </Badge>
        </div>

        <div>
          <Label>Jira URL</Label>
          <Input
            value={jiraUrl}
            onChange={(e) => setJiraUrl(e.target.value)}
            placeholder="https://your-domain.atlassian.net"
            className="mt-1"
          />
        </div>

        <div>
          <Label>Email</Label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your-email@example.com"
            className="mt-1"
          />
        </div>

        <div>
          <Label>API Token</Label>
          <Input
            type="password"
            value={apiToken}
            onChange={(e) => setApiToken(e.target.value)}
            placeholder="Your Jira API Token"
            className="mt-1"
          />
        </div>

        <div className="flex gap-2">
          <Button onClick={handleConnect} className="flex-1 bg-blue-600">
            <CheckCircle className="w-4 h-4 ml-2" />
            Connect
          </Button>
          {connected && (
            <Button onClick={syncTasks} variant="outline" disabled={syncing} className="flex-1">
              <RefreshCw className={`w-4 h-4 ml-2 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? "Syncing..." : "Sync Tasks"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}