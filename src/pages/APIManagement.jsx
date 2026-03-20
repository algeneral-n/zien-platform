import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Key, Copy, Plus, Trash2, Activity } from "lucide-react";
import { motion } from "framer-motion";

export default function APIManagement() {
  const [showCreate, setShowCreate] = useState(false);
  const [keyName, setKeyName] = useState("");
  const queryClient = useQueryClient();

  const { data: apiKeys = [] } = useQuery({
    queryKey: ['apiKeys'],
    queryFn: () => base44.entities.APIKey.list()
  });

  const createMutation = useMutation({
    mutationFn: async (name) => {
      const key = `zien_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
      const user = await base44.auth.me();
      const companies = await base44.entities.Company.filter({ admin_email: user.email });
      
      return base44.entities.APIKey.create({
        name,
        key,
        company_id: companies[0]?.id || 'default',
        permissions: ['tasks:read', 'tasks:write', 'invoices:read', 'crm:read'],
        rate_limit: 1000
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['apiKeys']);
      setShowCreate(false);
      setKeyName("");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.APIKey.delete(id),
    onSuccess: () => queryClient.invalidateQueries(['apiKeys'])
  });

  const copyKey = (key) => {
    navigator.clipboard.writeText(key);
    alert('API Key copied!');
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl">
              <Key className="w-8 h-8" />
              Public API Management
            </CardTitle>
          </CardHeader>
        </Card>
      </motion.div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>API Keys</CardTitle>
            <Button onClick={() => setShowCreate(true)}>
              <Plus className="w-4 h-4 mr-2" /> Generate New Key
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {showCreate && (
            <div className="flex gap-2 p-4 border rounded-lg bg-gray-50">
              <Input
                placeholder="API Key Name"
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
              />
              <Button onClick={() => createMutation.mutate(keyName)}>Create</Button>
              <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            </div>
          )}

          {apiKeys.map((key) => (
            <div key={key.id} className="border rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-semibold">{key.name}</h4>
                  <p className="text-xs text-gray-500">Created: {new Date(key.created_date).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2">
                  <Badge variant={key.is_active ? "default" : "secondary"}>
                    {key.is_active ? "Active" : "Inactive"}
                  </Badge>
                  <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(key.id)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-gray-100 p-3 rounded">
                <code className="flex-1 text-sm font-mono">{key.key}</code>
                <Button size="icon" variant="ghost" onClick={() => copyKey(key.key)}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>

              <div className="mt-3 flex gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Activity className="w-4 h-4" />
                  <span>Usage: {key.usage_count} / {key.rate_limit}</span>
                </div>
                {key.last_used && (
                  <span className="text-gray-500">
                    Last used: {new Date(key.last_used).toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* API Documentation */}
      <Card>
        <CardHeader>
          <CardTitle>API Endpoints</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="bg-blue-50 p-3 rounded border-l-4 border-blue-500">
              <p className="font-mono text-sm"><strong>GET</strong> /tasks</p>
              <p className="text-xs text-gray-600 mt-1">List all tasks</p>
            </div>
            <div className="bg-green-50 p-3 rounded border-l-4 border-green-500">
              <p className="font-mono text-sm"><strong>POST</strong> /tasks</p>
              <p className="text-xs text-gray-600 mt-1">Create new task</p>
            </div>
            <div className="bg-blue-50 p-3 rounded border-l-4 border-blue-500">
              <p className="font-mono text-sm"><strong>GET</strong> /invoices</p>
              <p className="text-xs text-gray-600 mt-1">List all invoices</p>
            </div>
            <div className="bg-green-50 p-3 rounded border-l-4 border-green-500">
              <p className="font-mono text-sm"><strong>POST</strong> /invoices</p>
              <p className="text-xs text-gray-600 mt-1">Create new invoice</p>
            </div>
            <div className="bg-blue-50 p-3 rounded border-l-4 border-blue-500">
              <p className="font-mono text-sm"><strong>GET</strong> /crm</p>
              <p className="text-xs text-gray-600 mt-1">List CRM contacts</p>
            </div>
          </div>

          <div className="bg-gray-100 p-4 rounded">
            <p className="text-sm font-semibold mb-2">Usage Example:</p>
            <pre className="text-xs bg-gray-900 text-green-400 p-3 rounded overflow-x-auto">
{`curl -X GET https://api.zien.com/tasks \\
  -H "X-API-Key: your_api_key_here"`}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}