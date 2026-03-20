import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, BellOff, CheckCircle, AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function PushNotifications({ user }) {
  const [permission, setPermission] = useState('default');
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
      checkSubscription();
    }
  }, []);

  const checkSubscription = async () => {
    try {
      if ('serviceWorker' in navigator && 'PushManager' in window) {
        const registration = await navigator.serviceWorker.ready;
        const existingSubscription = await registration.pushManager.getSubscription();
        setSubscription(existingSubscription);
      }
    } catch (error) {
      console.error('Error checking subscription:', error);
    }
  };

  const urlBase64ToUint8Array = (base64String) => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/\-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const subscribeUser = async () => {
    setLoading(true);
    try {
      // Request notification permission
      const permissionResult = await Notification.requestPermission();
      setPermission(permissionResult);

      if (permissionResult !== 'granted') {
        alert('يجب السماح بالإشعارات لتفعيل هذه الميزة');
        return;
      }

      // Get service worker registration
      const registration = await navigator.serviceWorker.ready;

      // Subscribe to push notifications
      // Note: In production, you need a VAPID public key from your backend
      const vapidPublicKey = 'YOUR_VAPID_PUBLIC_KEY_HERE';
      
      const subscriptionOptions = {
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey)
      };

      const pushSubscription = await registration.pushManager.subscribe(subscriptionOptions);
      setSubscription(pushSubscription);

      // Save subscription to database
      await base44.entities.PushSubscription.create({
        user_email: user.email,
        endpoint: pushSubscription.endpoint,
        keys: JSON.stringify(pushSubscription.toJSON().keys),
        is_active: true
      });

      // Show success notification
      registration.showNotification('تم تفعيل الإشعارات!', {
        body: 'ستتلقى الآن إشعارات فورية من منصة زين',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/badge-72x72.png',
        vibrate: [200, 100, 200]
      });

    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
      alert('حدث خطأ أثناء تفعيل الإشعارات');
    } finally {
      setLoading(false);
    }
  };

  const unsubscribeUser = async () => {
    setLoading(true);
    try {
      if (subscription) {
        await subscription.unsubscribe();
        setSubscription(null);

        // Remove from database
        const subscriptions = await base44.entities.PushSubscription.filter({
          user_email: user.email,
          endpoint: subscription.endpoint
        });

        if (subscriptions.length > 0) {
          await base44.entities.PushSubscription.update(subscriptions[0].id, {
            is_active: false
          });
        }

        alert('تم إلغاء تفعيل الإشعارات');
      }
    } catch (error) {
      console.error('Error unsubscribing:', error);
      alert('حدث خطأ أثناء إلغاء التفعيل');
    } finally {
      setLoading(false);
    }
  };

  const sendTestNotification = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      
      registration.showNotification('إشعار تجريبي من زين', {
        body: 'هذا إشعار تجريبي للتأكد من عمل الإشعارات بشكل صحيح',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/badge-72x72.png',
        vibrate: [200, 100, 200],
        tag: 'test-notification',
        requireInteraction: false,
        actions: [
          { action: 'open', title: 'فتح التطبيق', icon: '/icons/action-open.png' },
          { action: 'close', title: 'إغلاق', icon: '/icons/action-close.png' }
        ]
      });
    } catch (error) {
      console.error('Error sending test notification:', error);
    }
  };

  if (!('Notification' in window)) {
    return (
      <Card className="bg-orange-50 border-orange-200">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0" />
            <div>
              <h4 className="font-bold text-orange-900 mb-1">
                الإشعارات غير مدعومة
              </h4>
              <p className="text-sm text-orange-800">
                متصفحك أو جهازك لا يدعم الإشعارات الفورية.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          {subscription ? (
            <Bell className="w-6 h-6 text-blue-600" />
          ) : (
            <BellOff className="w-6 h-6 text-gray-600" />
          )}
          الإشعارات الفورية
          {subscription && (
            <Badge className="bg-green-100 text-green-700 flex items-center gap-1">
              <CheckCircle className="w-3 h-3" />
              مفعّل
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <p className="text-gray-600">
            احصل على إشعارات فورية عند:
          </p>

          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              إضافة فاتورة جديدة
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              اقتراب موعد استحقاق
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              استلام مدفوعات
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              تحديثات النظام
            </li>
          </ul>

          <div className="pt-4 space-y-3">
            {!subscription ? (
              <Button
                onClick={subscribeUser}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700"
              >
                {loading ? (
                  'جاري التفعيل...'
                ) : (
                  <>
                    <Bell className="w-5 h-5 ml-2" />
                    تفعيل الإشعارات
                  </>
                )}
              </Button>
            ) : (
              <>
                <Button
                  onClick={sendTestNotification}
                  variant="outline"
                  className="w-full"
                >
                  إرسال إشعار تجريبي
                </Button>
                <Button
                  onClick={unsubscribeUser}
                  disabled={loading}
                  variant="outline"
                  className="w-full hover:bg-red-50 hover:text-red-600 hover:border-red-300"
                >
                  {loading ? 'جاري الإلغاء...' : 'إلغاء تفعيل الإشعارات'}
                </Button>
              </>
            )}
          </div>

          {permission === 'denied' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800">
              <AlertCircle className="w-4 h-4 inline ml-1" />
              تم رفض الإشعارات. يرجى تفعيلها من إعدادات المتصفح.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}