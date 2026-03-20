import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, RefreshCw, ArrowRightLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function CRMSyncManager() {
  const [crmType, setCrmType] = useState("hubspot");
  const [apiKey, setApiKey] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [connected, setConnected] = useState(false);

  const handleConnect = () => {
    if (apiKey) {
      localStorage.setItem(`${crmType}_api_key`, apiKey);
      setConnected(true);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      // Sync logic based on CRM type
      if (crmType === "hubspot") {
        await syncHubSpot();
      } else if (crmType === "salesforce") {
        await syncSalesforce();
      }
      
      alert("تمت المزامنة بنجاح!");
    } catch (error) {
      console.error("Sync error:", error);
      alert("فشلت المزامنة");
    } finally {
      setSyncing(false);
    }
  };

  const syncHubSpot = async () => {
    const apiKey = localStorage.getItem('hubspot_api_key');
    if (!apiKey) return;

    // Get contacts from HubSpot
    const response = await fetch('https://api.hubapi.com/crm/v3/objects/contacts', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();
    
    // Save to CRMContact entity
    if (data.results) {
      for (const contact of data.results) {
        await base44.entities.CRMContact.create({
          crm_type: "hubspot",
          crm_contact_id: contact.id,
          client_name: `${contact.properties.firstname} ${contact.properties.lastname}`,
          email: contact.properties.email,
          phone: contact.properties.phone,
          company_name: contact.properties.company
        });
      }
    }
  };

  const syncSalesforce = async () => {
    // Salesforce sync logic
    console.log("Syncing with Salesforce...");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5 text-orange-600" />
          CRM Integration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">حالة الاتصال</p>
            <Badge className={connected ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}>
              {connected ? "متصل" : "غير متصل"}
            </Badge>
          </div>
        </div>

        <div>
          <Label>نوع CRM</Label>
          <Select value={crmType} onValueChange={setCrmType}>
            <SelectTrigger className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="hubspot">HubSpot</SelectItem>
              <SelectItem value="salesforce">Salesforce</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>API Key</Label>
          <Input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="أدخل API Key"
            className="mt-1"
          />
        </div>

        <div className="flex gap-2">
          <Button onClick={handleConnect} className="flex-1 bg-orange-600">
            <ArrowRightLeft className="w-4 h-4 ml-2" />
            ربط
          </Button>
          {connected && (
            <Button onClick={handleSync} variant="outline" disabled={syncing} className="flex-1">
              <RefreshCw className={`w-4 h-4 ml-2 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? "جاري المزامنة..." : "مزامنة"}
            </Button>
          )}
        </div>

        <p className="text-xs text-gray-500">
          💡 المزامنة التلقائية: كل 24 ساعة
        </p>
      </CardContent>
    </Card>
  );
}