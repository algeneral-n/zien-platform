import React from "react";
import { Shield, Building2, Mail, Phone, Calendar, DollarSign, CheckCircle, FileSpreadsheet } from "lucide-react";

// ============= PROFESSIONAL QUOTE =============
export function ProfessionalQuote({ data, companyData }) {
  return (
    <div className="bg-white p-10 max-w-4xl mx-auto shadow-2xl" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-8 rounded-xl mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold mb-2">عرض سعر</h1>
            <p className="text-xl text-green-100">Price Quotation</p>
            <p className="text-green-200 mt-2">#{data.quote_number}</p>
          </div>
          {companyData?.logo_url && (
            <img src={companyData.logo_url} alt="Logo" className="h-20 bg-white p-2 rounded-lg" />
          )}
        </div>
      </div>

      {/* Company & Client */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div className="bg-green-50 p-6 rounded-xl border border-green-200">
          <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            من:
          </h3>
          <p className="text-xl font-bold text-gray-900">{companyData?.name}</p>
          <div className="mt-3 space-y-1 text-sm text-gray-700">
            <p className="flex items-center gap-2"><Mail className="w-4 h-4" /> {companyData?.email}</p>
            <p className="flex items-center gap-2"><Phone className="w-4 h-4" /> {companyData?.phone}</p>
          </div>
        </div>

        <div className="bg-gray-50 p-6 rounded-xl border border-gray-300">
          <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Shield className="w-5 h-5" />
            إلى:
          </h3>
          <p className="text-xl font-bold text-gray-900">{data.client_name}</p>
          <div className="mt-3 space-y-1 text-sm text-gray-700">
            <p className="flex items-center gap-2"><Mail className="w-4 h-4" /> {data.client_email}</p>
            {data.client_phone && <p className="flex items-center gap-2"><Phone className="w-4 h-4" /> {data.client_phone}</p>}
          </div>
        </div>
      </div>

      {/* Dates */}
      <div className="flex gap-6 mb-8 bg-green-50 p-4 rounded-xl">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-green-600" />
          <div>
            <p className="text-xs text-gray-600">تاريخ الإصدار</p>
            <p className="font-bold">{data.issue_date}</p>
          </div>
        </div>
        {data.valid_until && (
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-red-600" />
            <div>
              <p className="text-xs text-gray-600">صالح حتى</p>
              <p className="font-bold">{data.valid_until}</p>
            </div>
          </div>
        )}
      </div>

      {/* Items */}
      <div className="mb-8">
        <h3 className="text-xl font-bold text-gray-900 mb-4">تفاصيل العرض:</h3>
        <table className="w-full">
          <thead className="bg-green-600 text-white">
            <tr>
              <th className="text-right p-3">البند</th>
              <th className="text-center p-3">الكمية</th>
              <th className="text-center p-3">سعر الوحدة</th>
              <th className="text-left p-3">المجموع</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {data.items?.map((item, idx) => (
              <tr key={idx} className="hover:bg-green-50">
                <td className="p-3">{item.description}</td>
                <td className="p-3 text-center">{item.quantity}</td>
                <td className="p-3 text-center">{item.unit_price}</td>
                <td className="p-3 text-left font-semibold">{item.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Total */}
      <div className="flex justify-end mb-8">
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6 rounded-xl w-80 shadow-xl">
          <div className="flex justify-between text-2xl font-bold">
            <span>الإجمالي:</span>
            <span>{data.total_amount?.toLocaleString()} {data.currency}</span>
          </div>
        </div>
      </div>

      {data.notes && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
          <h4 className="font-bold text-blue-900 mb-2">ملاحظات:</h4>
          <p className="text-gray-700">{data.notes}</p>
        </div>
      )}

      {/* Validity Notice */}
      <div className="bg-yellow-50 border-2 border-yellow-400 rounded-xl p-4 mb-6">
        <p className="text-sm text-yellow-900 text-center font-semibold">
          ⏱️ هذا العرض صالح حتى {data.valid_until || "30 يوماً من تاريخ الإصدار"}
        </p>
      </div>

      {/* Footer */}
      <div className="text-center text-gray-600 text-sm pt-6 border-t-2 border-green-600">
        <p className="font-semibold mb-2">نتطلع للعمل معكم</p>
        <p>{companyData?.address} • {companyData?.city} • {companyData?.phone}</p>
      </div>
    </div>
  );
}

// ============= SIMPLE QUOTE =============
export function SimpleQuote({ data, companyData }) {
  return (
    <div className="bg-white p-8 max-w-4xl mx-auto" dir="rtl">
      {/* Minimal Header */}
      <div className="flex justify-between items-start mb-8 pb-6 border-b">
        <div>
          <h1 className="text-4xl font-light text-gray-900">QUOTE</h1>
          <p className="text-gray-500 mt-1">#{data.quote_number}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">{data.issue_date}</p>
          {data.valid_until && <p className="text-sm text-red-600">Valid until: {data.valid_until}</p>}
        </div>
      </div>

      {/* From/To */}
      <div className="grid grid-cols-2 gap-12 mb-8">
        <div>
          <p className="text-xs text-gray-400 mb-2">FROM</p>
          <p className="text-lg font-medium">{companyData?.name}</p>
          <p className="text-sm text-gray-600">{companyData?.email}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 mb-2">TO</p>
          <p className="text-lg font-medium">{data.client_name}</p>
          <p className="text-sm text-gray-600">{data.client_email}</p>
        </div>
      </div>

      {/* Items */}
      <div className="space-y-2 mb-8">
        {data.items?.map((item, idx) => (
          <div key={idx} className="flex justify-between py-3 border-b border-gray-100">
            <div>
              <p className="font-medium">{item.description}</p>
              <p className="text-sm text-gray-500">{item.quantity} × {item.unit_price}</p>
            </div>
            <p className="font-medium">{item.total}</p>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="flex justify-end">
        <div className="border-t-4 border-black pt-4 w-64">
          <div className="flex justify-between text-3xl font-bold">
            <span>Total</span>
            <span>{data.total_amount} {data.currency}</span>
          </div>
        </div>
      </div>

      {data.notes && (
        <div className="mt-8 text-sm text-gray-600 pt-6 border-t">
          {data.notes}
        </div>
      )}
    </div>
  );
}

// ============= DETAILED QUOTE =============
export function DetailedQuote({ data, companyData }) {
  return (
    <div className="bg-white p-10 max-w-5xl mx-auto border-4 border-blue-600" dir="rtl">
      {/* Professional Header */}
      <div className="text-center mb-8 pb-6 border-b-4 border-blue-600">
        <div className="mb-4">
          {companyData?.logo_url && (
            <img src={companyData.logo_url} alt="Logo" className="h-24 mx-auto" />
          )}
        </div>
        <h1 className="text-4xl font-bold text-blue-900 mb-2">عرض سعر تفصيلي</h1>
        <p className="text-gray-600">Detailed Price Quotation</p>
        <div className="inline-block bg-blue-600 text-white px-6 py-2 rounded-full mt-3">
          <p className="font-bold">#{data.quote_number}</p>
        </div>
      </div>

      {/* Company Header */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-xl mb-8 border-2 border-blue-300">
        <div className="text-center">
          <p className="text-2xl font-bold text-blue-900">{companyData?.name}</p>
          <div className="flex justify-center gap-6 mt-3 text-sm text-gray-700">
            <p>📧 {companyData?.email}</p>
            <p>📱 {companyData?.phone}</p>
            <p>📍 {companyData?.city}</p>
          </div>
          <div className="flex justify-center gap-6 mt-2 text-xs text-gray-600">
            <p>الرخصة: {companyData?.trade_license}</p>
            <p>الرقم الضريبي: {companyData?.tax_number}</p>
          </div>
        </div>
      </div>

      {/* Client Info */}
      <div className="mb-8 bg-gray-50 p-6 rounded-xl border-2 border-gray-300">
        <h3 className="font-bold text-gray-900 mb-3 text-lg">العميل المحترم:</h3>
        <p className="text-xl font-bold text-blue-900">{data.client_name}</p>
        <p className="text-gray-700 mt-2">📧 {data.client_email}</p>
        {data.client_phone && <p className="text-gray-700">📱 {data.client_phone}</p>}
      </div>

      {/* Dates */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-xs text-gray-600">تاريخ الإصدار</p>
              <p className="font-bold text-gray-900">{data.issue_date}</p>
            </div>
          </div>
        </div>
        <div className="bg-red-50 p-4 rounded-lg border border-red-200">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-red-600" />
            <div>
              <p className="text-xs text-gray-600">صالح حتى</p>
              <p className="font-bold text-gray-900">{data.valid_until || "30 يوم"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="mb-8">
        <h3 className="text-xl font-bold text-gray-900 mb-4 bg-blue-600 text-white p-3 rounded-lg">
          تفاصيل العرض:
        </h3>
        <table className="w-full border-2 border-blue-600">
          <thead className="bg-blue-100">
            <tr>
              <th className="text-right p-4 border-l-2 border-blue-300 font-bold">#</th>
              <th className="text-right p-4 border-l-2 border-blue-300 font-bold">الوصف</th>
              <th className="text-center p-4 border-l-2 border-blue-300 font-bold">الكمية</th>
              <th className="text-center p-4 border-l-2 border-blue-300 font-bold">سعر الوحدة</th>
              <th className="text-left p-4 font-bold">المجموع</th>
            </tr>
          </thead>
          <tbody>
            {data.items?.map((item, idx) => (
              <tr key={idx} className="border-b-2 border-gray-200 hover:bg-blue-50">
                <td className="p-4 border-l-2 border-gray-200 font-semibold text-blue-600">{idx + 1}</td>
                <td className="p-4 border-l-2 border-gray-200">{item.description}</td>
                <td className="p-4 text-center border-l-2 border-gray-200">{item.quantity}</td>
                <td className="p-4 text-center border-l-2 border-gray-200">{item.unit_price}</td>
                <td className="p-4 text-left font-bold">{item.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Total Box */}
      <div className="flex justify-end mb-8">
        <div className="bg-gradient-to-br from-green-600 to-emerald-600 text-white p-8 rounded-2xl w-96 shadow-2xl">
          <div className="flex justify-between items-center text-3xl font-bold">
            <span>الإجمالي:</span>
            <span>{data.total_amount?.toLocaleString()} {data.currency}</span>
          </div>
          <p className="text-sm text-green-100 mt-3 text-center">
            شامل جميع الضرائب والرسوم
          </p>
        </div>
      </div>

      {/* Terms */}
      {data.notes && (
        <div className="bg-blue-50 border-2 border-blue-300 rounded-xl p-6 mb-8">
          <h4 className="font-bold text-blue-900 mb-3 text-lg">📝 شروط وأحكام العرض:</h4>
          <p className="text-gray-700 leading-relaxed">{data.notes}</p>
        </div>
      )}

      {/* Acceptance Section */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-400 rounded-xl p-6 mb-8">
        <h4 className="font-bold text-green-900 mb-4 text-lg flex items-center gap-2">
          <CheckCircle className="w-6 h-6" />
          للقبول والموافقة:
        </h4>
        <div className="grid grid-cols-2 gap-8 mt-6">
          <div>
            <p className="text-sm text-gray-600 mb-2">الاسم:</p>
            <div className="border-b-2 border-gray-400 pb-2 mb-4"></div>
            <p className="text-sm text-gray-600 mb-2">التوقيع:</p>
            <div className="border-b-2 border-gray-400 pb-2"></div>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-2">التاريخ:</p>
            <div className="border-b-2 border-gray-400 pb-2 mb-4"></div>
            <p className="text-sm text-gray-600 mb-2">الختم:</p>
            <div className="border-b-2 border-gray-400 pb-2"></div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-gray-500 text-sm pt-6 border-t-2 border-blue-600">
        <p className="font-semibold mb-1">شكراً لثقتكم بنا</p>
        <p>{companyData?.address} • {companyData?.city} • {companyData?.country}</p>
      </div>
    </div>
  );
}