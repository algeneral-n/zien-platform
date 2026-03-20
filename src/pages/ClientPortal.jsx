import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, DollarSign, Folder, MessageSquare, 
  Upload, Clock, CheckCircle, User, LogOut,
  Building2, Mail, Phone, Settings
} from "lucide-react";
import { motion } from "framer-motion";
import ClientContracts from "../components/client-portal/ClientContracts";
import ClientInvoices from "../components/client-portal/ClientInvoices";
import ClientPayments from "../components/client-portal/ClientPayments";
import ClientProjects from "../components/client-portal/ClientProjects";
import ClientDocuments from "../components/client-portal/ClientDocuments";
import ClientMessages from "../components/client-portal/ClientMessages";
import PortalCustomization from "../components/client-portal/PortalCustomization";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function ClientPortal() {
  const [user, setUser] = useState(null);
  const [clientAccess, setClientAccess] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [preferences, setPreferences] = useState(null);

  useEffect(() => {
    loadClientData();
  }, []);

  const loadClientData = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);

      // Load client portal access
      const access = await base44.entities.ClientPortalAccess.filter({
        client_email: userData.email
      });

      if (access.length > 0) {
        setClientAccess(access[0]);
        
        // Update last login
        await base44.entities.ClientPortalAccess.update(access[0].id, {
          last_login: new Date().toISOString()
        });
      }

      // Load preferences
      const prefs = await base44.entities.ClientPortalPreferences.filter({
        client_email: userData.email
      });

      if (prefs.length > 0) {
        setPreferences(prefs[0]);
      }
    } catch (error) {
      console.error("Error loading client data:", error);
    }
  };

  // Stats queries
  const { data: contracts = [] } = useQuery({
    queryKey: ['client-contracts', user?.email],
    queryFn: () => base44.entities.Contract.filter({ client_email: user.email }),
    enabled: !!user,
    initialData: []
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['client-invoices', user?.email],
    queryFn: () => base44.entities.Invoice.filter({ client_email: user.email }),
    enabled: !!user,
    initialData: []
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['client-payments', user?.email],
    queryFn: async () => {
      const allPayments = await base44.entities.Payment.list();
      return allPayments.filter(p => 
        invoices.some(inv => inv.id === p.invoice_id)
      );
    },
    enabled: !!user && invoices.length > 0,
    initialData: []
  });

  const { data: unreadMessages = [] } = useQuery({
    queryKey: ['client-unread-messages', user?.email],
    queryFn: () => base44.entities.ClientMessage.filter({
      client_email: user.email,
      is_read: false,
      sender_type: 'manager'
    }),
    enabled: !!user,
    initialData: []
  });

  const stats = [
    {
      icon: FileText,
      label: "العقود النشطة",
      value: contracts.filter(c => c.status === 'نشط').length,
      color: "from-blue-500 to-cyan-600"
    },
    {
      icon: DollarSign,
      label: "الفواتير المعلقة",
      value: invoices.filter(i => i.status === 'معلقة').length,
      color: "from-orange-500 to-red-600"
    },
    {
      icon: CheckCircle,
      label: "المدفوعات المكتملة",
      value: payments.filter(p => p.status === 'مكتمل').length,
      color: "from-green-500 to-emerald-600"
    },
    {
      icon: MessageSquare,
      label: "رسائل جديدة",
      value: unreadMessages.length,
      color: "from-purple-500 to-pink-600"
    }
  ];

  if (!clientAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50">
        <Card className="w-full max-w-md">
          <CardContent className="p-12 text-center">
            <Building2 className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">الوصول غير مصرح</h3>
            <p className="text-gray-600">ليس لديك صلاحية الوصول إلى بوابة العملاء</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-8 text-white shadow-xl"
      >
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">مرحباً، {clientAccess.client_name} 👋</h1>
            <p className="text-blue-100 mb-4">بوابة العملاء - {clientAccess.company_name}</p>
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                {clientAccess.client_email}
              </span>
              {clientAccess.phone && (
                <span className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  {clientAccess.phone}
                </span>
              )}
            </div>
          </div>
          <div className="text-left">
            {clientAccess.account_manager_email && (
              <div className="bg-white/20 backdrop-blur-xl rounded-xl p-4 mb-3">
                <p className="text-xs text-blue-100 mb-1">مدير الحساب</p>
                <p className="font-semibold">{clientAccess.account_manager_email}</p>
              </div>
            )}
            <div className="flex gap-2">
              <Dialog open={customizeOpen} onOpenChange={setCustomizeOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-white/20 border-white/40 text-white hover:bg-white/30"
                  >
                    <Settings className="w-4 h-4 ml-2" />
                    تخصيص البوابة
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>تخصيص بوابة العميل</DialogTitle>
                  </DialogHeader>
                  <PortalCustomization 
                    clientEmail={user?.email} 
                    onClose={() => {
                      setCustomizeOpen(false);
                      loadClientData();
                    }}
                  />
                </DialogContent>
              </Dialog>

              <Button
                variant="outline"
                size="sm"
                onClick={() => base44.auth.logout()}
                className="bg-white/20 border-white/40 text-white hover:bg-white/30"
              >
                <LogOut className="w-4 h-4 ml-2" />
                تسجيل الخروج
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:shadow-xl transition-all">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-3xl font-bold text-gray-900">{stat.value}</span>
                  </div>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-3 md:grid-cols-6 mb-6 w-full">
          {(!preferences || preferences.visible_modules.includes('overview')) && (
            <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          )}
          {(!preferences || preferences.visible_modules.includes('contracts')) && (
            <TabsTrigger value="contracts">العقود</TabsTrigger>
          )}
          {(!preferences || preferences.visible_modules.includes('invoices')) && (
            <TabsTrigger value="invoices">الفواتير</TabsTrigger>
          )}
          {(!preferences || preferences.visible_modules.includes('payments')) && (
            <TabsTrigger value="payments">المدفوعات</TabsTrigger>
          )}
          {(!preferences || preferences.visible_modules.includes('documents')) && (
            <TabsTrigger value="documents">المستندات</TabsTrigger>
          )}
          {(!preferences || preferences.visible_modules.includes('messages')) && (
            <TabsTrigger value="messages">
              الرسائل
              {unreadMessages.length > 0 && (
                <Badge className="mr-2 bg-red-500">{unreadMessages.length}</Badge>
              )}
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>نشاطاتك الأخيرة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {contracts.slice(0, 3).map((contract, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-blue-600" />
                        <div>
                          <p className="font-semibold">{contract.title}</p>
                          <p className="text-sm text-gray-600">عقد</p>
                        </div>
                      </div>
                      <Badge>{contract.status}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="contracts">
          <ClientContracts clientEmail={user?.email} />
        </TabsContent>

        <TabsContent value="invoices">
          <ClientInvoices clientEmail={user?.email} />
        </TabsContent>

        <TabsContent value="payments">
          <ClientPayments clientEmail={user?.email} />
        </TabsContent>

        <TabsContent value="documents">
          <ClientDocuments 
            clientEmail={user?.email} 
            companyId={clientAccess.company_id}
          />
        </TabsContent>

        <TabsContent value="messages">
          <ClientMessages 
            clientEmail={user?.email}
            clientName={clientAccess.client_name}
            accountManagerEmail={clientAccess.account_manager_email}
            companyId={clientAccess.company_id}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}