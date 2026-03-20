import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Search, 
  FileText, 
  Building2, 
  FileSignature, 
  Users,
  Calendar,
  DollarSign,
  Filter,
  X,
  Sparkles,
  Zap
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createPageUrl } from "../../utils";

export default function AdvancedSearch({ isOpen, onClose }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [results, setResults] = useState([]);
  const [aiSuggestions, setAiSuggestions] = useState([]);

  const { data: invoices } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list(),
    initialData: []
  });

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  const { data: contracts } = useQuery({
    queryKey: ['contracts'],
    queryFn: () => base44.entities.Contract.list(),
    initialData: []
  });

  const { data: payments } = useQuery({
    queryKey: ['payments'],
    queryFn: () => base44.entities.Payment.list(),
    initialData: []
  });

  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      performSearch();
      generateAISuggestions();
    } else {
      setResults([]);
      setAiSuggestions([]);
    }
  }, [searchQuery, activeFilter]);

  const performSearch = () => {
    const query = searchQuery.toLowerCase();
    let allResults = [];

    // Search Invoices
    if (activeFilter === "all" || activeFilter === "invoices") {
      const invoiceResults = invoices
        .filter(inv => 
          inv.invoice_number?.toLowerCase().includes(query) ||
          inv.client_name?.toLowerCase().includes(query) ||
          inv.client_email?.toLowerCase().includes(query) ||
          inv.total_amount?.toString().includes(query)
        )
        .map(inv => ({
          type: "invoice",
          icon: FileText,
          color: "text-green-600",
          title: `فاتورة #${inv.invoice_number}`,
          subtitle: inv.client_name,
          metadata: `${inv.total_amount?.toLocaleString()} ${inv.currency}`,
          status: inv.status,
          id: inv.id,
          link: createPageUrl("Invoices")
        }));
      allResults = [...allResults, ...invoiceResults];
    }

    // Search Companies
    if (activeFilter === "all" || activeFilter === "companies") {
      const companyResults = companies
        .filter(comp => 
          comp.name?.toLowerCase().includes(query) ||
          comp.name_en?.toLowerCase().includes(query) ||
          comp.email?.toLowerCase().includes(query) ||
          comp.trade_license?.toLowerCase().includes(query)
        )
        .map(comp => ({
          type: "company",
          icon: Building2,
          color: "text-orange-600",
          title: comp.name,
          subtitle: comp.email,
          metadata: comp.city,
          status: comp.status,
          id: comp.id,
          link: createPageUrl("Companies")
        }));
      allResults = [...allResults, ...companyResults];
    }

    // Search Contracts
    if (activeFilter === "all" || activeFilter === "contracts") {
      const contractResults = contracts
        .filter(cont => 
          cont.contract_number?.toLowerCase().includes(query) ||
          cont.title?.toLowerCase().includes(query) ||
          cont.client_name?.toLowerCase().includes(query)
        )
        .map(cont => ({
          type: "contract",
          icon: FileSignature,
          color: "text-blue-600",
          title: `عقد #${cont.contract_number}`,
          subtitle: cont.client_name,
          metadata: cont.title,
          status: cont.status,
          id: cont.id,
          link: createPageUrl("Contracts")
        }));
      allResults = [...allResults, ...contractResults];
    }

    // Search Payments
    if (activeFilter === "all" || activeFilter === "payments") {
      const paymentResults = payments
        .filter(pay => 
          pay.payment_number?.toLowerCase().includes(query) ||
          pay.reference_number?.toLowerCase().includes(query) ||
          pay.amount?.toString().includes(query)
        )
        .map(pay => ({
          type: "payment",
          icon: DollarSign,
          color: "text-purple-600",
          title: `دفعة #${pay.payment_number}`,
          subtitle: pay.payment_method,
          metadata: `${pay.amount?.toLocaleString()} ${pay.currency}`,
          status: pay.status,
          id: pay.id,
          link: createPageUrl("Payments")
        }));
      allResults = [...allResults, ...paymentResults];
    }

    setResults(allResults.slice(0, 20)); // Limit to 20 results
  };

  const generateAISuggestions = async () => {
    if (searchQuery.length < 3) return;

    try {
      const prompt = `بناءً على البحث: "${searchQuery}"
      
اقترح 3 إجراءات أو معلومات مفيدة للمستخدم في سياق منصة إدارة الأعمال.
اجعلها قصيرة ومباشرة (جملة واحدة لكل اقتراح).`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            suggestions: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      });

      setAiSuggestions(response.suggestions || []);
    } catch (error) {
      console.error("Error generating suggestions:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-3xl mt-20"
        >
          <Card className="border-2 border-[#00B4D8]/30 shadow-2xl">
            <CardHeader className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Search className="w-6 h-6" />
                  البحث المتقدم
                </CardTitle>
                <button onClick={onClose} className="text-white/80 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </CardHeader>

            <CardContent className="p-6 space-y-6">
              {/* Search Input */}
              <div className="relative">
                <Search className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث في الفواتير، الشركات، العقود، المدفوعات..."
                  className="pr-10 h-12 text-lg"
                  autoFocus
                />
              </div>

              {/* Advanced Filters */}
              <div className="space-y-3">
                <div className="flex gap-2 flex-wrap">
                  {[
                    { id: "all", label: "الكل", icon: Filter },
                    { id: "invoices", label: "فواتير", icon: FileText },
                    { id: "companies", label: "شركات", icon: Building2 },
                    { id: "contracts", label: "عقود", icon: FileSignature },
                    { id: "payments", label: "مدفوعات", icon: DollarSign }
                  ].map((filter) => {
                  const Icon = filter.icon;
                  return (
                    <button
                      key={filter.id}
                      onClick={() => setActiveFilter(filter.id)}
                      className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all ${
                        activeFilter === filter.id
                          ? "bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white shadow-lg"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-sm font-medium">{filter.label}</span>
                    </button>
                  );
                  })}
                </div>
                
                {/* Status Filter */}
                {activeFilter !== "all" && (
                  <div className="flex gap-2 flex-wrap">
                    <span className="text-xs text-gray-600 self-center">الحالة:</span>
                    {activeFilter === "invoices" && ["معلقة", "مدفوعة", "متأخرة"].map(status => (
                      <button
                        key={status}
                        onClick={() => {
                          // Filter by status
                          setSearchQuery(searchQuery + ` حالة:${status}`);
                        }}
                        className="text-xs px-3 py-1 bg-gray-100 hover:bg-[#00B4D8]/10 text-gray-700 rounded-full transition-colors"
                      >
                        {status}
                      </button>
                    ))}
                    {activeFilter === "companies" && ["نشط", "معلق", "محظور"].map(status => (
                      <button
                        key={status}
                        onClick={() => {
                          setSearchQuery(searchQuery + ` حالة:${status}`);
                        }}
                        className="text-xs px-3 py-1 bg-gray-100 hover:bg-[#00B4D8]/10 text-gray-700 rounded-full transition-colors"
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* AI Suggestions */}
              {aiSuggestions.length > 0 && (
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
                  <p className="text-sm font-bold text-purple-900 mb-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    اقتراحات ذكية:
                  </p>
                  <ul className="space-y-1">
                    {aiSuggestions.slice(0, 3).map((suggestion, idx) => (
                      <li key={idx} className="text-sm text-purple-800 flex items-start gap-2">
                        <Zap className="w-3 h-3 mt-0.5 flex-shrink-0 text-purple-600" />
                        <span>{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Results */}
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {results.length === 0 && searchQuery.trim().length > 0 ? (
                  <div className="text-center py-12">
                    <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">لا توجد نتائج لـ "{searchQuery}"</p>
                    <p className="text-sm text-gray-500 mt-2">جرب كلمات مفتاحية مختلفة</p>
                  </div>
                ) : results.length === 0 && searchQuery.trim().length === 0 ? (
                  <div className="text-center py-12">
                    <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">ابدأ الكتابة للبحث...</p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-semibold text-gray-700">
                        {results.length} نتيجة
                      </p>
                      <Badge className="bg-[#00B4D8]/20 text-[#0077B6]">
                        {activeFilter === "all" ? "جميع الأنواع" : activeFilter}
                      </Badge>
                    </div>
                    
                    <AnimatePresence>
                      {results.map((result, index) => {
                        const Icon = result.icon;
                        return (
                          <motion.div
                            key={`${result.type}-${result.id}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <a
                              href={result.link}
                              className="block p-4 bg-white hover:bg-gradient-to-r hover:from-[#00B4D8]/5 hover:to-[#0077B6]/10 border border-gray-200 hover:border-[#00B4D8]/30 rounded-xl transition-all cursor-pointer"
                            >
                              <div className="flex items-start gap-3">
                                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                  <Icon className={`w-5 h-5 ${result.color}`} />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <h4 className="font-semibold text-gray-900 truncate">
                                      {result.title}
                                    </h4>
                                    <Badge className={
                                      result.status === "نشط" || result.status === "مدفوعة" || result.status === "مكتمل"
                                        ? "bg-green-100 text-green-700"
                                        : result.status === "معلقة" || result.status === "معلق"
                                        ? "bg-orange-100 text-orange-700"
                                        : "bg-gray-100 text-gray-700"
                                    }>
                                      {result.status}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-gray-600 truncate">{result.subtitle}</p>
                                  {result.metadata && (
                                    <p className="text-xs text-gray-500 mt-1">{result.metadata}</p>
                                  )}
                                </div>
                              </div>
                            </a>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}