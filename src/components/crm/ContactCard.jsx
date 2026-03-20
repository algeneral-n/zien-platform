import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Mail, Phone, Building2, MapPin, Trash2, Edit, MessageSquare, Calendar, TrendingUp, User } from "lucide-react";
import { motion } from "framer-motion";
import InteractionHistory from "./InteractionHistory";
import MeetingsCalendar from "./MeetingsCalendar";
import AILeadScoring from "./AILeadScoring";
import AutomatedTasksPanel from "./AutomatedTasksPanel";

export default function ContactCard({ contact, index, onEdit, onDelete, companyId }) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("info");

  const statusColors = {
    lead: "bg-blue-100 text-blue-800",
    prospect: "bg-yellow-100 text-yellow-800",
    customer: "bg-green-100 text-green-800",
    inactive: "bg-gray-100 text-gray-800"
  };

  const subscriptionColors = {
    none: "bg-gray-100 text-gray-600",
    starter: "bg-cyan-100 text-cyan-800",
    business: "bg-purple-100 text-purple-800",
    pro: "bg-orange-100 text-orange-800"
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
      >
        <Card className="hover:shadow-xl transition-all duration-300 border-purple-100 cursor-pointer" onClick={() => setDetailsOpen(true)}>
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="font-bold text-lg text-gray-900 mb-2">{contact.client_name}</h3>
                <div className="flex flex-wrap gap-2">
                  <Badge className={statusColors[contact.status]}>
                    {contact.status === 'lead' ? 'عميل محتمل' :
                     contact.status === 'prospect' ? 'مهتم' :
                     contact.status === 'customer' ? 'عميل' : 'غير نشط'}
                  </Badge>
                  {contact.subscription_tier && contact.subscription_tier !== 'none' && (
                    <Badge className={subscriptionColors[contact.subscription_tier]}>
                      {contact.subscription_tier === 'starter' ? 'مبتدئ' :
                       contact.subscription_tier === 'business' ? 'أعمال' :
                       contact.subscription_tier === 'pro' ? 'احترافي' : ''}
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); onEdit(); }}>
                  <Edit className="w-4 h-4 text-blue-600" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); onDelete(contact); }}>
                  <Trash2 className="w-4 h-4 text-red-600" />
                </Button>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              {contact.email && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="w-4 h-4" />
                  <span className="truncate">{contact.email}</span>
                </div>
              )}
              {contact.phone && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Phone className="w-4 h-4" />
                  <span>{contact.phone}</span>
                </div>
              )}
              {contact.company_name && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Building2 className="w-4 h-4" />
                  <span className="truncate">{contact.company_name}</span>
                </div>
              )}
              {contact.city && (
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{contact.city}</span>
                </div>
              )}
            </div>

            {contact.total_revenue > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-500 mb-1">إجمالي الإيرادات</p>
                <p className="text-lg font-bold text-green-600">{contact.total_revenue.toLocaleString()} درهم</p>
              </div>
            )}

            {contact.last_interaction && (
              <div className="mt-3">
                <p className="text-xs text-gray-500">
                  آخر تفاعل: {new Date(contact.last_interaction).toLocaleDateString('ar-SA')}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">{contact.client_name}</DialogTitle>
          </DialogHeader>

          <div className="mt-4">
            <div className="flex gap-2 border-b mb-4 overflow-x-auto">
              <Button
                variant={activeTab === "info" ? "default" : "ghost"}
                onClick={() => setActiveTab("info")}
                className="rounded-b-none whitespace-nowrap"
              >
                <Building2 className="w-4 h-4 ml-2" />
                المعلومات
              </Button>
              <Button
                variant={activeTab === "interactions" ? "default" : "ghost"}
                onClick={() => setActiveTab("interactions")}
                className="rounded-b-none whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4 ml-2" />
                التواصل
              </Button>
              <Button
                variant={activeTab === "meetings" ? "default" : "ghost"}
                onClick={() => setActiveTab("meetings")}
                className="rounded-b-none whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 ml-2" />
                الاجتماعات
              </Button>
              <Button
                variant={activeTab === "scoring" ? "default" : "ghost"}
                onClick={() => setActiveTab("scoring")}
                className="rounded-b-none whitespace-nowrap"
              >
                <TrendingUp className="w-4 h-4 ml-2" />
                التقييم
              </Button>
              <Button
                variant={activeTab === "tasks" ? "default" : "ghost"}
                onClick={() => setActiveTab("tasks")}
                className="rounded-b-none whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 ml-2" />
                المهام
              </Button>
            </div>

            {activeTab === "info" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">البريد الإلكتروني</p>
                    <p className="font-semibold">{contact.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">الهاتف</p>
                    <p className="font-semibold">{contact.phone || 'غير متوفر'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">الشركة</p>
                    <p className="font-semibold">{contact.company_name || 'غير متوفر'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">المنصب</p>
                    <p className="font-semibold">{contact.position || 'غير متوفر'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">الحالة</p>
                    <Badge className={statusColors[contact.status]}>
                      {contact.status === 'lead' ? 'عميل محتمل' :
                       contact.status === 'prospect' ? 'مهتم' :
                       contact.status === 'customer' ? 'عميل' : 'غير نشط'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">الأولوية</p>
                    <Badge variant="outline">
                      {contact.priority === 'urgent' ? 'عاجلة' :
                       contact.priority === 'high' ? 'عالية' :
                       contact.priority === 'medium' ? 'متوسطة' : 'منخفضة'}
                    </Badge>
                  </div>
                </div>

                {(contact.subscription_tier && contact.subscription_tier !== 'none') && (
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-5 h-5 text-purple-600" />
                      <h4 className="font-bold">معلومات الاشتراك</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-gray-600">الخطة</p>
                        <Badge className={subscriptionColors[contact.subscription_tier]}>
                          {contact.subscription_tier === 'starter' ? 'مبتدئ' :
                           contact.subscription_tier === 'business' ? 'أعمال' : 'احترافي'}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-gray-600">الحالة</p>
                        <Badge variant="outline">
                          {contact.subscription_status === 'active' ? 'نشط' :
                           contact.subscription_status === 'trial' ? 'تجريبي' :
                           contact.subscription_status === 'expired' ? 'منتهي' : 'ملغي'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                )}

                {contact.notes && (
                  <div>
                    <p className="text-sm text-gray-500 mb-2">ملاحظات</p>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm">{contact.notes}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "interactions" && (
              <InteractionHistory
                contactId={contact.id}
                contactName={contact.client_name}
                companyId={companyId}
              />
            )}

            {activeTab === "meetings" && (
              <MeetingsCalendar
                contactId={contact.id}
                contactName={contact.client_name}
                companyId={companyId}
              />
            )}

            {activeTab === "scoring" && (
              <AILeadScoring
                contactId={contact.id}
                companyId={companyId}
              />
            )}

            {activeTab === "tasks" && (
              <AutomatedTasksPanel
                contactId={contact.id}
                companyId={companyId}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}