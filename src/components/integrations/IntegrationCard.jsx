import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Settings, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";

export default function IntegrationCard({ 
  integration, 
  onConfigure, 
  onDisconnect,
  index = 0
}) {
  const { icon: Icon, name, description, status, service, color } = integration;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card className={`bg-white/80 backdrop-blur-xl border-2 hover:shadow-2xl transition-all duration-300 ${
        status === 'active' ? 'border-green-200' : 'border-gray-200'
      }`}>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-2xl flex items-center justify-center shadow-lg`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  {name}
                  {status === 'active' && (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  )}
                </CardTitle>
                <p className="text-sm text-gray-500">{service}</p>
              </div>
            </div>
            <Badge className={
              status === 'active' 
                ? "bg-green-100 text-green-700" 
                : status === 'error'
                ? "bg-red-100 text-red-700"
                : "bg-gray-100 text-gray-700"
            }>
              {status === 'active' ? 'متصل' : status === 'error' ? 'خطأ' : 'غير متصل'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-4">{description}</p>
          <div className="flex gap-2">
            {status === 'active' ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onConfigure(integration)}
                  className="flex-1 hover:bg-gray-50"
                >
                  <Settings className="w-4 h-4 ml-1" />
                  الإعدادات
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onDisconnect(integration)}
                  className="flex-1 hover:bg-red-50 hover:text-red-600 hover:border-red-300"
                >
                  <XCircle className="w-4 h-4 ml-1" />
                  قطع الاتصال
                </Button>
              </>
            ) : (
              <Button
                onClick={() => onConfigure(integration)}
                className={`w-full bg-gradient-to-r ${color} hover:opacity-90`}
              >
                <ExternalLink className="w-4 h-4 ml-1" />
                ربط الحساب
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}