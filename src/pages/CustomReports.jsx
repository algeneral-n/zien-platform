import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { FileText, Plus, Calendar, Mail, BarChart3, Download } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function CustomReports() {
  const [user, setUser] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    report_type: "invoices",
    schedule: "once",
    recipients: [],
    filters: {},
    columns: []
  });

  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const { data: scheduledReports = [] } = useQuery({
    queryKey: ['scheduled_reports'],
    queryFn: () => base44.entities.ScheduledReport.list('-created_date')
  });

  const createReportMutation = useMutation({
    mutationFn: (data) => base44.entities.ScheduledReport.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['scheduled_reports']);
      setShowDialog(false);
      toast.success('تم إنشاء التقرير');
    }
  });

  const generateReport = async (type) => {
    toast.info('جاري إنشاء التقرير...');
    
    let data = [];
    if (type === 'invoices') {
      const invoices = await base44.entities.Invoice.list();
      data = invoices.map(i => ({
        number: i.invoice_number,
        client: i.client_name,
        amount: i.total_amount,
        status: i.status,
        date: i.issue_date
      }));
    } else if (type === 'contracts') {
      const contracts = await base44.entities.Contract.list();
      data = contracts.map(c => ({
        title: c.title,
        client: c.client_name,
        value: c.contract_value,
        status: c.status,
        start: c.start_date
      }));
    }
    
    setReportData(data);
    toast.success('تم إنشاء التقرير');
  };

  const exportReport = () => {
    if (!reportData) return;
    
    const csv = [
      Object.keys(reportData[0]).join(','),
      ...reportData.map(row => Object.values(row).join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${Date.now()}.csv`;
    a.click();
    toast.success('تم تصدير التقرير');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createReportMutation.mutate({
      ...formData,
      created_by: user.email,
      recipients: [user.email]
    });
  };

  // Chart data
  const chartData = reportData ? [
    { name: 'يناير', value: 45000 },
    { name: 'فبراير', value: 52000 },
    { name: 'مارس', value: 48000 },
    { name: 'أبريل', value: reportData.reduce((sum, r) => sum + (r.amount || r.value || 0), 0) }
  ] : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-500 to-cyan-600 rounded-3xl p-8 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
              <BarChart3 className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">التقارير المخصصة</h1>
              <p className="text-lg text-white/90">أنشئ وجدول تقاريرك الخاصة</p>
            </div>
          </div>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button className="bg-white text-blue-600 hover:bg-blue-50">
                <Plus className="w-4 h-4 ml-2" />
                تقرير جديد
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>إنشاء تقرير مجدول</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div>
                  <Label>اسم التقرير *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label>نوع التقرير</Label>
                  <Select value={formData.report_type} onValueChange={(v) => setFormData({...formData, report_type: v})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="invoices">الفواتير</SelectItem>
                      <SelectItem value="contracts">العقود</SelectItem>
                      <SelectItem value="payments">المدفوعات</SelectItem>
                      <SelectItem value="tasks">المهام</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>الجدولة</Label>
                  <Select value={formData.schedule} onValueChange={(v) => setFormData({...formData, schedule: v})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="once">مرة واحدة</SelectItem>
                      <SelectItem value="daily">يومياً</SelectItem>
                      <SelectItem value="weekly">أسبوعياً</SelectItem>
                      <SelectItem value="monthly">شهرياً</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full">
                  إنشاء التقرير
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      {/* Quick Reports */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => generateReport('invoices')}>
          <CardContent className="p-6 text-center">
            <FileText className="w-12 h-12 text-green-600 mx-auto mb-3" />
            <p className="font-semibold">تقرير الفواتير</p>
            <p className="text-xs text-gray-500 mt-1">جميع الفواتير والمبيعات</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => generateReport('contracts')}>
          <CardContent className="p-6 text-center">
            <FileText className="w-12 h-12 text-indigo-600 mx-auto mb-3" />
            <p className="font-semibold">تقرير العقود</p>
            <p className="text-xs text-gray-500 mt-1">العقود النشطة والمنتهية</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardContent className="p-6 text-center">
            <BarChart3 className="w-12 h-12 text-blue-600 mx-auto mb-3" />
            <p className="font-semibold">تقرير شامل</p>
            <p className="text-xs text-gray-500 mt-1">نظرة عامة على الأعمال</p>
          </CardContent>
        </Card>
      </div>

      {/* Report Data & Charts */}
      {reportData && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>بيانات التقرير</CardTitle>
              <Button onClick={exportReport} variant="outline">
                <Download className="w-4 h-4 ml-2" />
                تصدير CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    {Object.keys(reportData[0]).map(key => (
                      <th key={key} className="p-2 text-right">{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reportData.slice(0, 10).map((row, i) => (
                    <tr key={i} className="border-b hover:bg-gray-50">
                      {Object.values(row).map((val, j) => (
                        <td key={j} className="p-2">{val}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Scheduled Reports */}
      <Card>
        <CardHeader>
          <CardTitle>التقارير المجدولة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {scheduledReports.map((report, index) => (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-semibold">{report.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline">{report.report_type}</Badge>
                    <Badge>{report.schedule}</Badge>
                    {report.is_active ? (
                      <Badge className="bg-green-100 text-green-700">نشط</Badge>
                    ) : (
                      <Badge variant="outline">معطل</Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <Calendar className="w-4 h-4 text-gray-400" />
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}