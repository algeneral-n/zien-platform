import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import SubscriptionGuard from "../components/subscription/SubscriptionGuard";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "../components/hooks/useLanguage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Plus, Mail, Phone, MapPin, CreditCard, Edit, Trash2, FileText, Clock, Briefcase, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import RegistrationRequestsTab from "../components/companies/RegistrationRequestsTab";
import CompanyFilters from "../components/companies/CompanyFilters";
import CompanyExport from "../components/companies/CompanyExport";
import RARESecurityMonitor from "../components/rare/RARESecurityMonitor";

export default function Companies() {
  const { t, currentLang: language, isRTL } = useLanguage();
  const [activeTab, setActiveTab] = useState("companies");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    city: "all",
    industry: "all",
    subscription: "all"
  });
  const [formData, setFormData] = useState({
    name: "",
    name_en: "",
    trade_license: "",
    tax_number: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    country: "الإمارات العربية المتحدة",
    currency: "AED",
    status: "نشط",
    admin_email: "",
    industry: "",
    employee_count: "",
    website: "",
    notes: ""
  });

  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const { data: companies, isLoading } = useQuery({
    queryKey: ['companies', user?.email],
    queryFn: async () => {
      const SUPER_ADMIN_EMAIL = "algeneral.n.s@gmail.com";
      const isSuperAdmin = user?.email === SUPER_ADMIN_EMAIL;
      
      if (isSuperAdmin) {
        // المؤسس فقط يرى كل الشركات عبر asServiceRole
        return base44.asServiceRole.entities.Company.list();
      }
      // باقي المستخدمين يرون فقط شركاتهم التي هم مسؤولين عنها
      return base44.entities.Company.filter({ admin_email: user?.email });
    },
    initialData: [],
    enabled: !!user
  });

  const { data: pendingRequests } = useQuery({
    queryKey: ['pending_registration_requests'],
    queryFn: async () => {
      const SUPER_ADMIN_EMAIL = "algeneral.n.s@gmail.com";
      const isSuperAdmin = user?.email === SUPER_ADMIN_EMAIL;
      
      if (isSuperAdmin) {
        // المؤسس يرى كل الطلبات
        const requests = await base44.asServiceRole.entities.CompanyRegistrationRequest.list();
        return requests.filter(r => r.status === "pending" || r.status === "under_review");
      }
      return [];
    },
    initialData: [],
    enabled: !!user
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Company.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      setDialogOpen(false);
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Company.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      setDialogOpen(false);
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Company.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingCompany) {
      updateMutation.mutate({ id: editingCompany.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (company) => {
    setEditingCompany(company);
    setFormData(company);
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      name_en: "",
      trade_license: "",
      tax_number: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      country: "الإمارات العربية المتحدة",
      currency: "AED",
      status: "نشط",
      admin_email: "",
      industry: "",
      employee_count: "",
      website: "",
      notes: ""
    });
    setEditingCompany(null);
  };

  const resetFilters = () => {
    setFilters({
      search: "",
      status: "all",
      city: "all",
      industry: "all",
      subscription: "all"
    });
  };

  const filteredCompanies = companies.filter(company => {
    const matchesSearch = filters.search === "" || 
      company.name?.toLowerCase().includes(filters.search.toLowerCase()) ||
      company.name_en?.toLowerCase().includes(filters.search.toLowerCase()) ||
      company.email?.toLowerCase().includes(filters.search.toLowerCase()) ||
      company.trade_license?.toLowerCase().includes(filters.search.toLowerCase());

    const matchesStatus = filters.status === "all" || company.status === filters.status;
    const matchesCity = filters.city === "all" || company.city === filters.city;
    const matchesIndustry = filters.industry === "all" || company.industry === filters.industry;
    const matchesSubscription = filters.subscription === "all" || company.subscription_tier === filters.subscription;

    return matchesSearch && matchesStatus && matchesCity && matchesIndustry && matchesSubscription;
  });

  return (
    <SubscriptionGuard requiredTier="starter">
      <RARESecurityMonitor 
        userId={user?.email} 
        companyId="all_companies" 
        action="manage_companies" 
        entityType="Company" 
      />
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
        <div className={isRTL ? 'text-right' : 'text-left'}>
          <h1 className="text-3xl font-bold text-gray-900">{t("companies")}</h1>
          <p className="text-gray-600 mt-1">
            {t('addAndManageCompanies')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <CompanyExport companies={filteredCompanies} />
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] hover:from-[#0077B6] hover:to-[#1e3a8a] shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
                <Plus className="w-5 h-5 ml-2" />
                {t("addNewCompany")}
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">
                {editingCompany ? t("editCompany") : t("addNewCompany")}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("companyNameAr")} *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>{t("companyNameEn")}</Label>
                  <Input
                    value={formData.name_en}
                    onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("tradeLicense")}</Label>
                  <Input
                    value={formData.trade_license}
                    onChange={(e) => setFormData({ ...formData, trade_license: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>{t("taxNumber")}</Label>
                  <Input
                    value={formData.tax_number}
                    onChange={(e) => setFormData({ ...formData, tax_number: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("email")} *</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>{t("phone")}</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label>{t("adminEmail")} *</Label>
                <Input
                  type="email"
                  value={formData.admin_email}
                  onChange={(e) => setFormData({ ...formData, admin_email: e.target.value })}
                  required
                  className="mt-1"
                />
              </div>

              <div>
                <Label>{t("address")}</Label>
                <Textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="mt-1"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t('industry')}</Label>
                  <Select value={formData.industry} onValueChange={(value) => setFormData({ ...formData, industry: value })}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder={t('selectIndustry')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="تكنولوجيا">تكنولوجيا</SelectItem>
                      <SelectItem value="مالية">مالية</SelectItem>
                      <SelectItem value="عقارات">عقارات</SelectItem>
                      <SelectItem value="تجارة">تجارة</SelectItem>
                      <SelectItem value="صناعة">صناعة</SelectItem>
                      <SelectItem value="خدمات">خدمات</SelectItem>
                      <SelectItem value="صحة">صحة</SelectItem>
                      <SelectItem value="تعليم">تعليم</SelectItem>
                      <SelectItem value="سياحة">سياحة</SelectItem>
                      <SelectItem value="طاقة">طاقة</SelectItem>
                      <SelectItem value="أخرى">أخرى</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>{t('employeeCount')}</Label>
                  <Input
                    type="number"
                    value={formData.employee_count}
                    onChange={(e) => setFormData({ ...formData, employee_count: e.target.value })}
                    className="mt-1"
                    placeholder={isRTL ? "مثال: 50" : "e.g. 50"}
                  />
                </div>
              </div>

              <div>
                <Label>{t('website')}</Label>
                <Input
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  className="mt-1"
                  placeholder="https://example.com"
                />
              </div>

              <div>
                <Label>{t('additionalNotes')}</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="mt-1"
                  rows={2}
                  placeholder={isRTL ? "أي ملاحظات أخرى..." : "Any additional notes..."}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>{t("city")}</Label>
                  <Input
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>{t("currency")}</Label>
                  <Select value={formData.currency} onValueChange={(value) => setFormData({ ...formData, currency: value })}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AED">درهم (AED)</SelectItem>
                      <SelectItem value="USD">دولار (USD)</SelectItem>
                      <SelectItem value="EUR">يورو (EUR)</SelectItem>
                      <SelectItem value="SAR">ريال (SAR)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>{t("status")}</Label>
                  <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="نشط">نشط</SelectItem>
                      <SelectItem value="معلق">معلق</SelectItem>
                      <SelectItem value="محظور">محظور</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" className="flex-1 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700">
                  {editingCompany ? t("updateData") : t("addCompany")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDialogOpen(false);
                    resetForm();
                  }}
                  className="flex-1"
                >
                  {t("cancel")}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-2 w-full max-w-md">
            <TabsTrigger value="companies" className="flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              {t("companies")} ({companies.length})
            </TabsTrigger>
            <TabsTrigger value="requests" className="flex items-center gap-2 relative">
              <FileText className="w-4 h-4" />
              {t("registrationRequests")}
              {pendingRequests.length > 0 && (
                <Badge className="bg-red-500 text-white h-5 px-2 text-xs">
                  {pendingRequests.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Companies Tab */}
          <TabsContent value="companies" className="space-y-4">
            {/* Filters */}
            <CompanyFilters 
              filters={filters} 
              onFiltersChange={setFilters}
              onReset={resetFilters}
            />

            {/* Companies Grid */}
                  {isLoading ? (
              <div className="text-center py-20">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-orange-500"></div>
              </div>
                  ) : filteredCompanies.length === 0 ? (
              <Card className="bg-white/80 backdrop-blur-xl border-orange-100 shadow-xl">
                <CardContent className="py-20 text-center">
                  <Building2 className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{t("noCompanies")}</h3>
                  <p className="text-gray-600 mb-6">{t("startAddingCompany")}</p>
                  <Button
                    onClick={() => setDialogOpen(true)}
                    className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700"
                  >
                    <Plus className="w-5 h-5 ml-2" />
                    {t("addNewCompany")}
                  </Button>
                </CardContent>
              </Card>
                  ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
            {filteredCompanies.map((company, index) => (
              <motion.div
                key={company.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="bg-white border-slate-200 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-all duration-300 group shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-lg flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.15)] group-hover:scale-110 transition-transform">
                          <Building2 className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{company.name}</CardTitle>
                          {company.name_en && (
                            <p className="text-sm text-gray-500">{company.name_en}</p>
                          )}
                        </div>
                      </div>
                      <Badge className={
                        company.status === "نشط" ? "bg-green-100 text-green-700" :
                        company.status === "معلق" ? "bg-yellow-100 text-yellow-700" :
                        "bg-red-100 text-red-700"
                      }>
                        {company.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {company.email && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail className="w-4 h-4 text-[#00B4D8]" />
                          <span>{company.email}</span>
                        </div>
                      )}
                      {company.phone && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="w-4 h-4 text-[#00B4D8]" />
                          <span>{company.phone}</span>
                        </div>
                      )}
                      {company.city && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4 text-[#00B4D8]" />
                          <span>{company.city}, {company.country}</span>
                        </div>
                      )}
                      {company.currency && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <CreditCard className="w-4 h-4 text-[#00B4D8]" />
                          <span>{t('currencyLabel')}: {company.currency}</span>
                        </div>
                      )}
                      {company.industry && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Briefcase className="w-4 h-4 text-[#00B4D8]" />
                          <span>{company.industry}</span>
                        </div>
                      )}
                      {company.employee_count && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Users className="w-4 h-4 text-[#00B4D8]" />
                          <span>{company.employee_count} {t('employee')}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 mt-4 pt-4 border-t border-slate-200">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(company)}
                        className="flex-1 hover:bg-cyan-50 hover:border-[#00B4D8] border-slate-200"
                      >
                        <Edit className="w-4 h-4 ml-1" />
                        {t("edit")}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (confirm(t("deleteConfirm"))) {
                            deleteMutation.mutate(company.id);
                          }
                        }}
                        className="flex-1 hover:bg-red-50 hover:border-red-300 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4 ml-1" />
                        {t("delete")}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </TabsContent>

          {/* Registration Requests Tab */}
          <TabsContent value="requests">
            <RegistrationRequestsTab />
          </TabsContent>
        </Tabs>
      </div>
    </SubscriptionGuard>
  );
}