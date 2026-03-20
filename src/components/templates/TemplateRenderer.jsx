import React from "react";
import { FileText, Building2, Mail, Phone, Calendar, MapPin, DollarSign } from "lucide-react";
import { StandardContract, ServiceAgreement, NDAContract, EmploymentContract, PartnershipAgreement } from "./ContractTemplates";
import { ProfessionalQuote, SimpleQuote, DetailedQuote } from "./QuoteTemplates";

export default function TemplateRenderer({ type, template, data, companyData }) {
  const renderInvoice = () => {
    switch (template) {
      case "modern":
        return <ModernInvoice data={data} companyData={companyData} />;
      case "classic":
        return <ClassicInvoice data={data} companyData={companyData} />;
      case "minimal":
        return <MinimalInvoice data={data} companyData={companyData} />;
      case "elegant":
        return <ElegantInvoice data={data} companyData={companyData} />;
      case "corporate":
        return <CorporateInvoice data={data} companyData={companyData} />;
      case "creative":
        return <CreativeInvoice data={data} companyData={companyData} />;
      default:
        return <ModernInvoice data={data} companyData={companyData} />;
    }
  };

  const renderQuote = () => {
    switch (template) {
      case "professional":
        return <ProfessionalQuote data={data} companyData={companyData} />;
      case "simple":
        return <SimpleQuote data={data} companyData={companyData} />;
      case "detailed":
        return <DetailedQuote data={data} companyData={companyData} />;
      default:
        return <ProfessionalQuote data={data} companyData={companyData} />;
    }
  };

  const renderContract = () => {
    switch (template) {
      case "standard":
        return <StandardContract data={data} companyData={companyData} />;
      case "service":
        return <ServiceAgreement data={data} companyData={companyData} />;
      case "nda":
        return <NDAContract data={data} companyData={companyData} />;
      case "employment":
        return <EmploymentContract data={data} companyData={companyData} />;
      case "partnership":
        return <PartnershipAgreement data={data} companyData={companyData} />;
      default:
        return <StandardContract data={data} companyData={companyData} />;
    }
  };

  if (type === "invoice") return renderInvoice();
  if (type === "quote") return renderQuote();
  if (type === "contract") return renderContract();
  
  return null;
}

// ============= INVOICE TEMPLATES =============

function ModernInvoice({ data, companyData }) {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-4xl mx-auto" dir="rtl">
      {/* Header with gradient */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-8 rounded-xl -mx-8 -mt-8 mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold mb-2">فــاتــورة</h1>
            <p className="text-purple-100">#{data.invoice_number}</p>
          </div>
          {companyData?.logo_url && (
            <img src={companyData.logo_url} alt="Logo" className="h-20 bg-white p-2 rounded-lg" />
          )}
        </div>
      </div>

      {/* Company & Client Info */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="text-sm font-bold text-gray-500 mb-3">من:</h3>
          <p className="text-xl font-bold text-gray-900">{companyData?.name}</p>
          <p className="text-gray-600 flex items-center gap-2 mt-2">
            <Mail className="w-4 h-4" /> {companyData?.email}
          </p>
          <p className="text-gray-600 flex items-center gap-2">
            <Phone className="w-4 h-4" /> {companyData?.phone}
          </p>
        </div>
        <div>
          <h3 className="text-sm font-bold text-gray-500 mb-3">إلى:</h3>
          <p className="text-xl font-bold text-gray-900">{data.client_name}</p>
          <p className="text-gray-600 flex items-center gap-2 mt-2">
            <Mail className="w-4 h-4" /> {data.client_email}
          </p>
          {data.client_phone && (
            <p className="text-gray-600 flex items-center gap-2">
              <Phone className="w-4 h-4" /> {data.client_phone}
            </p>
          )}
        </div>
      </div>

      {/* Dates */}
      <div className="flex gap-8 mb-8 bg-purple-50 p-4 rounded-xl">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-purple-600" />
          <div>
            <p className="text-xs text-gray-600">تاريخ الإصدار</p>
            <p className="font-bold text-gray-900">{data.issue_date}</p>
          </div>
        </div>
        {data.due_date && (
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-purple-600" />
            <div>
              <p className="text-xs text-gray-600">تاريخ الاستحقاق</p>
              <p className="font-bold text-gray-900">{data.due_date}</p>
            </div>
          </div>
        )}
      </div>

      {/* Items Table */}
      <table className="w-full mb-8">
        <thead>
          <tr className="border-b-2 border-purple-600">
            <th className="text-right py-3 text-gray-700">الوصف</th>
            <th className="text-center py-3 text-gray-700">الكمية</th>
            <th className="text-center py-3 text-gray-700">السعر</th>
            <th className="text-left py-3 text-gray-700">المجموع</th>
          </tr>
        </thead>
        <tbody>
          {data.items?.map((item, idx) => (
            <tr key={idx} className="border-b border-gray-200">
              <td className="py-3 text-gray-900">{item.description}</td>
              <td className="py-3 text-center text-gray-600">{item.quantity}</td>
              <td className="py-3 text-center text-gray-600">{item.unit_price}</td>
              <td className="py-3 text-left font-semibold text-gray-900">{item.total}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end mb-8">
        <div className="w-64 space-y-2">
          <div className="flex justify-between text-gray-600">
            <span>المجموع الفرعي:</span>
            <span>{data.subtotal} {data.currency}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>الضريبة ({(data.tax_amount / data.subtotal * 100).toFixed(0)}%):</span>
            <span>{data.tax_amount} {data.currency}</span>
          </div>
          <div className="flex justify-between text-xl font-bold text-purple-600 pt-2 border-t-2 border-purple-600">
            <span>الإجمالي:</span>
            <span>{data.total_amount} {data.currency}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {data.notes && (
        <div className="bg-gray-50 p-4 rounded-xl mb-8">
          <h4 className="font-bold text-gray-700 mb-2">ملاحظات:</h4>
          <p className="text-gray-600">{data.notes}</p>
        </div>
      )}

      {/* Footer */}
      <div className="text-center text-gray-500 text-sm pt-8 border-t">
        <p>شكراً لتعاملكم معنا</p>
        <p className="mt-2">{companyData?.address} • {companyData?.city}</p>
      </div>
    </div>
  );
}

function ClassicInvoice({ data, companyData }) {
  return (
    <div className="bg-white p-10 max-w-4xl mx-auto border-4 border-blue-900" dir="rtl">
      {/* Classic Header */}
      <div className="text-center border-b-4 border-blue-900 pb-6 mb-8">
        <h1 className="text-5xl font-serif font-bold text-blue-900 mb-2">فــاتــورة</h1>
        <p className="text-blue-700 text-xl">Invoice #{data.invoice_number}</p>
      </div>

      {/* Company Info - Centered */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-blue-900 mb-2">{companyData?.name}</h2>
        <p className="text-gray-700">{companyData?.email} • {companyData?.phone}</p>
        <p className="text-gray-700">{companyData?.address}, {companyData?.city}</p>
      </div>

      {/* Info Boxes */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="border-2 border-blue-900 p-4">
          <h3 className="text-blue-900 font-bold mb-3 border-b border-blue-900 pb-2">فوترة إلى:</h3>
          <p className="font-bold text-lg">{data.client_name}</p>
          <p className="text-gray-700">{data.client_email}</p>
          {data.client_phone && <p className="text-gray-700">{data.client_phone}</p>}
        </div>
        <div className="border-2 border-blue-900 p-4">
          <h3 className="text-blue-900 font-bold mb-3 border-b border-blue-900 pb-2">التواريخ:</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-700">تاريخ الإصدار:</span>
              <span className="font-semibold">{data.issue_date}</span>
            </div>
            {data.due_date && (
              <div className="flex justify-between">
                <span className="text-gray-700">تاريخ الاستحقاق:</span>
                <span className="font-semibold">{data.due_date}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Items */}
      <table className="w-full mb-8 border-2 border-blue-900">
        <thead className="bg-blue-900 text-white">
          <tr>
            <th className="text-right p-3 border-l-2 border-white">البند</th>
            <th className="text-center p-3 border-l-2 border-white">الكمية</th>
            <th className="text-center p-3 border-l-2 border-white">السعر</th>
            <th className="text-left p-3">المجموع</th>
          </tr>
        </thead>
        <tbody>
          {data.items?.map((item, idx) => (
            <tr key={idx} className="border-b-2 border-gray-300">
              <td className="p-3 border-l-2 border-gray-300">{item.description}</td>
              <td className="p-3 text-center border-l-2 border-gray-300">{item.quantity}</td>
              <td className="p-3 text-center border-l-2 border-gray-300">{item.unit_price}</td>
              <td className="p-3 text-left font-semibold">{item.total}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Summary Box */}
      <div className="flex justify-end mb-8">
        <div className="border-4 border-blue-900 p-6 w-80 bg-blue-50">
          <div className="space-y-3 text-lg">
            <div className="flex justify-between border-b border-blue-300 pb-2">
              <span>المجموع الفرعي:</span>
              <span>{data.subtotal} {data.currency}</span>
            </div>
            <div className="flex justify-between border-b border-blue-300 pb-2">
              <span>الضريبة:</span>
              <span>{data.tax_amount} {data.currency}</span>
            </div>
            <div className="flex justify-between text-2xl font-bold text-blue-900 pt-3 border-t-2 border-blue-900">
              <span>الإجمالي:</span>
              <span>{data.total_amount} {data.currency}</span>
            </div>
          </div>
        </div>
      </div>

      {data.notes && (
        <div className="border-2 border-blue-900 p-4 mb-6">
          <h4 className="font-bold text-blue-900 mb-2">ملاحظات:</h4>
          <p className="text-gray-700">{data.notes}</p>
        </div>
      )}

      <div className="text-center text-gray-600 text-sm border-t-2 border-blue-900 pt-6">
        <p className="font-serif italic">نشكركم على ثقتكم</p>
      </div>
    </div>
  );
}

function MinimalInvoice({ data, companyData }) {
  return (
    <div className="bg-white p-12 max-w-4xl mx-auto" dir="rtl">
      <div className="space-y-8">
        {/* Minimal Header */}
        <div className="flex justify-between items-start border-b pb-4">
          <div>
            <h1 className="text-5xl font-light text-gray-900">INVOICE</h1>
            <p className="text-gray-400 mt-2">#{data.invoice_number}</p>
          </div>
          <div className="text-right text-gray-600">
            <p className="text-sm">{data.issue_date}</p>
            {data.due_date && <p className="text-sm">Due: {data.due_date}</p>}
          </div>
        </div>

        {/* Addresses */}
        <div className="grid grid-cols-2 gap-12">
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
        <div className="space-y-2">
          {data.items?.map((item, idx) => (
            <div key={idx} className="flex justify-between py-3 border-b border-gray-100">
              <div className="flex-1">
                <p className="font-medium">{item.description}</p>
                <p className="text-sm text-gray-500">{item.quantity} × {item.unit_price}</p>
              </div>
              <p className="font-medium">{item.total}</p>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="flex justify-end">
          <div className="w-64 space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span>{data.subtotal}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Tax</span>
              <span>{data.tax_amount}</span>
            </div>
            <div className="flex justify-between text-2xl font-medium pt-3 border-t-2 border-black">
              <span>Total</span>
              <span>{data.total_amount} {data.currency}</span>
            </div>
          </div>
        </div>

        {data.notes && (
          <div className="text-sm text-gray-500 pt-8 border-t">
            <p>{data.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ============= ELEGANT INVOICE =============
function ElegantInvoice({ data, companyData }) {
  return (
    <div className="bg-gradient-to-br from-amber-50 to-yellow-50 p-12 max-w-4xl mx-auto" dir="rtl">
      <div className="bg-white p-10 shadow-2xl rounded-3xl">
        {/* Luxury Header */}
        <div className="text-center mb-8 pb-6 border-b-2 border-amber-400">
          <div className="mb-4">
            {companyData?.logo_url && (
              <img src={companyData.logo_url} alt="Logo" className="h-24 mx-auto" />
            )}
          </div>
          <h1 className="text-5xl font-serif font-bold text-amber-900 mb-3">فـــاتـــورة</h1>
          <div className="inline-block bg-gradient-to-r from-amber-600 to-yellow-600 text-white px-8 py-3 rounded-full">
            <p className="font-bold text-lg">#{data.invoice_number}</p>
          </div>
        </div>

        {/* Elegant Info Boxes */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div className="border-2 border-amber-300 rounded-2xl p-6 bg-amber-50">
            <p className="text-xs text-amber-700 mb-2 uppercase tracking-wide">From</p>
            <p className="text-2xl font-serif font-bold text-amber-900 mb-3">{companyData?.name}</p>
            <div className="space-y-1 text-sm text-gray-700">
              <p>{companyData?.email}</p>
              <p>{companyData?.phone}</p>
              <p>{companyData?.address}</p>
            </div>
          </div>

          <div className="border-2 border-gray-300 rounded-2xl p-6">
            <p className="text-xs text-gray-600 mb-2 uppercase tracking-wide">To</p>
            <p className="text-2xl font-serif font-bold text-gray-900 mb-3">{data.client_name}</p>
            <div className="space-y-1 text-sm text-gray-700">
              <p>{data.client_email}</p>
              {data.client_phone && <p>{data.client_phone}</p>}
            </div>
          </div>
        </div>

        {/* Dates */}
        <div className="flex justify-between mb-8 bg-amber-50 p-4 rounded-xl border border-amber-200">
          <div>
            <p className="text-xs text-amber-700 uppercase">Issue Date</p>
            <p className="font-serif font-bold text-gray-900">{data.issue_date}</p>
          </div>
          {data.due_date && (
            <div>
              <p className="text-xs text-amber-700 uppercase">Due Date</p>
              <p className="font-serif font-bold text-gray-900">{data.due_date}</p>
            </div>
          )}
        </div>

        {/* Items */}
        <table className="w-full mb-8">
          <thead>
            <tr className="bg-gradient-to-r from-amber-600 to-yellow-600 text-white">
              <th className="text-right p-4 font-serif">Description</th>
              <th className="text-center p-4 font-serif">Qty</th>
              <th className="text-center p-4 font-serif">Price</th>
              <th className="text-left p-4 font-serif">Total</th>
            </tr>
          </thead>
          <tbody>
            {data.items?.map((item, idx) => (
              <tr key={idx} className="border-b border-amber-100">
                <td className="p-4 text-gray-900">{item.description}</td>
                <td className="p-4 text-center text-gray-700">{item.quantity}</td>
                <td className="p-4 text-center text-gray-700">{item.unit_price}</td>
                <td className="p-4 text-left font-bold text-gray-900">{item.total}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end mb-8">
          <div className="w-80 bg-gradient-to-br from-amber-50 to-yellow-50 p-6 rounded-2xl border-2 border-amber-300">
            <div className="space-y-3">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal</span>
                <span>{data.subtotal} {data.currency}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Tax</span>
                <span>{data.tax_amount} {data.currency}</span>
              </div>
              <div className="flex justify-between text-2xl font-serif font-bold text-amber-900 pt-3 border-t-2 border-amber-400">
                <span>Total</span>
                <span>{data.total_amount} {data.currency}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-gray-600 text-sm font-serif italic border-t-2 border-amber-300 pt-6">
          <p>Thank you for your business</p>
          <p className="mt-2">{companyData?.city} • {companyData?.country}</p>
        </div>
      </div>
    </div>
  );
}

// ============= CORPORATE INVOICE =============
function CorporateInvoice({ data, companyData }) {
  return (
    <div className="bg-slate-50 p-10 max-w-4xl mx-auto" dir="rtl">
      <div className="bg-white p-10 border-l-8 border-indigo-600 shadow-2xl">
        {/* Corporate Header */}
        <div className="flex justify-between items-start mb-8 pb-6 border-b-4 border-indigo-600">
          <div>
            {companyData?.logo_url && (
              <img src={companyData.logo_url} alt="Logo" className="h-16 mb-4" />
            )}
            <h1 className="text-3xl font-bold text-indigo-900">{companyData?.name}</h1>
            <p className="text-indigo-700 font-semibold mt-1">{companyData?.name_en}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500 uppercase tracking-wide">Invoice</p>
            <p className="text-3xl font-bold text-indigo-900">#{data.invoice_number}</p>
          </div>
        </div>

        {/* Grid Layout */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div>
            <p className="text-xs text-gray-500 uppercase mb-1">Bill To</p>
            <p className="font-bold text-gray-900">{data.client_name}</p>
            <p className="text-sm text-gray-600">{data.client_email}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase mb-1">Issue Date</p>
            <p className="font-bold text-gray-900">{data.issue_date}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase mb-1">Due Date</p>
            <p className="font-bold text-gray-900">{data.due_date || "Upon Receipt"}</p>
          </div>
        </div>

        {/* Items */}
        <table className="w-full mb-6">
          <thead className="bg-indigo-600 text-white">
            <tr>
              <th className="text-right p-3">Item</th>
              <th className="text-center p-3">Qty</th>
              <th className="text-center p-3">Rate</th>
              <th className="text-right p-3">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {data.items?.map((item, idx) => (
              <tr key={idx} className="hover:bg-indigo-50">
                <td className="p-3">{item.description}</td>
                <td className="p-3 text-center">{item.quantity}</td>
                <td className="p-3 text-center">{item.unit_price}</td>
                <td className="p-3 text-right font-semibold">{item.total}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Summary */}
        <div className="flex justify-end">
          <div className="w-80 space-y-2 border-t-2 border-indigo-600 pt-4">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal:</span>
              <span>{data.subtotal} {data.currency}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Tax:</span>
              <span>{data.tax_amount} {data.currency}</span>
            </div>
            <div className="flex justify-between text-2xl font-bold text-indigo-900 bg-indigo-50 p-3 rounded-lg mt-3">
              <span>Total Due:</span>
              <span>{data.total_amount} {data.currency}</span>
            </div>
          </div>
        </div>

        {/* Corporate Footer */}
        <div className="mt-12 pt-6 border-t text-center text-xs text-gray-500">
          <p className="font-semibold mb-1">{companyData?.name}</p>
          <p>{companyData?.address} • {companyData?.city} • {companyData?.country}</p>
          <p className="mt-2">Tax ID: {companyData?.tax_number} • Trade License: {companyData?.trade_license}</p>
        </div>
      </div>
    </div>
  );
}

// ============= CREATIVE INVOICE =============
function CreativeInvoice({ data, companyData }) {
  return (
    <div className="bg-gradient-to-br from-rose-100 via-pink-100 to-orange-100 p-10 max-w-4xl mx-auto" dir="rtl">
      <div className="bg-white p-10 rounded-3xl shadow-2xl relative overflow-hidden">
        {/* Creative Decorations */}
        <div className="absolute top-0 left-0 w-40 h-40 bg-gradient-to-br from-rose-400 to-pink-400 rounded-full opacity-20 -ml-20 -mt-20"></div>
        <div className="absolute bottom-0 right-0 w-60 h-60 bg-gradient-to-br from-orange-400 to-amber-400 rounded-full opacity-20 -mr-30 -mb-30"></div>

        <div className="relative z-10">
          {/* Creative Header */}
          <div className="text-center mb-8">
            <div className="inline-block bg-gradient-to-r from-rose-500 to-orange-500 text-white px-12 py-4 rounded-full mb-4 shadow-xl">
              <h1 className="text-3xl font-bold">INVOICE</h1>
            </div>
            <p className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-rose-600 to-orange-600">
              #{data.invoice_number}
            </p>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="bg-gradient-to-br from-rose-50 to-pink-50 p-6 rounded-2xl border-2 border-rose-200">
              <p className="text-xs text-rose-600 uppercase font-bold mb-2">From</p>
              <p className="text-xl font-bold text-gray-900">{companyData?.name}</p>
              <p className="text-sm text-gray-600 mt-2">{companyData?.email}</p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-6 rounded-2xl border-2 border-orange-200">
              <p className="text-xs text-orange-600 uppercase font-bold mb-2">To</p>
              <p className="text-xl font-bold text-gray-900">{data.client_name}</p>
              <p className="text-sm text-gray-600 mt-2">{data.client_email}</p>
            </div>
          </div>

          {/* Items with Creative Style */}
          <div className="mb-8">
            {data.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center p-4 mb-3 bg-gradient-to-r from-rose-50 to-orange-50 rounded-xl border-l-4 border-rose-500">
                <div className="flex-1">
                  <p className="font-bold text-gray-900">{item.description}</p>
                  <p className="text-sm text-gray-600">{item.quantity} × {item.unit_price}</p>
                </div>
                <p className="text-xl font-bold text-rose-600">{item.total}</p>
              </div>
            ))}
          </div>

          {/* Creative Total */}
          <div className="bg-gradient-to-r from-rose-500 to-orange-500 text-white p-8 rounded-3xl shadow-2xl">
            <div className="flex justify-between items-center">
              <span className="text-2xl font-bold">Total Amount</span>
              <span className="text-4xl font-bold">{data.total_amount} {data.currency}</span>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-8 text-gray-600 text-sm">
            <p className="font-semibold">Thank You! 🎉</p>
          </div>
        </div>
      </div>
    </div>
  );
}