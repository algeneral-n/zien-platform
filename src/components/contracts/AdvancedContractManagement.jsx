import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import ContractExpiryTracker from "./ContractExpiryTracker";
import AutoRenewalManager from "./AutoRenewalManager";
import ContractTemplateBuilder from "./ContractTemplateBuilder";
import {
  FileSignature, Calendar, Bell, AlertTriangle, Clock,
  CheckCircle, DollarSign, Repeat, Search, Filter, Plus, FileText
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export default function AdvancedContractManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedContract, setSelectedContract] = useState(null);
  const [renewalDialogOpen, setRenewalDialogOpen] = useState(false);
  const [renewalManagerOpen, setRenewalManagerOpen] = useState(false);
  const [templateBuilderOpen, setTemplateBuilderOpen] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(() => localStorage.getItem('language') || 'ar');
  const queryClient = useQueryClient();
  
  const t = (ar, en) => currentLanguage === 'ar' ? ar : en;

  useEffect(() => {
    const handleLanguageChange = () => {
      setCurrentLanguage(localStorage.getItem('language') || 'ar');
    };
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  // Fetch contracts with reminders
  const { data: contracts = [], isLoading } = useQuery({
    queryKey: ['contracts_advanced'],
    queryFn: async () => {
      const contracts = await base44.entities.Contract.list('-end_date');
      
      // Calculate days until expiry for each contract
      return contracts.map(contract => {
        const endDate = new Date(contract.end_date);
        const today = new Date();
        const daysUntilExpiry = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
        
        return {
          ...contract,
          daysUntilExpiry,
          needsRenewal: daysUntilExpiry <= 30 && daysUntilExpiry > 0,
          expired: daysUntilExpiry < 0
        };
      });
    },
    refetchInterval: 60000 // Refresh every minute
  });

  // Auto-create renewal reminders
  useEffect(() => {
    if (contracts.length > 0) {
      contracts.forEach(contract => {
        if (contract.needsRenewal && contract.status === 'نشط') {
          createRenewalReminder(contract);
        }
      });
    }
  }, [contracts]);

  const createRenewalReminder = async (contract) => {
    try {
      // Check if reminder already exists
      const existing = await base44.entities.ContractReminder.filter({
        contract_id: contract.id,
        status: 'pending'
      });

      if (existing.length === 0) {
        await base44.asServiceRole.entities.ContractReminder.create({
          contract_id: contract.id,
          reminder_type: 'renewal',
          reminder_date: new Date(new Date(contract.end_date).setDate(new Date(contract.end_date).getDate() - 30)).toISOString(),
          status: 'pending',
          message: `عقد ${contract.title} يحتاج للتجديد قريباً`
        });

        // Create notification
        await base44.asServiceRole.entities.InAppNotification.create({
          user_email: contract.created_by,
          title: '⚠️ تذكير بتجديد العقد',
          message: `عقد "${contract.title}" ينتهي في ${contract.daysUntilExpiry} يوم`,
          type: 'warning',
          priority: 'high',
          action_url: '/Contracts',
          action_label: 'عرض العقد'
        });
      }
    } catch (error) {
      console.error("Error creating reminder:", error);
    }
  };

  // Renew contract mutation
  const renewContractMutation = useMutation({
    mutationFn: async ({ contractId, renewalData }) => {
      const contract = contracts.find(c => c.id === contractId);
      
      // Create new version
      await base44.asServiceRole.entities.ContractVersion.create({
        contract_id: contractId,
        version_number: (contract.version || 1) + 1,
        changes: 'تجديد العقد',
        created_by: (await base44.auth.me()).email
      });

      // Update contract
      const newEndDate = new Date(contract.end_date);
      newEndDate.setFullYear(newEndDate.getFullYear() + 1);

      await base44.entities.Contract.update(contractId, {
        end_date: newEndDate.toISOString(),
        status: 'نشط',
        version: (contract.version || 1) + 1,
        renewal_terms: renewalData.terms
      });

      // Mark reminder as completed
      const reminders = await base44.entities.ContractReminder.filter({
        contract_id: contractId,
        status: 'pending'
      });
      
      for (const reminder of reminders) {
        await base44.entities.ContractReminder.update(reminder.id, {
          status: 'sent'
        });
      }

      // Generate invoice if needed
      if (renewalData.generateInvoice) {
        await base44.asServiceRole.entities.Invoice.create({
          company_id: contract.company_id,
          invoice_number: `INV-${Date.now()}`,
          client_name: contract.client_name,
          client_email: contract.client_email,
          issue_date: new Date().toISOString(),
          due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          items: [{
            description: `تجديد عقد: ${contract.title}`,
            quantity: 1,
            unit_price: contract.contract_value,
            total: contract.contract_value
          }],
          subtotal: contract.contract_value,
          tax_rate: 5,
          tax_amount: contract.contract_value * 0.05,
          total_amount: contract.contract_value * 1.05,
          currency: contract.currency,
          status: 'معلقة'
        });
      }

      return contract;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts_advanced'] });
      toast.success('تم تجديد العقد بنجاح');
      setRenewalDialogOpen(false);
      setSelectedContract(null);
    },
    onError: () => {
      toast.error('فشل تجديد العقد');
    }
  });

  // Filter contracts
  const filteredContracts = contracts.filter(contract => {
    const matchesSearch = contract.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contract.client_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' ||
                         (statusFilter === 'active' && contract.status === 'نشط') ||
                         (statusFilter === 'expired' && contract.expired) ||
                         (statusFilter === 'renewal' && contract.needsRenewal);
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (contract) => {
    if (contract.expired) {
      return <Badge className="bg-red-100 text-red-700">{t('منتهي', 'Expired')}</Badge>;
    } else if (contract.needsRenewal) {
      return <Badge className="bg-yellow-100 text-yellow-700">{t('يحتاج تجديد', 'Needs Renewal')}</Badge>;
    } else if (contract.status === 'نشط') {
      return <Badge className="bg-green-100 text-green-700">{t('نشط', 'Active')}</Badge>;
    }
    return <Badge className="bg-gray-100 text-gray-700">{contract.status}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Expiry Tracker */}
      <ContractExpiryTracker />

      {/* Quick Actions */}
      <div className="flex gap-3">
        <Button
          onClick={() => setTemplateBuilderOpen(true)}
          className="bg-gradient-to-r from-purple-500 to-pink-500"
        >
          <FileText className="w-5 h-5 ml-2" />
          {t('قوالب العقود', 'Contract Templates')}
        </Button>
      </div>

      {/* Header & Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileSignature className="w-6 h-6 text-purple-600" />
              {t('إدارة العقود المتقدمة', 'Advanced Contract Management')}
            </span>
            <Button className="bg-gradient-to-r from-purple-500 to-pink-600">
              <Plus className="w-4 h-4 ml-2" />
              {t('عقد جديد', 'New Contract')}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder={t('بحث في العقود...', 'Search contracts...')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('جميع العقود', 'All Contracts')}</SelectItem>
                <SelectItem value="active">{t('نشطة', 'Active')}</SelectItem>
                <SelectItem value="renewal">{t('تحتاج تجديد', 'Needs Renewal')}</SelectItem>
                <SelectItem value="expired">{t('منتهية', 'Expired')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-4 gap-3">
            <div className="bg-green-50 rounded-lg p-3">
              <p className="text-xs text-green-600 mb-1">{t('نشطة', 'Active')}</p>
              <p className="text-2xl font-bold text-green-900">
                {contracts.filter(c => c.status === 'نشط' && !c.expired).length}
              </p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-3">
              <p className="text-xs text-yellow-600 mb-1">{t('تحتاج تجديد', 'Needs Renewal')}</p>
              <p className="text-2xl font-bold text-yellow-900">
                {contracts.filter(c => c.needsRenewal).length}
              </p>
            </div>
            <div className="bg-red-50 rounded-lg p-3">
              <p className="text-xs text-red-600 mb-1">{t('منتهية', 'Expired')}</p>
              <p className="text-2xl font-bold text-red-900">
                {contracts.filter(c => c.expired).length}
              </p>
            </div>
            <div className="bg-blue-50 rounded-lg p-3">
              <p className="text-xs text-blue-600 mb-1">{t('الإجمالي', 'Total')}</p>
              <p className="text-2xl font-bold text-blue-900">{contracts.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contracts List */}
      <div className="grid gap-4">
        <AnimatePresence>
          {filteredContracts.map((contract, index) => (
            <motion.div
              key={contract.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className={`hover:shadow-lg transition-all ${
                contract.needsRenewal ? 'border-2 border-yellow-300' : 
                contract.expired ? 'border-2 border-red-300' : ''
              }`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">{contract.title}</h3>
                        {getStatusBadge(contract)}
                        {contract.auto_renew && (
                          <Badge variant="outline" className="border-blue-300 text-blue-700">
                            <Repeat className="w-3 h-3 ml-1" />
                            {t('تجديد تلقائي', 'Auto-Renewal')}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{t('العميل', 'Client')}: {contract.client_name}</p>
                    </div>
                    <div className="text-left">
                      <p className="text-2xl font-bold text-[#00B4D8]">
                        {contract.contract_value?.toLocaleString()} {contract.currency}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">{t('البداية', 'Start')}</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {new Date(contract.start_date).toLocaleDateString(currentLanguage === 'ar' ? 'ar-SA' : 'en-US')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">{t('النهاية', 'End')}</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {new Date(contract.end_date).toLocaleDateString(currentLanguage === 'ar' ? 'ar-SA' : 'en-US')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">{t('المتبقي', 'Remaining')}</p>
                        <p className={`text-sm font-semibold ${
                          contract.expired ? 'text-red-600' :
                          contract.needsRenewal ? 'text-yellow-600' : 'text-gray-900'
                        }`}>
                          {contract.expired ? t('منتهي', 'Expired') : `${contract.daysUntilExpiry} ${t('يوم', 'days')}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  {contract.needsRenewal && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-3">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-yellow-600" />
                        <p className="text-sm text-yellow-900 font-semibold">
                          {currentLanguage === 'ar' 
                            ? `هذا العقد يحتاج للتجديد في غضون ${contract.daysUntilExpiry} يوم`
                            : `This contract needs renewal within ${contract.daysUntilExpiry} days`}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedContract(contract);
                        setRenewalDialogOpen(true);
                      }}
                      className="flex-1"
                    >
                      <Repeat className="w-4 h-4 ml-2" />
                      {t('تجديد الآن', 'Renew Now')}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedContract(contract);
                        setRenewalManagerOpen(true);
                      }}
                      className="flex-1"
                    >
                      <Bell className="w-4 h-4 ml-2" />
                      {t('التجديد التلقائي', 'Auto-Renewal')}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Template Builder Dialog */}
      <Dialog open={templateBuilderOpen} onOpenChange={setTemplateBuilderOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <ContractTemplateBuilder />
        </DialogContent>
      </Dialog>

      {/* Auto Renewal Manager Dialog */}
      <Dialog open={renewalManagerOpen} onOpenChange={setRenewalManagerOpen}>
        <DialogContent className="max-w-2xl">
          {selectedContract && (
            <AutoRenewalManager contract={selectedContract} />
          )}
        </DialogContent>
      </Dialog>

      {/* Renewal Dialog */}
      <Dialog open={renewalDialogOpen} onOpenChange={setRenewalDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Repeat className="w-6 h-6 text-purple-600" />
              {t('تجديد العقد', 'Renew Contract')}
            </DialogTitle>
          </DialogHeader>

          {selectedContract && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-700">
                  <strong>{t('العقد', 'Contract')}:</strong> {selectedContract.title}
                </p>
                <p className="text-sm text-gray-700">
                  <strong>{t('العميل', 'Client')}:</strong> {selectedContract.client_name}
                </p>
                <p className="text-sm text-gray-700">
                  <strong>{t('القيمة', 'Value')}:</strong> {selectedContract.contract_value?.toLocaleString()} {selectedContract.currency}
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                  <p className="text-sm text-blue-900">
                    {t('سيتم تجديد العقد لمدة سنة إضافية', 'Contract will be renewed for one additional year')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" id="generate-invoice" defaultChecked />
                <label htmlFor="generate-invoice" className="text-sm text-gray-700 cursor-pointer">
                  {t('إنشاء فاتورة تلقائية للتجديد', 'Create automatic invoice for renewal')}
                </label>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setRenewalDialogOpen(false);
                setSelectedContract(null);
              }}
            >
              {t('إلغاء', 'Cancel')}
            </Button>
            <Button
              onClick={() => {
                renewContractMutation.mutate({
                  contractId: selectedContract.id,
                  renewalData: {
                    terms: selectedContract.renewal_terms,
                    generateInvoice: true
                  }
                });
              }}
              className="bg-gradient-to-r from-purple-500 to-pink-600"
            >
              <Repeat className="w-4 h-4 ml-2" />
              {t('تأكيد التجديد', 'Confirm Renewal')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}