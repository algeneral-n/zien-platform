import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { FileText, Download, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";

/**
 * مولد التقارير المخصصة - RARE AI
 * يسمح للمستخدم بإنشاء تقارير قابلة للتخصيص بناءً على معايير محددة
 */
export default function CustomReportGenerator({ companyId }) {
  const [generating, setGenerating] = useState(false);
  const [reportConfig, setReportConfig] = useState({
    title: "",
    description: "",
    dateRange: "last_30_days",
    includeInvoices: true,
    includePayments: true,
    includeExpenses: true,
    includeContracts: false,
    includeAnalytics: true,
    format: "pdf",
    insights: true
  });

  const generateReport = async () => {
    if (!reportConfig.title) {
      toast.error("الرجاء إدخال عنوان التقرير");
      return;
    }

    setGenerating(true);

    try {
      // جمع البيانات حسب التكوين
      const data = {};

      if (reportConfig.includeInvoices) {
        data.invoices = await base44.entities.Invoice.filter(
          companyId ? { company_id: companyId } : {}
        );
      }

      if (reportConfig.includePayments) {
        data.payments = await base44.entities.Payment.filter(
          companyId ? { company_id: companyId } : {}
        );
      }

      if (reportConfig.includeExpenses) {
        data.expenses = await base44.entities.Expense.filter(
          companyId ? { company_id: companyId } : {}
        );
      }

      if (reportConfig.includeContracts) {
        data.contracts = await base44.entities.Contract.filter(
          companyId ? { company_id: companyId } : {}
        );
      }

      // استخدام RARE AI لإنشاء التقرير
      const report = await base44.integrations.Core.InvokeLLM({
        prompt: `
          أنت RARE AI - خبير تقارير الأعمال. قم بإنشاء تقرير احترافي شامل بناءً على المعلومات التالية:
          
          عنوان التقرير: ${reportConfig.title}
          الوصف: ${reportConfig.description}
          النطاق الزمني: ${reportConfig.dateRange}
          
          البيانات:
          ${JSON.stringify(data, null, 2)}
          
          قدم تقريراً شاملاً يتضمن:
          1. ملخص تنفيذي
          2. التحليلات الرئيسية
          3. الاتجاهات والأنماط
          ${reportConfig.insights ? "4. رؤى وتوصيات استراتيجية" : ""}
          5. الخلاصة والخطوات التالية
          
          اجعل التقرير احترافياً ومنظماً ومفيداً لاتخاذ القرارات.
        `,
        response_json_schema: {
          type: "object",
          properties: {
            executive_summary: { type: "string" },
            key_metrics: {
              type: "object",
              properties: {
                total_revenue: { type: "number" },
                total_expenses: { type: "number" },
                net_profit: { type: "number" },
                invoice_count: { type: "number" },
                payment_rate: { type: "number" }
              }
            },
            trends_analysis: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  trend: { type: "string" },
                  direction: { type: "string" },
                  significance: { type: "string" }
                }
              }
            },
            insights: {
              type: "array",
              items: { type: "string" }
            },
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  recommendation: { type: "string" },
                  priority: { type: "string" },
                  expected_outcome: { type: "string" }
                }
              }
            },
            conclusion: { type: "string" },
            next_steps: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      });

      // حفظ التقرير
      await base44.entities.ScheduledReport.create({
        company_id: companyId,
        report_type: "custom",
        title: reportConfig.title,
        description: reportConfig.description,
        report_data: JSON.stringify(report),
        status: "completed"
      });

      // عرض التقرير
      displayReport(report);
      
      toast.success("✅ تم إنشاء التقرير بنجاح");
    } catch (error) {
      console.error("Report generation error:", error);
      toast.error("فشل إنشاء التقرير");
    } finally {
      setGenerating(false);
    }
  };

  const displayReport = (report) => {
    // فتح نافذة جديدة بالتقرير
    const reportWindow = window.open("", "_blank");
    reportWindow.document.write(`
      <!DOCTYPE html>
      <html dir="rtl">
      <head>
        <meta charset="UTF-8">
        <title>${reportConfig.title}</title>
        <style>
          body {
            font-family: 'Tajawal', Arial, sans-serif;
            max-width: 900px;
            margin: 40px auto;
            padding: 20px;
            background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
          }
          .header {
            background: linear-gradient(135deg, #00B4D8 0%, #0077B6 100%);
            color: white;
            padding: 30px;
            border-radius: 15px;
            margin-bottom: 30px;
            text-align: center;
          }
          .section {
            background: white;
            padding: 25px;
            margin-bottom: 20px;
            border-radius: 12px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          }
          h1 { margin: 0; font-size: 32px; }
          h2 { color: #0077B6; border-bottom: 3px solid #00B4D8; padding-bottom: 10px; }
          .metric { 
            display: inline-block;
            background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
            padding: 15px 25px;
            margin: 10px;
            border-radius: 10px;
            border: 2px solid #00B4D8;
          }
          .metric-value { font-size: 28px; font-weight: bold; color: #0077B6; }
          .metric-label { font-size: 12px; color: #64748b; }
          ul { list-style: none; padding: 0; }
          li { padding: 10px; margin: 8px 0; background: #f8fafc; border-right: 4px solid #00B4D8; border-radius: 5px; }
          .recommendation { background: linear-gradient(90deg, #fef3c7 0%, #fde68a 100%); border-right-color: #f59e0b; }
          .insight { background: linear-gradient(90deg, #ddd6fe 0%, #c4b5fd 100%); border-right-color: #8b5cf6; }
          @media print {
            body { background: white; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📊 ${reportConfig.title}</h1>
          <p>${reportConfig.description}</p>
          <p style="font-size: 14px; opacity: 0.9;">تاريخ الإنشاء: ${new Date().toLocaleDateString('ar-SA')}</p>
          <p style="font-size: 12px; opacity: 0.8;">🤖 مولد بواسطة RARE AI</p>
        </div>

        <div class="section">
          <h2>📋 الملخص التنفيذي</h2>
          <p>${report.executive_summary}</p>
        </div>

        <div class="section">
          <h2>📊 المؤشرات الرئيسية</h2>
          <div style="text-align: center;">
            <div class="metric">
              <div class="metric-value">${report.key_metrics.total_revenue?.toLocaleString()} د.إ</div>
              <div class="metric-label">إجمالي الإيرادات</div>
            </div>
            <div class="metric">
              <div class="metric-value">${report.key_metrics.total_expenses?.toLocaleString()} د.إ</div>
              <div class="metric-label">إجمالي المصروفات</div>
            </div>
            <div class="metric">
              <div class="metric-value">${report.key_metrics.net_profit?.toLocaleString()} د.إ</div>
              <div class="metric-label">صافي الربح</div>
            </div>
            <div class="metric">
              <div class="metric-value">${report.key_metrics.payment_rate?.toFixed(1)}%</div>
              <div class="metric-label">نسبة التحصيل</div>
            </div>
          </div>
        </div>

        <div class="section">
          <h2>📈 تحليل الاتجاهات</h2>
          <ul>
            ${report.trends_analysis.map(t => `
              <li>
                <strong>${t.trend}</strong> - ${t.direction} 
                <br/><small style="color: #64748b;">${t.significance}</small>
              </li>
            `).join('')}
          </ul>
        </div>

        ${reportConfig.insights ? `
          <div class="section">
            <h2>💡 رؤى استراتيجية</h2>
            <ul>
              ${report.insights.map(insight => `<li class="insight">${insight}</li>`).join('')}
            </ul>
          </div>
        ` : ''}

        <div class="section">
          <h2>🎯 التوصيات</h2>
          <ul>
            ${report.recommendations.map(rec => `
              <li class="recommendation">
                <strong>${rec.recommendation}</strong> [${rec.priority === "high" ? "🔥 عاجل" : rec.priority === "medium" ? "⚡ مهم" : "✓ عادي"}]
                <br/><small style="color: #92400e;">النتيجة المتوقعة: ${rec.expected_outcome}</small>
              </li>
            `).join('')}
          </ul>
        </div>

        <div class="section">
          <h2>✅ الخلاصة والخطوات التالية</h2>
          <p>${report.conclusion}</p>
          <ul>
            ${report.next_steps.map(step => `<li>${step}</li>`).join('')}
          </ul>
        </div>

        <div class="section" style="text-align: center; background: linear-gradient(135deg, #00B4D8 0%, #0077B6 100%); color: white;">
          <p style="margin: 0;">🤖 تقرير مولد بواسطة RARE AI - منصة ZIEN</p>
          <p style="font-size: 12px; opacity: 0.8; margin: 5px 0 0 0;">support@zien.ae | www.zien.ae</p>
        </div>

        <div class="no-print" style="text-align: center; margin-top: 30px;">
          <button onclick="window.print()" style="
            background: linear-gradient(135deg, #00B4D8 0%, #0077B6 100%);
            color: white;
            border: none;
            padding: 15px 40px;
            border-radius: 10px;
            font-size: 16px;
            font-weight: bold;
            cursor: pointer;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
          ">
            🖨️ طباعة التقرير
          </button>
        </div>
      </body>
      </html>
    `);
  };

  return (
    <Card dir="rtl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-600" />
          مولد التقارير المخصصة
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>عنوان التقرير *</Label>
          <Input
            value={reportConfig.title}
            onChange={(e) => setReportConfig({ ...reportConfig, title: e.target.value })}
            placeholder="مثال: التقرير المالي الربع سنوي Q1 2025"
          />
        </div>

        <div>
          <Label>وصف التقرير</Label>
          <Textarea
            value={reportConfig.description}
            onChange={(e) => setReportConfig({ ...reportConfig, description: e.target.value })}
            placeholder="وصف مختصر لهدف التقرير..."
            rows={3}
          />
        </div>

        <div>
          <Label>النطاق الزمني</Label>
          <Select value={reportConfig.dateRange} onValueChange={(v) => setReportConfig({ ...reportConfig, dateRange: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last_7_days">آخر 7 أيام</SelectItem>
              <SelectItem value="last_30_days">آخر 30 يوم</SelectItem>
              <SelectItem value="last_90_days">آخر 90 يوم</SelectItem>
              <SelectItem value="this_month">هذا الشهر</SelectItem>
              <SelectItem value="last_month">الشهر الماضي</SelectItem>
              <SelectItem value="this_quarter">هذا الربع</SelectItem>
              <SelectItem value="this_year">هذا العام</SelectItem>
              <SelectItem value="all_time">كل الفترة</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <Label>تضمين البيانات:</Label>
          
          <div className="flex items-center gap-2">
            <Checkbox 
              checked={reportConfig.includeInvoices} 
              onCheckedChange={(v) => setReportConfig({ ...reportConfig, includeInvoices: v })}
            />
            <label className="text-sm">الفواتير</label>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox 
              checked={reportConfig.includePayments} 
              onCheckedChange={(v) => setReportConfig({ ...reportConfig, includePayments: v })}
            />
            <label className="text-sm">المدفوعات</label>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox 
              checked={reportConfig.includeExpenses} 
              onCheckedChange={(v) => setReportConfig({ ...reportConfig, includeExpenses: v })}
            />
            <label className="text-sm">المصروفات</label>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox 
              checked={reportConfig.includeContracts} 
              onCheckedChange={(v) => setReportConfig({ ...reportConfig, includeContracts: v })}
            />
            <label className="text-sm">العقود</label>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox 
              checked={reportConfig.includeAnalytics} 
              onCheckedChange={(v) => setReportConfig({ ...reportConfig, includeAnalytics: v })}
            />
            <label className="text-sm">التحليلات والرسوم البيانية</label>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox 
              checked={reportConfig.insights} 
              onCheckedChange={(v) => setReportConfig({ ...reportConfig, insights: v })}
            />
            <label className="text-sm">🤖 رؤى وتوصيات RARE AI</label>
          </div>
        </div>

        <Button 
          onClick={generateReport}
          disabled={generating}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600"
        >
          {generating ? (
            <>
              <Loader2 className="w-4 h-4 ml-2 animate-spin" />
              جاري الإنشاء...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 ml-2" />
              إنشاء التقرير
            </>
          )}
        </Button>

        <p className="text-xs text-gray-500 text-center">
          🤖 مدعوم بتقنية RARE AI للتحليلات المتقدمة
        </p>
      </CardContent>
    </Card>
  );
}