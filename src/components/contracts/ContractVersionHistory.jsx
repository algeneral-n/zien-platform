import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, FileText, Download, Eye, User } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

export default function ContractVersionHistory({ contract, open, onOpenChange }) {
  const { data: versions = [], isLoading } = useQuery({
    queryKey: ['contractVersions', contract?.id],
    queryFn: () => base44.entities.ContractVersion.filter({ contract_id: contract.id }, '-version_number'),
    enabled: !!contract?.id,
    initialData: []
  });

  const downloadVersion = (version) => {
    if (version.file_url) {
      window.open(version.file_url, '_blank');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Clock className="w-6 h-6 text-blue-600" />
            سجل إصدارات العقد
          </DialogTitle>
          <p className="text-sm text-gray-600">
            {contract?.title} - الإصدار الحالي: {contract?.version || 1}
          </p>
        </DialogHeader>

        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
              <p className="text-gray-600 mt-3">جاري التحميل...</p>
            </div>
          ) : versions.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="w-16 h-16 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">لا يوجد سجل إصدارات</p>
            </div>
          ) : (
            <div className="space-y-3">
              {versions.map((version, index) => (
                <Card key={version.id} className={`border-2 ${index === 0 ? 'border-blue-400 bg-blue-50' : 'border-gray-200'}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                          <FileText className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-lg">
                              الإصدار {version.version_number}
                            </h3>
                            {index === 0 && (
                              <Badge className="bg-green-500 text-white">أحدث إصدار</Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">
                            {format(new Date(version.created_date), 'PPp', { locale: ar })}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        {version.file_url && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => downloadVersion(version)}
                          >
                            <Download className="w-4 h-4 ml-2" />
                            تحميل
                          </Button>
                        )}
                      </div>
                    </div>

                    {version.changes_description && (
                      <div className="bg-white p-3 rounded-lg border border-gray-200 mb-3">
                        <p className="text-sm font-semibold text-gray-700 mb-1">
                          📝 التغييرات:
                        </p>
                        <p className="text-sm text-gray-600">
                          {version.changes_description}
                        </p>
                      </div>
                    )}

                    {version.created_by && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <User className="w-4 h-4" />
                        <span>تم بواسطة: {version.created_by}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}