import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Building2, Upload, FileText, CheckCircle, Loader2, Download } from "lucide-react";
import { motion } from "framer-motion";

export default function RegisterCompanyDialog({ open, onOpenChange }) {
  const [step, setStep] = useState(1); // 1: Company Info, 2: Documents, 3: Letter Template
  const [loading, setLoading] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState({});
  
  const [formData, setFormData] = useState({
    company_name_ar: "",
    company_name_en: "",
    trade_license_number: "",
    tax_number: "",
    responsible_person: "",
    contact_email: "",
    contact_phone: "",
    license_file_url: "",
    owner_documents_url: "",
    official_letter_url: "",
    admin_email: "",
    notes: ""
  });

  const handleFileUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingFiles({ ...uploadingFiles, [field]: true });
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, [field]: file_url });
    } catch (error) {
      alert("فشل رفع الملف: " + error.message);
    } finally {
      setUploadingFiles({ ...uploadingFiles, [field]: false });
    }
  };

  const generateOfficialLetter = () => {
    const letterContent = `
بسم الله الرحمن الرحيم

التاريخ: ${new Date().toLocaleDateString('ar-SA')}

إلى: إدارة منصة زين ZIEN PLATFORM
الموضوع: طلب فتح حساب جديد

السادة المحترمون في منصة زين،

نحن شركة ${formData.company_name_ar} (${formData.company_name_en})
رخصة تجارية رقم: ${formData.trade_license_number}
الرقم الضريبي: ${formData.tax_number}

نتقدم بطلب فتح حساب جديد على منصتكم الكريمة لإدارة أعمالنا وفواتيرنا.

المسؤول عن الحساب: ${formData.responsible_person}
البريد الإلكتروني: ${formData.contact_email}
الهاتف: ${formData.contact_phone}

نؤكد صحة جميع المعلومات المقدمة ونلتزم بشروط وأحكام المنصة.

مع فائق الاحترام والتقدير،

التوقيع: ________________
الاسم: ________________
المنصب: ________________
ختم الشركة: [ختم]

ملاحظة: يجب أن يتم ختم هذا الخطاب بختم الشركة الرسمي وتوقيعه من المالك أو مدير الشركة.
    `;

    const blob = new Blob([letterContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `official_letter_${formData.company_name_en || 'company'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async () => {
    if (!formData.license_file_url || !formData.owner_documents_url || !formData.official_letter_url) {
      alert("يرجى رفع جميع المستندات المطلوبة");
      return;
    }

    setLoading(true);
    try {
      await base44.entities.CompanyRegistrationRequest.create({
        ...formData,
        status: "pending"
      });

      // Send notification email to admins
      await base44.integrations.Core.SendEmail({
        to: "admin@zien.ae",
        subject: "طلب تسجيل شركة جديد - منصة زين",
        body: `تم استلام طلب تسجيل شركة جديد:\n\nاسم الشركة: ${formData.company_name_ar}\nرقم الرخصة: ${formData.trade_license_number}\nالمسؤول: ${formData.responsible_person}\n\nيرجى مراجعة الطلب من لوحة التحكم.`
      });

      alert("✅ تم إرسال طلبك بنجاح! سيتم مراجعته خلال 24-48 ساعة.");
      onOpenChange(false);
      resetForm();
    } catch (error) {
      alert("فشل إرسال الطلب: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      company_name_ar: "",
      company_name_en: "",
      trade_license_number: "",
      tax_number: "",
      responsible_person: "",
      contact_email: "",
      contact_phone: "",
      license_file_url: "",
      owner_documents_url: "",
      official_letter_url: "",
      admin_email: "",
      notes: ""
    });
    setStep(1);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2 text-[#03045E]">
            <Building2 className="w-7 h-7 text-[#00B4D8]" />
            تسجيل شركة جديدة
          </DialogTitle>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-6">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= s ? 'bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                {step > s ? <CheckCircle className="w-6 h-6" /> : s}
              </div>
              {s < 3 && <div className={`w-20 h-1 mx-2 ${step > s ? 'bg-[#00B4D8]' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        {/* Step 1: Company Info */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>اسم الشركة (عربي) *</Label>
                <Input
                  value={formData.company_name_ar}
                  onChange={(e) => setFormData({ ...formData, company_name_ar: e.target.value })}
                  required
                  className="mt-1 border-[#00B4D8]/30"
                />
              </div>
              <div>
                <Label>Company Name (English) *</Label>
                <Input
                  value={formData.company_name_en}
                  onChange={(e) => setFormData({ ...formData, company_name_en: e.target.value })}
                  required
                  className="mt-1 border-[#00B4D8]/30"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>رقم الرخصة التجارية *</Label>
                <Input
                  value={formData.trade_license_number}
                  onChange={(e) => setFormData({ ...formData, trade_license_number: e.target.value })}
                  required
                  className="mt-1 border-[#00B4D8]/30"
                />
              </div>
              <div>
                <Label>الرقم الضريبي</Label>
                <Input
                  value={formData.tax_number}
                  onChange={(e) => setFormData({ ...formData, tax_number: e.target.value })}
                  className="mt-1 border-[#00B4D8]/30"
                />
              </div>
            </div>

            <div>
              <Label>الشخص المسؤول *</Label>
              <Input
                value={formData.responsible_person}
                onChange={(e) => setFormData({ ...formData, responsible_person: e.target.value })}
                required
                className="mt-1 border-[#00B4D8]/30"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>بريد التواصل *</Label>
                <Input
                  type="email"
                  value={formData.contact_email}
                  onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                  required
                  className="mt-1 border-[#00B4D8]/30"
                  dir="ltr"
                />
              </div>
              <div>
                <Label>رقم الهاتف</Label>
                <Input
                  value={formData.contact_phone}
                  onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                  className="mt-1 border-[#00B4D8]/30"
                  dir="ltr"
                />
              </div>
            </div>

            <div>
              <Label>بريد مدير الشركة (للدخول)</Label>
              <Input
                type="email"
                value={formData.admin_email}
                onChange={(e) => setFormData({ ...formData, admin_email: e.target.value })}
                className="mt-1 border-[#00B4D8]/30"
                placeholder="سيتم إرسال بيانات الدخول لهذا البريد"
                dir="ltr"
              />
            </div>

            <Button
              onClick={() => setStep(2)}
              className="w-full bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white"
            >
              التالي
            </Button>
          </motion.div>
        )}

        {/* Step 2: Documents */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="space-y-4">
              {/* License File */}
              <div className="p-4 border-2 border-dashed border-[#00B4D8]/30 rounded-xl">
                <Label className="flex items-center gap-2 mb-2">
                  <FileText className="w-5 h-5 text-[#0077B6]" />
                  الرخصة التجارية *
                </Label>
                <input
                  type="file"
                  onChange={(e) => handleFileUpload(e, 'license_file_url')}
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  id="license-upload"
                />
                <label htmlFor="license-upload">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={uploadingFiles.license_file_url}
                    className="w-full border-[#00B4D8]/30"
                    onClick={() => document.getElementById('license-upload').click()}
                  >
                    {uploadingFiles.license_file_url ? (
                      <>
                        <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                        جاري الرفع...
                      </>
                    ) : formData.license_file_url ? (
                      <>
                        <CheckCircle className="w-4 h-4 ml-2 text-green-600" />
                        تم الرفع
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 ml-2" />
                        رفع الرخصة
                      </>
                    )}
                  </Button>
                </label>
              </div>

              {/* Owner Documents */}
              <div className="p-4 border-2 border-dashed border-[#00B4D8]/30 rounded-xl">
                <Label className="flex items-center gap-2 mb-2">
                  <FileText className="w-5 h-5 text-[#0077B6]" />
                  الأوراق الشخصية للمالك *
                </Label>
                <input
                  type="file"
                  onChange={(e) => handleFileUpload(e, 'owner_documents_url')}
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  id="owner-docs-upload"
                />
                <label htmlFor="owner-docs-upload">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={uploadingFiles.owner_documents_url}
                    className="w-full border-[#00B4D8]/30"
                    onClick={() => document.getElementById('owner-docs-upload').click()}
                  >
                    {uploadingFiles.owner_documents_url ? (
                      <>
                        <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                        جاري الرفع...
                      </>
                    ) : formData.owner_documents_url ? (
                      <>
                        <CheckCircle className="w-4 h-4 ml-2 text-green-600" />
                        تم الرفع
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 ml-2" />
                        رفع الأوراق
                      </>
                    )}
                  </Button>
                </label>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                className="flex-1 border-[#00B4D8]/30"
              >
                السابق
              </Button>
              <Button
                onClick={() => setStep(3)}
                className="flex-1 bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white"
              >
                التالي
              </Button>
            </div>
          </motion.div>
        )}

        {/* Step 3: Official Letter */}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="bg-gradient-to-r from-[#00B4D8]/10 to-[#0077B6]/10 p-4 rounded-xl border border-[#00B4D8]/30">
              <h4 className="font-bold text-[#03045E] mb-2">الخطاب الرسمي</h4>
              <p className="text-sm text-gray-700 mb-3">
                قم بتحميل نموذج الخطاب الرسمي، وطباعته، وختمه بختم الشركة، وتوقيعه من المالك أو مدير الشركة، ثم رفعه هنا.
              </p>
              <Button
                onClick={generateOfficialLetter}
                variant="outline"
                className="w-full border-[#00B4D8]/30 mb-3"
              >
                <Download className="w-4 h-4 ml-2" />
                تحميل نموذج الخطاب
              </Button>
            </div>

            <div className="p-4 border-2 border-dashed border-[#00B4D8]/30 rounded-xl">
              <Label className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-[#0077B6]" />
                الخطاب الرسمي المختوم والموقع *
              </Label>
              <input
                type="file"
                onChange={(e) => handleFileUpload(e, 'official_letter_url')}
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
                id="letter-upload"
              />
              <label htmlFor="letter-upload">
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploadingFiles.official_letter_url}
                  className="w-full border-[#00B4D8]/30"
                  onClick={() => document.getElementById('letter-upload').click()}
                >
                  {uploadingFiles.official_letter_url ? (
                    <>
                      <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                      جاري الرفع...
                    </>
                  ) : formData.official_letter_url ? (
                    <>
                      <CheckCircle className="w-4 h-4 ml-2 text-green-600" />
                      تم الرفع
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 ml-2" />
                      رفع الخطاب
                    </>
                  )}
                </Button>
              </label>
            </div>

            <div>
              <Label>ملاحظات إضافية</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="mt-1 border-[#00B4D8]/30"
                rows={3}
              />
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setStep(2)}
                className="flex-1 border-[#00B4D8]/30"
              >
                السابق
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={loading || !formData.license_file_url || !formData.owner_documents_url || !formData.official_letter_url}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    جاري الإرسال...
                  </>
                ) : (
                  'إرسال الطلب'
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </DialogContent>
    </Dialog>
  );
}