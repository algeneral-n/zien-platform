import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, Users, Calendar, TrendingUp, Eye } from "lucide-react";
import { motion } from "framer-motion";

export default function CampaignsList({ companyId, onViewDetails }) {
  const { data: campaigns, isLoading } = useQuery({
    queryKey: ['email_campaigns', companyId],
    queryFn: () => base44.entities.EmailCampaign.filter({ company_id: companyId }, '-created_date'),
    initialData: []
  });

  const statusColors = {
    draft: "bg-gray-100 text-gray-800",
    scheduled: "bg-blue-100 text-blue-800",
    sending: "bg-orange-100 text-orange-800",
    sent: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800"
  };

  const statusLabels = {
    draft: "مسودة",
    scheduled: "مجدولة",
    sending: "قيد الإرسال",
    sent: "مرسلة",
    cancelled: "ملغاة"
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-4 border-b-4 border-purple-500"></div>
      </div>
    );
  }

  if (campaigns.length === 0) {
    return (
      <div className="text-center py-12">
        <Mail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-gray-900 mb-2">لا توجد حملات بريدية</h3>
        <p className="text-gray-600">ابدأ بإنشاء حملتك الأولى</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {campaigns.map((campaign, index) => (
        <motion.div
          key={campaign.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
        >
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2">{campaign.campaign_name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{campaign.subject}</p>
                  <Badge className={statusColors[campaign.status]}>
                    {statusLabels[campaign.status]}
                  </Badge>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onViewDetails(campaign)}
                >
                  <Eye className="w-5 h-5 text-gray-600" />
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="text-center p-2 bg-blue-50 rounded">
                  <Users className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                  <p className="text-xs text-gray-600">المستلمون</p>
                  <p className="text-lg font-bold text-blue-600">{campaign.recipients_count || 0}</p>
                </div>
                
                {campaign.status === 'sent' && (
                  <>
                    <div className="text-center p-2 bg-green-50 rounded">
                      <Mail className="w-5 h-5 text-green-600 mx-auto mb-1" />
                      <p className="text-xs text-gray-600">معدل الفتح</p>
                      <p className="text-lg font-bold text-green-600">{campaign.open_rate || 0}%</p>
                    </div>
                    <div className="text-center p-2 bg-purple-50 rounded">
                      <TrendingUp className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                      <p className="text-xs text-gray-600">معدل النقر</p>
                      <p className="text-lg font-bold text-purple-600">{campaign.click_rate || 0}%</p>
                    </div>
                  </>
                )}
              </div>

              {campaign.scheduled_date && (
                <div className="flex items-center gap-2 mt-3 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>مجدولة: {new Date(campaign.scheduled_date).toLocaleString('ar-SA')}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}