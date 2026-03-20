import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Send } from "lucide-react";

export default function QuoteTemplate({ quote, company }) {
  return (
    <div className="space-y-4">
      <div className="flex gap-2 print:hidden">
        <Button onClick={() => window.print()} className="bg-gradient-to-r from-cyan-500 to-blue-600">
          <Download className="w-4 h-4 ml-2" />
          تنزيل PDF
        </Button>
        <Button variant="outline">
          <Send className="w-4 h-4 ml-2" />
          إرسال للعميل
        </Button>
      </div>

      <Card className="p-8 bg-white print:shadow-none">
        {/* Header */}
        <div className="flex justify-between items-start mb-8 pb-6 border-b-2 border-cyan-500">
          <div>
            {company?.logo_url && (
              <img src={company.logo_url} alt="Logo" className="h-16 mb-3" />
            )}
            <h1 className="text-3xl font-black text-gray-900">{company?.name || "اسم الشركة"}</h1>
            <p className="text-sm text-gray-600">{company?.name_en}</p>
          </div>
          <div className="text-left">
            <h2 className="text-4xl font-black text-cyan-600 mb-2">عرض سعر</h2>
            <p className="text-sm text-gray-600">QUOTATION</p>
          </div>
        </div>

        {/* Quote Info */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="font-bold text-gray-900 mb-3 text-lg">معلومات العرض</h3>
            <div className="space-y-1 text-sm">
              <p><strong>رقم العرض:</strong> {quote?.quote_number}</p>
              <p><strong>التاريخ:</strong> {quote?.date ? new Date(quote.date).toLocaleDateString('ar') : ''}</p>
              <p><strong>صالح حتى:</strong> {quote?.valid_until ? new Date(quote.valid_until).toLocaleDateString('ar') : ''}</p>
            </div>
          </div>
          <div>
            <h3 className="font-bold text-gray-900 mb-3 text-lg">معلومات العميل</h3>
            <div className="space-y-1 text-sm">
              <p><strong>الاسم:</strong> {quote?.client_name}</p>
              <p><strong>البريد:</strong> {quote?.client_email}</p>
              <p><strong>الهاتف:</strong> {quote?.client_phone || "___________"}</p>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="mb-8">
          <h3 className="font-bold text-gray-900 mb-4 text-lg">البنود:</h3>
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white">
                <th className="p-3 text-right">#</th>
                <th className="p-3 text-right">الوصف</th>
                <th className="p-3 text-right">الكمية</th>
                <th className="p-3 text-right">السعر</th>
                <th className="p-3 text-right">الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {quote?.items?.map((item, idx) => (
                <tr key={idx} className="border-b">
                  <td className="p-3">{idx + 1}</td>
                  <td className="p-3">{item.description}</td>
                  <td className="p-3">{item.quantity}</td>
                  <td className="p-3">{item.unit_price?.toLocaleString()} {quote.currency}</td>
                  <td className="p-3 font-bold">{item.total?.toLocaleString()} {quote.currency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end mb-8">
          <div className="w-80 space-y-2 bg-gray-50 p-4 rounded-lg">
            <div className="flex justify-between">
              <span>المجموع الفرعي:</span>
              <span className="font-semibold">{quote?.subtotal?.toLocaleString()} {quote?.currency}</span>
            </div>
            <div className="flex justify-between">
              <span>ضريبة القيمة المضافة (5%):</span>
              <span className="font-semibold">{quote?.vat_amount?.toLocaleString()} {quote?.currency}</span>
            </div>
            <div className="flex justify-between text-xl font-bold pt-2 border-t-2 border-gray-300">
              <span>الإجمالي:</span>
              <span className="text-cyan-600">{quote?.total_amount?.toLocaleString()} {quote?.currency}</span>
            </div>
          </div>
        </div>

        {/* Terms */}
        <div className="mb-8 bg-cyan-50 p-6 rounded-lg border-2 border-cyan-200">
          <h3 className="font-bold text-gray-900 mb-3 text-lg">الشروط والأحكام:</h3>
          <div className="space-y-2 text-sm text-gray-700">
            <p>• هذا العرض صالح لمدة {quote?.validity_days || 30} يوماً من تاريخ الإصدار</p>
            <p>• الأسعار لا تشمل أي رسوم إضافية غير مذكورة</p>
            <p>• مدة التسليم: {quote?.delivery_time || "حسب الاتفاق"}</p>
            <p>• شروط الدفع: {quote?.payment_terms || "50% مقدم والباقي عند التسليم"}</p>
            {quote?.terms && <p>• {quote.terms}</p>}
          </div>
        </div>

        {/* Signature */}
        <div className="mt-12 pt-8 border-t-2 border-gray-300">
          <div className="text-center">
            <div className="border-b-2 border-gray-400 pb-2 mb-2 h-24 w-64 mx-auto"></div>
            <p className="font-bold">{company?.name}</p>
            <p className="text-sm text-gray-600">الختم والتوقيع</p>
          </div>
        </div>

        <div className="text-center mt-8 text-xs text-gray-500">
          <p>تم إنشاء هذا العرض بواسطة نظام ZIEN - {new Date().toLocaleDateString('ar')}</p>
        </div>
      </Card>
    </div>
  );
}