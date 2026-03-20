import React from "react";
import AdvancedSearchFilters from "../components/search/AdvancedSearchFilters";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Sparkles } from "lucide-react";

export default function AdvancedSearchPage() {
  const handleSearch = (results, entityType) => {
    console.log(`Found ${results.length} ${entityType}:`, results);
  };

  const handleReset = () => {
    console.log("Filters reset");
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Search className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">البحث المتقدم</h2>
              <p className="text-sm opacity-90 mt-1">
                ابحث وفلتر جميع بياناتك بسهولة وسرعة
              </p>
            </div>
          </CardTitle>
        </CardHeader>
      </Card>

      <AdvancedSearchFilters
        onSearch={handleSearch}
        onReset={handleReset}
      />

      {/* Search Tips */}
      <Card className="border-cyan-200 bg-gradient-to-br from-cyan-50 to-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-cyan-700">
            <Sparkles className="w-5 h-5" />
            نصائح البحث
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start gap-2">
              <span className="text-cyan-600 font-bold">•</span>
              <span>استخدم نطاق التاريخ لتضييق نتائج البحث</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-600 font-bold">•</span>
              <span>يمكنك البحث بأي كلمة في أي حقل</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-600 font-bold">•</span>
              <span>استخدم فلاتر الحالة لعرض وثائق محددة فقط</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-600 font-bold">•</span>
              <span>يمكنك تصدير النتائج إلى ملف CSV</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-600 font-bold">•</span>
              <span>النتائج محدودة بـ 100 سجل لضمان الأداء السريع</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}