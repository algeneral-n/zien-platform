import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Download, FileText, FileSpreadsheet, Loader2, FileJson, Printer } from "lucide-react";

export default function ExportButton({ data, filename, reportTitle, showExcel = true }) {
  const [exporting, setExporting] = useState(false);

  const exportToCSV = () => {
    setExporting(true);
    try {
      // Handle multiple sheets if data is an object
      const datasets = Array.isArray(data) ? { data } : data;
      
      Object.entries(datasets).forEach(([sheetName, sheetData]) => {
        if (!Array.isArray(sheetData) || sheetData.length === 0) return;
        
        // Convert data to CSV
        const headers = Object.keys(sheetData[0] || {});
        const csvContent = [
          // Add UTF-8 BOM for Arabic support
          '\ufeff',
          headers.join(','),
          ...sheetData.map(row => 
            headers.map(header => {
              const value = row[header] || '';
              // Escape commas and quotes
              return `"${String(value).replace(/"/g, '""')}"`;
            }).join(',')
          )
        ].join('\n');

        // Create download link
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        const suffix = Object.keys(datasets).length > 1 ? `_${sheetName}` : '';
        link.download = `${filename}${suffix}_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
      });
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('فشل تصدير الملف');
    } finally {
      setExporting(false);
    }
  };

  const exportToJSON = () => {
    setExporting(true);
    try {
      const exportData = {
        report_title: reportTitle,
        generated_at: new Date().toISOString(),
        data: data
      };
      const jsonContent = JSON.stringify(exportData, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${filename}_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
    } catch (error) {
      console.error('Error exporting JSON:', error);
      alert('فشل تصدير الملف');
    } finally {
      setExporting(false);
    }
  };

  const exportToExcel = () => {
    setExporting(true);
    try {
      // Create Excel-compatible HTML
      const datasets = Array.isArray(data) ? { Sheet1: data } : data;
      
      let excelContent = '<html><head><meta charset="utf-8"/></head><body>';
      
      Object.entries(datasets).forEach(([sheetName, sheetData]) => {
        if (!Array.isArray(sheetData) || sheetData.length === 0) return;
        
        excelContent += `<h2>${sheetName}</h2>`;
        excelContent += '<table border="1">';
        
        // Headers
        const headers = Object.keys(sheetData[0] || {});
        excelContent += '<tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr>';
        
        // Rows
        sheetData.forEach(row => {
          excelContent += '<tr>' + headers.map(h => `<td>${row[h] || ''}</td>`).join('') + '</tr>';
        });
        
        excelContent += '</table><br/>';
      });
      
      excelContent += '</body></html>';
      
      const blob = new Blob(['\ufeff' + excelContent], { type: 'application/vnd.ms-excel' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${filename}_${new Date().toISOString().split('T')[0]}.xls`;
      link.click();
    } catch (error) {
      console.error('Error exporting Excel:', error);
      alert('فشل تصدير الملف');
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          disabled={exporting}
          className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700"
        >
          {exporting ? (
            <>
              <Loader2 className="w-4 h-4 ml-2 animate-spin" />
              جاري التصدير...
            </>
          ) : (
            <>
              <Download className="w-4 h-4 ml-2" />
              تصدير التقرير
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={exportToCSV}>
          <FileSpreadsheet className="w-4 h-4 ml-2 text-green-600" />
          تصدير CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportToJSON}>
          <FileJson className="w-4 h-4 ml-2 text-blue-600" />
          تصدير JSON
        </DropdownMenuItem>
        {showExcel && (
          <DropdownMenuItem onClick={exportToExcel}>
            <FileSpreadsheet className="w-4 h-4 ml-2 text-orange-600" />
            تصدير Excel
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={handlePrint}>
          <Printer className="w-4 h-4 ml-2 text-purple-600" />
          طباعة (PDF)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}