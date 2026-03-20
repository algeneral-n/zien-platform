import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "../components/hooks/useLanguage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, RefreshCw, Search, Filter, Sparkles, TrendingUp, UserPlus, Database, Mail, BarChart3, Plus, Brain } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ContactCard from "../components/crm/ContactCard";
import SyncDialog from "../components/crm/SyncDialog";
import AddContactDialog from "../components/crm/AddContactDialog";
import EmailCampaignDialog from "../components/crm/EmailCampaignDialog";
import CampaignsList from "../components/crm/CampaignsList";
import CRMReportsDashboard from "../components/crm/CRMReportsDashboard";
import CRMGlobalSearch from "../components/crm/CRMGlobalSearch";
import CRMNotifications from "../components/crm/CRMNotifications";

export default function CRM() {
  const { t, isRTL } = useLanguage();
  const [selectedCompany, setSelectedCompany] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [syncDialog, setSyncDialog] = useState({ open: false, crmType: null });
  const [addContactDialog, setAddContactDialog] = useState(false);
  const [campaignDialog, setCampaignDialog] = useState(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [activeView, setActiveView] = useState("contacts");
  const [user, setUser] = useState(null);

  React.useEffect(() => {
    const loadUser = async () => {
      const userData = await base44.auth.me();
      setUser(userData);
    };
    loadUser();
  }, []);

  const queryClient = useQueryClient();

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const { data: integrations } = useQuery({
    queryKey: ['integrations', selectedCompany],
    queryFn: () => {
      if (selectedCompany) {
        return base44.entities.Integration.filter({ 
          company_id: selectedCompany,
          integration_type: 'crm'
        });
      }
      return [];
    },
    initialData: [],
    enabled: !!selectedCompany
  });

  const { data: contacts, isLoading: contactsLoading } = useQuery({
    queryKey: ['crm_contacts', selectedCompany, statusFilter],
    queryFn: () => {
      if (!selectedCompany) return [];
      
      const filter = { company_id: selectedCompany };
      if (statusFilter !== 'all') {
        filter.status = statusFilter;
      }
      
      return base44.entities.CRMContact.filter(filter, '-created_date');
    },
    initialData: [],
    enabled: !!selectedCompany
  });

  const { data: syncLogs } = useQuery({
    queryKey: ['sync_logs', selectedCompany],
    queryFn: () => {
      if (!selectedCompany) return [];
      return base44.entities.SyncLog.filter({ 
        company_id: selectedCompany,
        sync_type: 'crm_contacts'
      }, '-created_date', 10);
    },
    initialData: [],
    enabled: !!selectedCompany
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CRMContact.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm_contacts'] });
    }
  });

  const activeCRM = integrations.find(i => i.status === 'active');

  const filteredContacts = contacts.filter(contact => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      contact.client_name?.toLowerCase().includes(search) ||
      contact.email?.toLowerCase().includes(search) ||
      contact.company_name?.toLowerCase().includes(search) ||
      contact.phone?.includes(search)
    );
  });

  const handleSync = () => {
    if (activeCRM) {
      setSyncDialog({ 
        open: true, 
        crmType: activeCRM.service_name 
      });
    }
  };

  const handleDelete = (contact) => {
    if (confirm(`هل أنت متأكد من حذف ${contact.client_name}؟`)) {
      deleteMutation.mutate(contact.id);
    }
  };

  // Stats
  const stats = {
    total: contacts.length,
    leads: contacts.filter(c => c.status === 'lead').length,
    customers: contacts.filter(c => c.status === 'customer').length,
    totalRevenue: contacts.reduce((sum, c) => sum + (c.total_revenue || 0), 0)
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
            <Users className="w-10 h-10 text-white" />
          </div>
          <div className={isRTL ? 'text-right' : 'text-left'}>
            <h1 className={`text-4xl font-bold mb-2 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              {t('crmTitle')}
              <Sparkles className="w-8 h-8" />
            </h1>
            <p className="text-lg text-white/90">
              {t('crmDescription')}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Company Selection */}
      <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-lg">
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Label className="text-base font-semibold">{t('selectCompanyLabel')}</Label>
              <Select value={selectedCompany} onValueChange={setSelectedCompany}>
                <SelectTrigger className="w-64">
                  <SelectValue placeholder={t('selectCompanyPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedCompany && (
              <div className="flex gap-2">
                <Button
                  onClick={() => setGlobalSearchOpen(true)}
                  variant="outline"
                  className="border-purple-300 hover:bg-purple-50"
                >
                  <Search className="w-4 h-4 ml-2" />
                  {t('comprehensiveSearch')}
                </Button>
                <Button
                  onClick={() => setAddContactDialog(true)}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                >
                  <UserPlus className="w-4 h-4 ml-2" />
                  {t('addClient')}
                </Button>
                {activeCRM && (
                  <Button
                    onClick={handleSync}
                    className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
                  >
                    <RefreshCw className="w-4 h-4 ml-2" />
                    {t('syncData')}
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {!selectedCompany ? (
        <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-xl">
          <CardContent className="py-20 text-center">
            <Users className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">{t('selectCompanyToStart')}</h3>
            <p className="text-gray-600">{t('selectCompanyToViewContacts')}</p>
          </CardContent>
        </Card>
      ) : !activeCRM ? (
        <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-xl">
          <CardContent className="py-20 text-center">
            <Database className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">{t('crmNotLinked')}</h3>
            <p className="text-gray-600 mb-6">{t('goToIntegrationsToLink')}</p>
            <Button
              onClick={() => window.location.href = '/Integrations'}
              className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
            >
              {t('goToIntegrations')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-xl">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <Users className="w-8 h-8" />
                  </div>
                  <p className="text-sm opacity-90 mb-1">إجمالي جهات الاتصال</p>
                  <p className="text-3xl font-bold">{stats.total}</p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-xl">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <UserPlus className="w-8 h-8" />
                  </div>
                  <p className="text-sm opacity-90 mb-1">عملاء محتملون</p>
                  <p className="text-3xl font-bold">{stats.leads}</p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-xl">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <Users className="w-8 h-8" />
                  </div>
                  <p className="text-sm opacity-90 mb-1">العملاء النشطون</p>
                  <p className="text-3xl font-bold">{stats.customers}</p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-xl">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <TrendingUp className="w-8 h-8" />
                  </div>
                  <p className="text-sm opacity-90 mb-1">إجمالي الإيرادات</p>
                  <p className="text-3xl font-bold">{stats.totalRevenue.toLocaleString()}</p>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* View Toggle */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <Button
              onClick={() => setActiveView("contacts")}
              variant={activeView === "contacts" ? "default" : "outline"}
              className={`py-6 flex items-center justify-center gap-2 ${
                activeView === "contacts"
                  ? "bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg"
                  : "border-purple-200 hover:bg-purple-50"
              }`}
            >
              <Users className="w-5 h-5" />
              <span className="font-semibold">جهات الاتصال</span>
            </Button>
            <Button
              onClick={() => setActiveView("campaigns")}
              variant={activeView === "campaigns" ? "default" : "outline"}
              className={`py-6 flex items-center justify-center gap-2 ${
                activeView === "campaigns"
                  ? "bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg"
                  : "border-purple-200 hover:bg-purple-50"
              }`}
            >
              <Mail className="w-5 h-5" />
              <span className="font-semibold">الحملات البريدية</span>
            </Button>
            <Button
              onClick={() => setActiveView("reports")}
              variant={activeView === "reports" ? "default" : "outline"}
              className={`py-6 flex items-center justify-center gap-2 ${
                activeView === "reports"
                  ? "bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg"
                  : "border-purple-200 hover:bg-purple-50"
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              <span className="font-semibold">التقارير</span>
            </Button>
            <Button
              onClick={() => setActiveView("sync_history")}
              variant={activeView === "sync_history" ? "default" : "outline"}
              className={`py-6 flex items-center justify-center gap-2 ${
                activeView === "sync_history"
                  ? "bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg"
                  : "border-purple-200 hover:bg-purple-50"
              }`}
            >
              <RefreshCw className="w-5 h-5" />
              <span className="font-semibold">سجل المزامنة</span>
            </Button>
          </div>

          {/* Main Content */}
          {activeView === "contacts" && (
            <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-2xl">
              <CardContent className="p-6">
                  {/* Filters */}
                  <div className="flex flex-wrap gap-4 mb-6">
                    <div className="flex-1 min-w-[250px]">
                      <div className="relative">
                        <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <Input
                          placeholder="البحث عن جهة اتصال..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pr-10"
                        />
                      </div>
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-48">
                        <Filter className="w-4 h-4 ml-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">جميع الحالات</SelectItem>
                        <SelectItem value="lead">عملاء محتملون</SelectItem>
                        <SelectItem value="prospect">مهتمون</SelectItem>
                        <SelectItem value="customer">عملاء</SelectItem>
                        <SelectItem value="inactive">غير نشط</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Contacts Grid */}
                  {contactsLoading ? (
                    <div className="text-center py-20">
                      <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-purple-500"></div>
                    </div>
                  ) : filteredContacts.length === 0 ? (
                    <div className="text-center py-20">
                      <Users className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد جهات اتصال</h3>
                      <p className="text-gray-600 mb-6">قم بمزامنة البيانات من نظام CRM الخاص بك</p>
                      <Button onClick={handleSync} className="bg-gradient-to-r from-purple-500 to-pink-600">
                        <RefreshCw className="w-4 h-4 ml-2" />
                        مزامنة الآن
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      <AnimatePresence>
                        {filteredContacts.map((contact, index) => (
                          <ContactCard
                            key={contact.id}
                            contact={contact}
                            index={index}
                            companyId={selectedCompany}
                            onEdit={() => {}}
                            onDelete={handleDelete}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
              </CardContent>
            </Card>
          )}

          {activeView === "campaigns" && (
            <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-2xl">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold">الحملات البريدية</h3>
                  <Button
                    onClick={() => setCampaignDialog(true)}
                    className="bg-gradient-to-r from-purple-500 to-pink-600"
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    حملة جديدة
                  </Button>
                </div>
                <CampaignsList companyId={selectedCompany} onViewDetails={() => {}} />
              </CardContent>
            </Card>
          )}

          {activeView === "reports" && (
            <CRMReportsDashboard companyId={selectedCompany} />
          )}

          {activeView === "sync_history" && (
            <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-2xl">
              <CardContent className="p-6">
                  <div className="space-y-4">
                    {syncLogs.length === 0 ? (
                      <div className="text-center py-20">
                        <RefreshCw className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-gray-900 mb-2">لا يوجد سجل مزامنة</h3>
                        <p className="text-gray-600">ستظهر هنا سجلات المزامنة بعد أول عملية مزامنة</p>
                      </div>
                    ) : (
                      syncLogs.map((log, index) => (
                        <motion.div
                          key={log.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="p-4 bg-white rounded-xl border border-purple-100 hover:shadow-lg transition-shadow"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-semibold text-gray-900">
                                {t('sync')} {log.direction === 'import' ? t('from') : log.direction === 'export' ? t('to') : t('bidirectionalSync')} CRM
                              </p>
                              <p className="text-sm text-gray-600 mt-1">
                                {new Date(log.created_date).toLocaleString('ar-SA')}
                              </p>
                            </div>
                            <div className="text-left">
                              <p className={`font-bold ${
                                log.status === 'success' ? 'text-green-600' :
                                log.status === 'failed' ? 'text-red-600' :
                                'text-orange-600'
                              }`}>
                                {log.status === 'success' ? 'نجحت' : log.status === 'failed' ? 'فشلت' : 'جزئية'}
                              </p>
                              <p className="text-sm text-gray-600">
                                {log.records_success} / {log.records_processed} سجل
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Sync Dialog */}
      {syncDialog.open && (
        <SyncDialog
          open={syncDialog.open}
          onOpenChange={(open) => setSyncDialog({ open, crmType: null })}
          companyId={selectedCompany}
          crmType={syncDialog.crmType}
          onComplete={() => {
            queryClient.invalidateQueries({ queryKey: ['crm_contacts'] });
            queryClient.invalidateQueries({ queryKey: ['sync_logs'] });
          }}
        />
      )}

      {/* Add Contact Dialog */}
      <AddContactDialog
        open={addContactDialog}
        onOpenChange={setAddContactDialog}
        companyId={selectedCompany}
      />

      {/* Email Campaign Dialog */}
      <EmailCampaignDialog
        open={campaignDialog}
        onOpenChange={setCampaignDialog}
        companyId={selectedCompany}
      />

      {/* Global Search */}
      <CRMGlobalSearch
        open={globalSearchOpen}
        onOpenChange={setGlobalSearchOpen}
        companyId={selectedCompany}
      />

      {/* CRM Notifications */}
      {selectedCompany && user && (
        <CRMNotifications companyId={selectedCompany} userEmail={user.email} />
      )}
    </div>
  );
}