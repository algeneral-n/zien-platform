import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  WifiOff, Wifi, Download, CheckCircle, 
  FileText, DollarSign, Folder, RefreshCw
} from "lucide-react";
import { toast } from "sonner";

const CACHE_KEY = 'zien_offline_data';
const CACHE_TIMESTAMP_KEY = 'zien_offline_timestamp';
const SYNC_QUEUE_KEY = 'zien_sync_queue';

export default function OfflineManager() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [cacheStats, setCacheStats] = useState({ 
    invoices: 0, 
    contracts: 0, 
    documents: 0 
  });
  const [syncQueue, setSyncQueue] = useState([]);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success("🟢 عدت متصلاً بالإنترنت");
      syncPendingData();
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.warning("🔴 أنت غير متصل - البيانات المحفوظة متاحة");
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    loadCacheStats();
    loadSyncQueue();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadCacheStats = () => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const data = JSON.parse(cached);
        setCacheStats({
          invoices: data.invoices?.length || 0,
          contracts: data.contracts?.length || 0,
          documents: data.documents?.length || 0
        });
      }
    } catch (error) {
      console.error('Error loading cache stats:', error);
    }
  };

  const loadSyncQueue = () => {
    try {
      const queue = localStorage.getItem(SYNC_QUEUE_KEY);
      if (queue) {
        setSyncQueue(JSON.parse(queue));
      }
    } catch (error) {
      console.error('Error loading sync queue:', error);
    }
  };

  const downloadForOffline = async () => {
    try {
      const user = await base44.auth.me();
      
      toast.loading("جاري تحميل البيانات...");

      const [invoices, contracts, documents] = await Promise.all([
        base44.entities.Invoice.filter({ created_by: user.email }, '-created_date', 50),
        base44.entities.Contract.filter({ created_by: user.email }, '-created_date', 50),
        base44.entities.ClientDocument.filter({ uploaded_by: user.email }, '-created_date', 20)
      ]);

      const offlineData = {
        invoices,
        contracts,
        documents,
        timestamp: new Date().toISOString()
      };

      localStorage.setItem(CACHE_KEY, JSON.stringify(offlineData));
      localStorage.setItem(CACHE_TIMESTAMP_KEY, offlineData.timestamp);

      setCacheStats({
        invoices: invoices.length,
        contracts: contracts.length,
        documents: documents.length
      });

      toast.success("✅ تم تحميل البيانات للعمل بدون إنترنت");

    } catch (error) {
      console.error('Error downloading offline data:', error);
      toast.error("فشل تحميل البيانات");
    }
  };

  const addToSyncQueue = (action, entity, data) => {
    const queue = JSON.parse(localStorage.getItem(SYNC_QUEUE_KEY) || '[]');
    
    queue.push({
      id: Date.now(),
      action,
      entity,
      data,
      timestamp: new Date().toISOString()
    });

    localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue));
    setSyncQueue(queue);
  };

  const syncPendingData = async () => {
    if (!isOnline || syncQueue.length === 0) return;

    setSyncing(true);
    toast.loading(`مزامنة ${syncQueue.length} عمليات معلقة...`);

    try {
      const successfulSyncs = [];

      for (const item of syncQueue) {
        try {
          if (item.action === 'create') {
            await base44.entities[item.entity].create(item.data);
          } else if (item.action === 'update') {
            await base44.entities[item.entity].update(item.data.id, item.data);
          }
          
          successfulSyncs.push(item.id);
        } catch (error) {
          console.error('Sync error for item:', item, error);
        }
      }

      const remainingQueue = syncQueue.filter(item => !successfulSyncs.includes(item.id));
      localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(remainingQueue));
      setSyncQueue(remainingQueue);

      toast.success(`✅ تمت مزامنة ${successfulSyncs.length} عمليات بنجاح`);

      // Refresh offline cache
      await downloadForOffline();

    } catch (error) {
      console.error('Sync error:', error);
      toast.error("فشلت بعض عمليات المزامنة");
    } finally {
      setSyncing(false);
    }
  };

  const getCachedData = (entity) => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const data = JSON.parse(cached);
        return data[entity] || [];
      }
    } catch (error) {
      console.error('Error getting cached data:', error);
    }
    return [];
  };

  const getLastSyncTime = () => {
    const timestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY);
    if (timestamp) {
      const date = new Date(timestamp);
      return date.toLocaleString('ar-SA');
    }
    return 'لم يتم المزامنة بعد';
  };

  return (
    <Card className="border-2 border-blue-200">
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isOnline ? (
                <Wifi className="w-5 h-5 text-green-600" />
              ) : (
                <WifiOff className="w-5 h-5 text-orange-600" />
              )}
              <div>
                <p className="font-semibold">
                  {isOnline ? '🟢 متصل بالإنترنت' : '🔴 غير متصل'}
                </p>
                <p className="text-xs text-gray-600">
                  آخر مزامنة: {getLastSyncTime()}
                </p>
              </div>
            </div>
            
            {isOnline && (
              <Button
                onClick={downloadForOffline}
                variant="outline"
                size="sm"
                className="border-blue-300"
              >
                <Download className="w-4 h-4 ml-2" />
                تحديث البيانات
              </Button>
            )}
          </div>

          {/* Cache Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <FileText className="w-6 h-6 text-blue-600 mx-auto mb-1" />
              <p className="text-2xl font-bold text-blue-600">{cacheStats.invoices}</p>
              <p className="text-xs text-gray-600">فاتورة</p>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-1" />
              <p className="text-2xl font-bold text-green-600">{cacheStats.contracts}</p>
              <p className="text-xs text-gray-600">عقد</p>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <Folder className="w-6 h-6 text-purple-600 mx-auto mb-1" />
              <p className="text-2xl font-bold text-purple-600">{cacheStats.documents}</p>
              <p className="text-xs text-gray-600">مستند</p>
            </div>
          </div>

          {/* Sync Queue */}
          {syncQueue.length > 0 && (
            <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-orange-800">
                  🔄 {syncQueue.length} عمليات معلقة للمزامنة
                </p>
                {isOnline && (
                  <Button
                    onClick={syncPendingData}
                    disabled={syncing}
                    size="sm"
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    {syncing ? (
                      <>
                        <RefreshCw className="w-3 h-3 ml-1 animate-spin" />
                        جاري المزامنة...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-3 h-3 ml-1" />
                        مزامنة الآن
                      </>
                    )}
                  </Button>
                )}
              </div>
              <p className="text-xs text-orange-700">
                سيتم مزامنة البيانات تلقائياً عند عودة الاتصال
              </p>
            </div>
          )}

          {/* Info */}
          <div className="text-xs text-gray-600 space-y-1">
            <p>💡 يمكنك الوصول للبيانات المحفوظة بدون إنترنت</p>
            <p>⚡ العمليات الجديدة ستُزامن تلقائياً عند عودة الاتصال</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Export helper functions for use in other components
export const OfflineHelpers = {
  getCachedData: (entity) => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const data = JSON.parse(cached);
        return data[entity] || [];
      }
    } catch (error) {
      console.error('Error getting cached data:', error);
    }
    return [];
  },

  addToSyncQueue: (action, entity, data) => {
    const queue = JSON.parse(localStorage.getItem(SYNC_QUEUE_KEY) || '[]');
    
    queue.push({
      id: Date.now(),
      action,
      entity,
      data,
      timestamp: new Date().toISOString()
    });

    localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue));
  },

  isOnline: () => navigator.onLine
};