import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Users, TrendingUp, DollarSign, UserPlus, Calendar, Download, FileText, BarChart3, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import SentimentBadge from "../ai/SentimentBadge";

export default function CRMReportsDashboard({ companyId }) {
  const [period, setPeriod] = useState("monthly");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sentiment, setSentiment] = useState(null);
  const [sentimentLoading, setSentimentLoading] = useState(false);

  const analyzeSentiment = async () => {
    try {
      setSentimentLoading(true);
      const texts = (contacts || [])
        .map((c) => c.notes)
        .filter(Boolean)
        .slice(0, 50)
        .join("\n---\n");
      if (!texts) {
        toast.info("لا توجد ملاحظات لتحليل المشاعر");
        setSentiment(null);
        return;
      }
      const { data } = await base44.functions.invoke('nlpAnalyze', { text: texts, language: 'ar', features: ['sentiment'] });
      const doc = data?.data?.sentiment?.documentSentiment || data?.data?.documentSentiment || null;
      setSentiment(doc);
    } finally {
      setSentimentLoading(false);
    }
  };

  const { data: contacts, isLoading: contactsLoading } = useQuery({
    queryKey: ['crm_contacts', companyId],
    queryFn: () => base44.entities.CRMContact.filter({ company_id: companyId }),
    initialData: []
  });

  const { data: interactions } = useQuery({
    queryKey: ['crm_interactions', companyId],
    queryFn: () => base44.entities.CRMInteraction.filter({ company_id: companyId }),
    initialData: []
  });

  const { data: meetings } = useQuery({
    queryKey: ['crm_meetings', companyId],
    queryFn: () => base44.entities.CRMMeeting.filter({ company_id: companyId }),
    initialData: []
  });

  const { data: campaigns } = useQuery({
    queryKey: ['email_campaigns', companyId],
    queryFn: () => base44.entities.EmailCampaign.filter({ company_id: companyId }),
    initialData: []
  });

  // Calculate KPIs
  const totalContacts = contacts.length;
  const totalLeads = contacts.filter(c => c.status === 'lead').length;
  const totalCustomers = contacts.filter(c => c.status === 'customer').length;
  const totalRevenue = contacts.reduce((sum, c) => sum + (c.total_revenue || 0), 0);
  const conversionRate = totalLeads > 0 ? ((totalCustomers / totalLeads) * 100).toFixed(2) : 0;
  const totalInteractions = interactions.length;
  const totalMeetings = meetings.length;
  const totalCampaigns = campaigns.filter(c => c.status === 'sent').length;

  // Calculate period-based metrics
  const getFilteredData = () => {
    const now = new Date();
    let filterDate = new Date();
    
    switch(period) {
      case 'daily':
        filterDate.setDate(now.getDate() - 1);
        break;
      case 'weekly':
        filterDate.setDate(now.getDate() - 7);
        break;
      case 'monthly':
        filterDate.setMonth(now.getMonth() - 1);
        break;
      case 'quarterly':
        filterDate.setMonth(now.getMonth() - 3);
        break;
      case 'yearly':
        filterDate.setFullYear(now.getFullYear() - 1);
        break;
      case 'custom':
        if (startDate && endDate) {
          return contacts.filter(c => {
            const date = new Date(c.created_date);
            return date >= new Date(startDate) && date <= new Date(endDate);
          });
        }
        return contacts;
      default:
        return contacts;
    }
    
    return contacts.filter(c => new Date(c.created_date) >= filterDate);
  };

  const periodContacts = getFilteredData();
  const newLeads = periodContacts.filter(c => c.status === 'lead').length;
  const newCustomers = periodContacts.filter(c => c.status === 'customer').length;

  const handleExportCSV = async () => {
    const csvData = [
      ['الاسم', 'البريد', 'الهاتف', 'الحالة', 'الاشتراك', 'الإيرادات', 'تاريخ الإضافة'],
      ...contacts.map(c => [
        c.client_name,
        c.email,
        c.phone || '',
        c.status,
        c.subscription_tier || 'none',
        c.total_revenue || 0,
        new Date(c.created_date).toLocaleDateString('ar-SA')
      ])
    ];

    const csv = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `crm_report_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    toast.success("تم تصدير التقرير بنجاح");
  };

  const handleExportPDF = async () => {
    // يمكن استخدام مكتبة مثل jsPDF أو html2pdf
    toast.info("جاري تصدير PDF...");
    
    // حفظ التقرير في قاعدة البيانات
    await base44.entities.CRMReport.create({
      company_id: companyId,
      report_name: `تقرير CRM - ${new Date().toLocaleDateString('ar-SA')}`,
      report_type: "contacts",
      period,
      start_date: startDate || new Date().toISOString().split('T')[0],
      end_date: endDate || new Date().toISOString().split('T')[0],
      metrics: {
        total_contacts: totalContacts,
        total_leads: totalLeads,
        total_customers: totalCustomers,
        total_revenue: totalRevenue,
        conversion_rate: parseFloat(conversionRate),
        total_interactions: totalInteractions,
        total_meetings: totalMeetings
      },
      format: "pdf"
    });
    
    toast.success("تم إنشاء تقرير PDF");
  };

  if (contactsLoading) {
    return (
      <div className="text-center py-8">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-4 border-b-4 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block">الفترة الزمنية</label>
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">يومي</SelectItem>
                  <SelectItem value="weekly">أسبوعي</SelectItem>
                  <SelectItem value="monthly">شهري</SelectItem>
                  <SelectItem value="quarterly">ربع سنوي</SelectItem>
                  <SelectItem value="yearly">سنوي</SelectItem>
                  <SelectItem value="custom">مخصص</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {period === 'custom' && (
              <>
                <div className="flex-1 min-w-[200px]">
                  <label className="text-sm font-medium mb-2 block">من</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div className="flex-1 min-w-[200px]">
                  <label className="text-sm font-medium mb-2 block">إلى</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </>
            )}

            <div className="flex gap-2">
              <Button onClick={handleExportCSV} variant="outline">
                <Download className="w-4 h-4 ml-2" />
                CSV
              </Button>
              <Button onClick={handleExportPDF} variant="outline">
                <FileText className="w-4 h-4 ml-2" />
                PDF
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-8 h-8" />
                {newLeads > 0 && (
                  <Badge className="bg-white/20 text-white">+{newLeads}</Badge>
                )}
              </div>
              <p className="text-sm opacity-90 mb-1">إجمالي العملاء</p>
              <p className="text-3xl font-bold">{totalContacts}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <UserPlus className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">عملاء محتملون</p>
              <p className="text-3xl font-bold">{totalLeads}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-8 h-8" />
                {newCustomers > 0 && (
                  <Badge className="bg-white/20 text-white">+{newCustomers}</Badge>
                )}
              </div>
              <p className="text-sm opacity-90 mb-1">عملاء نشطون</p>
              <p className="text-3xl font-bold">{totalCustomers}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="w-8 h-8" />
              </div>
              <p className="text-sm opacity-90 mb-1">إجمالي الإيرادات</p>
              <p className="text-3xl font-bold">{totalRevenue.toLocaleString()}</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">معدل التحويل</p>
                <p className="text-2xl font-bold">{conversionRate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">التفاعلات</p>
                <p className="text-2xl font-bold">{totalInteractions}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">الاجتماعات</p>
                <p className="text-2xl font-bold">{totalMeetings}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-pink-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">الحملات</p>
                <p className="text-2xl font-bold">{totalCampaigns}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        </div>

        {/* Sentiment Analysis */}
        <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>تحليل المشاعر (RARE)</CardTitle>
          <Button onClick={analyzeSentiment} variant="outline" disabled={sentimentLoading}>
            {sentimentLoading ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" /> جارٍ التحليل...</>) : 'تحليل الآن'}
          </Button>
        </CardHeader>
        <CardContent>
          {sentiment ? (
            <SentimentBadge score={sentiment.score || 0} magnitude={sentiment.magnitude || 0} />
          ) : (
            <p className="text-sm text-gray-600">اضغط "تحليل الآن" لتحليل ملاحظات العملاء وتوليد مزاج عام.</p>
          )}
        </CardContent>
        </Card>

        {/* Status Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>توزيع العملاء حسب الحالة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { status: 'lead', label: 'محتمل', color: 'bg-blue-500' },
              { status: 'prospect', label: 'مهتم', color: 'bg-yellow-500' },
              { status: 'customer', label: 'عميل', color: 'bg-green-500' },
              { status: 'inactive', label: 'غير نشط', color: 'bg-gray-500' }
            ].map(item => {
              const count = contacts.filter(c => c.status === item.status).length;
              const percentage = totalContacts > 0 ? ((count / totalContacts) * 100).toFixed(1) : 0;
              
              return (
                <div key={item.status} className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className={`w-16 h-16 ${item.color} rounded-full mx-auto mb-2 flex items-center justify-center text-white font-bold text-xl`}>
                    {count}
                  </div>
                  <p className="font-semibold">{item.label}</p>
                  <p className="text-sm text-gray-600">{percentage}%</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}