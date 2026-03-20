import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Loader2, CheckCircle } from "lucide-react";

export default function ForgotPasswordDialog({ open, onOpenChange }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Generate reset token (in production, use backend)
      const resetToken = Math.random().toString(36).substring(2, 15);
      const resetLink = `${window.location.origin}/reset-password?token=${resetToken}`;

      await base44.integrations.Core.SendEmail({
        to: email,
        subject: "إعادة تعيين كلمة المرور - منصة زين",
        body: `مرحباً،\n\nتلقينا طلباً لإعادة تعيين كلمة المرور الخاصة بك.\n\nيرجى النقر على الرابط التالي لإعادة تعيين كلمة المرور:\n${resetLink}\n\nهذا الرابط صالح لمدة 24 ساعة.\n\nإذا لم تطلب إعادة تعيين كلمة المرور، يرجى تجاهل هذه الرسالة.\n\nمع تحيات فريق منصة زين`
      });

      setSent(true);
    } catch (error) {
      alert("فشل إرسال رابط إعادة التعيين: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setEmail("");
    setSent(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-white">
        <DialogHeader>
          <DialogTitle className="text-xl text-[#03045E]">نسيت كلمة المرور؟</DialogTitle>
        </DialogHeader>

        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <p className="text-sm text-gray-600">
              أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور.
            </p>
            
            <div>
              <Label className="text-gray-700 flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#0077B6]" />
                البريد الإلكتروني
              </Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1 border-[#00B4D8]/30"
                dir="ltr"
              />
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="flex-1 border-[#00B4D8]/30"
              >
                إلغاء
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    جاري الإرسال...
                  </>
                ) : (
                  'إرسال الرابط'
                )}
              </Button>
            </div>
          </form>
        ) : (
          <div className="text-center py-6">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-green-900 mb-2">تم الإرسال بنجاح!</h3>
            <p className="text-sm text-gray-600 mb-4">
              تحقق من بريدك الإلكتروني للحصول على رابط إعادة تعيين كلمة المرور.
            </p>
            <Button
              onClick={handleClose}
              className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white"
            >
              تم
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}