import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

const TIERS = ["free", "starter", "business", "professional"];
const STATUSES = ["trial", "active", "expired", "cancelled"];

export default function CompaniesPanel() {
  const qc = useQueryClient();
  const [q, setQ] = React.useState("");

  const { data: companies = [], isLoading } = useQuery({
    queryKey: ["founder_companies"],
    queryFn: () => base44.entities.Company.list("-updated_date", 200),
    staleTime: 60_000,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, patch }) => base44.entities.Company.update(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["founder_companies"] }),
  });

  const filtered = React.useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return companies;
    return companies.filter(c =>
      [c.name, c.admin_email, c.industry, c.status]
        .filter(Boolean)
        .some(v => String(v).toLowerCase().includes(term))
    );
  }, [q, companies]);

  return (
    <Card className="border-2">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <h3 className="font-bold text-lg">Companies</h3>
          <Input placeholder="Search by name/email..." value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm" />
        </div>
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2 px-2">Name</th>
                <th className="py-2 px-2">Admin Email</th>
                <th className="py-2 px-2">Tier</th>
                <th className="py-2 px-2">Status</th>
                <th className="py-2 px-2">Trial End</th>
                <th className="py-2 px-2">Sub Start</th>
                <th className="py-2 px-2">Sub End</th>
                <th className="py-2 px-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <CompanyRow key={c.id} c={c} onSave={(patch) => updateMutation.mutate({ id: c.id, patch })} saving={updateMutation.isPending} />
              ))}
              {!isLoading && filtered.length === 0 && (
                <tr><td colSpan={8} className="text-center py-6 text-gray-500">No companies</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function CompanyRow({ c, onSave, saving }) {
  const [tier, setTier] = React.useState(c.subscription_tier || "free");
  const [status, setStatus] = React.useState(c.subscription_status || "trial");
  const [trialEnd, setTrialEnd] = React.useState(c.trial_end_date || "");
  const [start, setStart] = React.useState(c.subscription_start_date || "");
  const [end, setEnd] = React.useState(c.subscription_end_date || "");

  const dirty = tier !== c.subscription_tier || status !== c.subscription_status || trialEnd !== (c.trial_end_date || "") || start !== (c.subscription_start_date || "") || end !== (c.subscription_end_date || "");

  return (
    <tr className="border-b">
      <td className="py-2 px-2 font-medium whitespace-nowrap">{c.name}</td>
      <td className="py-2 px-2 whitespace-nowrap">{c.admin_email}</td>
      <td className="py-2 px-2">
        <Select value={tier} onValueChange={setTier}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            {TIERS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
      </td>
      <td className="py-2 px-2">
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </td>
      <td className="py-2 px-2"><input type="date" value={trialEnd || ""} onChange={(e)=>setTrialEnd(e.target.value)} className="border rounded px-2 py-1" /></td>
      <td className="py-2 px-2"><input type="date" value={start || ""} onChange={(e)=>setStart(e.target.value)} className="border rounded px-2 py-1" /></td>
      <td className="py-2 px-2"><input type="date" value={end || ""} onChange={(e)=>setEnd(e.target.value)} className="border rounded px-2 py-1" /></td>
      <td className="py-2 px-2">
        <Button disabled={!dirty || saving} onClick={() => onSave({ subscription_tier: tier, subscription_status: status, trial_end_date: trialEnd || null, subscription_start_date: start || null, subscription_end_date: end || null })}>
          {saving ? "Saving..." : "Save"}
        </Button>
      </td>
    </tr>
  );
}