import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function CompanyExport({ companies }) {
  const [exporting, setExporting] = useState(false);

  const exportToCSV = () => {
    setExporting(true);
    
    try {
      // CSV Headers
      const headers = [
        "الاسم العربي",
        "الاسم الإنجليزي",
        "رقم الرخصة",
        "الرقم الضريبي",
        "البريد الإلكتروني",
        "الهاتف",
        "المدينة",
        "الدولة",
        "الحالة",
        "قطاع العمل",
        "عدد الموظفين",
        "الاشتراك",
        "تاريخ الإنشاء"
      ].join(",");

      // CSV Rows
      const rows = companies.map(company => [
        `"${company.name || ""}"`,
        `"${company.name_en || ""}"`,
        `"${company.trade_license || ""}"`,
        `"${company.tax_number || ""}"`,
        `"${company.email || ""}"`,
        `"${company.phone || ""}"`,
        `"${company.city || ""}"`,
        `"${company.country || ""}"`,
        `"${company.status || ""}"`,
        `"${company.industry || ""}"`,
        company.employee_count || "",
        `"${company.subscription_tier || ""}"`,
        `"${new Date(company.created_date).toLocaleDateString('ar-SA')}"`
      ].join(","));

      const csvContent = [headers, ...rows].join("\n");
      
      // Add BOM for UTF-8 Excel compatibility
      const BOM = "\uFEFF";
      const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
      
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      
      link.setAttribute("href", url);
      link.setAttribute("download", `companies_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = "hidden";
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("✅ تم تصدير البيانات بنجاح!");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("❌ حدث خطأ أثناء التصدير");
    } finally {
      setExporting(false);
    }
  };

  return (
    <Button
      onClick={exportToCSV}
      disabled={exporting || companies.length === 0}
      className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white"
    >
      {exporting ? (
        <>
          <Loader2 className="w-4 h-4 ml-2 animate-spin" />
          جاري التصدير...
        </>
      ) : (
        <>
          <Download className="w-4 h-4 ml-2" />
          تصدير CSV ({companies.length})
        </>
      )}
    </Button>
  );
}