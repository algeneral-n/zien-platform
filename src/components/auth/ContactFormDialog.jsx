import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Phone, Mail, User, MessageSquare, Loader2, CheckCircle } from "lucide-react";

export default function ContactFormDialog({ open, onOpenChange }) {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await base44.integrations.Core.SendEmail({
        to: "support@zien.ae",
        subject: `رسالة تواصل: ${formData.subject}`,
        body: `اسم المرسل: ${formData.name}\nالبريد: ${formData.email}\nالهاتف: ${formData.phone}\n\nالموضوع: ${formData.subject}\n\nالرسالة:\n${formData.message}`
      });

      // Send confirmation to sender
      await base44.integrations.Core.SendEmail({
        to: formData.email,
        subject: "تم استلام رسالتك - منصة زين",
        body: `عزيزي ${formData.name},\n\nشكراً لتواصلك معنا. تم استلام رسالتك وسنقوم بالرد عليك في أقرب وقت ممكن.\n\nمع تحيات فريق منصة زين`
      });

      setSent(true);
    } catch (error) {
      alert("فشل إرسال الرسالة: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
    setSent(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl text-[#03045E] flex items-center gap-2">
            <Phone className="w-6 h-6 text-[#00B4D8]" />
            تواصل معنا
          </DialogTitle>
        </DialogHeader>

        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[#0077B6]" />
                  الاسم الكامل
                </Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="mt-1 border-[#00B4D8]/30"
                />
              </div>
              <div>
                <Label className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#0077B6]" />
                  البريد الإلكتروني
                </Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="mt-1 border-[#00B4D8]/30"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#0077B6]" />
                  رقم الهاتف
                </Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="mt-1 border-[#00B4D8]/30"
                  dir="ltr"
                />
              </div>
              <div>
                <Label className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#0077B6]" />
                  الموضوع
                </Label>
                <Input
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  required
                  className="mt-1 border-[#00B4D8]/30"
                />
              </div>
            </div>

            <div>
              <Label>الرسالة</Label>
              <Textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                required
                className="mt-1 border-[#00B4D8]/30"
                rows={5}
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
                  'إرسال'
                )}
              </Button>
            </div>
          </form>
        ) : (
          <div className="text-center py-8">
            <CheckCircle className="w-20 h-20 text-green-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-green-900 mb-2">شكراً لتواصلك!</h3>
            <p className="text-gray-600 mb-6">
              تم استلام رسالتك بنجاح. سنقوم بالرد عليك في أقرب وقت ممكن.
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