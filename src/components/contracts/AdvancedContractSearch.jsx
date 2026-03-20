import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, Filter, X } from "lucide-react";

export default function AdvancedContractSearch({ onSearch }) {
  const [filters, setFilters] = useState({
    searchTerm: "",
    status: "all",
    minValue: "",
    maxValue: "",
    startDate: "",
    endDate: "",
    autoRenew: "all",
    hasRenewalTerms: "all"
  });

  const handleSearch = () => {
    onSearch(filters);
  };

  const clearFilters = () => {
    setFilters({
      searchTerm: "",
      status: "all",
      minValue: "",
      maxValue: "",
      startDate: "",
      endDate: "",
      autoRenew: "all",
      hasRenewalTerms: "all"
    });
    onSearch({});
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-blue-600" />
          بحث متقدم
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>البحث في النص</Label>
          <Input
            value={filters.searchTerm}
            onChange={(e) => setFilters({...filters, searchTerm: e.target.value})}
            placeholder="ابحث في العنوان، العميل، الشروط..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>الحالة</Label>
            <Select value={filters.status} onValueChange={(v) => setFilters({...filters, status: v})}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="نشط">نشط</SelectItem>
                <SelectItem value="منتهي">منتهي</SelectItem>
                <SelectItem value="مسودة">مسودة</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label>التجديد التلقائي</Label>
            <Select value={filters.autoRenew} onValueChange={(v) => setFilters({...filters, autoRenew: v})}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="true">مفعّل</SelectItem>
                <SelectItem value="false">غير مفعّل</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>الحد الأدنى للقيمة</Label>
            <Input
              type="number"
              value={filters.minValue}
              onChange={(e) => setFilters({...filters, minValue: e.target.value})}
              placeholder="0"
            />
          </div>
          <div>
            <Label>الحد الأقصى للقيمة</Label>
            <Input
              type="number"
              value={filters.maxValue}
              onChange={(e) => setFilters({...filters, maxValue: e.target.value})}
              placeholder="∞"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>من تاريخ</Label>
            <Input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({...filters, startDate: e.target.value})}
            />
          </div>
          <div>
            <Label>إلى تاريخ</Label>
            <Input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({...filters, endDate: e.target.value})}
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Button onClick={handleSearch} className="flex-1">
            <Search className="w-4 h-4 ml-2" />
            بحث
          </Button>
          <Button onClick={clearFilters} variant="outline">
            <X className="w-4 h-4 ml-2" />
            مسح
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}