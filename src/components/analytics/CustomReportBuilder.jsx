import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Download, FileText, BarChart3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function CustomReportBuilder({ approvals, logs, communications }) {
  const [reportType, setReportType] = useState("summary");
  const [selectedMetrics, setSelectedMetrics] = useState([
    "total_actions",
    "success_rate",
    "avg_time"
  ]);
  const [dateRange, setDateRange] = useState("7days");

  const availableMetrics = [
    { id: "total_actions", label: "إجمالي الإجراءات", category: "أساسي" },
    { id: "success_rate", label: "معدل النجاح", category: "أساسي" },
    { id: "avg_time", label: "متوسط وقت الموافقة", category: "أساسي" },
    { id: "pending_count", label: "عدد المعلقة", category: "أساسي" },
    { id: "agent_performance", label: "أداء الوكلاء", category: "متقدم" },
    { id: "priority_distribution", label: "توزيع الأولويات", category: "متقدم" },
    { id: "action_types", label: "أنواع الإجراءات", category: "متقدم" },
    { id: "time_trends", label: "اتجاهات الوقت", category: "متقدم" },
    { id: "error_rate", label: "معدل الأخطاء", category: "صحة النظام" },
    { id: "critical_alerts", label: "التنبيهات الحرجة", category: "صحة النظام" }
  ];

  const toggleMetric = (metricId) => {
    setSelectedMetrics(prev =>
      prev.includes(metricId)
        ? prev.filter(id => id !== metricId)
        : [...prev, metricId]
    );
  };

  const generateReport = () => {
    const reportData = {
      generated_at: new Date().toISOString(),
      report_type: reportType,
      date_range: dateRange,
      metrics: {}
    };

    selectedMetrics.forEach(metricId => {
      reportData.metrics[metricId] = calculateMetric(metricId, approvals, logs, communications);
    });

    return reportData;
  };

  const exportReport = (format) => {
    const report = generateReport();
    let content, mimeType, extension;

    if (format === 'json') {
      content = JSON.stringify(report, null, 2);
      mimeType = 'application/json';
      extension = 'json';
    } else if (format === 'csv') {
      content = convertToCSV(report);
      mimeType = 'text/csv';
      extension = 'csv';
    } else if (format === 'txt') {
      content = convertToText(report);
      mimeType = 'text/plain';
      extension = 'txt';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `system_report_${Date.now()}.${extension}`;
    link.click();
  };

  const reportPreview = generateReport();

  return (
    <div className="space-y-6">
      {/* Report Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-purple-600" />
            إعدادات التقرير
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">نوع التقرير</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="summary">ملخص تنفيذي</SelectItem>
                  <SelectItem value="detailed">تقرير مفصل</SelectItem>
                  <SelectItem value="performance">تقرير الأداء</SelectItem>
                  <SelectItem value="health">صحة النظام</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">النطاق الزمني</label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="24hours">آخر 24 ساعة</SelectItem>
                  <SelectItem value="7days">آخر 7 أيام</SelectItem>
                  <SelectItem value="30days">آخر 30 يوم</SelectItem>
                  <SelectItem value="90days">آخر 90 يوم</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Metrics Selection */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-3 block">المؤشرات المطلوبة</label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {availableMetrics.map(metric => (
                <div key={metric.id} className="flex items-start space-x-2 space-x-reverse">
                  <Checkbox
                    id={metric.id}
                    checked={selectedMetrics.includes(metric.id)}
                    onCheckedChange={() => toggleMetric(metric.id)}
                  />
                  <div className="flex-1">
                    <label
                      htmlFor={metric.id}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {metric.label}
                    </label>
                    <Badge variant="outline" className="text-xs mt-1 mr-2">
                      {metric.category}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Export Buttons */}
          <div className="flex gap-3 mt-6 pt-6 border-t">
            <Button onClick={() => exportReport('json')} variant="outline">
              <Download className="w-4 h-4 ml-2" />
              تصدير JSON
            </Button>
            <Button onClick={() => exportReport('csv')} variant="outline">
              <Download className="w-4 h-4 ml-2" />
              تصدير CSV
            </Button>
            <Button onClick={() => exportReport('txt')} variant="outline">
              <Download className="w-4 h-4 ml-2" />
              تصدير TXT
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Report Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            معاينة التقرير
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 rounded-xl p-6 font-mono text-sm">
            <pre className="whitespace-pre-wrap overflow-x-auto">
              {JSON.stringify(reportPreview, null, 2)}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function calculateMetric(metricId, approvals, logs, communications) {
  switch (metricId) {
    case "total_actions":
      return approvals.length;
    
    case "success_rate":
      return approvals.length > 0
        ? Math.round((approvals.filter(a => a.status === 'executed').length / approvals.length) * 100)
        : 0;
    
    case "avg_time":
      const withTime = approvals.filter(a => a.approved_at && a.created_date);
      if (withTime.length === 0) return 0;
      const avgMs = withTime.reduce((sum, a) => {
        return sum + (new Date(a.approved_at) - new Date(a.created_date));
      }, 0) / withTime.length;
      return Math.round(avgMs / (1000 * 60));
    
    case "pending_count":
      return approvals.filter(a => a.status === 'pending').length;
    
    case "agent_performance":
      const byAgent = {};
      approvals.forEach(a => {
        const agent = a.requested_by || 'Unknown';
        byAgent[agent] = (byAgent[agent] || 0) + 1;
      });
      return byAgent;
    
    case "priority_distribution":
      const byPriority = {};
      approvals.forEach(a => {
        const priority = a.priority || 'medium';
        byPriority[priority] = (byPriority[priority] || 0) + 1;
      });
      return byPriority;
    
    case "action_types":
      const byType = {};
      approvals.forEach(a => {
        const type = a.action_type || 'unknown';
        byType[type] = (byType[type] || 0) + 1;
      });
      return byType;
    
    case "time_trends":
      return "تحليل الاتجاهات الزمنية";
    
    case "error_rate":
      const errors = logs.filter(l => l.severity === 'critical' || l.severity === 'high').length;
      return logs.length > 0 ? Math.round((errors / logs.length) * 100) : 0;
    
    case "critical_alerts":
      return logs.filter(l => l.severity === 'critical' && !l.auto_resolved).length;
    
    default:
      return "N/A";
  }
}

function convertToCSV(report) {
  let csv = `System Analytics Report\nGenerated: ${new Date(report.generated_at).toLocaleString('ar-SA')}\nType: ${report.report_type}\nDate Range: ${report.date_range}\n\n`;
  
  csv += "Metric,Value\n";
  Object.entries(report.metrics).forEach(([key, value]) => {
    const displayValue = typeof value === 'object' ? JSON.stringify(value) : value;
    csv += `${key},${displayValue}\n`;
  });
  
  return csv;
}

function convertToText(report) {
  let text = `=== SYSTEM ANALYTICS REPORT ===\n\n`;
  text += `Generated: ${new Date(report.generated_at).toLocaleString('ar-SA')}\n`;
  text += `Report Type: ${report.report_type}\n`;
  text += `Date Range: ${report.date_range}\n\n`;
  text += `=== METRICS ===\n\n`;
  
  Object.entries(report.metrics).forEach(([key, value]) => {
    text += `${key}:\n`;
    if (typeof value === 'object') {
      text += JSON.stringify(value, null, 2) + '\n\n';
    } else {
      text += `  ${value}\n\n`;
    }
  });
  
  return text;
}