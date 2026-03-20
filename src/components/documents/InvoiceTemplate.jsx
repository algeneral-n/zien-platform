import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Printer } from "lucide-react";

export default function InvoiceTemplate({ invoice, company }) {
  const handleDownload = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 print:hidden">
        <Button onClick={handleDownload} className="bg-gradient-to-r from-blue-500 to-indigo-600">
          <Download className="w-4 h-4 ml-2" />
          تنزيل PDF
        </Button>
        <Button onClick={() => window.print()} variant="outline">
          <Printer className="w-4 h-4 ml-2" />
          طباعة
        </Button>
      </div>

      <Card className="p-8 bg-white print:shadow-none" id="invoice-template">
        {/* Header */}
        <div className="flex justify-between items-start mb-8 pb-6 border-b-2 border-gray-200">
          <div>
            {company?.logo_url && (
              <img src={company.logo_url} alt="Logo" className="h-16 mb-3" />
            )}
            <h1 className="text-3xl font-black text-gray-900">{company?.name || "اسم الشركة"}</h1>
            <p className="text-sm text-gray-600">{company?.name_en}</p>
          </div>
          <div className="text-left">
            <h2 className="text-4xl font-black text-blue-600 mb-2">فاتورة</h2>
            <p className="text-sm text-gray-600">INVOICE</p>
          </div>
        </div>

        {/* Company & Invoice Info */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="font-bold text-gray-900 mb-3 text-lg border-b pb-2">معلومات الشركة</h3>
            <div className="space-y-1 text-sm">
              <p><strong>الرخصة التجارية:</strong> {company?.trade_license}</p>
              <p><strong>الرقم الضريبي:</strong> {company?.tax_number}</p>
              <p><strong>العنوان:</strong> {company?.address}, {company?.city}, {company?.country}</p>
              <p><strong>الهاتف:</strong> {company?.phone}</p>
              <p><strong>البريد:</strong> {company?.email}</p>
            </div>
          </div>
          <div>
            <h3 className="font-bold text-gray-900 mb-3 text-lg border-b pb-2">معلومات الفاتورة</h3>
            <div className="space-y-1 text-sm">
              <p><strong>رقم الفاتورة:</strong> {invoice?.invoice_number}</p>
              <p><strong>التاريخ:</strong> {invoice?.date ? new Date(invoice.date).toLocaleDateString('ar') : ''}</p>
              <p><strong>تاريخ الاستحقاق:</strong> {invoice?.due_date ? new Date(invoice.due_date).toLocaleDateString('ar') : ''}</p>
              <p><strong>الحالة:</strong> <span className={`font-bold ${invoice?.status === 'paid' ? 'text-green-600' : 'text-orange-600'}`}>{invoice?.status === 'paid' ? 'مدفوعة' : 'قيد الانتظار'}</span></p>
            </div>
          </div>
        </div>

        {/* Client Info */}
        <div className="mb-8 bg-gray-50 p-4 rounded-lg">
          <h3 className="font-bold text-gray-900 mb-2">إلى:</h3>
          <p className="font-bold text-lg">{invoice?.client_name}</p>
          {invoice?.client_email && <p className="text-sm text-gray-600">{invoice.client_email}</p>}
        </div>

        {/* Items Table */}
        <table className="w-full mb-8">
          <thead>
            <tr className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
              <th className="p-3 text-right">#</th>
              <th className="p-3 text-right">الوصف</th>
              <th className="p-3 text-right">الكمية</th>
              <th className="p-3 text-right">السعر</th>
              <th className="p-3 text-right">الإجمالي</th>
            </tr>
          </thead>
          <tbody>
            {invoice?.items?.map((item, idx) => (
              <tr key={idx} className="border-b">
                <td className="p-3">{idx + 1}</td>
                <td className="p-3">{item.description}</td>
                <td className="p-3">{item.quantity}</td>
                <td className="p-3">{item.unit_price?.toLocaleString()} {invoice.currency}</td>
                <td className="p-3 font-bold">{item.total?.toLocaleString()} {invoice.currency}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end mb-8">
          <div className="w-80 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">المجموع الفرعي:</span>
              <span className="font-semibold">{invoice?.subtotal?.toLocaleString()} {invoice?.currency}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">ضريبة القيمة المضافة ({invoice?.vat_percentage || 5}%):</span>
              <span className="font-semibold">{invoice?.vat_amount?.toLocaleString()} {invoice?.currency}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t-2 border-gray-300">
              <span>الإجمالي:</span>
              <span className="text-blue-600">{invoice?.total_amount?.toLocaleString()} {invoice?.currency}</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {invoice?.notes && (
          <div className="mb-8 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
            <h3 className="font-bold text-gray-900 mb-2">ملاحظات:</h3>
            <p className="text-sm text-gray-700">{invoice.notes}</p>
          </div>
        )}

        {/* Footer */}
        <div className="border-t-2 border-gray-200 pt-6 mt-8">
          <div className="grid grid-cols-2 gap-8 text-xs text-gray-600">
            <div>
              <h4 className="font-bold text-gray-900 mb-2">معلومات الدفع</h4>
              <p>البنك: {company?.bank_name || "بنك الإمارات دبي الوطني"}</p>
              <p>رقم الحساب: {company?.bank_account || "XXXXXXXXXX"}</p>
              <p>IBAN: {company?.iban || "AEXXXXXXXXXXXXXXXXXX"}</p>
            </div>
            <div className="text-left">
              <h4 className="font-bold text-gray-900 mb-2">الشروط والأحكام</h4>
              <p>الدفع خلال {invoice?.payment_terms || 30} يوم من تاريخ الفاتورة</p>
              <p>التأخر في السداد يترتب عليه غرامة 2% شهرياً</p>
            </div>
          </div>
          
          <div className="text-center mt-6 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              هذه فاتورة إلكترونية صادرة من نظام ZIEN - لا تحتاج توقيع
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}