import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileSignature, Download, RefreshCw, CheckCircle, Clock, XCircle } from "lucide-react";
import { toast } from "sonner";

export default function SignatureStatus({ contractId }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (contractId) {
      loadSignatureRequests();
    }
  }, [contractId]);

  const loadSignatureRequests = async () => {
    if (!contractId) return;
    
    try {
      const data = await base44.entities.SignatureRequest.filter({ 
        contract_id: contractId 
      }, '-created_date');
      setRequests(data);
    } catch (error) {
      console.error('Error loading signature requests:', error);
    }
  };

  const refreshStatus = async (request) => {
    if (!request.envelope_id) return;

    setLoading(true);
    try {
      const response = await base44.functions.invoke('docuSignSignature', {
        action: 'get_status',
        envelope_id: request.envelope_id
      });

      if (response.data.success) {
        await base44.entities.SignatureRequest.update(request.id, {
          status: response.data.status.toLowerCase()
        });
        toast.success("تم تحديث الحالة");
        loadSignatureRequests();
      }
    } catch (error) {
      toast.error("فشل تحديث الحالة");
    } finally {
      setLoading(false);
    }
  };

  const downloadSigned = async (request) => {
    try {
      const response = await base44.functions.invoke('docuSignSignature', {
        action: 'download_signed',
        envelope_id: request.envelope_id
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${request.document_name}-signed.pdf`;
      a.click();
      
      toast.success("تم تحميل المستند الموقع");
    } catch (error) {
      toast.error("فشل تحميل المستند");
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'declined': return <XCircle className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4 text-yellow-600" />;
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      draft: "bg-gray-100 text-gray-700",
      sent: "bg-blue-100 text-blue-700",
      in_progress: "bg-yellow-100 text-yellow-700",
      completed: "bg-green-100 text-green-700",
      declined: "bg-red-100 text-red-700",
      expired: "bg-orange-100 text-orange-700"
    };

    const labels = {
      draft: "مسودة",
      sent: "تم الإرسال",
      in_progress: "قيد التوقيع",
      completed: "مكتمل",
      declined: "مرفوض",
      expired: "منتهي الصلاحية"
    };

    return (
      <Badge className={styles[status] || styles.draft}>
        {labels[status] || status}
      </Badge>
    );
  };

  if (requests.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileSignature className="w-5 h-5 text-blue-600" />
          طلبات التوقيع
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {requests.map((request) => (
          <div key={request.id} className="border rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getStatusIcon(request.status)}
                <span className="font-semibold">{request.document_name}</span>
              </div>
              {getStatusBadge(request.status)}
            </div>

            <div className="space-y-2">
              {request.signers?.map((signer, idx) => (
                <div key={idx} className="flex items-center justify-between text-sm bg-gray-50 p-2 rounded">
                  <div>
                    <span className="font-medium">{signer.name}</span>
                    <span className="text-gray-600 mr-2">{signer.email}</span>
                  </div>
                  {getStatusBadge(signer.status)}
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => refreshStatus(request)}
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 ml-2 ${loading ? 'animate-spin' : ''}`} />
                تحديث الحالة
              </Button>
              
              {request.status === 'completed' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => downloadSigned(request)}
                  className="text-green-600"
                >
                  <Download className="w-4 h-4 ml-2" />
                  تحميل الموقع
                </Button>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}