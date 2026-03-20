import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileSignature } from "lucide-react";

export default function ContractTemplate({ contract, company }) {
  return (
    <div className="space-y-4">
      <div className="flex gap-2 print:hidden">
        <Button onClick={() => window.print()} className="bg-gradient-to-r from-indigo-500 to-purple-600">
          <Download className="w-4 h-4 ml-2" />
          تنزيل PDF
        </Button>
        <Button variant="outline">
          <FileSignature className="w-4 h-4 ml-2" />
          طلب التوقيع
        </Button>
      </div>

      <Card className="p-10 bg-white print:shadow-none">
        {/* Header */}
        <div className="text-center mb-8 pb-6 border-b-4 border-indigo-600">
          {company?.logo_url && (
            <img src={company.logo_url} alt="Logo" className="h-20 mx-auto mb-4" />
          )}
          <h1 className="text-4xl font-black text-gray-900 mb-2">عقد عمل</h1>
          <p className="text-xl text-gray-600">EMPLOYMENT CONTRACT</p>
          <p className="text-sm text-gray-500 mt-2">رقم العقد: {contract?.contract_number}</p>
        </div>

        {/* Parties */}
        <div className="mb-8 space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-bold text-gray-900 mb-2">الطرف الأول (صاحب العمل):</h3>
            <p className="font-bold text-lg">{company?.name}</p>
            <p className="text-sm">الرخصة التجارية: {company?.trade_license}</p>
            <p className="text-sm">الرقم الضريبي: {company?.tax_number}</p>
            <p className="text-sm">العنوان: {company?.address}, {company?.city}, {company?.country}</p>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-bold text-gray-900 mb-2">الطرف الثاني (الموظف):</h3>
            <p className="font-bold text-lg">{contract?.client_name}</p>
            <p className="text-sm">رقم الهوية: {contract?.client_id || "___________"}</p>
            <p className="text-sm">العنوان: {contract?.client_address || "___________"}</p>
          </div>
        </div>

        {/* Contract Details */}
        <div className="mb-8">
          <h3 className="font-bold text-gray-900 mb-4 text-xl border-b-2 pb-2">تفاصيل العقد:</h3>
          <div className="space-y-3 text-sm leading-relaxed">
            <p><strong>المادة 1 - طبيعة العمل:</strong></p>
            <p className="mr-4">{contract?.scope_of_work || "يتعهد الطرف الثاني بالعمل لدى الطرف الأول في الوظيفة المحددة أدناه."}</p>
            
            <p><strong>المادة 2 - المسمى الوظيفي والمسؤوليات:</strong></p>
            <p className="mr-4">{contract?.job_title || "___________"}</p>
            
            <p><strong>المادة 3 - مدة العقد:</strong></p>
            <p className="mr-4">
              من تاريخ: {contract?.start_date ? new Date(contract.start_date).toLocaleDateString('ar') : "___________"}
              {" "}إلى تاريخ: {contract?.end_date ? new Date(contract.end_date).toLocaleDateString('ar') : "___________"}
            </p>
            
            <p><strong>المادة 4 - الراتب والمزايا:</strong></p>
            <p className="mr-4">
              الراتب الأساسي: {contract?.total_amount?.toLocaleString()} {contract?.currency} شهرياً
            </p>
            
            <p><strong>المادة 5 - ساعات العمل:</strong></p>
            <p className="mr-4">من الأحد إلى الخميس، من الساعة 8:00 صباحاً إلى 5:00 مساءً</p>
            
            <p><strong>المادة 6 - الإجازات:</strong></p>
            <p className="mr-4">
              - إجازة سنوية: 30 يوماً<br/>
              - إجازات رسمية حسب قوانين الدولة<br/>
              - إجازة مرضية حسب قانون العمل
            </p>

            <p><strong>المادة 7 - إنهاء العقد:</strong></p>
            <p className="mr-4">
              يمكن لأي من الطرفين إنهاء العقد بإشعار مسبق مدته {contract?.notice_period || 30} يوماً.
            </p>

            <p><strong>المادة 8 - السرية:</strong></p>
            <p className="mr-4">
              يتعهد الطرف الثاني بالحفاظ على سرية جميع المعلومات المتعلقة بالشركة وعملائها.
            </p>
          </div>
        </div>

        {/* Terms */}
        {contract?.terms && (
          <div className="mb-8 bg-blue-50 p-4 rounded-lg">
            <h3 className="font-bold text-gray-900 mb-2">الشروط الإضافية:</h3>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{contract.terms}</p>
          </div>
        )}

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-8 mt-12 pt-8 border-t-2 border-gray-300">
          <div className="text-center">
            <div className="border-b-2 border-gray-400 pb-2 mb-2 h-24"></div>
            <p className="font-bold">الطرف الأول (صاحب العمل)</p>
            <p className="text-sm text-gray-600">{company?.name}</p>
            <p className="text-xs text-gray-500 mt-2">التاريخ: ___________</p>
          </div>
          <div className="text-center">
            <div className="border-b-2 border-gray-400 pb-2 mb-2 h-24"></div>
            <p className="font-bold">الطرف الثاني (الموظف)</p>
            <p className="text-sm text-gray-600">{contract?.client_name}</p>
            <p className="text-xs text-gray-500 mt-2">التاريخ: ___________</p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 pt-4 border-t border-gray-200 text-xs text-gray-500">
          <p>تم إنشاء هذا العقد بواسطة نظام ZIEN - {new Date().toLocaleDateString('ar')}</p>
        </div>
      </Card>
    </div>
  );
}