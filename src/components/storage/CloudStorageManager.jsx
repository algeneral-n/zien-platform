import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Cloud, Upload, Download, Trash2, File, Folder, 
  ExternalLink, Link as LinkIcon, CheckCircle, XCircle,
  HardDrive
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export default function CloudStorageManager() {
  const [connectedServices, setConnectedServices] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const availableServices = [
    {
      id: 'googledrive',
      name: 'Google Drive',
      icon: '📁',
      color: 'from-blue-500 to-cyan-500',
      authUrl: '/api/connect/googledrive'
    },
    {
      id: 'dropbox',
      name: 'Dropbox',
      icon: '📦',
      color: 'from-blue-600 to-indigo-600',
      authUrl: '/api/connect/dropbox'
    },
    {
      id: 'onedrive',
      name: 'OneDrive',
      icon: '☁️',
      color: 'from-purple-500 to-pink-500',
      authUrl: '/api/connect/onedrive'
    }
  ];

  useEffect(() => {
    loadConnectedServices();
  }, []);

  const loadConnectedServices = async () => {
    try {
      const user = await base44.auth.me();
      
      // تحقق من الخدمات المتصلة
      const storage = await base44.entities.UserStorage.filter({ user_email: user.email });
      
      if (storage.length > 0) {
        const services = storage[0].connected_services || [];
        setConnectedServices(services);
      }
    } catch (error) {
      console.error('Error loading services:', error);
    }
  };

  const connectService = async (service) => {
    try {
      setLoading(true);
      
      // توجيه للمصادقة OAuth
      if (service.id === 'googledrive') {
        const response = await base44.functions.invoke('connectGoogleDrive');
        if (response.data?.authUrl) {
          window.open(response.data.authUrl, '_blank');
        }
      } else {
        alert(`🚧 تكامل ${service.name} قيد التطوير\n\nIntegration under development`);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Connection error:', error);
      setLoading(false);
    }
  };

  const loadFiles = async (serviceId) => {
    try {
      setLoading(true);
      setSelectedService(serviceId);
      
      const response = await base44.functions.invoke('listCloudFiles', {
        service: serviceId
      });
      
      if (response.data?.files) {
        setFiles(response.data.files);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Load files error:', error);
      setLoading(false);
    }
  };

  const downloadFile = async (fileId, fileName) => {
    try {
      setLoading(true);
      
      const response = await base44.functions.invoke('downloadCloudFile', {
        service: selectedService,
        fileId
      });
      
      if (response.data?.downloadUrl) {
        const link = document.createElement('a');
        link.href = response.data.downloadUrl;
        link.download = fileName;
        link.click();
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Download error:', error);
      setLoading(false);
    }
  };

  const uploadFile = async (file) => {
    try {
      setLoading(true);
      
      // رفع الملف أولاً
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      // ثم رفعه للخدمة السحابية
      const response = await base44.functions.invoke('uploadToCloudStorage', {
        service: selectedService,
        fileUrl: file_url,
        fileName: file.name
      });
      
      if (response.data?.success) {
        await loadFiles(selectedService);
      }
      
      setLoading(false);
      setUploadDialogOpen(false);
    } catch (error) {
      console.error('Upload error:', error);
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* الخدمات المتاحة */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {availableServices.map((service) => {
          const isConnected = connectedServices.some(s => s.id === service.id);
          
          return (
            <motion.div
              key={service.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card className="cursor-pointer" onClick={() => isConnected ? loadFiles(service.id) : connectService(service)}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${service.color} flex items-center justify-center text-2xl`}>
                        {service.icon}
                      </div>
                      <div>
                        <CardTitle className="text-base">{service.name}</CardTitle>
                        <p className="text-xs text-gray-500">
                          {isConnected ? 'متصل' : 'غير متصل'}
                        </p>
                      </div>
                    </div>
                    {isConnected ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <LinkIcon className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </CardHeader>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* الملفات */}
      {selectedService && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>الملفات</CardTitle>
              <Button onClick={() => setUploadDialogOpen(true)} size="sm">
                <Upload className="w-4 h-4 mr-2" />
                رفع ملف
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
                <p className="text-sm text-gray-500 mt-2">جاري التحميل...</p>
              </div>
            ) : files.length === 0 ? (
              <div className="text-center py-8">
                <Folder className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">لا توجد ملفات</p>
              </div>
            ) : (
              <div className="space-y-2">
                {files.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-3 flex-1">
                      <File className="w-5 h-5 text-blue-500" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{file.name}</p>
                        <p className="text-xs text-gray-500">{file.size || 'Unknown size'}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => downloadFile(file.id, file.name)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => window.open(file.webUrl, '_blank')}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* حوار رفع الملفات */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>رفع ملف</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              type="file"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  uploadFile(e.target.files[0]);
                }
              }}
              multiple={false}
            />
            <p className="text-xs text-gray-500">
              سيتم رفع الملف إلى {availableServices.find(s => s.id === selectedService)?.name}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}