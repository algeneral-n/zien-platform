import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Activity, TrendingUp, AlertTriangle, Users } from "lucide-react";
import { motion } from "framer-motion";

export default function CompanyAgent({ status = "active", monitoring = [], recommendations = [] }) {
  return (
    <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            Company Agent
          </CardTitle>
          <Badge className={status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
            {status === 'active' ? (
              <>
                <Activity className="w-3 h-3 ml-1 animate-pulse" />
                نشط
              </>
            ) : (
              'متوقف'
            )}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Agent Status */}
        <div className="bg-white rounded-xl p-4 border border-purple-200">
          <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-600" />
            حالة مراقبة الشركات
          </h4>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-purple-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">شركات نشطة</p>
              <p className="text-2xl font-bold text-purple-600">{monitoring.length}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">صحية</p>
              <p className="text-2xl font-bold text-green-600">
                {monitoring.filter(c => c.status === 'healthy').length}
              </p>
            </div>
            <div className="bg-orange-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">تحتاج انتباه</p>
              <p className="text-2xl font-bold text-orange-600">
                {monitoring.filter(c => c.status === 'attention').length}
              </p>
            </div>
          </div>
        </div>

        {/* Companies Needing Attention */}
        {monitoring.filter(c => c.status === 'attention').length > 0 && (
          <div className="bg-white rounded-xl p-4 border border-purple-200">
            <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-600" />
              شركات تحتاج انتباه
            </h4>
            <div className="space-y-2">
              {monitoring
                .filter(c => c.status === 'attention')
                .slice(0, 3)
                .map((company, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-orange-50 rounded-lg p-3 border border-orange-200"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-gray-900">{company.name}</p>
                        <p className="text-xs text-gray-600 mt-1">{company.issue}</p>
                      </div>
                      <Badge className="bg-orange-600 text-white">
                        {company.priority}
                      </Badge>
                    </div>
                  </motion.div>
                ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="bg-white rounded-xl p-4 border border-purple-200">
            <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-600" />
              توصيات النمو ({recommendations.length})
            </h4>
            <div className="space-y-2">
              {recommendations.slice(0, 3).map((rec, index) => (
                <div key={index} className="bg-purple-50 rounded-lg p-3 border border-purple-200">
                  <p className="font-semibold text-sm text-gray-900">{rec.title}</p>
                  <p className="text-xs text-gray-600 mt-1">{rec.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Current Tasks */}
        <div className="bg-white rounded-xl p-4 border border-purple-200">
          <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-purple-600" />
            المهام الحالية
          </h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">تحليل أداء الشركات</span>
              <Activity className="w-4 h-4 text-green-600 animate-pulse" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">كشف فرص النمو</span>
              <Activity className="w-4 h-4 text-green-600 animate-pulse" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">مراقبة المخاطر</span>
              <Activity className="w-4 h-4 text-green-600 animate-pulse" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}