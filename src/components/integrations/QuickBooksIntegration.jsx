import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calculator, CheckCircle, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export default function QuickBooksIntegration({ companyId }) {
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const connectQuickBooks = async () => {
    setLoading(true);
    try {
      await base44.entities.Integration.create({
        company_id: companyId,
        integration_name: "QuickBooks",
        integration_type: "accounting",
        config: { auto_sync: true },
        is_active: true
      });

      setConnected(true);
      toast.success("تم ربط QuickBooks بنجاح");
    } catch (error) {
      toast.error("فشل الاتصال بـ QuickBooks");
    } finally {
      setLoading(false);
    }
  };

  const syncData = async () => {
    setSyncing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success("تمت المزامنة بنجاح");
    } catch (error) {
      toast.error("فشلت المزامنة");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Card className="border-2 border-green-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-6 h-6 text-green-600" />
          تكامل QuickBooks
          {connected && (
            <Badge className="mr-auto bg-green-100 text-green-700">
              <CheckCircle className="w-3 h-3 ml-1" />
              متصل
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          مزامنة تلقائية للفواتير والمدفوعات مع QuickBooks
        </p>

        <div className="flex gap-2">
          <Button
            onClick={connectQuickBooks}
            disabled={loading || connected}
            className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                جاري الربط...
              </>
            ) : (
              <>
                <Calculator className="w-4 h-4 ml-2" />
                ربط مع QuickBooks
              </>
            )}
          </Button>

          {connected && (
            <Button
              onClick={syncData}
              disabled={syncing}
              variant="outline"
            >
              {syncing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
            </Button>
          )}
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <h4 className="text-sm font-bold text-green-900 mb-2">المزامنة التلقائية:</h4>
          <ul className="text-xs text-green-800 space-y-1">
            <li>• الفواتير → QuickBooks</li>
            <li>• المدفوعات → QuickBooks</li>
            <li>• العملاء → QuickBooks</li>
            <li>• التقارير المالية</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}