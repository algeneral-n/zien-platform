import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Users, Mail, Calendar, FileText, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

export default function CRMGlobalSearch({ open, onOpenChange, companyId }) {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: contacts } = useQuery({
    queryKey: ['crm_contacts', companyId],
    queryFn: () => base44.entities.CRMContact.filter({ company_id: companyId }),
    initialData: [],
    enabled: !!companyId
  });

  const { data: campaigns } = useQuery({
    queryKey: ['email_campaigns', companyId],
    queryFn: () => base44.entities.EmailCampaign.filter({ company_id: companyId }),
    initialData: [],
    enabled: !!companyId
  });

  const { data: meetings } = useQuery({
    queryKey: ['crm_meetings', companyId],
    queryFn: () => base44.entities.CRMMeeting.filter({ company_id: companyId }),
    initialData: [],
    enabled: !!companyId
  });

  const { data: reports } = useQuery({
    queryKey: ['crm_reports', companyId],
    queryFn: () => base44.entities.CRMReport.filter({ company_id: companyId }),
    initialData: [],
    enabled: !!companyId
  });

  const searchResults = {
    contacts: contacts.filter(c => 
      c.client_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.company_name?.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    campaigns: campaigns.filter(c =>
      c.campaign_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.subject?.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    meetings: meetings.filter(m =>
      m.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.contact_name?.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    reports: reports.filter(r =>
      r.report_name?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  };

  const totalResults = Object.values(searchResults).reduce((sum, arr) => sum + arr.length, 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Search className="w-6 h-6 text-purple-600" />
            البحث في CRM
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4">
          <Input
            placeholder="ابحث عن عملاء، حملات، اجتماعات، تقارير..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="text-lg"
            autoFocus
          />
          
          {searchTerm && (
            <p className="text-sm text-gray-600 mt-2">
              {totalResults} نتيجة
            </p>
          )}
        </div>

        <div className="mt-4 space-y-4 overflow-y-auto max-h-[50vh]">
          {searchTerm && (
            <>
              {searchResults.contacts.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    جهات الاتصال ({searchResults.contacts.length})
                  </h3>
                  <div className="space-y-2">
                    {searchResults.contacts.slice(0, 5).map((contact, i) => (
                      <motion.div
                        key={contact.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer"
                      >
                        <p className="font-semibold">{contact.client_name}</p>
                        <p className="text-sm text-gray-600">{contact.email}</p>
                        <Badge className="mt-1 text-xs">
                          {contact.status === 'lead' ? 'محتمل' : contact.status === 'customer' ? 'عميل' : contact.status}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.campaigns.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    الحملات البريدية ({searchResults.campaigns.length})
                  </h3>
                  <div className="space-y-2">
                    {searchResults.campaigns.slice(0, 5).map((campaign, i) => (
                      <motion.div
                        key={campaign.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer"
                      >
                        <p className="font-semibold">{campaign.campaign_name}</p>
                        <p className="text-sm text-gray-600">{campaign.subject}</p>
                        <Badge className="mt-1 text-xs">{campaign.status}</Badge>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.meetings.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    الاجتماعات ({searchResults.meetings.length})
                  </h3>
                  <div className="space-y-2">
                    {searchResults.meetings.slice(0, 5).map((meeting, i) => (
                      <motion.div
                        key={meeting.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer"
                      >
                        <p className="font-semibold">{meeting.title}</p>
                        <p className="text-sm text-gray-600">مع: {meeting.contact_name}</p>
                        <p className="text-xs text-gray-500">{new Date(meeting.meeting_date).toLocaleDateString('ar-SA')}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {searchTerm && totalResults === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Search className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>لا توجد نتائج</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}