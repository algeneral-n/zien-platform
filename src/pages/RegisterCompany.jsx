import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Building2, Mail, Phone, FileText, Upload, Loader2, 
  CheckCircle2, User, Globe, MapPin, Shield 
} from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "../utils";
import LanguageSwitcher from "../components/shared/LanguageSwitcher";
import { useLanguage } from "../components/hooks/useLanguage";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function RegisterCompany() {
  const { t, isRTL: isRtl } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState({});

  

  const [formData, setFormData] = useState({
    company_name_ar: "",
    company_name_en: "",
    license_number: "",
    nationality: "",
    city: "",
    company_email: "",
    company_phone: "",
    manager_name: "",
    manager_phone: "",
    manager_email: "",
    license_image_url: "",
    owner_id_url: "",
    manager_id_url: "",
    registration_request_url: ""
  });

  const uaeEmirates = [
    "أبوظبي / Abu Dhabi",
    "دبي / Dubai",
    "الشارقة / Sharjah",
    "عجمان / Ajman",
    "أم القيوين / Umm Al Quwain",
    "رأس الخيمة / Ras Al Khaimah",
    "الفجيرة / Fujairah"
  ];

  const countries = [
    "الإمارات العربية المتحدة / UAE",
    "المملكة العربية السعودية / Saudi Arabia",
    "الكويت / Kuwait",
    "قطر / Qatar",
    "البحرين / Bahrain",
    "عمان / Oman",
    "مصر / Egypt",
    "الأردن / Jordan",
    "لبنان / Lebanon"
  ];

  const handleFileUpload = async (fieldName, file) => {
    if (!file) return;

    setUploadingFiles(prev => ({ ...prev, [fieldName]: true }));
    
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData(prev => ({ ...prev, [fieldName]: file_url }));
    } catch (error) {
      setError(`فشل رفع الملف: ${error.message}`);
    } finally {
      setUploadingFiles(prev => ({ ...prev, [fieldName]: false }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validation
    if (!formData.license_image_url) {
      setError(lang === 'ar' ? 'يجب رفع صورة الرخصة التجارية' : 'License image is required');
      setLoading(false);
      return;
    }

    if (!formData.owner_id_url) {
      setError(lang === 'ar' ? 'يجب رفع هوية الملاك' : 'Owner ID is required');
      setLoading(false);
      return;
    }

    if (!formData.registration_request_url) {
      setError(lang === 'ar' ? 'يجب رفع طلب التسجيل الموقع والمختوم' : 'Registration request is required');
      setLoading(false);
      return;
    }

    try {
      // Create company registration request with proper mapping
      const request = await base44.entities.CompanyRegistrationRequest.create({
        company_name_ar: formData.company_name_ar,
        company_name_en: formData.company_name_en,
        trade_license_number: formData.license_number,
        tax_number: "",
        responsible_person: formData.manager_name,
        contact_email: formData.company_email,
        contact_phone: formData.company_phone,
        admin_email: formData.manager_email,
        city: formData.city,
        country: formData.nationality,
        license_file_url: formData.license_image_url,
        owner_documents_url: formData.owner_id_url,
        official_letter_url: formData.registration_request_url,
        status: "pending"
      });

      // Log the registration attempt
      await base44.entities.RARELog.create({
        log_type: "company_analysis",
        severity: "info",
        title: "طلب تسجيل شركة جديد",
        description: `طلب تسجيل جديد من شركة: ${formData.company_name_ar}`,
        affected_entity: request.id,
        affected_entity_name: formData.company_name_ar,
        data: JSON.stringify({
          company_name: formData.company_name_ar,
          company_name_en: formData.company_name_en,
          email: formData.company_email,
          manager: formData.manager_name
        })
      });

      setSuccess(true);

    } catch (err) {
      setError(lang === 'ar' ? 'حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى.' : 'Error submitting request. Please try again.');
      console.error("Registration error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-cyan-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-center max-w-md"
        >
          <Card className="bg-white/95 backdrop-blur-xl border-2 border-green-500/30 shadow-2xl p-8">
            <CheckCircle2 className="w-20 h-20 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {lang === 'ar' ? 'تم إرسال طلب التسجيل بنجاح! 🎉' : 'Registration request submitted successfully! 🎉'}
            </h2>
            <p className="text-gray-600 mb-4">
              {lang === 'ar' 
                ? 'سيتم مراجعة طلبكم من قبل فريقنا والتواصل معكم خلال 24-48 ساعة'
                : 'Your request will be reviewed by our team within 24-48 hours'}
            </p>
            <Button
              onClick={() => window.location.href = createPageUrl("Login")}
              className="bg-gradient-to-r from-[#00B4D8] to-[#0077B6]"
            >
              {lang === 'ar' ? 'العودة لتسجيل الدخول' : 'Back to Login'}
            </Button>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-cyan-50 flex items-center justify-center p-4 relative overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Language Switcher */}
      <div className="fixed top-4 left-4 z-50">
        <LanguageSwitcher />
      </div>

      {/* Background Effects */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(0,119,182,0.2) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,119,182,0.2) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px'
        }}></div>
      </div>
      
      <div className="fixed top-20 right-20 w-96 h-96 bg-[#00B4D8]/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="fixed bottom-20 left-20 w-96 h-96 bg-[#0077B6]/10 rounded-full blur-3xl pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-3xl relative z-10 my-8"
      >
        {/* Logo Section */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-2xl shadow-[#00B4D8]/50">
            <Building2 className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#00B4D8] to-[#0077B6] bg-clip-text text-transparent">
            {t('registerNewCompany', 'Register New Company')}
          </h1>
          <p className="text-gray-600 mt-2">
            {t('joinZienPlatform', 'Join ZIEN Platform')}
          </p>
        </div>

        <Card className="bg-white/95 backdrop-blur-xl border-2 border-[#00B4D8]/30 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-2xl text-center text-[#03045E]">
              {t('companyInformation', 'Company Information')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-3 text-sm">
                  {error}
                </div>
              )}

              {/* Company Names */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-700">
                    {t('companyNameAr')}
                  </Label>
                  <Input
                    value={formData.company_name_ar}
                    onChange={(e) => setFormData({ ...formData, company_name_ar: e.target.value })}
                    placeholder={t('companyNameArPlaceholder', 'Example Company LLC')}
                    className="border-[#00B4D8]/30 focus:border-[#00B4D8]"
                    required
                  />
                </div>
                <div>
                  <Label className="text-gray-700">
                    {t('companyNameEn')}
                  </Label>
                  <Input
                    value={formData.company_name_en}
                    onChange={(e) => setFormData({ ...formData, company_name_en: e.target.value })}
                    placeholder="Example Company LLC"
                    className="border-[#00B4D8]/30 focus:border-[#00B4D8]"
                    required
                  />
                </div>
              </div>

              {/* License and Nationality */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-700">
                    {t('tradeLicense')}
                  </Label>
                  <div className="relative">
                    <FileText className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      value={formData.license_number}
                      onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                      placeholder="123456"
                      className="pr-10 border-[#00B4D8]/30 focus:border-[#00B4D8]"
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-gray-700">
                    {t('companyNationality', 'Company Nationality')}
                  </Label>
                  <Select value={formData.nationality} onValueChange={(value) => setFormData({ ...formData, nationality: value })}>
                    <SelectTrigger className="border-[#00B4D8]/30 focus:border-[#00B4D8]">
                      <SelectValue placeholder={lang === 'ar' ? 'اختر الجنسية' : 'Select Nationality'} />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map((country) => (
                        <SelectItem key={country} value={country}>{country}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* City */}
              <div>
                <Label className="text-gray-700">
                  {t('emirateCity', 'Emirate / City')}
                </Label>
                <Select value={formData.city} onValueChange={(value) => setFormData({ ...formData, city: value })}>
                  <SelectTrigger className="border-[#00B4D8]/30 focus:border-[#00B4D8]">
                    <SelectValue placeholder={lang === 'ar' ? 'اختر الإمارة' : 'Select Emirate'} />
                  </SelectTrigger>
                  <SelectContent>
                    {uaeEmirates.map((emirate) => (
                      <SelectItem key={emirate} value={emirate}>{emirate}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Company Contact */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-700">
                    {t('companyEmail')}
                  </Label>
                  <div className="relative">
                    <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="email"
                      value={formData.company_email}
                      onChange={(e) => setFormData({ ...formData, company_email: e.target.value })}
                      placeholder="info@company.com"
                      className="pr-10 border-[#00B4D8]/30 focus:border-[#00B4D8]"
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-gray-700">
                    {t('companyPhone')}
                  </Label>
                  <div className="relative">
                    <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="tel"
                      value={formData.company_phone}
                      onChange={(e) => setFormData({ ...formData, company_phone: e.target.value })}
                      placeholder="+971 50 123 4567"
                      className="pr-10 border-[#00B4D8]/30 focus:border-[#00B4D8]"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Manager Information */}
              <div className="pt-4 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-[#03045E] mb-4">
                  {t('managerInformation', 'Manager Information')}
                </h3>
                
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-gray-700">
                      {t('managerName', 'Manager Name')}
                    </Label>
                    <div className="relative">
                      <User className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        value={formData.manager_name}
                        onChange={(e) => setFormData({ ...formData, manager_name: e.target.value })}
                        placeholder={lang === 'ar' ? 'أحمد محمد' : 'Ahmed Mohamed'}
                        className="pr-10 border-[#00B4D8]/30 focus:border-[#00B4D8]"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-700">
                      {t('managerPhone', 'Manager Phone')}
                    </Label>
                    <div className="relative">
                      <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        type="tel"
                        value={formData.manager_phone}
                        onChange={(e) => setFormData({ ...formData, manager_phone: e.target.value })}
                        placeholder="+971 50 123 4567"
                        className="pr-10 border-[#00B4D8]/30 focus:border-[#00B4D8]"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-700">
                      {t('managerEmail')}
                    </Label>
                    <div className="relative">
                      <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        type="email"
                        value={formData.manager_email}
                        onChange={(e) => setFormData({ ...formData, manager_email: e.target.value })}
                        placeholder="manager@company.com"
                        className="pr-10 border-[#00B4D8]/30 focus:border-[#00B4D8]"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* File Uploads */}
              <div className="pt-4 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-[#03045E] mb-4">
                  {t('requiredDocuments', 'Required Documents')}
                </h3>
                
                <div className="space-y-4">
                  {/* License Image */}
                  <div>
                    <Label className="text-gray-700 flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      {t('tradeLicenseImage', 'Trade License Image')} *
                    </Label>
                    <div className="mt-2">
                      <label className="flex items-center gap-2 p-3 border-2 border-dashed border-[#00B4D8]/30 rounded-xl hover:border-[#00B4D8] cursor-pointer transition-all">
                        <Upload className="w-5 h-5 text-[#0077B6]" />
                        <span className="text-sm text-gray-600">
                          {formData.license_image_url 
                            ? (lang === 'ar' ? '✓ تم الرفع' : '✓ Uploaded')
                            : (lang === 'ar' ? 'اضغط لرفع الملف' : 'Click to upload')}
                        </span>
                        {uploadingFiles.license_image_url && <Loader2 className="w-4 h-4 animate-spin" />}
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileUpload('license_image_url', e.target.files[0])}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Owner ID */}
                  <div>
                    <Label className="text-gray-700 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      {t('ownerId', 'Owner ID')} *
                    </Label>
                    <div className="mt-2">
                      <label className="flex items-center gap-2 p-3 border-2 border-dashed border-[#00B4D8]/30 rounded-xl hover:border-[#00B4D8] cursor-pointer transition-all">
                        <Upload className="w-5 h-5 text-[#0077B6]" />
                        <span className="text-sm text-gray-600">
                          {formData.owner_id_url 
                            ? (lang === 'ar' ? '✓ تم الرفع' : '✓ Uploaded')
                            : (lang === 'ar' ? 'اضغط لرفع الملف' : 'Click to upload')}
                        </span>
                        {uploadingFiles.owner_id_url && <Loader2 className="w-4 h-4 animate-spin" />}
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileUpload('owner_id_url', e.target.files[0])}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Manager ID (Optional) */}
                  <div>
                    <Label className="text-gray-700 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      {t('managerIdOptional', 'Manager ID (Optional - if not owner)')}
                    </Label>
                    <div className="mt-2">
                      <label className="flex items-center gap-2 p-3 border-2 border-dashed border-gray-300 rounded-xl hover:border-[#00B4D8] cursor-pointer transition-all">
                        <Upload className="w-5 h-5 text-gray-500" />
                        <span className="text-sm text-gray-600">
                          {formData.manager_id_url 
                            ? (lang === 'ar' ? '✓ تم الرفع' : '✓ Uploaded')
                            : (lang === 'ar' ? 'اضغط لرفع الملف (اختياري)' : 'Click to upload (optional)')}
                        </span>
                        {uploadingFiles.manager_id_url && <Loader2 className="w-4 h-4 animate-spin" />}
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileUpload('manager_id_url', e.target.files[0])}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Registration Request */}
                  <div>
                    <Label className="text-gray-700 flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      {t('signedRegistrationRequest', 'Signed & Stamped Registration Request')} *
                    </Label>
                    <div className="mt-2 bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-2">
                      <p className="text-xs text-yellow-800">
                        {t('requestWarning', '⚠️ Must be signed and stamped by the company and its management')}
                      </p>
                    </div>
                    <div className="mt-2">
                      <label className="flex items-center gap-2 p-3 border-2 border-dashed border-[#00B4D8]/30 rounded-xl hover:border-[#00B4D8] cursor-pointer transition-all">
                        <Upload className="w-5 h-5 text-[#0077B6]" />
                        <span className="text-sm text-gray-600">
                          {formData.registration_request_url 
                            ? (lang === 'ar' ? '✓ تم الرفع' : '✓ Uploaded')
                            : (lang === 'ar' ? 'اضغط لرفع الملف' : 'Click to upload')}
                        </span>
                        {uploadingFiles.registration_request_url && <Loader2 className="w-4 h-4 animate-spin" />}
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileUpload('registration_request_url', e.target.files[0])}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading || Object.values(uploadingFiles).some(v => v)}
                className="w-full bg-gradient-to-r from-[#00B4D8] to-[#0077B6] hover:from-[#0077B6] hover:to-[#03045E] text-white shadow-lg shadow-[#00B4D8]/50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                    {t('submitting', 'Submitting...')}
                  </>
                ) : (
                  <>
                    <Building2 className="w-5 h-5 ml-2" />
                    {t('submitRegistration', 'Submit Registration')}
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-200 text-center space-y-3">
              <p className="text-sm text-gray-600">
                {t('tryPlatformFirst', 'Want to try the platform first?')}{" "}
                <button
                  onClick={() => window.location.href = createPageUrl("Demo")}
                  className="text-purple-600 hover:underline font-semibold"
                >
                  {t('tryDemo', 'Try Demo')}
                </button>
              </p>
              <p className="text-sm text-gray-600">
                {t('employeeInRegisteredCompany', 'Employee in registered company?')}{" "}
                <button
                  onClick={() => base44.auth.redirectToLogin()}
                  className="text-[#0077B6] hover:underline font-semibold"
                >
                  {t('login', 'Login')}
                </button>
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center text-sm text-gray-600">
          <p>© 2025 ZIEN PLATFORM - {t('allRightsReserved', 'All rights reserved')}</p>
        </div>
      </motion.div>
    </div>
  );
}