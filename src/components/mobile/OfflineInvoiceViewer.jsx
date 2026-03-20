import React, { useState, useEffect } from 'react';
import { WifiOff, FileText, Download, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function OfflineInvoiceViewer() {
  const [offlineInvoices, setOfflineInvoices] = useState([]);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    loadOfflineInvoices();

    const handleOnline = () => {
      setIsOffline(false);
      toast.success('تم الاتصال بالإنترنت');
    };

    const handleOffline = () => {
      setIsOffline(true);
      toast.error('لا يوجد اتصال بالإنترنت');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadOfflineInvoices = () => {
    try {
      const cached = localStorage.getItem('offline_invoices');
      if (cached) {
        setOfflineInvoices(JSON.parse(cached));
      }
    } catch (error) {
      console.error('Error loading offline invoices:', error);
    }
  };

  const saveForOffline = (invoice) => {
    try {
      const current = JSON.parse(localStorage.getItem('offline_invoices') || '[]');
      const updated = [invoice, ...current.filter(i => i.id !== invoice.id)].slice(0, 20);
      localStorage.setItem('offline_invoices', JSON.stringify(updated));
      setOfflineInvoices(updated);
      toast.success('تم حفظ الفاتورة للوضع دون اتصال');
    } catch (error) {
      toast.error('خطأ في الحفظ');
    }
  };

  if (!isOffline && offlineInvoices.length === 0) return null;

  return (
    <div className="mb-6">
      {isOffline && (
        <Card className="border-2 border-orange-500 bg-orange-50 dark:bg-orange-950 mb-4">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <WifiOff className="w-6 h-6 text-orange-600" />
              <div>
                <p className="font-bold text-orange-900 dark:text-orange-200">
                  وضع عدم الاتصال
                </p>
                <p className="text-sm text-orange-700 dark:text-orange-300">
                  تعرض الفواتير المحفوظة محلياً
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            الفواتير المحفوظة ({offlineInvoices.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {offlineInvoices.slice(0, 10).map((invoice) => (
              <div
                key={invoice.id}
                className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex-1">
                    <p className="font-bold text-sm">{invoice.invoice_number}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {invoice.client_name}
                    </p>
                  </div>
                  <Badge
                    className={
                      invoice.status === 'مدفوعة'
                        ? 'bg-green-500'
                        : invoice.status === 'معلقة'
                        ? 'bg-orange-500'
                        : 'bg-gray-500'
                    }
                  >
                    {invoice.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-lg font-bold text-blue-600">
                    {invoice.total_amount} {invoice.currency}
                  </p>
                  <Button size="sm" variant="outline">
                    <Eye className="w-4 h-4 ml-1" />
                    عرض
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// دالة مساعدة للاستخدام في صفحات أخرى
export const saveInvoiceOffline = (invoice) => {
  try {
    const current = JSON.parse(localStorage.getItem('offline_invoices') || '[]');
    const updated = [invoice, ...current.filter(i => i.id !== invoice.id)].slice(0, 20);
    localStorage.setItem('offline_invoices', JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('Error saving offline:', error);
    return false;
  }
};