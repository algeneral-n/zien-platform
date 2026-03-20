import React from "react";

export const InvoiceTemplates = {
  modern: {
    name: "Modern Professional",
    render: (data, companyData) => (
      <div className="bg-white p-12 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-12 pb-8 border-b-2 border-blue-600">
          <div>
            {companyData?.logo_url && (
              <img src={companyData.logo_url} alt="Logo" className="h-16 mb-4" />
            )}
            <h1 className="text-4xl font-bold text-blue-600 mb-2">INVOICE</h1>
            <p className="text-gray-600">#{data.invoice_number}</p>
          </div>
          <div className="text-right">
            <h2 className="text-2xl font-bold text-gray-800">{companyData?.name}</h2>
            <p className="text-sm text-gray-600 mt-2">{companyData?.email}</p>
            <p className="text-sm text-gray-600">{companyData?.phone}</p>
            <p className="text-sm text-gray-600">{companyData?.address}</p>
          </div>
        </div>

        {/* Client & Dates */}
        <div className="grid grid-cols-2 gap-8 mb-12">
          <div>
            <h3 className="text-sm font-bold text-gray-500 mb-2">BILL TO:</h3>
            <p className="text-lg font-bold text-gray-800">{data.client_name}</p>
            <p className="text-sm text-gray-600">{data.client_email}</p>
            <p className="text-sm text-gray-600">{data.client_phone}</p>
          </div>
          <div className="text-right">
            <div className="mb-3">
              <span className="text-sm font-bold text-gray-500">Issue Date: </span>
              <span className="text-gray-800">{new Date(data.issue_date).toLocaleDateString()}</span>
            </div>
            <div>
              <span className="text-sm font-bold text-gray-500">Due Date: </span>
              <span className="text-gray-800">{new Date(data.due_date).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <table className="w-full mb-8">
          <thead>
            <tr className="bg-blue-50 border-b-2 border-blue-600">
              <th className="py-3 px-4 text-left text-sm font-bold text-gray-700">Description</th>
              <th className="py-3 px-4 text-center text-sm font-bold text-gray-700">Qty</th>
              <th className="py-3 px-4 text-right text-sm font-bold text-gray-700">Price</th>
              <th className="py-3 px-4 text-right text-sm font-bold text-gray-700">Total</th>
            </tr>
          </thead>
          <tbody>
            {data.items?.map((item, idx) => (
              <tr key={idx} className="border-b border-gray-200">
                <td className="py-4 px-4 text-gray-800">{item.description}</td>
                <td className="py-4 px-4 text-center text-gray-600">{item.quantity}</td>
                <td className="py-4 px-4 text-right text-gray-600">{item.unit_price} {data.currency}</td>
                <td className="py-4 px-4 text-right font-semibold text-gray-800">{item.total} {data.currency}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end mb-12">
          <div className="w-80">
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-semibold text-gray-800">{data.subtotal} {data.currency}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Tax (5%):</span>
              <span className="font-semibold text-gray-800">{data.tax_amount} {data.currency}</span>
            </div>
            <div className="flex justify-between py-4 bg-blue-600 text-white px-4 rounded-lg mt-2">
              <span className="text-lg font-bold">TOTAL:</span>
              <span className="text-2xl font-bold">{data.total_amount} {data.currency}</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {data.notes && (
          <div className="bg-gray-50 p-6 rounded-lg">
            <h4 className="text-sm font-bold text-gray-700 mb-2">Notes:</h4>
            <p className="text-sm text-gray-600">{data.notes}</p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-gray-200 text-center text-sm text-gray-500">
          <p>Thank you for your business!</p>
          <p className="mt-1">Tax Number: {companyData?.tax_number}</p>
        </div>
      </div>
    )
  },
  
  elegant: {
    name: "Elegant Minimal",
    render: (data, companyData) => (
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-12 max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-12">
          <div className="text-center mb-12 pb-8 border-b border-purple-200">
            <h1 className="text-5xl font-light text-purple-600 mb-2">Invoice</h1>
            <p className="text-gray-500">#{data.invoice_number}</p>
          </div>

          <div className="grid grid-cols-2 gap-12 mb-12">
            <div>
              <p className="text-xs text-purple-600 font-bold mb-2">FROM</p>
              <p className="font-bold text-xl text-gray-800">{companyData?.name}</p>
              <p className="text-sm text-gray-600">{companyData?.address}</p>
            </div>
            <div>
              <p className="text-xs text-purple-600 font-bold mb-2">TO</p>
              <p className="font-bold text-xl text-gray-800">{data.client_name}</p>
              <p className="text-sm text-gray-600">{data.client_email}</p>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            {data.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center p-4 bg-purple-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-800">{item.description}</p>
                  <p className="text-sm text-gray-500">{item.quantity} × {item.unit_price} {data.currency}</p>
                </div>
                <p className="text-xl font-bold text-purple-600">{item.total} {data.currency}</p>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-8 rounded-xl">
            <div className="flex justify-between items-center">
              <span className="text-2xl font-light">Total Amount</span>
              <span className="text-4xl font-bold">{data.total_amount} {data.currency}</span>
            </div>
          </div>
        </div>
      </div>
    )
  },

  corporate: {
    name: "Corporate Professional",
    render: (data, companyData) => (
      <div className="bg-white p-12 max-w-4xl mx-auto border-8 border-gray-800">
        <div className="bg-gray-800 text-white p-8 -m-4 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold">INVOICE</h1>
              <p className="text-gray-300 mt-2">Document #{data.invoice_number}</p>
            </div>
            {companyData?.logo_url && (
              <img src={companyData.logo_url} alt="Logo" className="h-20" />
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-8 mb-12 p-6 bg-gray-50">
          <div>
            <p className="text-xs font-bold text-gray-500 mb-2">COMPANY</p>
            <p className="font-bold text-gray-800">{companyData?.name}</p>
            <p className="text-sm text-gray-600">{companyData?.tax_number}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-gray-500 mb-2">CLIENT</p>
            <p className="font-bold text-gray-800">{data.client_name}</p>
            <p className="text-sm text-gray-600">{data.client_email}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-gray-500 mb-2">DATES</p>
            <p className="text-sm text-gray-600">Issued: {new Date(data.issue_date).toLocaleDateString()}</p>
            <p className="text-sm text-gray-600">Due: {new Date(data.due_date).toLocaleDateString()}</p>
          </div>
        </div>

        <table className="w-full mb-8">
          <thead>
            <tr className="border-b-2 border-gray-800">
              <th className="py-4 text-left font-bold">Item</th>
              <th className="py-4 text-center font-bold">Qty</th>
              <th className="py-4 text-right font-bold">Rate</th>
              <th className="py-4 text-right font-bold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {data.items?.map((item, idx) => (
              <tr key={idx} className="border-b border-gray-200">
                <td className="py-4">{item.description}</td>
                <td className="py-4 text-center">{item.quantity}</td>
                <td className="py-4 text-right">{item.unit_price}</td>
                <td className="py-4 text-right font-bold">{item.total}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-96 bg-gray-800 text-white p-6 rounded-lg">
            <div className="flex justify-between mb-3">
              <span>Subtotal</span>
              <span>{data.subtotal} {data.currency}</span>
            </div>
            <div className="flex justify-between mb-3">
              <span>Tax</span>
              <span>{data.tax_amount} {data.currency}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-gray-600">
              <span className="text-xl font-bold">TOTAL</span>
              <span className="text-2xl font-bold">{data.total_amount} {data.currency}</span>
            </div>
          </div>
        </div>
      </div>
    )
  }
};