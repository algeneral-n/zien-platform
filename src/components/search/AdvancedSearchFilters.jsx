import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Search,
  Filter,
  X,
  Calendar,
  DollarSign,
  FileText,
  Building2,
  User,
  Tag,
  Sliders,
  Download,
  RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const ENTITY_TYPES = [
  { id: "Invoice", name: "الفواتير", icon: FileText, fields: ["invoice_number", "client_name", "total_amount", "status", "issue_date"] },
  { id: "Contract", name: "العقود", icon: FileText, fields: ["contract_number", "title", "client_name", "status", "start_date"] },
  { id: "Payment", name: "المدفوعات", icon: DollarSign, fields: ["payment_number", "amount", "payment_method", "status", "payment_date"] },
  { id: "Quote", name: "عروض الأسعار", icon: Tag, fields: ["quote_number", "client_name", "total_amount", "status", "issue_date"] },
  { id: "Company", name: "الشركات", icon: Building2, fields: ["name", "email", "status", "city"] },
  { id: "Expense", name: "المصروفات", icon: DollarSign, fields: ["category", "description", "amount", "expense_date"] }
];

export default function AdvancedSearchFilters({ onSearch, onReset }) {
  const [selectedEntity, setSelectedEntity] = useState("Invoice");
  const [filters, setFilters] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState({ from: "", to: "" });
  const [amountRange, setAmountRange] = useState({ min: "", max: "" });
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [sortBy, setSortBy] = useState("created_date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const entity = ENTITY_TYPES.find(e => e.id === selectedEntity);

  const handleSearch = async () => {
    setSearching(true);
    
    try {
      // Build filter object
      let filter = {};

      // Text search
      if (searchQuery.trim()) {
        filter.$or = entity.fields.map(field => ({
          [field]: { $regex: searchQuery, $options: 'i' }
        }));
      }

      // Date range
      if (dateRange.from || dateRange.to) {
        const dateField = entity.fields.find(f => f.includes('date')) || 'created_date';
        filter[dateField] = {};
        if (dateRange.from) filter[dateField].$gte = dateRange.from;
        if (dateRange.to) filter[dateField].$lte = dateRange.to;
      }

      // Amount range
      if (amountRange.min || amountRange.max) {
        const amountField = entity.fields.find(f => f.includes('amount')) || 'total_amount';
        if (amountField) {
          filter[amountField] = {};
          if (amountRange.min) filter[amountField].$gte = parseFloat(amountRange.min);
          if (amountRange.max) filter[amountField].$lte = parseFloat(amountRange.max);
        }
      }

      // Status filter
      if (selectedStatuses.length > 0) {
        filter.status = { $in: selectedStatuses };
      }

      // Additional filters
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          filter[key] = filters[key];
        }
      });

      // Execute search
      const sort = `${sortOrder === 'desc' ? '-' : ''}${sortBy}`;
      const data = await base44.entities[selectedEntity].filter(filter, sort, 100);
      
      setResults(data);
      
      if (onSearch) {
        onSearch(data, selectedEntity);
      }

    } catch (error) {
      console.error("Search error:", error);
      alert("حدث خطأ أثناء البحث");
    } finally {
      setSearching(false);
    }
  };

  const handleReset = () => {
    setSearchQuery("");
    setDateRange({ from: "", to: "" });
    setAmountRange({ min: "", max: "" });
    setSelectedStatuses([]);
    setFilters({});
    setSortBy("created_date");
    setSortOrder("desc");
    setResults([]);
    
    if (onReset) {
      onReset();
    }
  };

  const exportResults = () => {
    if (results.length === 0) {
      alert("لا توجد نتائج للتصدير");
      return;
    }

    const headers = entity.fields;
    const csv = [
      headers.join(','),
      ...results.map(item => 
        headers.map(h => item[h] || '').join(',')
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${selectedEntity}-search-${Date.now()}.csv`;
    link.click();
  };

  const getStatusOptions = () => {
    switch (selectedEntity) {
      case "Invoice":
        return ["مسودة", "معلقة", "مدفوعة", "متأخرة", "ملغاة"];
      case "Contract":
        return ["مسودة", "نشط", "منتهي", "ملغى"];
      case "Payment":
        return ["معلق", "مكتمل", "فاشل", "ملغى"];
      case "Quote":
        return ["معلق", "مقبول", "مرفوض", "منتهي"];
      case "Company":
        return ["نشط", "معلق", "محظور"];
      default:
        return [];
    }
  };

  return (
    <div className="space-y-6">
      {/* Entity Type Selection */}
      <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-6 h-6 text-blue-600" />
            بحث متقدم مع فلاتر ذكية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {ENTITY_TYPES.map((entity) => {
              const Icon = entity.icon;
              const isSelected = selectedEntity === entity.id;
              
              return (
                <button
                  key={entity.id}
                  onClick={() => {
                    setSelectedEntity(entity.id);
                    handleReset();
                  }}
                  className={`p-4 rounded-xl border-2 transition-all text-center ${
                    isSelected
                      ? 'border-blue-500 bg-blue-100 shadow-lg'
                      : 'border-gray-200 hover:border-blue-300 bg-white'
                  }`}
                >
                  <Icon className={`w-8 h-8 mx-auto mb-2 ${isSelected ? 'text-blue-600' : 'text-gray-600'}`} />
                  <p className={`text-sm font-semibold ${isSelected ? 'text-blue-900' : 'text-gray-700'}`}>
                    {entity.name}
                  </p>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Search Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-blue-600" />
            فلاتر البحث
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Text Search */}
          <div>
            <Label>بحث عام</Label>
            <div className="relative mt-1">
              <Search className="w-4 h-4 absolute right-3 top-3 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`ابحث في ${entity.name}...`}
                className="pr-10"
              />
            </div>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                من تاريخ
              </Label>
              <Input
                type="date"
                value={dateRange.from}
                onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                إلى تاريخ
              </Label>
              <Input
                type="date"
                value={dateRange.to}
                onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
                className="mt-1"
              />
            </div>
          </div>

          {/* Amount Range (if applicable) */}
          {entity.fields.some(f => f.includes('amount')) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  المبلغ من
                </Label>
                <Input
                  type="number"
                  value={amountRange.min}
                  onChange={(e) => setAmountRange({ ...amountRange, min: e.target.value })}
                  placeholder="0"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  المبلغ إلى
                </Label>
                <Input
                  type="number"
                  value={amountRange.max}
                  onChange={(e) => setAmountRange({ ...amountRange, max: e.target.value })}
                  placeholder="∞"
                  className="mt-1"
                />
              </div>
            </div>
          )}

          {/* Status Filter */}
          {entity.fields.includes('status') && (
            <div>
              <Label>الحالة</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {getStatusOptions().map(status => (
                  <Badge
                    key={status}
                    variant={selectedStatuses.includes(status) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedStatuses(prev =>
                        prev.includes(status)
                          ? prev.filter(s => s !== status)
                          : [...prev, status]
                      );
                    }}
                  >
                    {status}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Sort Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>ترتيب حسب</Label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="created_date">تاريخ الإنشاء</SelectItem>
                  {entity.fields.map(field => (
                    <SelectItem key={field} value={field}>
                      {field}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>الترتيب</Label>
              <Select value={sortOrder} onValueChange={setSortOrder}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="desc">تنازلي (الأحدث أولاً)</SelectItem>
                  <SelectItem value="asc">تصاعدي (الأقدم أولاً)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleSearch}
              disabled={searching}
              className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700"
            >
              {searching ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin ml-2"></div>
                  جاري البحث...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5 ml-2" />
                  بحث
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={handleReset}
              className="flex-1"
            >
              <RefreshCw className="w-5 h-5 ml-2" />
              إعادة تعيين
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <AnimatePresence>
        {results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="border-2 border-green-300 bg-gradient-to-br from-green-50 to-emerald-50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-green-700">
                    <Search className="w-5 h-5" />
                    النتائج ({results.length})
                  </CardTitle>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={exportResults}
                  >
                    <Download className="w-4 h-4 ml-1" />
                    تصدير CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {results.map((item, index) => (
                    <div
                      key={item.id || index}
                      className="p-4 bg-white rounded-lg border border-green-200 hover:shadow-md transition-shadow"
                    >
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {entity.fields.slice(0, 4).map(field => (
                          <div key={field}>
                            <p className="text-xs text-gray-500 mb-1">{field}</p>
                            <p className="font-semibold text-gray-900 text-sm truncate">
                              {item[field] || '-'}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}