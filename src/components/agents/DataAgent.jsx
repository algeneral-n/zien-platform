import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Database, Activity, CheckCircle, AlertCircle, HardDrive } from "lucide-react";
import { motion } from "framer-motion";

export default function DataAgent({ status = "active", optimizations = [], issues = [] }) {
  return (
    <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center">
              <Database className="w-6 h-6 text-white" />
            </div>
            Data Agent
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
        <div className="bg-white rounded-xl p-4 border border-blue-200">
          <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-blue-600" />
            حالة البيانات
          </h4>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-blue-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">سجلات معالجة</p>
              <p className="text-2xl font-bold text-blue-600">15.2K</p>
            </div>
            <div className="bg-green-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">جودة البيانات</p>
              <p className="text-2xl font-bold text-green-600">98%</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">تحسينات</p>
              <p className="text-2xl font-bold text-purple-600">{optimizations.length}</p>
            </div>
          </div>
        </div>

        {/* Data Optimizations */}
        {optimizations.length > 0 && (
          <div className="bg-white rounded-xl p-4 border border-blue-200">
            <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-blue-600" />
              تحسينات مقترحة ({optimizations.length})
            </h4>
            <div className="space-y-2">
              {optimizations.slice(0, 3).map((opt, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-blue-50 rounded-lg p-3 border border-blue-200"
                >
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-gray-900">{opt.title}</p>
                      <p className="text-xs text-gray-600 mt-1">{opt.description}</p>
                      {opt.improvement && (
                        <Badge className="mt-2 bg-blue-600 text-white text-xs">
                          تحسين: {opt.improvement}
                        </Badge>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Data Issues */}
        {issues.length > 0 && (
          <div className="bg-white rounded-xl p-4 border border-blue-200">
            <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-orange-600" />
              مشاكل البيانات ({issues.length})
            </h4>
            <div className="space-y-2">
              {issues.slice(0, 3).map((issue, index) => (
                <div key={index} className="bg-orange-50 rounded-lg p-3 border border-orange-200">
                  <p className="font-semibold text-sm text-gray-900">{issue.title}</p>
                  <p className="text-xs text-gray-600 mt-1">{issue.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Current Tasks */}
        <div className="bg-white rounded-xl p-4 border border-blue-200">
          <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-600" />
            المهام الحالية
          </h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">تنظيف البيانات المكررة</span>
              <Activity className="w-4 h-4 text-green-600 animate-pulse" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">فهرسة السجلات الجديدة</span>
              <Activity className="w-4 h-4 text-green-600 animate-pulse" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">تحسين الاستعلامات</span>
              <Activity className="w-4 h-4 text-green-600 animate-pulse" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}