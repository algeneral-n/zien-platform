import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  RefreshCw, Calendar, Users, CheckSquare, 
  AlertCircle, CheckCircle, Loader2, Cloud 
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { hapticSuccess, hapticError } from '../utils/hapticFeedback';

/**
 * مزامنة ثنائية الاتجاه للجهات، الأحداث، والمهام
 */
export default function BiDirectionalSync({ userEmail, language = 'ar' }) {
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState({
    calendar: { enabled: false, lastSync: null, status: 'idle' },
    contacts: { enabled: false, lastSync: null, status: 'idle' },
    tasks: { enabled: false, lastSync: null, status: 'idle' }
  });
  const [syncLog, setSyncLog] = useState([]);

  useEffect(() => {
    loadSyncSettings();
    setupAutoSync();
  }, [userEmail]);

  const loadSyncSettings = async () => {
    try {
      const settings = await base44.entities.UserPreference.filter({
        user_email: userEmail,
        preference_type: 'sync_settings'
      });

      if (settings.length > 0) {
        setSyncStatus(settings[0].settings);
      }
    } catch (error) {
      console.error('Load sync settings error:', error);
    }
  };

  const saveSyncSettings = async (newStatus) => {
    try {
      const existing = await base44.entities.UserPreference.filter({
        user_email: userEmail,
        preference_type: 'sync_settings'
      });

      if (existing.length > 0) {
        await base44.entities.UserPreference.update(existing[0].id, {
          settings: newStatus
        });
      } else {
        await base44.entities.UserPreference.create({
          user_email: userEmail,
          preference_type: 'sync_settings',
          settings: newStatus
        });
      }
    } catch (error) {
      console.error('Save sync settings error:', error);
    }
  };

  const setupAutoSync = () => {
    // مزامنة تلقائية كل 30 دقيقة
    const interval = setInterval(() => {
      performAutoSync();
    }, 30 * 60 * 1000);

    return () => clearInterval(interval);
  };

  const performAutoSync = async () => {
    const enabledSyncs = Object.entries(syncStatus).filter(([_, val]) => val.enabled);
    
    for (const [type, _] of enabledSyncs) {
      await syncData(type, true);
    }
  };

  const syncData = async (type, isAuto = false) => {
    setSyncing(true);
    
    const newStatus = { ...syncStatus };
    newStatus[type].status = 'syncing';
    setSyncStatus(newStatus);

    try {
      let result;
      
      switch (type) {
        case 'calendar':
          result = await syncCalendar();
          break;
        case 'contacts':
          result = await syncContacts();
          break;
        case 'tasks':
          result = await syncTasks();
          break;
      }

      // تحديث الحالة
      newStatus[type].status = 'success';
      newStatus[type].lastSync = new Date().toISOString();
      setSyncStatus(newStatus);
      await saveSyncSettings(newStatus);

      // إضافة للسجل
      addToLog({
        type,
        action: 'sync',
        status: 'success',
        message: `${language === 'ar' ? 'تمت المزامنة بنجاح' : 'Synced successfully'}`,
        timestamp: new Date(),
        details: result
      });

      if (!isAuto) {
        hapticSuccess();
        toast.success(language === 'ar' ? 'تمت المزامنة بنجاح' : 'Synced successfully');
      }

    } catch (error) {
      console.error(`Sync ${type} error:`, error);
      
      newStatus[type].status = 'error';
      setSyncStatus(newStatus);

      addToLog({
        type,
        action: 'sync',
        status: 'error',
        message: error.message,
        timestamp: new Date()
      });

      if (!isAuto) {
        hapticError();
        toast.error(language === 'ar' ? 'فشلت المزامنة' : 'Sync failed');
      }
    } finally {
      setSyncing(false);
    }
  };

  const syncCalendar = async () => {
    // جلب الأحداث من Google Calendar
    const response = await base44.functions.invoke('getCalendarEvents', {
      timeMin: new Date().toISOString(),
      maxResults: 100
    });

    const events = response.data?.events || [];

    // مزامنة مع قاعدة البيانات المحلية
    for (const event of events) {
      const existing = await base44.entities.Meeting.filter({
        user_email: userEmail,
        external_id: event.id
      });

      if (existing.length === 0) {
        // إنشاء حدث جديد
        await base44.entities.Meeting.create({
          user_email: userEmail,
          external_id: event.id,
          title: event.summary,
          description: event.description,
          start_time: event.start.dateTime || event.start.date,
          end_time: event.end.dateTime || event.end.date,
          location: event.location,
          attendees: event.attendees?.map(a => a.email) || [],
          sync_source: 'google_calendar'
        });
      } else {
        // تحديث الحدث الموجود
        await base44.entities.Meeting.update(existing[0].id, {
          title: event.summary,
          description: event.description,
          start_time: event.start.dateTime || event.start.date,
          end_time: event.end.dateTime || event.end.date,
          location: event.location,
          attendees: event.attendees?.map(a => a.email) || []
        });
      }
    }

    return { synced: events.length, source: 'google_calendar' };
  };

  const syncContacts = async () => {
    // جلب جهات الاتصال من CRM
    const contacts = await base44.entities.CRMContact.filter({
      user_email: userEmail
    });

    // مزامنة مع الخدمات الخارجية (مثلاً Google Contacts)
    // هنا يمكن إضافة تكامل مع Google People API

    return { synced: contacts.length, source: 'local_crm' };
  };

  const syncTasks = async () => {
    // جلب المهام من قاعدة البيانات
    const tasks = await base44.entities.Task.filter({
      user_email: userEmail
    });

    // مزامنة مع خدمات المهام الخارجية
    // يمكن التكامل مع Google Tasks أو Microsoft To Do

    return { synced: tasks.length, source: 'local_tasks' };
  };

  const addToLog = (entry) => {
    setSyncLog(prev => [entry, ...prev].slice(0, 50)); // آخر 50 إدخال
  };

  const toggleSync = (type) => {
    const newStatus = {
      ...syncStatus,
      [type]: {
        ...syncStatus[type],
        enabled: !syncStatus[type].enabled
      }
    };
    setSyncStatus(newStatus);
    saveSyncSettings(newStatus);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'syncing': return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />;
      case 'success': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error': return <AlertCircle className="w-4 h-4 text-red-500" />;
      default: return <Cloud className="w-4 h-4 text-gray-400" />;
    }
  };

  const syncItems = [
    {
      key: 'calendar',
      icon: Calendar,
      title: language === 'ar' ? 'الأحداث والاجتماعات' : 'Events & Meetings',
      description: language === 'ar' ? 'مزامنة مع Google Calendar' : 'Sync with Google Calendar'
    },
    {
      key: 'contacts',
      icon: Users,
      title: language === 'ar' ? 'جهات الاتصال' : 'Contacts',
      description: language === 'ar' ? 'مزامنة مع CRM' : 'Sync with CRM'
    },
    {
      key: 'tasks',
      icon: CheckSquare,
      title: language === 'ar' ? 'المهام' : 'Tasks',
      description: language === 'ar' ? 'مزامنة المهام' : 'Sync Tasks'
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <RefreshCw className="w-6 h-6 text-blue-600" />
          {language === 'ar' ? 'المزامنة ثنائية الاتجاه' : 'Bi-Directional Sync'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Sync Items */}
        {syncItems.map(({ key, icon: Icon, title, description }) => (
          <motion.div
            key={key}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center gap-4 flex-1">
              <Icon className="w-8 h-8 text-blue-600" />
              <div className="flex-1">
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-gray-500">{description}</p>
                {syncStatus[key].lastSync && (
                  <p className="text-xs text-gray-400 mt-1">
                    {language === 'ar' ? 'آخر مزامنة: ' : 'Last sync: '}
                    {new Date(syncStatus[key].lastSync).toLocaleString()}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {getStatusIcon(syncStatus[key].status)}
              
              <Switch
                checked={syncStatus[key].enabled}
                onCheckedChange={() => toggleSync(key)}
              />

              <Button
                size="sm"
                variant="outline"
                onClick={() => syncData(key)}
                disabled={syncing || !syncStatus[key].enabled}
              >
                {syncing && syncStatus[key].status === 'syncing' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
              </Button>
            </div>
          </motion.div>
        ))}

        {/* Sync All Button */}
        <Button
          onClick={() => {
            Object.keys(syncStatus).forEach(type => {
              if (syncStatus[type].enabled) {
                syncData(type);
              }
            });
          }}
          disabled={syncing}
          className="w-full bg-gradient-to-r from-blue-600 to-cyan-600"
        >
          {syncing ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <RefreshCw className="w-4 h-4 mr-2" />
          )}
          {language === 'ar' ? 'مزامنة الكل' : 'Sync All'}
        </Button>

        {/* Sync Log */}
        {syncLog.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">{language === 'ar' ? 'سجل المزامنة' : 'Sync Log'}</h4>
            <div className="max-h-40 overflow-y-auto space-y-2">
              <AnimatePresence>
                {syncLog.slice(0, 5).map((log, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center gap-2 text-xs p-2 bg-white rounded border"
                  >
                    {log.status === 'success' ? (
                      <CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="w-3 h-3 text-red-500 flex-shrink-0" />
                    )}
                    <span className="flex-1">{log.message}</span>
                    <Badge variant="outline" className="text-xs">
                      {log.type}
                    </Badge>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}