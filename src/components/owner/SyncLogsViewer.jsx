import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  RefreshCw, CheckCircle, XCircle, AlertTriangle, Clock,
  Search, Filter, Download, Calendar, Database, ArrowRight
} from "lucide-react";
import { motion } from "framer-motion";

export default function SyncLogsViewer({ companyId, language = 'ar', syncLogs = [] }) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const isRTL = language === 'ar';

  // بيانات تجريبية إذا لم تتوفر سجلات حقيقية
  const demoLogs = syncLogs.length > 0 ? syncLogs : [
    { id: '1', service: 'Google Calendar', status: 'success', records_synced: 45, created_date: new Date().toISOString(), direction: 'pull' },
    { id: '2', service: 'Slack', status: 'success', records_synced: 12, created_date: new Date(Date.now() - 3600000).toISOString(), direction: 'push' },
    { id: '3', service: 'Stripe', status: 'success', records_synced: 8, created_date: new Date(Date.now() - 7200000).toISOString(), direction: 'pull' },
    { id: '4', service: 'Outlook', status: 'failed', error_message: 'Token expired', created_date: new Date(Date.now() - 10800000).toISOString(), direction: 'pull' },
    { id: '5', service: 'Google Drive', status: 'success', records_synced: 156, created_date: new Date(Date.now() - 14400000).toISOString(), direction: 'push' },
  ];

  const filteredLogs = demoLogs.filter(log => {
    const matchesStatus = statusFilter === 'all' || log.status === statusFilter;
    const matchesSearch = log.service?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const successCount = demoLogs.filter(l => l.status === 'success').length;
  const failedCount = demoLogs.filter(l => l.status === 'failed').length;
  const totalRecords = demoLogs.reduce((sum, l) => sum + (l.records_synced || 0), 0);

  const getStatusConfig = (status) => {
    switch (status) {
      case 'success':
        return { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/20', label: isRTL ? 'ناجح' : 'Success' };
      case 'failed':
        return { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/20', label: isRTL ? 'فشل' : 'Failed' };
      case 'pending':
        return { icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-500/20', label: isRTL ? 'قيد الانتظار' : 'Pending' };
      default:
        return { icon: AlertTriangle, color: 'text-gray-400', bg: 'bg-gray-500/20', label: status };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <RefreshCw className="w-6 h-6 text-cyan-400" />
          {isRTL ? 'سجلات المزامنة' : 'Sync Logs'}
        </h2>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder={isRTL ? "بحث..." : "Search..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 bg-gray-800 border-gray-700 text-white w-48"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32 bg-gray-800 border-gray-700 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{isRTL ? 'الكل' : 'All'}</SelectItem>
              <SelectItem value="success">{isRTL ? 'ناجح' : 'Success'}</SelectItem>
              <SelectItem value="failed">{isRTL ? 'فشل' : 'Failed'}</SelectItem>
              <SelectItem value="pending">{isRTL ? 'قيد الانتظار' : 'Pending'}</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="border-gray-700 text-gray-300">
            <Download className="w-4 h-4 mr-2" />
            {isRTL ? 'تصدير' : 'Export'}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gray-800/50 border-gray-700">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-black text-white">{demoLogs.length}</p>
            <p className="text-gray-400 text-sm">{isRTL ? 'إجمالي العمليات' : 'Total Operations'}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-black text-green-400">{successCount}</p>
            <p className="text-gray-400 text-sm">{isRTL ? 'ناجحة' : 'Successful'}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/20 to-pink-500/20 border-red-500/30">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-black text-red-400">{failedCount}</p>
            <p className="text-gray-400 text-sm">{isRTL ? 'فاشلة' : 'Failed'}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-cyan-500/30">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-black text-cyan-400">{totalRecords}</p>
            <p className="text-gray-400 text-sm">{isRTL ? 'سجل مزامن' : 'Records Synced'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Logs List */}
      <Card className="bg-gray-800/50 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">{isRTL ? 'سجل العمليات' : 'Operation Logs'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredLogs.map((log, index) => {
              const statusConfig = getStatusConfig(log.status);
              const StatusIcon = statusConfig.icon;

              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-4 bg-gray-700/30 rounded-xl hover:bg-gray-700/50 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl ${statusConfig.bg} flex items-center justify-center`}>
                      <StatusIcon className={`w-5 h-5 ${statusConfig.color}`} />
                    </div>
                    <div>
                      <p className="text-white font-medium">{log.service}</p>
                      <div className="flex items-center gap-2 text-gray-400 text-xs">
                        <Clock className="w-3 h-3" />
                        {new Date(log.created_date).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <Badge className={`${statusConfig.bg} ${statusConfig.color}`}>
                      {statusConfig.label}
                    </Badge>

                    {log.records_synced !== undefined && (
                      <div className="text-center">
                        <p className="text-white font-bold">{log.records_synced}</p>
                        <p className="text-gray-400 text-xs">{isRTL ? 'سجل' : 'records'}</p>
                      </div>
                    )}

                    <Badge variant="outline" className="border-gray-600 text-gray-400">
                      {log.direction === 'push' ? (
                        <><ArrowRight className="w-3 h-3 mr-1" /> Push</>
                      ) : (
                        <><ArrowRight className="w-3 h-3 mr-1 rotate-180" /> Pull</>
                      )}
                    </Badge>

                    {log.error_message && (
                      <p className="text-red-400 text-xs max-w-[150px] truncate">{log.error_message}</p>
                    )}
                  </div>
                </motion.div>
              );
            })}

            {filteredLogs.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>{isRTL ? 'لا توجد سجلات' : 'No logs found'}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}