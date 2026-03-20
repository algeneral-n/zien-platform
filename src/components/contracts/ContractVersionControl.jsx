import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GitBranch, History, RotateCcw, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function ContractVersionControl({ contractId, currentContract, onRevert }) {
  const [versions, setVersions] = useState([]);

  useEffect(() => {
    loadVersions();
  }, [contractId]);

  const loadVersions = async () => {
    try {
      const versionsData = await base44.entities.ContractVersion.filter(
        { contract_id: contractId },
        '-version_number'
      );
      setVersions(versionsData);
    } catch (error) {
      console.error('Error loading versions:', error);
    }
  };

  const createVersion = async () => {
    try {
      const latestVersion = versions[0]?.version_number || 0;
      await base44.entities.ContractVersion.create({
        contract_id: contractId,
        version_number: latestVersion + 1,
        changes_description: 'نسخة جديدة',
        contract_data: currentContract
      });
      
      await base44.entities.Contract.update(contractId, {
        version: latestVersion + 1
      });
      
      loadVersions();
      toast.success('تم حفظ النسخة');
    } catch (error) {
      toast.error('فشل حفظ النسخة');
    }
  };

  const revertToVersion = async (version) => {
    if (!confirm(`استرجاع إلى النسخة ${version.version_number}؟`)) return;
    
    try {
      await base44.entities.Contract.update(contractId, {
        ...version.contract_data,
        version: version.version_number
      });
      
      onRevert();
      toast.success('تم الاسترجاع');
    } catch (error) {
      toast.error('فشل الاسترجاع');
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <GitBranch className="w-5 h-5 text-indigo-600" />
            الإصدارات ({versions.length})
          </CardTitle>
          <Button onClick={createVersion} size="sm">
            حفظ نسخة جديدة
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {versions.map((version, index) => (
            <motion.div
              key={version.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-indigo-600">v{version.version_number}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold">
                    {version.changes_description || 'تحديث'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(version.created_date).toLocaleString('ar-SA')}
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => revertToVersion(version)}
              >
                <RotateCcw className="w-3 h-3 ml-1" />
                استرجاع
              </Button>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}