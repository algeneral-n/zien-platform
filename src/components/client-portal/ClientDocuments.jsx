import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, Download, Trash2, CheckCircle, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function ClientDocuments({ clientEmail, companyId }) {
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    document_name: "",
    document_type: "other",
    description: "",
    file: null
  });

  const queryClient = useQueryClient();

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['client-documents', clientEmail],
    queryFn: () => base44.entities.ClientDocument.filter({ client_email: clientEmail }, '-created_date'),
    enabled: !!clientEmail,
    initialData: []
  });

  const uploadMutation = useMutation({
    mutationFn: async (data) => {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: data.file });
      
      return base44.entities.ClientDocument.create({
        client_email: clientEmail,
        company_id: companyId,
        document_name: data.document_name,
        document_url: file_url,
        document_type: data.document_type,
        description: data.description,
        uploaded_by: clientEmail,
        file_size: data.file.size
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['client-documents'] });
      setUploadDialogOpen(false);
      setFormData({
        document_name: "",
        document_type: "other",
        description: "",
        file: null
      });
      toast.success('تم رفع المستند بنجاح');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.ClientDocument.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['client-documents'] });
      toast.success('تم حذف المستند');
    }
  });

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!formData.file) {
      toast.error('الرجاء اختيار ملف');
      return;
    }

    setUploading(true);
    try {
      await uploadMutation.mutateAsync(formData);
    } catch (error) {
      toast.error('فشل رفع المستند');
    } finally {
      setUploading(false);
    }
  };

  const getDocumentTypeLabel = (type) => {
    const types = {
      contract: "عقد",
      invoice: "فاتورة",
      identity: "هوية",
      license: "رخصة",
      other: "أخرى"
    };
    return types[type] || type;
  };

  if (isLoading) {
    return <div className="text-center py-20">جاري التحميل...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">المستندات</h2>
        <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-600 to-cyan-600">
              <Upload className="w-4 h-4 ml-2" />
              رفع مستند
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>رفع مستند جديد</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <Label>اسم المستند *</Label>
                <Input
                  value={formData.document_name}
                  onChange={(e) => setFormData({ ...formData, document_name: e.target.value })}
                  required
                  className="mt-1"
                  placeholder="مثال: عقد الشراكة"
                />
              </div>

              <div>
                <Label>نوع المستند</Label>
                <Select
                  value={formData.document_type}
                  onValueChange={(value) => setFormData({ ...formData, document_type: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="contract">عقد</SelectItem>
                    <SelectItem value="invoice">فاتورة</SelectItem>
                    <SelectItem value="identity">هوية</SelectItem>
                    <SelectItem value="license">رخصة</SelectItem>
                    <SelectItem value="other">أخرى</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>الوصف</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="mt-1"
                  rows={3}
                  placeholder="وصف المستند..."
                />
              </div>

              <div>
                <Label>الملف *</Label>
                <Input
                  type="file"
                  onChange={(e) => setFormData({ ...formData, file: e.target.files[0] })}
                  required
                  className="mt-1"
                />
              </div>

              <Button
                type="submit"
                disabled={uploading}
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600"
              >
                {uploading ? 'جاري الرفع...' : 'رفع المستند'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {documents.length === 0 ? (
        <Card>
          <CardContent className="py-20 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">لا توجد مستندات حالياً</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {documents.map((doc, index) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="hover:shadow-xl transition-all">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <FileText className="w-10 h-10 text-blue-600" />
                    {doc.is_verified ? (
                      <Badge className="bg-green-100 text-green-700">
                        <CheckCircle className="w-3 h-3 ml-1" />
                        تم التحقق
                      </Badge>
                    ) : (
                      <Badge variant="outline">
                        <Clock className="w-3 h-3 ml-1" />
                        قيد المراجعة
                      </Badge>
                    )}
                  </div>

                  <h3 className="font-bold text-lg mb-2">{doc.document_name}</h3>
                  <Badge className="mb-3">{getDocumentTypeLabel(doc.document_type)}</Badge>

                  {doc.description && (
                    <p className="text-sm text-gray-600 mb-4">{doc.description}</p>
                  )}

                  <div className="text-xs text-gray-500 mb-4">
                    <p>الحجم: {(doc.file_size / 1024).toFixed(2)} KB</p>
                    <p>رفع بتاريخ: {new Date(doc.created_date).toLocaleDateString('ar-SA')}</p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(doc.document_url, '_blank')}
                      className="flex-1"
                    >
                      <Download className="w-4 h-4 ml-2" />
                      تحميل
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (confirm('هل أنت متأكد من حذف هذا المستند؟')) {
                          deleteMutation.mutate(doc.id);
                        }
                      }}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}