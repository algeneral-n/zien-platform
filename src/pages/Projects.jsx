import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "../components/hooks/useLanguage";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Folder, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import SubscriptionGuard from "../components/subscription/SubscriptionGuard";
import EnhancedProjectManagement from "../components/projects/EnhancedProjectManagement";

export default function Projects() {
  const { t, isRTL } = useLanguage();
  const [selectedCompany, setSelectedCompany] = useState("");

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    initialData: []
  });

  return (
    <SubscriptionGuard requiredTier="business">
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
            <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
            <div className="absolute bottom-10 left-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
          </div>
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
              <Folder className="w-10 h-10 text-white" />
            </div>
            <div className={isRTL ? 'text-right' : 'text-left'}>
              <h1 className={`text-4xl font-bold mb-2 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                {t('advancedProjectManagement')}
                <Sparkles className="w-8 h-8" />
              </h1>
              <p className="text-lg text-white/90">
                {t('projectManagementDescription')}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Company Selection */}
        <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-lg">
          <CardContent className="py-4">
            <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <Label className="text-base font-semibold">{t('selectCompany')}:</Label>
              <Select value={selectedCompany} onValueChange={setSelectedCompany}>
                <SelectTrigger className="w-64">
                  <SelectValue placeholder={t('selectCompanyPlaceholder')} />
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
          <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-xl">
            <CardContent className="py-20 text-center">
              <Folder className="w-20 h-20 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">{t('selectCompanyToStart')}</h3>
              <p className="text-gray-600">{t('selectCompanyToViewProjects')}</p>
            </CardContent>
          </Card>
        ) : (
          <EnhancedProjectManagement companyId={selectedCompany} />
        )}
      </div>
    </SubscriptionGuard>
  );
}