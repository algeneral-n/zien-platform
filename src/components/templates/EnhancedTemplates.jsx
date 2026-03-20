import React from "react";

// Modern Minimalist Template
export const ModernMinimalistInvoice = ({ data, companyData }) => (
  <div className="bg-white p-12 font-sans" style={{ minHeight: '297mm' }}>
    <div className="border-b-4 border-black pb-6 mb-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-5xl font-bold mb-2">INVOICE</h1>
          <p className="text-gray-600 text-lg">#{data?.invoice_number}</p>
        </div>
        {companyData?.logo_url && (
          <img src={companyData.logo_url} alt="Logo" className="h-20" />
        )}
      </div>
    </div>

    <div className="grid grid-cols-2 gap-8 mb-12">
      <div>
        <p className="text-sm text-gray-500 mb-2">FROM</p>
        <p className="font-bold text-xl">{companyData?.name}</p>
        <p className="text-gray-600">{companyData?.address}</p>
        <p className="text-gray-600">{companyData?.email}</p>
      </div>
      <div>
        <p className="text-sm text-gray-500 mb-2">TO</p>
        <p className="font-bold text-xl">{data?.client_name}</p>
        <p className="text-gray-600">{data?.client_email}</p>
        <p className="text-gray-600">{data?.client_phone}</p>
      </div>
    </div>

    <table className="w-full mb-12">
      <thead>
        <tr className="border-b-2 border-black">
          <th className="text-left py-4 font-bold">DESCRIPTION</th>
          <th className="text-center py-4 font-bold">QTY</th>
          <th className="text-right py-4 font-bold">PRICE</th>
          <th className="text-right py-4 font-bold">TOTAL</th>
        </tr>
      </thead>
      <tbody>
        {data?.items?.map((item, index) => (
          <tr key={index} className="border-b border-gray-200">
            <td className="py-4">{item.description}</td>
            <td className="text-center py-4">{item.quantity}</td>
            <td className="text-right py-4">{item.unit_price?.toFixed(2)}</td>
            <td className="text-right py-4 font-bold">{item.total?.toFixed(2)}</td>
          </tr>
        ))}
      </tbody>
    </table>

    <div className="flex justify-end">
      <div className="w-64">
        <div className="flex justify-between py-3 border-b">
          <span>Subtotal</span>
          <span>{data?.subtotal?.toFixed(2)} {data?.currency}</span>
        </div>
        <div className="flex justify-between py-3 border-b">
          <span>Tax (5%)</span>
          <span>{data?.tax_amount?.toFixed(2)} {data?.currency}</span>
        </div>
        <div className="flex justify-between py-4 text-2xl font-bold">
          <span>TOTAL</span>
          <span>{data?.total_amount?.toFixed(2)} {data?.currency}</span>
        </div>
      </div>
    </div>
  </div>
);

// Luxury Premium Template
export const LuxuryPremiumInvoice = ({ data, companyData }) => (
  <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white p-12" style={{ minHeight: '297mm' }}>
    <div className="border-4 border-yellow-500 p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-6xl font-serif mb-2">INVOICE</h1>
          <p className="text-yellow-500 text-2xl">#{data?.invoice_number}</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-serif mb-2">{companyData?.name}</p>
          <p className="text-gray-400">{companyData?.address}</p>
        </div>
      </div>

      <div className="h-1 bg-gradient-to-r from-yellow-500 to-yellow-600 mb-8"></div>

      <div className="grid grid-cols-2 gap-8 mb-12">
        <div className="bg-gray-800/50 p-6 rounded-lg">
          <p className="text-yellow-500 mb-4 font-semibold">BILLED TO</p>
          <p className="text-2xl font-bold mb-2">{data?.client_name}</p>
          <p className="text-gray-300">{data?.client_email}</p>
        </div>
        <div className="bg-gray-800/50 p-6 rounded-lg text-right">
          <p className="text-yellow-500 mb-4 font-semibold">PAYMENT DETAILS</p>
          <p className="text-gray-300">Issue Date: {data?.issue_date}</p>
          <p className="text-gray-300">Due Date: {data?.due_date}</p>
        </div>
      </div>

      <div className="bg-gray-800/30 p-6 rounded-lg mb-8">
        <table className="w-full">
          <thead>
            <tr className="border-b border-yellow-500">
              <th className="text-left py-4 text-yellow-500">ITEM</th>
              <th className="text-center py-4 text-yellow-500">QTY</th>
              <th className="text-right py-4 text-yellow-500">RATE</th>
              <th className="text-right py-4 text-yellow-500">AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {data?.items?.map((item, index) => (
              <tr key={index} className="border-b border-gray-700">
                <td className="py-4">{item.description}</td>
                <td className="text-center py-4">{item.quantity}</td>
                <td className="text-right py-4">{item.unit_price?.toFixed(2)}</td>
                <td className="text-right py-4 font-bold">{item.total?.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end">
        <div className="w-80 bg-gray-800/50 p-6 rounded-lg">
          <div className="flex justify-between py-3 text-lg">
            <span>Subtotal</span>
            <span>{data?.subtotal?.toFixed(2)} {data?.currency}</span>
          </div>
          <div className="flex justify-between py-3 text-lg border-b border-gray-700">
            <span>Tax</span>
            <span>{data?.tax_amount?.toFixed(2)} {data?.currency}</span>
          </div>
          <div className="flex justify-between py-4 text-3xl font-bold text-yellow-500">
            <span>TOTAL DUE</span>
            <span>{data?.total_amount?.toFixed(2)} {data?.currency}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Creative Colorful Template
export const CreativeColorfulInvoice = ({ data, companyData }) => (
  <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-12" style={{ minHeight: '297mm' }}>
    <div className="bg-white rounded-3xl shadow-2xl p-10">
      <div className="flex justify-between items-start mb-8">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-2xl">
          <h1 className="text-4xl font-bold mb-2">INVOICE</h1>
          <p className="text-2xl">#{data?.invoice_number}</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            {companyData?.name}
          </p>
          <p className="text-gray-600">{companyData?.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-10">
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-2xl">
          <p className="text-sm text-blue-600 font-semibold mb-3">CLIENT DETAILS</p>
          <p className="text-xl font-bold mb-1">{data?.client_name}</p>
          <p className="text-gray-600 text-sm">{data?.client_email}</p>
          <p className="text-gray-600 text-sm">{data?.client_phone}</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl text-right">
          <p className="text-sm text-green-600 font-semibold mb-3">DATES</p>
          <p className="text-gray-700">Issue: {data?.issue_date}</p>
          <p className="text-gray-700">Due: {data?.due_date}</p>
        </div>
      </div>

      <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-6 mb-8">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-purple-300">
              <th className="text-left py-3 font-bold text-purple-900">Description</th>
              <th className="text-center py-3 font-bold text-purple-900">Qty</th>
              <th className="text-right py-3 font-bold text-purple-900">Price</th>
              <th className="text-right py-3 font-bold text-purple-900">Total</th>
            </tr>
          </thead>
          <tbody>
            {data?.items?.map((item, index) => (
              <tr key={index} className="border-b border-purple-200">
                <td className="py-3">{item.description}</td>
                <td className="text-center py-3">{item.quantity}</td>
                <td className="text-right py-3">{item.unit_price?.toFixed(2)}</td>
                <td className="text-right py-3 font-bold">{item.total?.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end">
        <div className="w-80 bg-gradient-to-br from-purple-600 to-pink-600 text-white p-6 rounded-2xl">
          <div className="flex justify-between py-2 text-sm opacity-90">
            <span>Subtotal</span>
            <span>{data?.subtotal?.toFixed(2)} {data?.currency}</span>
          </div>
          <div className="flex justify-between py-2 text-sm opacity-90 border-b border-white/20">
            <span>Tax (5%)</span>
            <span>{data?.tax_amount?.toFixed(2)} {data?.currency}</span>
          </div>
          <div className="flex justify-between py-4 text-2xl font-bold">
            <span>TOTAL</span>
            <span>{data?.total_amount?.toFixed(2)} {data?.currency}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Contract Templates
export const ExecutiveContract = ({ data, companyData }) => (
  <div className="bg-white p-12 font-serif" style={{ minHeight: '297mm' }}>
    <div className="text-center mb-12 border-b-4 border-blue-900 pb-6">
      <h1 className="text-5xl font-bold mb-4">SERVICE AGREEMENT</h1>
      <p className="text-2xl text-gray-600">Contract #{data?.contract_number}</p>
    </div>

    <div className="mb-10">
      <h2 className="text-2xl font-bold mb-4 text-blue-900">PARTIES</h2>
      <div className="grid grid-cols-2 gap-8">
        <div className="border-l-4 border-blue-900 pl-6">
          <p className="font-bold text-xl mb-2">Service Provider</p>
          <p className="text-lg">{companyData?.name}</p>
          <p className="text-gray-600">{companyData?.address}</p>
        </div>
        <div className="border-l-4 border-green-600 pl-6">
          <p className="font-bold text-xl mb-2">Client</p>
          <p className="text-lg">{data?.client_name}</p>
          <p className="text-gray-600">{data?.client_email}</p>
        </div>
      </div>
    </div>

    <div className="mb-10">
      <h2 className="text-2xl font-bold mb-4 text-blue-900">TERM</h2>
      <div className="bg-gray-50 p-6 rounded-lg">
        <p className="text-lg">
          This agreement shall commence on <span className="font-bold">{data?.start_date}</span> and 
          continue until <span className="font-bold">{data?.end_date}</span>
        </p>
      </div>
    </div>

    <div className="mb-10">
      <h2 className="text-2xl font-bold mb-4 text-blue-900">COMPENSATION</h2>
      <div className="bg-blue-50 p-6 rounded-lg">
        <p className="text-3xl font-bold text-blue-900">
          {data?.contract_value?.toLocaleString()} {data?.currency}
        </p>
        <p className="text-gray-600 mt-2">Total Contract Value</p>
      </div>
    </div>

    <div className="mb-10">
      <h2 className="text-2xl font-bold mb-4 text-blue-900">TERMS & CONDITIONS</h2>
      <div className="bg-gray-50 p-6 rounded-lg prose max-w-none">
        <p className="text-gray-700 leading-relaxed">{data?.terms || "Standard terms and conditions apply to this agreement."}</p>
      </div>
    </div>

    <div className="grid grid-cols-2 gap-12 mt-16 pt-8 border-t-2">
      <div>
        <div className="border-t-2 border-black w-64 pt-2">
          <p className="font-bold">{companyData?.name}</p>
          <p className="text-sm text-gray-600">Service Provider Signature</p>
        </div>
      </div>
      <div>
        <div className="border-t-2 border-black w-64 pt-2">
          <p className="font-bold">{data?.client_name}</p>
          <p className="text-sm text-gray-600">Client Signature</p>
        </div>
      </div>
    </div>
  </div>
);

// Report Templates
export const ExecutiveReport = ({ data }) => (
  <div className="bg-white p-12" style={{ minHeight: '297mm' }}>
    <div className="bg-gradient-to-r from-blue-900 to-purple-900 text-white p-8 rounded-2xl mb-10">
      <h1 className="text-5xl font-bold mb-4">EXECUTIVE REPORT</h1>
      <p className="text-xl opacity-90">{data?.title || "Monthly Business Analytics"}</p>
      <p className="text-sm opacity-75 mt-2">{new Date().toLocaleDateString()}</p>
    </div>

    <div className="grid grid-cols-3 gap-6 mb-10">
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl">
        <p className="text-sm text-blue-600 mb-2">Total Revenue</p>
        <p className="text-4xl font-bold text-blue-900">${data?.revenue?.toLocaleString() || "0"}</p>
      </div>
      <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl">
        <p className="text-sm text-green-600 mb-2">Growth Rate</p>
        <p className="text-4xl font-bold text-green-900">{data?.growth || "0"}%</p>
      </div>
      <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl">
        <p className="text-sm text-purple-600 mb-2">Active Clients</p>
        <p className="text-4xl font-bold text-purple-900">{data?.clients || "0"}</p>
      </div>
    </div>

    <div className="prose max-w-none">
      <h2 className="text-3xl font-bold mb-4 text-gray-900">Executive Summary</h2>
      <p className="text-gray-700 leading-relaxed mb-6">
        {data?.summary || "Comprehensive analysis of business performance and key metrics..."}
      </p>
    </div>
  </div>
);

export default {
  ModernMinimalistInvoice,
  LuxuryPremiumInvoice,
  CreativeColorfulInvoice,
  ExecutiveContract,
  ExecutiveReport
};