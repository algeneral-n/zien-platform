import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import SecurityAlerts from "../components/security/SecurityAlerts";
import AuditLogViewer from "../components/security/AuditLogViewer";
import PermissionsManager from "../components/security/PermissionsManager";
import EnhancedRAREMonitor from "../components/rare/EnhancedRAREMonitor";

export default function SecurityMonitor() {
  const [selectedCompany, setSelectedCompany] = useState("");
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

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
              مركز الأمان والمراقبة
              <Sparkles className="w-8 h-8" />
            </h1>
            <p className="text-lg text-white/90">
              مراقبة شاملة للأنشطة المشبوهة وسجلات التدقيق والصلاحيات
            </p>
          </div>
        </div>
      </motion.div>

      {/* Company Selection */}
      <Card className="bg-white/80 backdrop-blur-xl border-red-100 shadow-lg">
        <CardContent className="py-4">
          <div className="flex items-center gap-4">
            <Label className="text-base font-semibold">اختر الشركة:</Label>
            <Select value={selectedCompany} onValueChange={setSelectedCompany}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="اختر شركة للمتابعة" />
              </SelectTrigger>
              <SelectContent>
                {companies.map((company) => (
                  <SelectItem key={company.id} value={company.id}>
                    {company.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {!selectedCompany ? (
        <Card className="bg-white/80 backdrop-blur-xl border-red-100 shadow-xl">
          <CardContent className="py-20 text-center">
            <Shield className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">اختر شركة للبدء</h3>
            <p className="text-gray-600">يرجى اختيار شركة لعرض المراقبة الأمنية</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Security Alerts */}
          <SecurityAlerts companyId={selectedCompany} />

          {/* Enhanced RARE Monitor */}
          <EnhancedRAREMonitor companyId={selectedCompany} />

          {/* Audit Logs Viewer */}
          <AuditLogViewer companyId={selectedCompany} />

          {/* Permissions Manager */}
          <PermissionsManager companyId={selectedCompany} />
        </>
      )}
    </div>
  );
}