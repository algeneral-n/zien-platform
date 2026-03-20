import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Filter, X, Search } from "lucide-react";

export default function CompanyFilters({ filters, onFiltersChange, onReset }) {
  const industries = [
    "تكنولوجيا", "مالية", "عقارات", "تجارة", "صناعة",
    "خدمات", "صحة", "تعليم", "سياحة", "طاقة", "أخرى"
  ];

  const statuses = ["نشط", "معلق", "محذوف"];
  const cities = ["دبي", "أبو ظبي", "الشارقة", "عجمان", "رأس الخيمة", "الفجيرة", "أم القيوين"];

  return (
    <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-[#00B4D8]" />
          <h3 className="font-bold text-gray-900">تصفية وبحث</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="text-gray-600 hover:text-gray-900"
        >
          <X className="w-4 h-4 ml-1" />
          إعادة تعيين
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="بحث في الشركات..."
            value={filters.search}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            className="pr-10"
          />
        </div>

        {/* Status */}
        <Select
          value={filters.status}
          onValueChange={(value) => onFiltersChange({ ...filters, status: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="الحالة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل الحالات</SelectItem>
            {statuses.map(status => (
              <SelectItem key={status} value={status}>{status}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* City */}
        <Select
          value={filters.city}
          onValueChange={(value) => onFiltersChange({ ...filters, city: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="المدينة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل المدن</SelectItem>
            {cities.map(city => (
              <SelectItem key={city} value={city}>{city}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Industry */}
        <Select
          value={filters.industry}
          onValueChange={(value) => onFiltersChange({ ...filters, industry: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="قطاع العمل" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل القطاعات</SelectItem>
            {industries.map(industry => (
              <SelectItem key={industry} value={industry}>{industry}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Subscription */}
        <Select
          value={filters.subscription}
          onValueChange={(value) => onFiltersChange({ ...filters, subscription: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="الاشتراك" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل الاشتراكات</SelectItem>
            <SelectItem value="free">مجاني</SelectItem>
            <SelectItem value="starter">Starter</SelectItem>
            <SelectItem value="business">Business</SelectItem>
            <SelectItem value="professional">Professional</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}