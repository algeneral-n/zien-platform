import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FolderOpen, Upload, Download, Link as LinkIcon, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function GoogleDriveIntegration({ currentLanguage = 'ar' }) {
  const [connected, setConnected] = useState(false);

  const t = (ar, en) => currentLanguage === 'ar' ? ar : en;

  const connectGoogleDrive = () => {
    toast.info(t('قريباً: سيتم دمج Google Drive', 'Coming soon: Google Drive integration'));
  };

  return (
    <Card className="border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-900">
            <FolderOpen className="w-6 h-6 text-blue-600" />
            {t('Google Drive', 'Google Drive')}
          </div>
          {connected ? (
            <Badge className="bg-green-100 text-green-700">
              <CheckCircle className="w-3 h-3 ml-1" />
              {t('متصل', 'Connected')}
            </Badge>
          ) : (
            <Badge variant="outline">{t('غير متصل', 'Not Connected')}</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          {t(
            'قم بربط حساب Google Drive لتخزين وإدارة ملفاتك بشكل تلقائي',
            'Connect your Google Drive account to automatically store and manage your files'
          )}
        </p>

        {!connected ? (
          <Button
            onClick={connectGoogleDrive}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-600"
          >
            <LinkIcon className="w-4 h-4 ml-2" />
            {t('ربط Google Drive', 'Connect Google Drive')}
          </Button>
        ) : (
          <div className="space-y-2">
            <Button variant="outline" className="w-full">
              <Upload className="w-4 h-4 ml-2" />
              {t('رفع ملف', 'Upload File')}
            </Button>
            <Button variant="outline" className="w-full">
              <Download className="w-4 h-4 ml-2" />
              {t('تصفح الملفات', 'Browse Files')}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}