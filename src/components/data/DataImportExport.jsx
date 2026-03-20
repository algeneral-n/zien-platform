import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FileUp, FileDown, Table, FileJson, FileSpreadsheet, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";

export default function DataImportExport({ companyId }) {
  const [importDialog, setImportDialog] = useState(false);
  const [exportDialog, setExportDialog] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [exportFormat, setExportFormat] = useState("csv");

  const entities = [
    { value: "Invoice", label: "الفواتير" },
    { value: "Payment", label: "المدفوعات" },
    { value: "Contract", label: "العقود" },
    { value: "Employee", label: "الموظفين" },
    { value: "CRMContact", label: "العملاء" },
    { value: "Project", label: "المشاريع" }
  ];

  const importMutation = useMutation({
    mutationFn: async ({ file, entity }) => {
      // Upload file first
      const uploadResult = await base44.integrations.Core.UploadFile({ file });
      
      // Extract data from file
      const schema = await base44.entities[entity].schema();
      const extractResult = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url: uploadResult.file_url,
        json_schema: {
          type: "object",
          properties: {
            records: {
              type: "array",
              items: schema
            }
          }
        }
      });

      if (extractResult.status === "error") {
        throw new Error(extractResult.details);
      }

      // Bulk create records
      const records = extractResult.output?.records || [];
      if (records.length > 0) {
        await base44.entities[entity].bulkCreate(
          records.map(r => ({ ...r, company_id: companyId }))
        );
      }

      return records.length;
    },
    onSuccess: (count) => {
      toast.success(`تم استيراد ${count} سجل بنجاح`);
      setImportDialog(false);
      setSelectedFile(null);
    },
    onError: (error) => {
      toast.error("فشل الاستيراد: " + error.message);
    }
  });

  const exportMutation = useMutation({
    mutationFn: async ({ entity, format }) => {
      const data = await base44.entities[entity].filter({ company_id: companyId });
      
      let content;
      let mimeType;
      let extension;

      if (format === "json") {
        content = JSON.stringify(data, null, 2);
        mimeType = "application/json";
        extension = "json";
      } else if (format === "csv") {
        // Convert to CSV
        if (data.length === 0) {
          throw new Error("لا توجد بيانات للتصدير");
        }
        
        const headers = Object.keys(data[0]).join(',');
        const rows = data.map(row => 
          Object.values(row).map(val => 
            typeof val === 'string' && val.includes(',') ? `"${val}"` : val
          ).join(',')
        );
        content = [headers, ...rows].join('\n');
        mimeType = "text/csv";
        extension = "csv";
      }

      // Download file
      const blob = new Blob([content], { type: mimeType });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${entity}_export_${Date.now()}.${extension}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

      return data.length;
    },
    onSuccess: (count) => {
      toast.success(`تم تصدير ${count} سجل`);
      setExportDialog(false);
    },
    onError: (error) => {
      toast.error("فشل التصدير: " + error.message);
    }
  });

  return (
    <Card className="bg-white border-slate-200 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileSpreadsheet className="w-6 h-6 text-[#0077B6]" />
          استيراد وتصدير البيانات
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Import */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-6 border border-blue-200"
          >
            <FileUp className="w-10 h-10 text-[#00B4D8] mb-3" />
            <h3 className="text-lg font-bold text-gray-900 mb-2">استيراد البيانات</h3>
            <p className="text-sm text-gray-600 mb-4">
              استورد البيانات من ملفات CSV، Excel، أو JSON
            </p>
            <Button
              onClick={() => setImportDialog(true)}
              className="w-full bg-[#00B4D8] hover:bg-[#0077B6]"
            >
              <FileUp className="w-4 h-4 ml-1" />
              استيراد
            </Button>
          </motion.div>

          {/* Export */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-6 border border-green-200"
          >
            <FileDown className="w-10 h-10 text-green-600 mb-3" />
            <h3 className="text-lg font-bold text-gray-900 mb-2">تصدير البيانات</h3>
            <p className="text-sm text-gray-600 mb-4">
              صدّر البيانات بصيغة CSV أو JSON
            </p>
            <Button
              onClick={() => setExportDialog(true)}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              <FileDown className="w-4 h-4 ml-1" />
              تصدير
            </Button>
          </motion.div>
        </div>

        {/* Supported Formats */}
        <div className="mt-6 bg-gray-50 rounded-lg p-4">
          <h4 className="font-bold text-sm text-gray-900 mb-3">الصيغ المدعومة:</h4>
          <div className="grid grid-cols-3 gap-3">
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <Table className="w-4 h-4 text-blue-600" />
              CSV
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <FileSpreadsheet className="w-4 h-4 text-green-600" />
              Excel
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <FileJson className="w-4 h-4 text-purple-600" />
              JSON
            </div>
          </div>
        </div>
      </CardContent>

      {/* Import Dialog */}
      <Dialog open={importDialog} onOpenChange={setImportDialog}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>استيراد البيانات</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>اختر نوع البيانات</Label>
              <Select value={selectedEntity} onValueChange={setSelectedEntity}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر النوع" />
                </SelectTrigger>
                <SelectContent>
                  {entities.map((entity) => (
                    <SelectItem key={entity.value} value={entity.value}>
                      {entity.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>اختر الملف</Label>
              <input
                type="file"
                accept=".csv,.xlsx,.xls,.json"
                onChange={(e) => setSelectedFile(e.target.files[0])}
                className="w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>

            {selectedFile && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-sm text-green-700">
                    {selectedFile.name}
                  </span>
                </div>
              </div>
            )}

            <Button
              onClick={() => {
                if (!selectedEntity || !selectedFile) {
                  toast.error("يرجى اختيار النوع والملف");
                  return;
                }
                importMutation.mutate({ file: selectedFile, entity: selectedEntity });
              }}
              disabled={importMutation.isPending || !selectedEntity || !selectedFile}
              className="w-full bg-[#00B4D8] hover:bg-[#0077B6]"
            >
              {importMutation.isPending ? 'جاري الاستيراد...' : 'استيراد الآن'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Export Dialog */}
      <Dialog open={exportDialog} onOpenChange={setExportDialog}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>تصدير البيانات</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>اختر نوع البيانات</Label>
              <Select value={selectedEntity} onValueChange={setSelectedEntity}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر النوع" />
                </SelectTrigger>
                <SelectContent>
                  {entities.map((entity) => (
                    <SelectItem key={entity.value} value={entity.value}>
                      {entity.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>صيغة التصدير</Label>
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV</SelectItem>
                  <SelectItem value="json">JSON</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={() => {
                if (!selectedEntity) {
                  toast.error("يرجى اختيار نوع البيانات");
                  return;
                }
                exportMutation.mutate({ entity: selectedEntity, format: exportFormat });
              }}
              disabled={exportMutation.isPending || !selectedEntity}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              {exportMutation.isPending ? 'جاري التصدير...' : 'تصدير الآن'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}