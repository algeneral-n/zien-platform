import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Mail, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export default function BulkActions({ selectedRequests, onComplete }) {
  const [processing, setProcessing] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null); // 'approve' or 'reject'
  const [rejectionReason, setRejectionReason] = useState("");

  const handleBulkApprove = async () => {
    setProcessing(true);
    let successCount = 0;
    let failCount = 0;

    try {
      for (const request of selectedRequests) {
        try {
          // Create company
          const newCompany = await base44.entities.Company.create({
            name: request.company_name_ar,
            name_en: request.company_name_en,
            trade_license: request.trade_license_number,
            tax_number: request.tax_number,
            email: request.contact_email,
            phone: request.contact_phone,
            admin_email: request.admin_email || request.contact_email,
            status: "نشط",
            currency: "AED"
          });

          // Generate password
          const randomPassword = Math.random().toString(36).slice(-10) + 
                                Math.random().toString(36).slice(-8).toUpperCase() + 
                                Math.floor(Math.random() * 1000);

          // Send email
          await base44.integrations.Core.SendEmail({
            to: request.admin_email || request.contact_email,
            subject: "🎉 مرحباً بك في منصة زين - تم الموافقة",
            body: `عزيزي ${request.responsible_person},\n\n🎊 تم الموافقة على شركة "${request.company_name_ar}"!\n\n🔐 بيانات الدخول:\nالبريد: ${request.admin_email || request.contact_email}\nكلمة المرور: ${randomPassword}\n\nمع تحيات فريق زين`
          });

          // Update request
          await base44.entities.CompanyRegistrationRequest.update(request.id, {
            status: "approved",
            company_id: newCompany.id,
            reviewed_at: new Date().toISOString()
          });

          successCount++;
        } catch (error) {
          console.error(`Failed to approve ${request.id}:`, error);
          failCount++;
        }
      }

      toast.success(`✅ تمت الموافقة على ${successCount} طلب بنجاح!`);
      if (failCount > 0) {
        toast.error(`❌ فشل ${failCount} طلب`);
      }
      
      setConfirmDialog(null);
      onComplete();
    } catch (error) {
      toast.error("❌ حدث خطأ في العملية المجمعة");
    } finally {
      setProcessing(false);
    }
  };

  const handleBulkReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error("⚠️ يرجى إدخال سبب الرفض");
      return;
    }

    setProcessing(true);
    let successCount = 0;

    try {
      for (const request of selectedRequests) {
        try {
          await base44.entities.CompanyRegistrationRequest.update(request.id, {
            status: "rejected",
            rejection_reason: rejectionReason,
            reviewed_at: new Date().toISOString()
          });

          await base44.integrations.Core.SendEmail({
            to: request.contact_email,
            subject: "تحديث على طلب تسجيل شركتك",
            body: `عزيزي ${request.responsible_person},\n\nتم رفض طلب "${request.company_name_ar}".\n\nالسبب: ${rejectionReason}\n\nفريق زين`
          });

          successCount++;
        } catch (error) {
          console.error(`Failed to reject ${request.id}:`, error);
        }
      }

      toast.success(`✅ تم رفض ${successCount} طلب وإرسال الإشعارات`);
      setConfirmDialog(null);
      setRejectionReason("");
      onComplete();
    } catch (error) {
      toast.error("❌ حدث خطأ في الرفض المجمع");
    } finally {
      setProcessing(false);
    }
  };

  if (selectedRequests.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 bg-white border-2 border-[#00B4D8] rounded-2xl shadow-2xl p-4">
        <div className="flex items-center gap-4">
          <Badge className="bg-[#00B4D8] text-white px-4 py-2">
            {selectedRequests.length} محدد
          </Badge>
          
          <Button
            onClick={() => setConfirmDialog('approve')}
            disabled={processing}
            className="bg-gradient-to-r from-green-500 to-emerald-600 text-white"
          >
            <CheckCircle className="w-4 h-4 ml-2" />
            موافقة مجمعة
          </Button>

          <Button
            onClick={() => setConfirmDialog('reject')}
            disabled={processing}
            variant="outline"
            className="border-red-300 text-red-600 hover:bg-red-50"
          >
            <XCircle className="w-4 h-4 ml-2" />
            رفض مجمع
          </Button>
        </div>
      </div>

      {/* Approve Dialog */}
      <Dialog open={confirmDialog === 'approve'} onOpenChange={() => setConfirmDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-green-900 flex items-center gap-2">
              <CheckCircle className="w-6 h-6" />
              موافقة مجمعة
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <p>هل تريد الموافقة على {selectedRequests.length} طلب؟</p>
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <p className="text-sm text-green-900 font-semibold">سيتم:</p>
              <ul className="text-sm text-green-800 list-disc list-inside mt-2">
                <li>إنشاء {selectedRequests.length} شركة</li>
                <li>توليد كلمات مرور آمنة</li>
                <li>إرسال {selectedRequests.length} بريد إلكتروني</li>
              </ul>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setConfirmDialog(null)}
                className="flex-1"
                disabled={processing}
              >
                إلغاء
              </Button>
              <Button
                onClick={handleBulkApprove}
                disabled={processing}
                className="flex-1 bg-green-600 text-white"
              >
                {processing ? (
                  <>
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    جاري المعالجة...
                  </>
                ) : (
                  "تأكيد"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={confirmDialog === 'reject'} onOpenChange={() => {
        setConfirmDialog(null);
        setRejectionReason("");
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-red-900 flex items-center gap-2">
              <XCircle className="w-6 h-6" />
              رفض مجمع
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <p>سبب رفض {selectedRequests.length} طلب:</p>
            <Textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="اذكر السبب..."
              rows={4}
            />
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setConfirmDialog(null);
                  setRejectionReason("");
                }}
                className="flex-1"
                disabled={processing}
              >
                إلغاء
              </Button>
              <Button
                onClick={handleBulkReject}
                disabled={processing || !rejectionReason.trim()}
                className="flex-1 bg-red-600 text-white"
              >
                {processing ? (
                  <>
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    جاري الرفض...
                  </>
                ) : (
                  "تأكيد الرفض"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}