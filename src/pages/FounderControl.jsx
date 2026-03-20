import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CompanyAdminRow from "../components/owner/CompanyAdminRow";

export default function FounderControl() {
  const [user, setUser] = React.useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    (async () => {
      const me = await base44.auth.me();
      setUser(me);
    })();
  }, []);

  const { data: companies } = useQuery({
    queryKey: ["companies_all"],
    queryFn: () => base44.entities.Company.list(),
    initialData: [],
    enabled: !!user,
  });

  const isFounder = user?.email === "algeneral.n.s@gmail.com";
  if (user && !isFounder) {
    return (
      <div className="p-8">
        <Card className="border-white/20">
          <CardHeader><CardTitle className="text-white">403 - Unauthorized</CardTitle></CardHeader>
          <CardContent>Only founder can access this page.</CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="border-white/20">
        <CardHeader>
          <CardTitle className="text-white">Founder Control</CardTitle>
        </CardHeader>
        <CardContent>
          Manage subscriptions, user limits, and enabled modules per company. Actions are applied instantly.
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4">
        {companies.map((c) => (
          <CompanyAdminRow key={c.id} company={c} onUpdated={() => queryClient.invalidateQueries({ queryKey: ["companies_all"] })} />
        ))}
      </div>
    </div>
  );
}