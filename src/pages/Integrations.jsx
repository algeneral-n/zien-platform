import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plug, Mail, CreditCard, Zap, Shield, Sparkles, Users, Building2 } from "lucide-react";
import { motion } from "framer-motion";
import { getTranslation } from "../components/utils/translations";
import IntegrationCard from "../components/integrations/IntegrationCard";
import EmailIntegrationDialog from "../components/integrations/EmailIntegrationDialog";
import PaymentIntegrationDialog from "../components/integrations/PaymentIntegrationDialog";
import CRMIntegrationDialog from "../components/integrations/CRMIntegrationDialog";
import CalendarIntegrationDialog from "../components/integrations/CalendarIntegrationDialog";
import SlackIntegration from "../components/integrations/SlackIntegration";
import TeamsIntegration from "../components/integrations/TeamsIntegration";
import GoogleDriveIntegration from "../components/integrations/GoogleDriveIntegration";
import QuickBooksIntegration from "../components/integrations/QuickBooksIntegration";
import SalesforceIntegration from "../components/integrations/SalesforceIntegration";
import OutlookIntegration from "../components/integrations/OutlookIntegration";
import BiDirectionalSync from "../components/integrations/BiDirectionalSync";
import AutomationEngine from "../components/automation/AutomationEngine";
import DataImportExport from "../components/data/DataImportExport";

export default function Integrations() {
  const [selectedCompany, setSelectedCompany] = useState("");
  const [configDialog, setConfigDialog] = useState({ open: false, integration: null });
  const [currentLanguage, setCurrentLanguage] = useState(localStorage.getItem('language') || 'ar');
  const [user, setUser] = useState(null);
  
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
    const handleLanguageChange = () => {
      setCurrentLanguage(localStorage.getItem('language') || 'ar');
    };
    
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const t = (key) => getTranslation(key, currentLanguage);

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const { data: integrations } = useQuery({
    queryKey: ['integrations', selectedCompany],
    queryFn: () => {
      if (selectedCompany) {
        return base44.entities.Integration.filter({ company_id: selectedCompany });
      }
      return base44.entities.Integration.list();
    },
    initialData: []
  });

  const createOrUpdateMutation = useMutation({
    mutationFn: async (data) => {
      const existing = integrations.find(
        i => i.company_id === data.company_id && 
            i.service_name === data.service_name
      );
      
      if (existing) {
        return base44.entities.Integration.update(existing.id, data);
      } else {
        return base44.entities.Integration.create({
          ...data,
          company_id: selectedCompany
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Integration.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
    }
  });

  // Available integrations
  const availableIntegrations = [
    {
      id: 'google_calendar',
      name: 'Google Calendar',
      service: 'Google Workspace',
      description: currentLanguage === 'ar' ? 'مزامنة المواعيد والمهام مع Google Calendar' : 'Sync appointments with Google Calendar',
      icon: Users,
      color: 'from-[#00B4D8] to-[#0077B6]',
      type: 'calendar',
      status: integrations.find(i => i.service_name === 'google_calendar')?.status || 'inactive'
    },
    {
      id: 'outlook_calendar',
      name: 'Outlook Calendar',
      service: 'Microsoft 365',
      description: currentLanguage === 'ar' ? 'مزامنة المواعيد والمهام مع Outlook Calendar' : 'Sync appointments with Outlook',
      icon: Users,
      color: 'from-[#0077B6] to-[#1e3a8a]',
      type: 'calendar',
      status: integrations.find(i => i.service_name === 'outlook_calendar')?.status || 'inactive'
    },
    {
      id: 'gmail',
      name: 'Gmail',
      service: 'Google Workspace',
      description: currentLanguage === 'ar' ? 'إرسال الفواتير والإشعارات عبر Gmail' : 'Send invoices and notifications via Gmail',
      icon: Mail,
      color: 'from-[#00B4D8] to-[#0077B6]',
      type: 'email',
      status: integrations.find(i => i.service_name === 'gmail')?.status || 'inactive'
    },
    {
      id: 'outlook',
      name: 'Outlook',
      service: 'Microsoft 365',
      description: currentLanguage === 'ar' ? 'إرسال الفواتير والإشعارات عبر Outlook' : 'Send invoices via Outlook',
      icon: Mail,
      color: 'from-[#0077B6] to-[#1e3a8a]',
      type: 'email',
      status: integrations.find(i => i.service_name === 'outlook')?.status || 'inactive'
    },
    {
      id: 'smtp',
      name: currentLanguage === 'ar' ? 'SMTP مخصص' : 'Custom SMTP',
      service: 'Custom Email Server',
      description: currentLanguage === 'ar' ? 'ربط خادم البريد الإلكتروني الخاص بك' : 'Connect your email server',
      icon: Mail,
      color: 'from-[#00B4D8] to-[#0077B6]',
      type: 'email',
      status: integrations.find(i => i.service_name === 'smtp')?.status || 'inactive'
    },
    {
      id: 'stripe',
      name: 'Stripe',
      service: 'Payment Gateway',
      description: currentLanguage === 'ar' ? 'قبول المدفوعات عبر بطاقات الائتمان والمحافظ الرقمية' : 'Accept payments via credit cards',
      icon: CreditCard,
      color: 'from-[#0077B6] to-[#1e3a8a]',
      type: 'payment',
      status: integrations.find(i => i.service_name === 'stripe')?.status || 'inactive'
    },
    {
      id: 'paypal',
      name: 'PayPal',
      service: 'Payment Gateway',
      description: currentLanguage === 'ar' ? 'قبول المدفوعات عبر PayPal والبطاقات' : 'Accept PayPal payments',
      icon: CreditCard,
      color: 'from-[#00B4D8] to-[#0077B6]',
      type: 'payment',
      status: integrations.find(i => i.service_name === 'paypal')?.status || 'inactive'
    },
    {
      id: 'hubspot',
      name: 'HubSpot',
      service: 'CRM Platform',
      description: currentLanguage === 'ar' ? 'مزامنة جهات الاتصال والصفقات مع HubSpot CRM' : 'Sync contacts with HubSpot',
      icon: Users,
      color: 'from-[#0077B6] to-[#1e3a8a]',
      type: 'crm',
      status: integrations.find(i => i.service_name === 'hubspot' && i.integration_type === 'crm')?.status || 'inactive'
    },
    {
      id: 'salesforce',
      name: 'Salesforce',
      service: 'CRM Platform',
      description: currentLanguage === 'ar' ? 'مزامنة العملاء والفرص مع Salesforce CRM' : 'Sync clients with Salesforce',
      icon: Users,
      color: 'from-[#00B4D8] to-[#0077B6]',
      type: 'crm',
      status: integrations.find(i => i.service_name === 'salesforce' && i.integration_type === 'crm')?.status || 'inactive'
    }
  ];

  const handleConfigure = (integration) => {
    setConfigDialog({ open: true, integration });
  };

  const handleDisconnect = async (integration) => {
    if (confirm(`${currentLanguage === 'ar' ? 'هل أنت متأكد من قطع الاتصال بـ' : 'Disconnect from'} ${integration.name}؟`)) {
      const existing = integrations.find(
        i => i.service_name === integration.id
      );
      if (existing) {
        await deleteMutation.mutateAsync(existing.id);
      }
    }
  };

  const handleSaveIntegration = async (data) => {
    await createOrUpdateMutation.mutateAsync({
      company_id: selectedCompany,
      integration_type: data.type,
      service_name: data.id,
      status: data.status,
      config: data.config,
      last_sync: new Date().toISOString()
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#00B4D8] via-[#0077B6] to-[#1e3a8a] rounded-lg p-8 text-white shadow-[0_4px_20px_rgba(0,0,0,0.15)] relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-lg flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
            <Plug className="w-10 h-10 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold mb-2">
              {t("integrations")}
            </h1>
            <p className="text-lg text-white/90">
              {currentLanguage === 'ar' ? 'اربط منصة ZIEN مع أدواتك المفضلة لأتمتة سير العمل' : 'Connect ZIEN with your favorite tools'}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Company Selection */}
      <Card className="bg-white border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
        <CardContent className="py-4">
          <div className="flex items-center gap-4">
            <Label className="text-base font-semibold">{currentLanguage === 'ar' ? 'اختر الشركة:' : 'Select Company:'}</Label>
            <Select value={selectedCompany} onValueChange={setSelectedCompany}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder={currentLanguage === 'ar' ? "اختر شركة للمتابعة" : "Select a company"} />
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
        </CardContent>
      </Card>

      {!selectedCompany ? (
        <Card className="bg-white border-slate-200 shadow-[0_2px_12px_rgba(0,0,0,0.1)]">
          <CardContent className="py-20 text-center">
            <Plug className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">{currentLanguage === 'ar' ? 'اختر شركة للبدء' : 'Select a Company'}</h3>
            <p className="text-gray-600">{currentLanguage === 'ar' ? 'يرجى اختيار شركة لإدارة تكاملاتها' : 'Please select a company to manage integrations'}</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Bi-Directional Sync */}
          {user && (
            <BiDirectionalSync userEmail={user.email} language={currentLanguage} />
          )}

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="bg-white border-slate-200 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-shadow shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
                <CardContent className="p-6">
                  <Zap className="w-10 h-10 text-[#00B4D8] mb-3" />
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{currentLanguage === 'ar' ? 'أتمتة كاملة' : 'Full Automation'}</h3>
                  <p className="text-sm text-gray-600">
                    {currentLanguage === 'ar' ? 'أرسل الفواتير تلقائياً عبر البريد الإلكتروني واستلم المدفوعات مباشرة' : 'Auto-send invoices and receive payments'}
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-white border-slate-200 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-shadow shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
                <CardContent className="p-6">
                  <Shield className="w-10 h-10 text-[#0077B6] mb-3" />
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{currentLanguage === 'ar' ? 'أمان متقدم' : 'Advanced Security'}</h3>
                  <p className="text-sm text-gray-600">
                    {currentLanguage === 'ar' ? 'جميع البيانات الحساسة مشفرة ومحمية بأعلى معايير الأمان' : 'All data encrypted and protected'}
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="bg-white border-slate-200 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-shadow shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
                <CardContent className="p-6">
                  <Sparkles className="w-10 h-10 text-[#00B4D8] mb-3" />
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{currentLanguage === 'ar' ? 'سهل الاستخدام' : 'Easy to Use'}</h3>
                  <p className="text-sm text-gray-600">
                    {currentLanguage === 'ar' ? 'إعداد بسيط وسريع لجميع التكاملات دون الحاجة لمعرفة تقنية' : 'Simple setup without technical knowledge'}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Email Integrations */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Mail className="w-6 h-6 text-[#00B4D8]" />
              {currentLanguage === 'ar' ? 'خدمات البريد الإلكتروني' : 'Email Services'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableIntegrations
                .filter(i => i.type === 'email')
                .map((integration, index) => (
                  <IntegrationCard
                    key={integration.id}
                    integration={integration}
                    onConfigure={handleConfigure}
                    onDisconnect={handleDisconnect}
                    index={index}
                  />
                ))}
            </div>
          </div>

          {/* Payment Integrations */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CreditCard className="w-6 h-6 text-[#0077B6]" />
              {currentLanguage === 'ar' ? 'بوابات الدفع' : 'Payment Gateways'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableIntegrations
                .filter(i => i.type === 'payment')
                .map((integration, index) => (
                  <IntegrationCard
                    key={integration.id}
                    integration={integration}
                    onConfigure={handleConfigure}
                    onDisconnect={handleDisconnect}
                    index={index}
                  />
                ))}
            </div>
          </div>

          {/* Calendar Integrations */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-6 h-6 text-[#00B4D8]" />
              {currentLanguage === 'ar' ? 'تكامل التقويم والمواعيد' : 'Calendar Integration'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableIntegrations
                .filter(i => i.type === 'calendar')
                .map((integration, index) => (
                  <IntegrationCard
                    key={integration.id}
                    integration={integration}
                    onConfigure={handleConfigure}
                    onDisconnect={handleDisconnect}
                    index={index}
                  />
                ))}
            </div>
          </div>

          {/* CRM Integrations */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-6 h-6 text-[#00B4D8]" />
              {currentLanguage === 'ar' ? 'أنظمة إدارة علاقات العملاء (CRM)' : 'CRM Systems'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableIntegrations
                .filter(i => i.type === 'crm')
                .map((integration, index) => (
                  <IntegrationCard
                    key={integration.id}
                    integration={integration}
                    onConfigure={handleConfigure}
                    onDisconnect={handleDisconnect}
                    index={index}
                  />
                ))}
            </div>
          </div>

          {/* Communication Integrations */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-[#00B4D8]" />
              {currentLanguage === 'ar' ? 'تكاملات التواصل' : 'Communication Integrations'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {selectedCompany && (
                <>
                  <SlackIntegration companyId={selectedCompany} />
                  <OutlookIntegration companyId={selectedCompany} language={currentLanguage} />
                </>
              )}
            </div>
          </div>

          {/* Automation Engine */}
          {selectedCompany && (
            <AutomationEngine companyId={selectedCompany} />
          )}

          {/* Data Import/Export */}
          {selectedCompany && (
            <DataImportExport companyId={selectedCompany} />
          )}

          {/* Popular Integrations */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-[#00B4D8]" />
              {currentLanguage === 'ar' ? 'التكاملات الشائعة' : 'Popular Integrations'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {selectedCompany && (
                <>
                  <GoogleDriveIntegration currentLanguage={currentLanguage} />
                  <QuickBooksIntegration currentLanguage={currentLanguage} />
                  <SalesforceIntegration currentLanguage={currentLanguage} />
                </>
              )}
            </div>
          </div>
        </>
      )}

      {/* Configuration Dialogs */}
      {configDialog.open && configDialog.integration?.type === 'email' && (
        <EmailIntegrationDialog
          open={configDialog.open}
          onOpenChange={(open) => setConfigDialog({ open, integration: null })}
          integration={configDialog.integration}
          onSave={handleSaveIntegration}
        />
      )}

      {configDialog.open && configDialog.integration?.type === 'payment' && (
        <PaymentIntegrationDialog
          open={configDialog.open}
          onOpenChange={(open) => setConfigDialog({ open, integration: null })}
          integration={configDialog.integration}
          onSave={handleSaveIntegration}
        />
      )}

      {configDialog.open && configDialog.integration?.type === 'crm' && (
        <CRMIntegrationDialog
          open={configDialog.open}
          onOpenChange={(open) => setConfigDialog({ open, integration: null })}
          integration={configDialog.integration}
          onSave={handleSaveIntegration}
        />
      )}

      {configDialog.open && configDialog.integration?.type === 'calendar' && (
        <CalendarIntegrationDialog
          open={configDialog.open}
          onOpenChange={(open) => setConfigDialog({ open, integration: null })}
          integration={configDialog.integration}
          onSave={handleSaveIntegration}
        />
      )}
    </div>
  );
}