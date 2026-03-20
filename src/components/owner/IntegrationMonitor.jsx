import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Plug, CheckCircle, XCircle, AlertTriangle, RefreshCw,
  Calendar, Mail, CreditCard, Cloud, MessageSquare, Database
} from "lucide-react";
import { motion } from "framer-motion";

export default function IntegrationMonitor({ companyId, language = 'ar', integrations = [] }) {
  const isRTL = language === 'ar';

  const availableIntegrations = [
    { id: 'google_calendar', name: 'Google Calendar', icon: Calendar, color: 'from-red-500 to-orange-500', category: 'calendar' },
    { id: 'outlook', name: 'Microsoft Outlook', icon: Mail, color: 'from-blue-500 to-cyan-500', category: 'calendar' },
    { id: 'slack', name: 'Slack', icon: MessageSquare, color: 'from-purple-500 to-pink-500', category: 'communication' },
    { id: 'stripe', name: 'Stripe', icon: CreditCard, color: 'from-indigo-500 to-purple-500', category: 'payment' },
    { id: 'google_drive', name: 'Google Drive', icon: Cloud, color: 'from-green-500 to-emerald-500', category: 'storage' },
    { id: 'salesforce', name: 'Salesforce', icon: Database, color: 'from-blue-600 to-cyan-600', category: 'crm' },
  ];

  const getIntegrationStatus = (integrationId) => {
    const found = integrations.find(i => i.service_name === integrationId);
    return found?.is_active ? 'connected' : 'disconnected';
  };

  const connectedCount = availableIntegrations.filter(i => getIntegrationStatus(i.id) === 'connected').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Plug className="w-6 h-6 text-cyan-400" />
          {isRTL ? 'مراقبة التكاملات' : 'Integration Monitor'}
        </h2>
        <Badge className="bg-cyan-500/20 text-cyan-400">
          {connectedCount}/{availableIntegrations.length} {isRTL ? 'متصل' : 'Connected'}
        </Badge>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
            <p className="text-2xl font-black text-white">{connectedCount}</p>
            <p className="text-gray-400 text-sm">{isRTL ? 'متصل' : 'Connected'}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30">
          <CardContent className="p-4 text-center">
            <AlertTriangle className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
            <p className="text-2xl font-black text-white">0</p>
            <p className="text-gray-400 text-sm">{isRTL ? 'تحذيرات' : 'Warnings'}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/20 to-pink-500/20 border-red-500/30">
          <CardContent className="p-4 text-center">
            <XCircle className="w-8 h-8 text-red-400 mx-auto mb-2" />
            <p className="text-2xl font-black text-white">{availableIntegrations.length - connectedCount}</p>
            <p className="text-gray-400 text-sm">{isRTL ? 'غير متصل' : 'Disconnected'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Integration Grid */}
      <Card className="bg-gray-800/50 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">{isRTL ? 'التكاملات المتاحة' : 'Available Integrations'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableIntegrations.map((integration, index) => {
              const status = getIntegrationStatus(integration.id);
              const isConnected = status === 'connected';

              return (
                <motion.div
                  key={integration.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    isConnected 
                      ? 'bg-green-500/10 border-green-500/30' 
                      : 'bg-gray-700/30 border-gray-600 hover:border-cyan-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${integration.color} flex items-center justify-center`}>
                      <integration.icon className="w-6 h-6 text-white" />
                    </div>
                    <Badge className={isConnected ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}>
                      {isConnected ? (isRTL ? 'متصل' : 'Connected') : (isRTL ? 'غير متصل' : 'Disconnected')}
                    </Badge>
                  </div>

                  <h3 className="text-white font-bold">{integration.name}</h3>
                  <p className="text-gray-400 text-sm mb-3">
                    {isRTL ? `تكامل ${integration.category === 'calendar' ? 'التقويم' : integration.category === 'communication' ? 'التواصل' : integration.category === 'payment' ? 'الدفع' : integration.category === 'storage' ? 'التخزين' : 'CRM'}` : `${integration.category} integration`}
                  </p>

                  {isConnected && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-400">{isRTL ? 'صحة الاتصال' : 'Health'}</span>
                        <span className="text-green-400">100%</span>
                      </div>
                      <Progress value={100} className="h-1" />
                    </div>
                  )}

                  <Button
                    variant={isConnected ? "outline" : "default"}
                    size="sm"
                    className={`w-full mt-3 ${isConnected ? 'border-green-500/30 text-green-400' : 'bg-cyan-600'}`}
                  >
                    {isConnected ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        {isRTL ? 'إعادة المزامنة' : 'Resync'}
                      </>
                    ) : (
                      <>
                        <Plug className="w-4 h-4 mr-2" />
                        {isRTL ? 'ربط' : 'Connect'}
                      </>
                    )}
                  </Button>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}