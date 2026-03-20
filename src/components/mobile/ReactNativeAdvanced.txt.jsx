# ========================================
# ZIEN Mobile - React Native المتقدم
# Real-time Sync + Biometric + Device Integration
# ========================================

# ========================================
# 1. مكتبات إضافية
# ========================================

npm install react-native-background-fetch
npm install react-native-biometrics
npm install @react-native-community/netinfo
npm install react-native-calendars
npm install react-native-contacts
npm install react-native-keychain
npm install socket.io-client

# ========================================
# 2. Real-Time Sync Service - src/services/RealtimeSyncService.ts
# ========================================

import io from 'socket.io-client';
import NetInfo from '@react-native-community/netinfo';
import BackgroundFetch from 'react-native-background-fetch';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ZIENApi } from './ZIENApi';

export class RealtimeSyncService {
  private static socket: any = null;
  private static isConnected = false;
  private static syncQueue: any[] = [];

  static async initialize() {
    // Listen to network changes
    NetInfo.addEventListener(state => {
      if (state.isConnected && !this.isConnected) {
        this.connect();
        this.syncOfflineData();
      } else if (!state.isConnected) {
        this.disconnect();
      }
    });

    // Setup background sync
    await this.setupBackgroundSync();
    
    // Initial connection
    const netInfo = await NetInfo.fetch();
    if (netInfo.isConnected) {
      this.connect();
    }
  }

  static connect() {
    if (this.socket && this.isConnected) return;

    this.socket = io('wss://your-base44-domain.com', {
      transports: ['websocket'],
      auth: {
        token: ZIENApi.getToken()
      }
    });

    this.socket.on('connect', () => {
      console.log('🟢 متصل بالمزامنة الفورية');
      this.isConnected = true;
    });

    this.socket.on('disconnect', () => {
      console.log('🔴 انقطع الاتصال');
      this.isConnected = false;
    });

    // Listen to data updates
    this.socket.on('invoice:created', (invoice: any) => {
      console.log('فاتورة جديدة:', invoice);
      this.updateLocalCache('invoices', invoice);
    });

    this.socket.on('invoice:updated', (invoice: any) => {
      console.log('تحديث فاتورة:', invoice);
      this.updateLocalCache('invoices', invoice);
    });

    this.socket.on('contract:created', (contract: any) => {
      this.updateLocalCache('contracts', contract);
    });

    // Real-time notifications
    this.socket.on('notification', (notification: any) => {
      console.log('إشعار جديد:', notification);
      // Show local notification
    });
  }

  static disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.isConnected = false;
    }
  }

  static async updateLocalCache(entity: string, data: any) {
    try {
      const cached = await AsyncStorage.getItem(`cached_${entity}`);
      let items = cached ? JSON.parse(cached) : [];
      
      // Update or add item
      const index = items.findIndex((item: any) => item.id === data.id);
      if (index >= 0) {
        items[index] = data;
      } else {
        items.unshift(data);
      }

      await AsyncStorage.setItem(`cached_${entity}`, JSON.stringify(items));
      
      // Emit event for UI update
      // EventEmitter.emit('data:updated', { entity, data });
      
    } catch (error) {
      console.error('Error updating cache:', error);
    }
  }

  static async addToSyncQueue(action: string, entity: string, data: any) {
    this.syncQueue.push({
      id: Date.now(),
      action,
      entity,
      data,
      timestamp: new Date().toISOString()
    });

    await AsyncStorage.setItem('sync_queue', JSON.stringify(this.syncQueue));

    // Try immediate sync if online
    const netInfo = await NetInfo.fetch();
    if (netInfo.isConnected) {
      await this.syncOfflineData();
    }
  }

  static async syncOfflineData() {
    const queueStr = await AsyncStorage.getItem('sync_queue');
    if (!queueStr) return;

    const queue = JSON.parse(queueStr);
    const results = [];

    for (const item of queue) {
      try {
        if (item.action === 'create') {
          await ZIENApi.createEntity(item.entity, item.data);
        } else if (item.action === 'update') {
          await ZIENApi.updateEntity(item.entity, item.data.id, item.data);
        } else if (item.action === 'delete') {
          await ZIENApi.deleteEntity(item.entity, item.data.id);
        }
        
        results.push({ success: true, item });
      } catch (error) {
        console.error('Sync failed for:', item, error);
        results.push({ success: false, item });
      }
    }

    // Remove successful items
    const failedItems = results.filter(r => !r.success).map(r => r.item);
    await AsyncStorage.setItem('sync_queue', JSON.stringify(failedItems));

    console.log(`✅ مزامنة: ${results.filter(r => r.success).length} نجحت، ${failedItems.length} فشلت`);

    return results;
  }

  static async setupBackgroundSync() {
    await BackgroundFetch.configure({
      minimumFetchInterval: 15, // minutes
      stopOnTerminate: false,
      enableHeadless: true,
      startOnBoot: true
    }, async (taskId) => {
      console.log('[BackgroundFetch] مزامنة تلقائية...');
      
      try {
        await this.syncOfflineData();
      } catch (error) {
        console.error('[BackgroundFetch] خطأ:', error);
      }
      
      BackgroundFetch.finish(taskId);
    }, (taskId) => {
      console.log('[BackgroundFetch] انتهى الوقت');
      BackgroundFetch.finish(taskId);
    });

    BackgroundFetch.status((status) => {
      console.log('[BackgroundFetch] الحالة:', status);
    });
  }
}

# ========================================
# 3. Biometric Security Service - src/services/BiometricService.ts
# ========================================

import ReactNativeBiometrics from 'react-native-biometrics';
import * as Keychain from 'react-native-keychain';

export class BiometricService {
  private static rnBiometrics = new ReactNativeBiometrics();

  static async isBiometricAvailable(): Promise<{available: boolean, type: string}> {
    const { available, biometryType } = await this.rnBiometrics.isSensorAvailable();
    
    return {
      available,
      type: biometryType || 'none' // TouchID, FaceID, Biometrics
    };
  }

  static async enableBiometric(userId: string): Promise<boolean> {
    try {
      const { available } = await this.isBiometricAvailable();
      
      if (!available) {
        throw new Error('البصمة غير متاحة على هذا الجهاز');
      }

      // Create keys
      const { publicKey } = await this.rnBiometrics.createKeys();
      
      // Store user ID with biometric
      await Keychain.setGenericPassword(userId, publicKey, {
        accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_ANY,
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });

      return true;
    } catch (error) {
      console.error('Biometric setup failed:', error);
      return false;
    }
  }

  static async authenticate(promptMessage = 'تأكيد هويتك'): Promise<{success: boolean, userId?: string}> {
    try {
      const { available } = await this.isBiometricAvailable();
      
      if (!available) {
        return { success: false };
      }

      const { success } = await this.rnBiometrics.simplePrompt({
        promptMessage,
        cancelButtonText: 'إلغاء'
      });

      if (success) {
        // Get stored credentials
        const credentials = await Keychain.getGenericPassword();
        
        if (credentials) {
          return {
            success: true,
            userId: credentials.username
          };
        }
      }

      return { success: false };
    } catch (error) {
      console.error('Biometric auth failed:', error);
      return { success: false };
    }
  }

  static async signData(data: string): Promise<{success: boolean, signature?: string}> {
    try {
      const { success, signature } = await this.rnBiometrics.createSignature({
        promptMessage: 'توقيع المستند',
        payload: data
      });

      return { success, signature };
    } catch (error) {
      console.error('Biometric signing failed:', error);
      return { success: false };
    }
  }

  static async disableBiometric(): Promise<void> {
    try {
      await this.rnBiometrics.deleteKeys();
      await Keychain.resetGenericPassword();
    } catch (error) {
      console.error('Disable biometric failed:', error);
    }
  }
}

# ========================================
# 4. Calendar Integration - src/services/CalendarService.ts
# ========================================

import { Calendar } from 'react-native-calendars';
import { PermissionsAndroid, Platform } from 'react-native';
// Note: Use react-native-calendar-events for actual calendar integration

export class CalendarService {
  static async requestPermission(): Promise<boolean> {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_CALENDAR
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    // iOS permissions handled in Info.plist
    return true;
  }

  static async addInvoiceToCalendar(invoice: any): Promise<void> {
    const hasPermission = await this.requestPermission();
    if (!hasPermission) {
      throw new Error('لا توجد صلاحية للتقويم');
    }

    // Using react-native-calendar-events
    const RNCalendarEvents = require('react-native-calendar-events');

    const eventConfig = {
      title: `استحقاق فاتورة #${invoice.invoice_number}`,
      startDate: new Date(invoice.due_date).toISOString(),
      endDate: new Date(invoice.due_date).toISOString(),
      description: `فاتورة: ${invoice.client_name}\nالمبلغ: ${invoice.total_amount} ${invoice.currency}`,
      notes: `رقم الفاتورة: ${invoice.invoice_number}`,
      alarms: [
        { date: -1 }, // يوم قبل
        { date: -7 }  // أسبوع قبل
      ]
    };

    await RNCalendarEvents.saveEvent(eventConfig.title, eventConfig);
    console.log('✅ تمت إضافة الفاتورة للتقويم');
  }

  static async addContractExpiryToCalendar(contract: any): Promise<void> {
    const hasPermission = await this.requestPermission();
    if (!hasPermission) return;

    const RNCalendarEvents = require('react-native-calendar-events');

    const eventConfig = {
      title: `انتهاء عقد: ${contract.title}`,
      startDate: new Date(contract.end_date).toISOString(),
      endDate: new Date(contract.end_date).toISOString(),
      description: `عقد: ${contract.client_name}\nالقيمة: ${contract.contract_value} ${contract.currency}`,
      alarms: [
        { date: -30 }, // شهر قبل
        { date: -7 }   // أسبوع قبل
      ]
    };

    await RNCalendarEvents.saveEvent(eventConfig.title, eventConfig);
    console.log('✅ تمت إضافة العقد للتقويم');
  }

  static async getUpcomingEvents(days = 30): Promise<any[]> {
    const RNCalendarEvents = require('react-native-calendar-events');
    
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);

    const events = await RNCalendarEvents.fetchAllEvents(
      startDate.toISOString(),
      endDate.toISOString()
    );

    return events;
  }
}

# ========================================
# 5. Contacts Integration - src/services/ContactsService.ts
# ========================================

import Contacts from 'react-native-contacts';
import { PermissionsAndroid, Platform } from 'react-native';

export class ContactsService {
  static async requestPermission(): Promise<boolean> {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_CONTACTS
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    // iOS permissions handled in Info.plist
    return true;
  }

  static async addClientContact(client: any): Promise<void> {
    const hasPermission = await this.requestPermission();
    if (!hasPermission) {
      throw new Error('لا توجد صلاحية للجهات الاتصال');
    }

    const contact = {
      familyName: client.client_name,
      givenName: '',
      emailAddresses: [{
        label: 'work',
        email: client.client_email || ''
      }],
      phoneNumbers: client.phone ? [{
        label: 'mobile',
        number: client.phone
      }] : [],
      company: client.company_name || '',
      note: `عميل ZIEN - ${client.client_name}`,
    };

    await Contacts.addContact(contact);
    console.log('✅ تمت إضافة العميل للجهات الاتصال');
  }

  static async searchContacts(searchTerm: string): Promise<any[]> {
    const hasPermission = await this.requestPermission();
    if (!hasPermission) return [];

    const contacts = await Contacts.getAll();
    
    return contacts.filter(contact => {
      const fullName = `${contact.givenName} ${contact.familyName}`.toLowerCase();
      return fullName.includes(searchTerm.toLowerCase());
    });
  }

  static async importContactAsClient(contactId: string): Promise<any> {
    const contact = await Contacts.getContactById(contactId);
    
    return {
      client_name: `${contact.givenName} ${contact.familyName}`,
      client_email: contact.emailAddresses[0]?.email || '',
      phone: contact.phoneNumbers[0]?.number || '',
      company_name: contact.company || ''
    };
  }

  static async syncClientsToContacts(clients: any[]): Promise<void> {
    const hasPermission = await this.requestPermission();
    if (!hasPermission) return;

    for (const client of clients) {
      try {
        await this.addClientContact(client);
      } catch (error) {
        console.error('فشل إضافة:', client.client_name);
      }
    }

    console.log('✅ تمت مزامنة العملاء مع جهات الاتصال');
  }
}

# ========================================
# 6. Secure Storage Service - src/services/SecureStorageService.ts
# ========================================

import * as Keychain from 'react-native-keychain';

export class SecureStorageService {
  static async saveCredentials(username: string, password: string): Promise<void> {
    await Keychain.setGenericPassword(username, password, {
      accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_ANY_OR_DEVICE_PASSCODE,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }

  static async getCredentials(): Promise<{username: string, password: string} | null> {
    try {
      const credentials = await Keychain.getGenericPassword();
      if (credentials) {
        return {
          username: credentials.username,
          password: credentials.password
        };
      }
      return null;
    } catch (error) {
      console.error('Get credentials error:', error);
      return null;
    }
  }

  static async saveToken(token: string): Promise<void> {
    await Keychain.setInternetCredentials(
      'zien_auth',
      'auth_token',
      token,
      {
        accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_ANY_OR_DEVICE_PASSCODE,
      }
    );
  }

  static async getToken(): Promise<string | null> {
    try {
      const credentials = await Keychain.getInternetCredentials('zien_auth');
      return credentials ? credentials.password : null;
    } catch (error) {
      return null;
    }
  }

  static async clearAll(): Promise<void> {
    await Keychain.resetGenericPassword();
    await Keychain.resetInternetCredentials('zien_auth');
  }
}

# ========================================
# 7. تحديث App.tsx لاستخدام المزايا الجديدة
# ========================================

// App.tsx
import React, { useEffect } from 'react';
import { RealtimeSyncService } from './src/services/RealtimeSyncService';
import { BiometricService } from './src/services/BiometricService';
import { CalendarService } from './src/services/CalendarService';
import { ContactsService } from './src/services/ContactsService';

export default function App() {
  useEffect(() => {
    initializeServices();
  }, []);

  const initializeServices = async () => {
    // Real-time sync
    await RealtimeSyncService.initialize();

    // Check biometric availability
    const { available, type } = await BiometricService.isBiometricAvailable();
    console.log(`🔐 البصمة: ${available ? type : 'غير متاح'}`);

    // Request permissions
    await CalendarService.requestPermission();
    await ContactsService.requestPermission();
  };

  return (
    // ... your navigation
  );
}

# ========================================
# 8. مثال شاشة تسجيل الدخول بالبصمة
# ========================================

// src/screens/BiometricLoginScreen.tsx
import React from 'react';
import { View, Button, StyleSheet, Text } from 'react-native';
import { BiometricService } from '../services/BiometricService';
import { SecureStorageService } from '../services/SecureStorageService';

export default function BiometricLoginScreen({ navigation }: any) {
  const handleBiometricLogin = async () => {
    const { success, userId } = await BiometricService.authenticate('تسجيل الدخول');

    if (success && userId) {
      // Get token from secure storage
      const token = await SecureStorageService.getToken();
      
      if (token) {
        // Navigate to home
        navigation.replace('Home');
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>تسجيل الدخول الآمن</Text>
      <Button 
        title="🔐 تسجيل الدخول بالبصمة"
        onPress={handleBiometricLogin}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
  },
});

# ========================================
# AndroidManifest.xml إضافات
# ========================================

<uses-permission android:name="android.permission.READ_CALENDAR"/>
<uses-permission android:name="android.permission.WRITE_CALENDAR"/>
<uses-permission android:name="android.permission.READ_CONTACTS"/>
<uses-permission android:name="android.permission.USE_BIOMETRIC"/>
<uses-permission android:name="android.permission.USE_FINGERPRINT"/>

# ========================================
# Info.plist إضافات (iOS)
# ========================================

<key>NSCalendarsUsageDescription</key>
<string>لإضافة تذكيرات الفواتير والعقود</string>

<key>NSContactsUsageDescription</key>
<string>لمزامنة بيانات العملاء</string>

<key>NSFaceIDUsageDescription</key>
<string>لتسجيل الدخول الآمن</string>

# ========================================
# ملاحظات نهائية
# ========================================

✅ المزايا المضافة:
- 🔄 مزامنة فورية Real-time WebSocket
- 📱 مزامنة خلفية Background Sync
- 🔐 أمان بيومتري (Face ID, Touch ID, Fingerprint)
- 📅 تكامل كامل مع التقويم
- 👥 تكامل مع جهات الاتصال
- 🔒 تخزين آمن للبيانات الحساسة
- 📡 كشف تلقائي للاتصال بالإنترنت
- ⚡ مزامنة تلقائية عند الاتصال

🚀 تطبيق احترافي بمستوى enterprise!