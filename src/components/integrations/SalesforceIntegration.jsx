import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Cloud, Users, Link as LinkIcon, CheckCircle, RefreshCw, Database } from "lucide-react";
import { toast } from "sonner";

export default function SalesforceIntegration({ currentLanguage = 'ar' }) {
  const [connected, setConnected] = useState(false);

  const t = (ar, en) => currentLanguage === 'ar' ? ar : en;

  const connectSalesforce = () => {
    toast.info(t('قريباً: سيتم دمج Salesforce', 'Coming soon: Salesforce integration'));
  };

  return (
    <Card className="border-cyan-200">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-900">
            <Cloud className="w-6 h-6 text-cyan-600" />
            {t('Salesforce CRM', 'Salesforce CRM')}
          </div>
          {connected ? (
            <Badge className="bg-green-100 text-green-700">
              <CheckCircle className="w-3 h-3 ml-1" />
              {t('متصل', 'Connected')}
            </Badge>
          ) : (
            <Badge variant="outline">{t('غير متصل', 'Not Connected')}</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          {t(
            'مزامنة جهات الاتصال، الفرص، والصفقات تلقائياً مع نظام CRM الخاص بك',
            'Automatically sync contacts, opportunities, and deals with your CRM'
          )}
        </p>

        <div className="bg-cyan-50 rounded-lg p-3 border border-cyan-200">
          <p className="text-xs font-semibold text-cyan-900 mb-2">{t('الميزات', 'Features')}:</p>
          <ul className="space-y-1 text-xs text-gray-700">
            <li className="flex items-center gap-2">
              <RefreshCw className="w-3 h-3 text-cyan-600" />
              {t('مزامنة تلقائية ثنائية الاتجاه', 'Two-way automatic sync')}
            </li>
            <li className="flex items-center gap-2">
              <Users className="w-3 h-3 text-cyan-600" />
              {t('مزامنة جهات الاتصال', 'Contact synchronization')}
            </li>
            <li className="flex items-center gap-2">
              <Database className="w-3 h-3 text-cyan-600" />
              {t('تتبع الفرص والصفقات', 'Track opportunities and deals')}
            </li>
          </ul>
        </div>

        {!connected ? (
          <Button
            onClick={connectSalesforce}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600"
          >
            <LinkIcon className="w-4 h-4 ml-2" />
            {t('ربط Salesforce', 'Connect Salesforce')}
          </Button>
        ) : (
          <div className="space-y-2">
            <Button variant="outline" className="w-full">
              <RefreshCw className="w-4 h-4 ml-2" />
              {t('مزامنة الآن', 'Sync Now')}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}