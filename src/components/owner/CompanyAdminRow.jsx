import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Wrench } from "lucide-react";

export default function CompanyAdminRow({ company, onUpdated }) {
  const [tier, setTier] = React.useState(company.subscription_tier || "free");
  const [status, setStatus] = React.useState(company.subscription_status || "trial");
  const [userLimit, setUserLimit] = React.useState(company.custom_fields?.user_limit || 5);
  const [modules, setModules] = React.useState({
    accounting: company.custom_fields?.modules?.accounting ?? true,
    hr: company.custom_fields?.modules?.hr ?? true,
    crm: company.custom_fields?.modules?.crm ?? true,
    chat: company.custom_fields?.modules?.chat ?? true,
    payments: company.custom_fields?.modules?.payments ?? true,
    projects: company.custom_fields?.modules?.projects ?? true,
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      const nextCustom = {
        ...(company.custom_fields || {}),
        user_limit: Number(userLimit) || 0,
        modules,
      };
      await base44.entities.Company.update(company.id, {
        subscription_tier: tier,
        subscription_status: status,
        custom_fields: nextCustom,
      });
    },
    onSuccess: () => onUpdated && onUpdated(),
  });

  const maintenanceMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.RARELog.create({
        log_type: "system_health",
        severity: "info",
        title: "Founder maintenance",
        description: `Maintenance triggered for ${company.name}`,
        affected_entity: "Company",
        affected_entity_name: company.name,
        data: JSON.stringify({ user_limit: userLimit, modules }),
      });
    }
  });

  const toggleModule = (key) => setModules((m) => ({ ...m, [key]: !m[key] }));

  return (
    <Card className="border-white/20">
      <CardHeader>
        <CardTitle className="text-white">{company.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Label className="text-white">Subscription tier</Label>
            <Select value={tier} onValueChange={setTier}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="free">free</SelectItem>
                <SelectItem value="starter">starter</SelectItem>
                <SelectItem value="business">business</SelectItem>
                <SelectItem value="professional">professional</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-white">Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="trial">trial</SelectItem>
                <SelectItem value="active">active</SelectItem>
                <SelectItem value="expired">expired</SelectItem>
                <SelectItem value="cancelled">cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-white">User limit</Label>
            <Input value={userLimit} onChange={(e) => setUserLimit(e.target.value)} type="number" min={0} />
          </div>
          <div className="flex items-end">
            <Button onClick={() => updateMutation.mutate()} className="w-full">Save</Button>
          </div>
        </div>

        <div>
          <Label className="text-white mb-2 block">Modules</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.keys(modules).map((key) => (
              <label key={key} className="flex items-center gap-2">
                <Checkbox checked={modules[key]} onCheckedChange={() => toggleModule(key)} />
                <span className="capitalize">{key}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => maintenanceMutation.mutate()} className="gap-2">
            <Wrench className="w-4 h-4" /> Run maintenance
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}