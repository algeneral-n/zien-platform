import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, TrendingUp, Receipt, Wallet } from "lucide-react";

function Stat({ title, value, sub }) {
  return (
    <div className="p-3 rounded-lg border bg-white/70 dark:bg-white/10">
      <div className="text-xs text-muted-foreground mb-1">{title}</div>
      <div className="text-xl font-extrabold">{value}</div>
      {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

export default function SystemReportsPanel() {
  const { data, isLoading } = useQuery({
    queryKey: ["systemReports"],
    queryFn: async () => {
      const res = await base44.functions.invoke("systemReports", {});
      return res.data;
    },
    staleTime: 180_000,
    refetchOnWindowFocus: false,
    retry: 0,
  });

  if (isLoading) {
    return (
      <Card className="border-2">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2"><BarChart3 className="w-4 h-4" /><span className="font-bold">تقارير النظام</span></div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-16" />)}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2"><BarChart3 className="w-4 h-4" /><span className="font-bold">تقارير النظام (حقيقية)</span></div>
          <Badge variant="secondary">Live</Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          <Stat title="الشركات" value={data?.totals?.companies ?? 0} />
          <Stat title="المستخدمون" value={data?.totals?.users ?? 0} />
          <Stat title="الفواتير" value={data?.totals?.invoices ?? 0} />
          <Stat title="المدفوعات" value={data?.totals?.payments ?? 0} />
          <Stat title="العقود" value={data?.totals?.contracts ?? 0} />
          <Stat title="عروض السعر" value={data?.totals?.quotes ?? 0} />
          <Stat title="سجلات بريد" value={data?.totals?.emails ?? 0} />
          <Stat title="عمليات مزامنة" value={data?.totals?.syncs ?? 0} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border">
            <div className="flex items-center gap-2 mb-2"><TrendingUp className="w-4 h-4" /><span className="font-semibold">الإيرادات (آخر 200)</span></div>
            <div className="text-2xl font-black">{data?.finance?.sumPayments?.toLocaleString?.() ?? 0} {data?.finance?.currency ?? 'AED'}</div>
            <div className="text-xs text-muted-foreground">مدفوعات مكتملة: {data?.finance?.countPayments ?? 0}</div>
          </div>
          <div className="p-4 rounded-xl border">
            <div className="flex items-center gap-2 mb-2"><Receipt className="w-4 h-4" /><span className="font-semibold">فواتير متأخرة</span></div>
            <div className="text-2xl font-black">{data?.invoices?.overdue ?? 0}</div>
            <div className="text-xs text-muted-foreground">مرسلة: {data?.invoices?.sent ?? 0} • مدفوعة: {data?.invoices?.paid ?? 0}</div>
          </div>
          <div className="p-4 rounded-xl border">
            <div className="flex items-center gap-2 mb-2"><Wallet className="w-4 h-4" /><span className="font-semibold">توجه شهري</span></div>
            <div className="text-xs text-muted-foreground">آخر 6 أشهر</div>
            <div className="mt-2 grid grid-cols-6 gap-1 text-center">
              {data?.trend?.months?.map?.((m, i) => (
                <div key={i} className="p-2 rounded bg-white/60 dark:bg-white/10">
                  <div className="text-[10px] font-bold">{m}</div>
                  <div className="text-[11px]">ف {data.trend.invoices[i]}</div>
                  <div className="text-[11px]">د {data.trend.payments[i]}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}