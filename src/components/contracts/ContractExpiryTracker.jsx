import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Calendar, Bell, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function ContractExpiryTracker() {
  const [expiringContracts, setExpiringContracts] = useState([]);
  const [notificationSettings, setNotificationSettings] = useState({
    days_before: [30, 15, 7, 1],
    auto_notify: true
  });

  useEffect(() => {
    checkExpiringContracts();
    const interval = setInterval(checkExpiringContracts, 3600000); // Every hour
    return () => clearInterval(interval);
  }, []);

  const checkExpiringContracts = async () => {
    try {
      const contracts = await base44.entities.Contract.filter({ status: 'نشط' });
      
      const expiring = contracts.filter(contract => {
        if (!contract.end_date) return false;
        const endDate = new Date(contract.end_date);
        const today = new Date();
        const daysUntil = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
        return daysUntil > 0 && daysUntil <= 30;
      }).map(contract => {
        const endDate = new Date(contract.end_date);
        const today = new Date();
        const daysUntil = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
        return { ...contract, daysUntil };
      });

      setExpiringContracts(expiring);

      // Auto-create notifications
      for (const contract of expiring) {
        if (notificationSettings.days_before.includes(contract.daysUntil)) {
          await createExpiryNotification(contract);
        }
      }
    } catch (error) {
      console.error("Error checking contracts:", error);
    }
  };

  const createExpiryNotification = async (contract) => {
    try {
      const existing = await base44.entities.InAppNotification.filter({
        user_email: contract.created_by,
        metadata: { contract_id: contract.id, days_until: contract.daysUntil }
      });

      if (existing.length === 0) {
        await base44.asServiceRole.entities.InAppNotification.create({
          user_email: contract.created_by,
          title: '⏰ تنبيه انتهاء عقد',
          message: `عقد "${contract.title}" ينتهي خلال ${contract.daysUntil} يوم`,
          type: 'warning',
          priority: contract.daysUntil <= 7 ? 'urgent' : 'high',
          action_url: '/Contracts',
          action_label: 'عرض العقد',
          metadata: { contract_id: contract.id, days_until: contract.daysUntil }
        });
      }
    } catch (error) {
      console.error("Error creating notification:", error);
    }
  };

  return (
    <Card className="border-2 border-orange-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-orange-600" />
          تتبع انتهاء العقود
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {expiringContracts.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <p className="text-gray-600">جميع العقود في وضع آمن</p>
          </div>
        ) : (
          <div className="space-y-3">
            {expiringContracts.map((contract, i) => (
              <motion.div
                key={contract.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`p-4 rounded-lg border-2 ${
                  contract.daysUntil <= 7 
                    ? 'bg-red-50 border-red-300' 
                    : contract.daysUntil <= 15
                    ? 'bg-orange-50 border-orange-300'
                    : 'bg-yellow-50 border-yellow-300'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-bold text-gray-900">{contract.title}</h4>
                  <Badge className={
                    contract.daysUntil <= 7
                      ? 'bg-red-500 text-white'
                      : contract.daysUntil <= 15
                      ? 'bg-orange-500 text-white'
                      : 'bg-yellow-500 text-white'
                  }>
                    {contract.daysUntil} يوم متبقي
                  </Badge>
                </div>
                <p className="text-sm text-gray-700 mb-3">
                  العميل: {contract.client_name}
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500"
                  >
                    <Calendar className="w-4 h-4 ml-2" />
                    تجديد الآن
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1">
                    <Bell className="w-4 h-4 ml-2" />
                    تذكير
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}