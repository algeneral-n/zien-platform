import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Mail, CheckCircle, Users, Send } from "lucide-react";

export default function MailchimpIntegration() {
  const [apiKey, setApiKey] = useState("");
  const [listId, setListId] = useState("");
  const [connected, setConnected] = useState(false);

  const handleConnect = () => {
    if (apiKey && listId) {
      localStorage.setItem('mailchimp_api_key', apiKey);
      localStorage.setItem('mailchimp_list_id', listId);
      setConnected(true);
    }
  };

  const syncContacts = async () => {
    try {
      const key = localStorage.getItem('mailchimp_api_key');
      const list = localStorage.getItem('mailchimp_list_id');
      
      // Get contacts from ZIEN
      const contacts = await base44.entities.CRMContact.list();
      
      // Add to Mailchimp
      for (const contact of contacts) {
        const dc = key.split('-').pop();
        await fetch(`https://${dc}.api.mailchimp.com/3.0/lists/${list}/members`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${key}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email_address: contact.email,
            status: 'subscribed',
            merge_fields: {
              FNAME: contact.client_name.split(' ')[0],
              LNAME: contact.client_name.split(' ')[1] || ''
            }
          })
        });
      }

      alert("Contacts synced successfully!");
    } catch (error) {
      console.error("Mailchimp sync error:", error);
      alert("Sync failed");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="w-5 h-5 text-yellow-600" />
          Mailchimp
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Badge className={connected ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}>
          {connected ? "Connected" : "Not Connected"}
        </Badge>

        <div>
          <Label>API Key</Label>
          <Input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Your Mailchimp API Key"
            className="mt-1"
          />
        </div>

        <div>
          <Label>Audience ID</Label>
          <Input
            value={listId}
            onChange={(e) => setListId(e.target.value)}
            placeholder="Your List/Audience ID"
            className="mt-1"
          />
        </div>

        <div className="flex gap-2">
          <Button onClick={handleConnect} className="flex-1 bg-yellow-600">
            <CheckCircle className="w-4 h-4 ml-2" />
            Connect
          </Button>
          {connected && (
            <Button onClick={syncContacts} variant="outline" className="flex-1">
              <Users className="w-4 h-4 ml-2" />
              Sync Contacts
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}