import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import RAREMasterBrain from "../components/rare/RAREMasterBrain";
import RARECompanyBrain from "../components/rare/RARECompanyBrain";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Building2, Activity, Brain } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function PlatformControl() {
  const [user, setUser] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      
      if (userData.email !== "algeneral.n.s@gmail.com") {
        window.location.href = "/";
      }
    } catch (error) {
      window.location.href = "/";
    }
  };

  const { data: companies } = useQuery({
    queryKey: ['all_companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Activity className="w-12 h-12 text-[#00B4D8] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 rounded-lg p-8 text-white shadow-lg">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Platform Control Center</h1>
            <p className="text-lg text-white/90 mt-2">لوحة التحكم الرئيسية للمنصة</p>
            <p className="text-sm text-white/80 mt-1">Super Admin Only: {user.email}</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="master" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="master" className="flex items-center gap-2">
            <Brain className="w-4 h-4" />
            RARE Master
          </TabsTrigger>
          <TabsTrigger value="companies" className="flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            تحليل الشركات
          </TabsTrigger>
          <TabsTrigger value="monitoring" className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            المراقبة المباشرة
          </TabsTrigger>
        </TabsList>

        <TabsContent value="master" className="space-y-6">
          <RAREMasterBrain />
        </TabsContent>

        <TabsContent value="companies" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>اختر شركة للتحليل</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedCompany} onValueChange={setSelectedCompany}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر شركة..." />
                </SelectTrigger>
                <SelectContent>
                  {companies.map(company => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <RARECompanyBrain companyId={selectedCompany} />
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-6 h-6 text-[#00B4D8]" />
                المراقبة المباشرة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm text-gray-600 mb-1">النظام</p>
                  <p className="text-2xl font-bold text-green-600">✓ قيد التشغيل</p>
                </div>

                <div className="p-4 bg-cyan-50 rounded-lg border border-[#00B4D8]/30">
                  <p className="text-sm text-gray-600 mb-1">الشركات النشطة</p>
                  <p className="text-2xl font-bold text-[#00B4D8]">
                    {companies.filter(c => c.status === "نشط").length}
                  </p>
                </div>

                <div className="p-4 bg-cyan-50 rounded-lg border border-[#00B4D8]/30">
                  <p className="text-sm text-gray-600 mb-1">إجمالي الشركات</p>
                  <p className="text-2xl font-bold text-slate-900">{companies.length}</p>
                </div>

                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm text-gray-600 mb-1">RARE Status</p>
                  <p className="text-2xl font-bold text-green-600">🟢 Online</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}