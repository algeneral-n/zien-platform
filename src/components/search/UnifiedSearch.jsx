import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Search, Building2, FileText, Users, CreditCard, FileSignature,
  Filter, X, User, Briefcase, MapPin, Mail, Phone
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "../hooks/useLanguage";

export default function UnifiedSearch({ isOpen, onClose }) {
  const { t, currentLang } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [entityFilter, setEntityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [advancedFilters, setAdvancedFilters] = useState({
    industry: "all",
    city: "all",
    minEmployees: "",
    maxEmployees: ""
  });

  const { data: companies = [] } = useQuery({
    queryKey: ['search_companies'],
    queryFn: () => base44.entities.Company.list('-created_date', 200)
  });

  const { data: users = [] } = useQuery({
    queryKey: ['search_users'],
    queryFn: () => base44.entities.User.list()
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['search_invoices'],
    queryFn: () => base44.entities.Invoice.list('-created_date', 100)
  });

  const { data: contracts = [] } = useQuery({
    queryKey: ['search_contracts'],
    queryFn: () => base44.entities.Contract.list('-created_date', 100)
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['search_payments'],
    queryFn: () => base44.entities.Payment.list('-created_date', 100)
  });

  const allResults = [
    ...companies.map(c => ({ ...c, type: 'company', icon: Building2, relevance: 0 })),
    ...users.map(u => ({ ...u, type: 'user', icon: User, relevance: 0 })),
    ...invoices.map(i => ({ ...i, type: 'invoice', icon: FileText, relevance: 0 })),
    ...contracts.map(c => ({ ...c, type: 'contract', icon: FileSignature, relevance: 0 })),
    ...payments.map(p => ({ ...p, type: 'payment', icon: CreditCard, relevance: 0 }))
  ];

  const calculateRelevance = (item, term) => {
    let score = 0;
    const searchLower = term.toLowerCase();

    if (item.type === 'company') {
      if (item.name?.toLowerCase().startsWith(searchLower)) score += 10;
      else if (item.name?.toLowerCase().includes(searchLower)) score += 5;
      if (item.name_en?.toLowerCase().includes(searchLower)) score += 3;
      if (item.email?.toLowerCase().includes(searchLower)) score += 4;
      if (item.trade_license?.toLowerCase().includes(searchLower)) score += 6;
    } else if (item.type === 'user') {
      if (item.full_name?.toLowerCase().startsWith(searchLower)) score += 10;
      else if (item.full_name?.toLowerCase().includes(searchLower)) score += 5;
      if (item.email?.toLowerCase().includes(searchLower)) score += 8;
    } else {
      if (item.client_name?.toLowerCase().includes(searchLower)) score += 5;
      if (item.invoice_number?.toLowerCase().includes(searchLower)) score += 8;
      if (item.contract_number?.toLowerCase().includes(searchLower)) score += 8;
    }

    return score;
  };

  const filteredResults = allResults.filter(item => {
    const matchesSearch = !searchTerm || 
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.name_en?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.invoice_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.client_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.contract_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.trade_license?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesEntity = entityFilter === 'all' || item.type === entityFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

    // Advanced filters for companies
    if (item.type === 'company') {
      const matchesIndustry = advancedFilters.industry === 'all' || item.industry === advancedFilters.industry;
      const matchesCity = advancedFilters.city === 'all' || item.city === advancedFilters.city;
      
      let matchesEmployees = true;
      if (advancedFilters.minEmployees) {
        matchesEmployees = matchesEmployees && (item.employee_count || 0) >= parseInt(advancedFilters.minEmployees);
      }
      if (advancedFilters.maxEmployees) {
        matchesEmployees = matchesEmployees && (item.employee_count || 0) <= parseInt(advancedFilters.maxEmployees);
      }

      return matchesSearch && matchesEntity && matchesStatus && matchesIndustry && matchesCity && matchesEmployees;
    }

    return matchesSearch && matchesEntity && matchesStatus;
  }).map(item => ({
    ...item,
    relevance: calculateRelevance(item, searchTerm)
  })).sort((a, b) => b.relevance - a.relevance);

  const entityTypes = currentLang === 'ar' ? [
    { value: "all", label: "الكل" },
    { value: "company", label: "الشركات" },
    { value: "user", label: "المستخدمين" },
    { value: "invoice", label: "الفواتير" },
    { value: "contract", label: "العقود" },
    { value: "payment", label: "المدفوعات" }
  ] : [
    { value: "all", label: "All" },
    { value: "company", label: "Companies" },
    { value: "user", label: "Users" },
    { value: "invoice", label: "Invoices" },
    { value: "contract", label: "Contracts" },
    { value: "payment", label: "Payments" }
  ];

  const industries = [
    "تكنولوجيا", "مالية", "عقارات", "تجارة", "صناعة",
    "خدمات", "صحة", "تعليم", "سياحة", "طاقة", "أخرى"
  ];

  const cities = ["دبي", "أبو ظبي", "الشارقة", "عجمان", "رأس الخيمة", "الفجيرة", "أم القيوين"];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Search className="w-6 h-6 text-[#00B4D8]" />
            {currentLang === 'ar' ? 'البحث الشامل المتقدم' : 'Advanced Unified Search'}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder={currentLang === 'ar' 
                ? "ابحث في الشركات، المستخدمين، الفواتير، العقود..." 
                : "Search companies, users, invoices, contracts..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-12 text-lg"
              autoFocus
            />
          </div>

          {/* Basic Filters */}
          <div className="flex gap-3 flex-wrap">
            <Select value={entityFilter} onValueChange={setEntityFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {entityTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder={currentLang === 'ar' ? 'الحالة' : 'Status'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{currentLang === 'ar' ? 'كل الحالات' : 'All Statuses'}</SelectItem>
                <SelectItem value="نشط">{currentLang === 'ar' ? 'نشط' : 'Active'}</SelectItem>
                <SelectItem value="مدفوعة">{currentLang === 'ar' ? 'مدفوعة' : 'Paid'}</SelectItem>
                <SelectItem value="معلقة">{currentLang === 'ar' ? 'معلقة' : 'Pending'}</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setEntityFilter("all");
                setStatusFilter("all");
                setSearchTerm("");
                setAdvancedFilters({
                  industry: "all",
                  city: "all",
                  minEmployees: "",
                  maxEmployees: ""
                });
              }}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* Advanced Filters - Only for Companies */}
          {(entityFilter === 'all' || entityFilter === 'company') && (
            <Tabs defaultValue="basic" className="w-full">
              <TabsList>
                <TabsTrigger value="basic">
                  {currentLang === 'ar' ? 'بحث أساسي' : 'Basic Search'}
                </TabsTrigger>
                <TabsTrigger value="advanced">
                  <Filter className="w-4 h-4 ml-2" />
                  {currentLang === 'ar' ? 'بحث متقدم' : 'Advanced Search'}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="advanced" className="space-y-3">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <Select 
                    value={advancedFilters.industry} 
                    onValueChange={(value) => setAdvancedFilters({ ...advancedFilters, industry: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={currentLang === 'ar' ? 'القطاع' : 'Industry'} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{currentLang === 'ar' ? 'كل القطاعات' : 'All Industries'}</SelectItem>
                      {industries.map(ind => (
                        <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select 
                    value={advancedFilters.city} 
                    onValueChange={(value) => setAdvancedFilters({ ...advancedFilters, city: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={currentLang === 'ar' ? 'المدينة' : 'City'} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{currentLang === 'ar' ? 'كل المدن' : 'All Cities'}</SelectItem>
                      {cities.map(city => (
                        <SelectItem key={city} value={city}>{city}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Input
                    type="number"
                    placeholder={currentLang === 'ar' ? 'موظفين (من)' : 'Employees (min)'}
                    value={advancedFilters.minEmployees}
                    onChange={(e) => setAdvancedFilters({ ...advancedFilters, minEmployees: e.target.value })}
                  />

                  <Input
                    type="number"
                    placeholder={currentLang === 'ar' ? 'موظفين (إلى)' : 'Employees (max)'}
                    value={advancedFilters.maxEmployees}
                    onChange={(e) => setAdvancedFilters({ ...advancedFilters, maxEmployees: e.target.value })}
                  />
                </div>
              </TabsContent>
            </Tabs>
          )}

          {/* Results with Relevance Sorting */}
          <div className="max-h-[500px] overflow-y-auto space-y-2">
            <div className="flex items-center justify-between mb-2 px-1">
              <p className="text-sm text-gray-600">
                {filteredResults.length} {currentLang === 'ar' ? 'نتيجة' : 'results'} {searchTerm && (currentLang === 'ar' ? '(مرتبة حسب الأهمية)' : '(sorted by relevance)')}
              </p>
            </div>
            <AnimatePresence>
              {filteredResults.length === 0 ? (
                <div className="text-center py-12">
                  <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-600">
                    {currentLang === 'ar' ? 'لا توجد نتائج' : 'No results found'}
                  </p>
                </div>
              ) : (
                filteredResults.slice(0, 30).map((result, idx) => {
                  const Icon = result.icon;
                  return (
                    <motion.div
                      key={`${result.type}-${result.id}`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.02 }}
                      className="p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-[#00B4D8] hover:shadow-lg cursor-pointer transition-all group"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-bold text-gray-900">
                              {result.name || result.full_name || result.client_name || result.invoice_number || result.contract_number}
                            </h4>
                            {result.relevance > 5 && (
                              <Badge className="bg-[#00B4D8] text-white text-xs">
                                {currentLang === 'ar' ? 'مطابقة عالية' : 'High match'}
                              </Badge>
                            )}
                          </div>
                          
                          {/* Company Details */}
                          {result.type === 'company' && (
                            <div className="space-y-1 text-sm text-gray-600">
                              {result.email && (
                                <div className="flex items-center gap-2">
                                  <Mail className="w-3 h-3 text-[#0077B6]" />
                                  <span>{result.email}</span>
                                </div>
                              )}
                              {result.industry && (
                                <div className="flex items-center gap-2">
                                  <Briefcase className="w-3 h-3 text-[#0077B6]" />
                                  <span>{result.industry}</span>
                                </div>
                              )}
                              {result.city && (
                                <div className="flex items-center gap-2">
                                  <MapPin className="w-3 h-3 text-[#0077B6]" />
                                  <span>{result.city}</span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* User Details */}
                          {result.type === 'user' && (
                           <div className="space-y-1 text-sm text-gray-600">
                             <div className="flex items-center gap-2">
                               <Mail className="w-3 h-3 text-[#0077B6]" />
                               <span>{result.email}</span>
                             </div>
                             <Badge className="text-xs">
                               {currentLang === 'ar' 
                                 ? (result.role === 'admin' ? 'مدير' : 'مستخدم')
                                 : (result.role === 'admin' ? 'Admin' : 'User')}
                             </Badge>
                           </div>
                          )}

                          <div className="flex gap-2 mt-2">
                            <Badge variant="outline" className="text-xs">
                              {currentLang === 'ar' ? (
                                result.type === 'company' ? 'شركة' :
                                result.type === 'user' ? 'مستخدم' :
                                result.type === 'invoice' ? 'فاتورة' :
                                result.type === 'contract' ? 'عقد' : 'دفعة'
                              ) : (
                                result.type === 'company' ? 'Company' :
                                result.type === 'user' ? 'User' :
                                result.type === 'invoice' ? 'Invoice' :
                                result.type === 'contract' ? 'Contract' : 'Payment'
                              )}
                            </Badge>
                            {result.status && (
                              <Badge className="text-xs bg-blue-100 text-blue-700">
                                {result.status}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}