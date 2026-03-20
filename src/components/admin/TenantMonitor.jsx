import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Building2, Search, Eye, Settings, TrendingUp, AlertTriangle
} from "lucide-react";
import { motion } from "framer-motion";

export default function TenantMonitor({ companies }) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCompanies = companies.filter(c =>
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.admin_email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    return status === 'نشط' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700';
  };

  const getTierColor = (tier) => {
    const colors = {
      free: 'bg-gray-100 text-gray-700',
      starter: 'bg-blue-100 text-blue-700',
      business: 'bg-purple-100 text-purple-700',
      professional: 'bg-orange-100 text-orange-700'
    };
    return colors[tier] || colors.free;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-6 h-6" />
              مراقبة الشركات
            </CardTitle>
            <div className="relative w-64">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="ابحث عن شركة..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredCompanies.map((company, idx) => (
              <motion.div
                key={company.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="p-4 bg-gradient-to-r from-gray-50 to-white border-2 border-gray-200 rounded-xl hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-xl flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 mb-1">{company.name}</h4>
                      <p className="text-sm text-gray-600 mb-2">{company.name_en}</p>
                      <div className="flex gap-2 flex-wrap">
                        <Badge className={getStatusColor(company.status)}>
                          {company.status}
                        </Badge>
                        <Badge className={getTierColor(company.subscription_tier)}>
                          {company.subscription_tier}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {company.city}
                        </Badge>
                      </div>
                      <div className="mt-2 text-xs text-gray-500">
                        <p>المسؤول: {company.admin_email}</p>
                        <p>تاريخ التسجيل: {new Date(company.created_date).toLocaleDateString('ar-SA')}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      <Eye className="w-4 h-4 ml-1" />
                      عرض
                    </Button>
                    <Button size="sm" variant="outline">
                      <Settings className="w-4 h-4 ml-1" />
                      إدارة
                    </Button>
                  </div>
                </div>

                {/* Performance Indicators */}
                <div className="mt-4 pt-4 border-t grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-xs text-gray-600">الأداء</p>
                    <div className="flex items-center justify-center gap-1 mt-1">
                      <TrendingUp className="w-4 h-4 text-green-500" />
                      <span className="font-bold text-green-600">85%</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-600">النشاط</p>
                    <div className="flex items-center justify-center gap-1 mt-1">
                      <span className="font-bold text-blue-600">نشط</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-600">التنبيهات</p>
                    <div className="flex items-center justify-center gap-1 mt-1">
                      <AlertTriangle className="w-4 h-4 text-orange-500" />
                      <span className="font-bold text-orange-600">0</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}