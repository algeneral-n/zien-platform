import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import SubscriptionUpgradeManager from "../components/subscription/SubscriptionUpgradeManager";
import { Loader2 } from "lucide-react";

export default function SubscriptionManagement() {
  const [user, setUser] = useState(null);
  const [company, setCompany] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const userData = await base44.auth.me();
    setUser(userData);

    const companies = await base44.entities.Company.filter({ admin_email: userData.email });
    if (companies.length > 0) setCompany(companies[0]);
  };

  const { data: subscription } = useQuery({
    queryKey: ['tenant_subscription', company?.id],
    queryFn: () => base44.entities.TenantSubscription.filter({ tenant_id: company.id }),
    enabled: !!company,
    select: (data) => data[0]
  });

  if (!company) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-12 h-12 text-[#00B4D8] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">إدارة الاشتراك</h1>
      <SubscriptionUpgradeManager company={company} subscription={subscription} />
    </div>
  );
}