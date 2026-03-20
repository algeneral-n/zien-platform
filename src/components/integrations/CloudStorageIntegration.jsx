import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HardDrive, Download, Eye, FolderOpen, FileText } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "../hooks/useLanguage";

/**
 * تكامل التخزين السحابي الموحد
 * Google Drive + Dropbox
 */
export default function CloudStorageIntegration() {
  const { t, currentLang } = useLanguage();
  const [selectedProvider, setSelectedProvider] = useState("google_drive");

  const { data: files = [], isLoading } = useQuery({
    queryKey: ['cloud_files', selectedProvider],
    queryFn: async () => {
      try {
        const response = await base44.functions.invoke('listCloudFiles', {
          provider: selectedProvider
        });
        return response.data?.files || [];
      } catch (error) {
        console.error("Cloud storage error:", error);
        return [];
      }
    },
    enabled: !!selectedProvider
  });

  const downloadFile = async (fileId, fileName) => {
    try {
      const response = await base44.functions.invoke('downloadCloudFile', {
        provider: selectedProvider,
        file_id: fileId
      });
      
      // تنزيل الملف
      const blob = new Blob([response.data]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download error:", error);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-3">
              <HardDrive className="w-6 h-6 text-cyan-600" />
              {currentLang === 'ar' ? 'التخزين السحابي الموحد' : 'Unified Cloud Storage'}
            </CardTitle>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={selectedProvider === "google_drive" ? "default" : "outline"}
                onClick={() => setSelectedProvider("google_drive")}
              >
                Google Drive
              </Button>
              <Button
                size="sm"
                variant={selectedProvider === "dropbox" ? "default" : "outline"}
                onClick={() => setSelectedProvider("dropbox")}
              >
                Dropbox
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-cyan-500 border-t-transparent"></div>
            </div>
          ) : files.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <FolderOpen className="w-16 h-16 mx-auto mb-3 opacity-20" />
              <p>{currentLang === 'ar' ? 'لا توجد ملفات' : 'No files found'}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {files.map((file, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-blue-50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="font-semibold text-gray-900">{file.name}</p>
                      <p className="text-xs text-gray-500">
                        {file.modifiedTime && new Date(file.modifiedTime).toLocaleDateString(currentLang === 'ar' ? 'ar-SA' : 'en-US')}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => window.open(file.webViewLink, '_blank')}>
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => downloadFile(file.id, file.name)}>
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}