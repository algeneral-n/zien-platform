import React from "react";
import { FileSignature, Shield, Building2, Calendar, DollarSign, CheckCircle } from "lucide-react";

// ============= STANDARD CONTRACT =============
export function StandardContract({ data, companyData }) {
  return (
    <div className="bg-white p-10 max-w-5xl mx-auto border shadow-2xl" dir="rtl">
      {/* Header */}
      <div className="text-center border-b-2 border-blue-600 pb-6 mb-8">
        <h1 className="text-4xl font-bold text-blue-900 mb-2">عقــد اتــفــاق</h1>
        <p className="text-gray-600">Contract Agreement</p>
        <p className="text-blue-600 mt-2">#{data.contract_number}</p>
      </div>

      {/* Parties */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">أطراف العقد:</h2>
        
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-blue-50 p-6 rounded-lg border-2 border-blue-200">
            <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              الطرف الأول:
            </h3>
            <p className="text-lg font-bold">{companyData?.name}</p>
            <p className="text-sm text-gray-700 mt-2">الرخصة التجارية: {companyData?.trade_license}</p>
            <p className="text-sm text-gray-700">الرقم الضريبي: {companyData?.tax_number}</p>
            <p className="text-sm text-gray-700 mt-2">{companyData?.email}</p>
            <p className="text-sm text-gray-700">{companyData?.phone}</p>
            <p className="text-sm text-gray-700">{companyData?.address}, {companyData?.city}</p>
          </div>

          <div className="bg-gray-50 p-6 rounded-lg border-2 border-gray-300">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              الطرف الثاني:
            </h3>
            <p className="text-lg font-bold">{data.client_name}</p>
            <p className="text-sm text-gray-700 mt-2">{data.client_email}</p>
          </div>
        </div>
      </div>

      {/* Contract Details */}
      <div className="mb-8 bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-lg">
        <h2 className="text-xl font-bold text-gray-900 mb-4">تفاصيل العقد:</h2>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-600">موضوع العقد</p>
            <p className="text-lg font-bold text-gray-900">{data.title}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">قيمة العقد</p>
            <p className="text-lg font-bold text-green-600">{data.contract_value?.toLocaleString()} {data.currency}</p>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-sm text-gray-600">تاريخ البداية</p>
              <p className="font-semibold">{data.start_date}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-red-600" />
            <div>
              <p className="text-sm text-gray-600">تاريخ الانتهاء</p>
              <p className="font-semibold">{data.end_date || "غير محدد"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Terms */}
      {data.terms && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 border-b-2 border-blue-600 pb-2">
            الشروط والأحكام:
          </h2>
          <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
            {data.terms}
          </div>
        </div>
      )}

      {/* Signatures */}
      <div className="grid grid-cols-2 gap-12 mt-16 pt-8 border-t-2 border-gray-300">
        <div className="text-center">
          <div className="border-b-2 border-gray-400 pb-2 mb-2 w-48 mx-auto"></div>
          <p className="font-bold text-gray-900">{companyData?.name}</p>
          <p className="text-sm text-gray-600">الطرف الأول</p>
        </div>
        <div className="text-center">
          <div className="border-b-2 border-gray-400 pb-2 mb-2 w-48 mx-auto"></div>
          <p className="font-bold text-gray-900">{data.client_name}</p>
          <p className="text-sm text-gray-600">الطرف الثاني</p>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-gray-500 text-sm mt-12 pt-6 border-t">
        <p>تم إنشاء هذا العقد بواسطة منصة زين</p>
        <p className="mt-1">© 2024 ZIEN Platform • All Rights Reserved</p>
      </div>
    </div>
  );
}

// ============= SERVICE AGREEMENT =============
export function ServiceAgreement({ data, companyData }) {
  return (
    <div className="bg-white p-10 max-w-5xl mx-auto shadow-2xl" dir="rtl">
      {/* Modern Header */}
      <div className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white p-8 rounded-xl mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold mb-2">اتفاقية تقديم خدمات</h1>
            <p className="text-xl text-cyan-100">Service Level Agreement</p>
            <p className="text-cyan-200 mt-2">#{data.contract_number}</p>
          </div>
          {companyData?.logo_url && (
            <img src={companyData.logo_url} alt="Logo" className="h-20 bg-white p-2 rounded-lg" />
          )}
        </div>
      </div>

      {/* Parties Cards */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-xl border border-blue-200">
          <h3 className="font-bold text-blue-900 mb-3 text-lg">🏢 مقدم الخدمة:</h3>
          <p className="text-xl font-bold text-gray-900">{companyData?.name}</p>
          <div className="mt-3 space-y-1 text-sm text-gray-700">
            <p>📧 {companyData?.email}</p>
            <p>📱 {companyData?.phone}</p>
            <p>📍 {companyData?.city}, {companyData?.country}</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-gray-50 to-slate-50 p-6 rounded-xl border border-gray-300">
          <h3 className="font-bold text-gray-900 mb-3 text-lg">👤 العميل:</h3>
          <p className="text-xl font-bold text-gray-900">{data.client_name}</p>
          <div className="mt-3 space-y-1 text-sm text-gray-700">
            <p>📧 {data.client_email}</p>
          </div>
        </div>
      </div>

      {/* Contract Info */}
      <div className="bg-blue-50 p-6 rounded-xl mb-8 border-l-4 border-blue-600">
        <h2 className="text-xl font-bold text-gray-900 mb-4">📋 تفاصيل الاتفاقية:</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">نطاق الخدمة:</p>
            <p className="font-bold text-gray-900">{data.title}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">قيمة الخدمات:</p>
            <p className="font-bold text-green-600 text-lg">{data.contract_value?.toLocaleString()} {data.currency}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">تاريخ البداية:</p>
            <p className="font-semibold">{data.start_date}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">تاريخ الانتهاء:</p>
            <p className="font-semibold">{data.end_date || "مفتوح"}</p>
          </div>
        </div>
      </div>

      {/* Terms */}
      {data.terms && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FileSignature className="w-6 h-6 text-blue-600" />
            بنود الاتفاقية:
          </h2>
          <div className="bg-white border-2 border-blue-200 rounded-xl p-6 prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
            {data.terms}
          </div>
        </div>
      )}

      {data.notes && (
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-8">
          <h4 className="font-bold text-yellow-900 mb-2">📝 ملاحظات:</h4>
          <p className="text-gray-700">{data.notes}</p>
        </div>
      )}

      {/* Signatures */}
      <div className="grid grid-cols-2 gap-12 mt-16 pt-8 border-t-2 border-blue-600">
        <div className="text-center">
          <div className="h-20 mb-3"></div>
          <div className="border-t-2 border-gray-800 pt-2 w-56 mx-auto">
            <p className="font-bold text-gray-900">{companyData?.name}</p>
            <p className="text-sm text-gray-600">التوقيع والختم</p>
            <p className="text-xs text-gray-500 mt-1">الطرف الأول</p>
          </div>
        </div>
        <div className="text-center">
          <div className="h-20 mb-3"></div>
          <div className="border-t-2 border-gray-800 pt-2 w-56 mx-auto">
            <p className="font-bold text-gray-900">{data.client_name}</p>
            <p className="text-sm text-gray-600">التوقيع</p>
            <p className="text-xs text-gray-500 mt-1">الطرف الثاني</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============= NDA CONTRACT =============
export function NDAContract({ data, companyData }) {
  return (
    <div className="bg-white p-10 max-w-5xl mx-auto" dir="rtl">
      {/* Security Header */}
      <div className="bg-gradient-to-r from-purple-900 to-pink-900 text-white p-8 rounded-2xl mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center">
              <Shield className="w-10 h-10" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">اتفاقية عدم الإفشاء</h1>
              <p className="text-purple-200">Non-Disclosure Agreement (NDA)</p>
            </div>
          </div>
          <p className="text-sm text-purple-100">#{data.contract_number}</p>
        </div>
      </div>

      {/* Warning Box */}
      <div className="bg-red-50 border-2 border-red-300 rounded-xl p-6 mb-8">
        <h3 className="font-bold text-red-900 mb-2 flex items-center gap-2">
          <Shield className="w-5 h-5" />
          ⚠️ وثيقة سرية للغاية
        </h3>
        <p className="text-sm text-red-800">
          هذه الاتفاقية تحتوي على معلومات سرية وحساسة. يحظر نسخها أو توزيعها دون إذن مسبق.
        </p>
      </div>

      {/* Parties */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">بين الأطراف التالية:</h2>
        <div className="space-y-4">
          <div className="border-r-4 border-purple-600 pr-4">
            <p className="text-sm text-gray-600">الطرف المفصح (Disclosing Party):</p>
            <p className="text-xl font-bold text-purple-900">{companyData?.name}</p>
            <p className="text-sm text-gray-700 mt-1">{companyData?.email}</p>
          </div>
          <div className="border-r-4 border-pink-600 pr-4">
            <p className="text-sm text-gray-600">الطرف المستلم (Receiving Party):</p>
            <p className="text-xl font-bold text-pink-900">{data.client_name}</p>
            <p className="text-sm text-gray-700 mt-1">{data.client_email}</p>
          </div>
        </div>
      </div>

      {/* Key Terms */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <FileSignature className="w-6 h-6 text-purple-600" />
          البنود الرئيسية:
        </h2>
        <div className="space-y-4">
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <h3 className="font-bold text-purple-900 mb-2">1. تعريف المعلومات السرية</h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              تشمل المعلومات السرية جميع البيانات والمعلومات التجارية والتقنية والمالية التي يتم الكشف عنها بموجب هذه الاتفاقية.
            </p>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <h3 className="font-bold text-purple-900 mb-2">2. التزامات السرية</h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              يلتزم الطرف المستلم بالحفاظ على سرية جميع المعلومات وعدم إفشائها لأي طرف ثالث دون موافقة خطية مسبقة.
            </p>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <h3 className="font-bold text-purple-900 mb-2">3. مدة الاتفاقية</h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              تبدأ هذه الاتفاقية من {data.start_date} وتستمر حتى {data.end_date || "إشعار آخر"}.
            </p>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <h3 className="font-bold text-purple-900 mb-2">4. العقوبات</h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              أي خرق لبنود هذه الاتفاقية يعرض الطرف المخالف للمساءلة القانونية والتعويضات المالية.
            </p>
          </div>
        </div>
      </div>

      {/* Custom Terms */}
      {data.terms && (
        <div className="mb-8 bg-gray-50 p-6 rounded-xl">
          <h3 className="font-bold text-gray-900 mb-3">بنود إضافية:</h3>
          <div className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
            {data.terms}
          </div>
        </div>
      )}

      {/* Signatures */}
      <div className="grid grid-cols-2 gap-12 mt-16 pt-8 border-t-4 border-purple-900">
        <div>
          <div className="h-24 border-b-2 border-gray-400 mb-3"></div>
          <p className="font-bold text-gray-900 text-center">{companyData?.name}</p>
          <p className="text-sm text-gray-600 text-center">الطرف المفصح</p>
          <p className="text-xs text-gray-500 text-center mt-1">التوقيع والختم</p>
        </div>
        <div>
          <div className="h-24 border-b-2 border-gray-400 mb-3"></div>
          <p className="font-bold text-gray-900 text-center">{data.client_name}</p>
          <p className="text-sm text-gray-600 text-center">الطرف المستلم</p>
          <p className="text-xs text-gray-500 text-center mt-1">التوقيع</p>
        </div>
      </div>

      {/* Legal Notice */}
      <div className="mt-8 bg-red-50 border border-red-300 rounded-lg p-4">
        <p className="text-xs text-red-900 text-center font-semibold">
          🔒 هذه وثيقة قانونية ملزمة. استشر مستشارك القانوني قبل التوقيع.
        </p>
      </div>
    </div>
  );
}

// ============= EMPLOYMENT CONTRACT =============
export function EmploymentContract({ data, companyData }) {
  return (
    <div className="bg-white p-10 max-w-5xl mx-auto border-2 border-green-600" dir="rtl">
      {/* Header */}
      <div className="text-center mb-8 pb-6 border-b-2 border-green-600">
        <h1 className="text-4xl font-bold text-green-900 mb-2">عقــد عمــل</h1>
        <p className="text-gray-600">Employment Contract</p>
        <p className="text-green-600 font-semibold mt-2">رقم العقد: {data.contract_number}</p>
      </div>

      {/* Company */}
      <div className="mb-6 bg-green-50 p-6 rounded-xl border-2 border-green-200">
        <h3 className="font-bold text-green-900 mb-3 text-lg">🏢 صاحب العمل:</h3>
        <p className="text-2xl font-bold text-gray-900">{companyData?.name}</p>
        <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
          <p className="text-gray-700">📜 الرخصة: {companyData?.trade_license}</p>
          <p className="text-gray-700">🆔 الرقم الضريبي: {companyData?.tax_number}</p>
          <p className="text-gray-700">📧 {companyData?.email}</p>
          <p className="text-gray-700">📱 {companyData?.phone}</p>
        </div>
      </div>

      {/* Employee */}
      <div className="mb-6 bg-blue-50 p-6 rounded-xl border-2 border-blue-200">
        <h3 className="font-bold text-blue-900 mb-3 text-lg">👤 الموظف:</h3>
        <p className="text-2xl font-bold text-gray-900">{data.client_name}</p>
        <p className="text-gray-700 mt-2">📧 {data.client_email}</p>
      </div>

      {/* Contract Details */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">📋 بنود العقد:</h2>
        
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-gray-900">المسمى الوظيفي:</p>
              <p className="text-gray-700">{data.title}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-gray-900">الراتب الشهري:</p>
              <p className="text-gray-700 text-lg font-semibold text-green-600">
                {data.contract_value?.toLocaleString()} {data.currency} / شهرياً
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-gray-900">فترة العقد:</p>
              <p className="text-gray-700">من {data.start_date} إلى {data.end_date || "غير محدد"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Terms */}
      {data.terms && (
        <div className="mb-8 border-2 border-green-600 p-6 rounded-xl">
          <h3 className="font-bold text-green-900 mb-4">الشروط والأحكام الإضافية:</h3>
          <div className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
            {data.terms}
          </div>
        </div>
      )}

      {/* Signatures */}
      <div className="grid grid-cols-2 gap-12 mt-12 pt-8 border-t-4 border-green-600">
        <div className="text-center">
          <div className="h-20 mb-2"></div>
          <div className="border-t-2 border-black pt-2">
            <p className="font-bold">{companyData?.name}</p>
            <p className="text-sm text-gray-600">صاحب العمل</p>
          </div>
        </div>
        <div className="text-center">
          <div className="h-20 mb-2"></div>
          <div className="border-t-2 border-black pt-2">
            <p className="font-bold">{data.client_name}</p>
            <p className="text-sm text-gray-600">الموظف</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============= PARTNERSHIP AGREEMENT =============
export function PartnershipAgreement({ data, companyData }) {
  return (
    <div className="bg-gradient-to-br from-orange-50 to-red-50 p-10 max-w-5xl mx-auto" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 text-white p-8 rounded-2xl mb-8 shadow-2xl">
        <h1 className="text-4xl font-bold mb-2">اتفاقية شراكة تجارية</h1>
        <p className="text-xl text-orange-100">Business Partnership Agreement</p>
        <p className="text-orange-200 mt-3">العقد رقم: {data.contract_number}</p>
      </div>

      {/* Partners */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          🤝 أطراف الشراكة
        </h2>
        
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border-4 border-orange-400 shadow-xl">
            <div className="text-center mb-4">
              <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-full mx-auto flex items-center justify-center mb-3">
                <Building2 className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-bold text-orange-900 text-lg">الشريك الأول</h3>
            </div>
            <p className="text-xl font-bold text-center text-gray-900 mb-2">{companyData?.name}</p>
            <div className="text-sm text-gray-700 space-y-1 text-center">
              <p>{companyData?.email}</p>
              <p>{companyData?.phone}</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border-4 border-red-400 shadow-xl">
            <div className="text-center mb-4">
              <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-pink-600 rounded-full mx-auto flex items-center justify-center mb-3">
                <Shield className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-bold text-red-900 text-lg">الشريك الثاني</h3>
            </div>
            <p className="text-xl font-bold text-center text-gray-900 mb-2">{data.client_name}</p>
            <div className="text-sm text-gray-700 space-y-1 text-center">
              <p>{data.client_email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Partnership Details */}
      <div className="bg-white p-6 rounded-2xl mb-8 shadow-lg">
        <h2 className="text-xl font-bold text-gray-900 mb-4">📊 تفاصيل الشراكة:</h2>
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-orange-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">موضوع الشراكة:</p>
            <p className="font-bold text-gray-900">{data.title}</p>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">رأس المال الكلي:</p>
            <p className="font-bold text-green-600 text-xl">{data.contract_value?.toLocaleString()} {data.currency}</p>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">تاريخ البدء:</p>
            <p className="font-semibold text-gray-900">{data.start_date}</p>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">مدة الشراكة:</p>
            <p className="font-semibold text-gray-900">{data.end_date || "مفتوحة"}</p>
          </div>
        </div>
      </div>

      {/* Terms */}
      {data.terms && (
        <div className="bg-white p-6 rounded-2xl mb-8 shadow-lg">
          <h2 className="text-xl font-bold text-gray-900 mb-4">📜 شروط الشراكة:</h2>
          <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
            {data.terms}
          </div>
        </div>
      )}

      {/* Signatures */}
      <div className="bg-white p-8 rounded-2xl shadow-lg">
        <h2 className="text-xl font-bold text-center text-gray-900 mb-8">التوقيعات:</h2>
        <div className="grid grid-cols-2 gap-12">
          <div className="text-center">
            <div className="h-24 mb-3"></div>
            <div className="border-t-4 border-orange-600 pt-3">
              <p className="font-bold text-gray-900 text-lg">{companyData?.name}</p>
              <p className="text-sm text-gray-600">الشريك الأول</p>
              <p className="text-xs text-gray-500 mt-2">التوقيع والختم</p>
            </div>
          </div>
          <div className="text-center">
            <div className="h-24 mb-3"></div>
            <div className="border-t-4 border-red-600 pt-3">
              <p className="font-bold text-gray-900 text-lg">{data.client_name}</p>
              <p className="text-sm text-gray-600">الشريك الثاني</p>
              <p className="text-xs text-gray-500 mt-2">التوقيع والختم</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}