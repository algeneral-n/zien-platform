import React, { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

// IndexedDB helper functions
const DB_NAME = 'ZienOfflineDB';
const DB_VERSION = 1;

const openDatabase = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // Create object stores for offline data
      if (!db.objectStoreNames.contains('companies')) {
        db.createObjectStore('companies', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('invoices')) {
        db.createObjectStore('invoices', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('payments')) {
        db.createObjectStore('payments', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('contracts')) {
        db.createObjectStore('contracts', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('pendingActions')) {
        db.createObjectStore('pendingActions', { keyPath: 'id', autoIncrement: true });
      }
    };
  });
};

export const saveToOfflineStorage = async (storeName, data) => {
  try {
    const db = await openDatabase();
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);

    if (Array.isArray(data)) {
      for (const item of data) {
        store.put(item);
      }
    } else {
      store.put(data);
    }

    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (error) {
    console.error('Error saving to offline storage:', error);
  }
};

export const getFromOfflineStorage = async (storeName) => {
  try {
    const db = await openDatabase();
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();

    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error getting from offline storage:', error);
    return [];
  }
};

export const savePendingAction = async (action) => {
  try {
    const db = await openDatabase();
    const transaction = db.transaction(['pendingActions'], 'readwrite');
    const store = transaction.objectStore('pendingActions');
    
    store.add({
      ...action,
      timestamp: Date.now()
    });

    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (error) {
    console.error('Error saving pending action:', error);
  }
};

export const syncPendingActions = async () => {
  if (!navigator.onLine) return;

  try {
    const db = await openDatabase();
    const transaction = db.transaction(['pendingActions'], 'readonly');
    const store = transaction.objectStore('pendingActions');
    const request = store.getAll();

    request.onsuccess = async () => {
      const actions = request.result;
      
      for (const action of actions) {
        try {
          // Execute the pending action
          const response = await fetch(action.url, {
            method: action.method,
            headers: action.headers,
            body: action.body
          });

          if (response.ok) {
            // Remove from pending if successful
            const deleteTransaction = db.transaction(['pendingActions'], 'readwrite');
            const deleteStore = deleteTransaction.objectStore('pendingActions');
            deleteStore.delete(action.id);
          }
        } catch (error) {
          console.error('Error syncing action:', error);
        }
      }
    };
  } catch (error) {
    console.error('Error syncing pending actions:', error);
  }
};

// React component for offline data management
export default function OfflineDataManager({ children }) {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Sync data to offline storage when queries succeed
    const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
      if (event.type === 'updated' && event.query.state.status === 'success') {
        const queryKey = event.query.queryKey[0];
        const data = event.query.state.data;

        // Save to offline storage based on query key
        if (queryKey === 'companies' || queryKey === 'invoices' || 
            queryKey === 'payments' || queryKey === 'contracts') {
          saveToOfflineStorage(queryKey, data);
        }
      }
    });

    return () => unsubscribe();
  }, [queryClient]);

  useEffect(() => {
    // Sync pending actions when coming online
    const handleOnline = () => {
      console.log('[Offline Manager] Back online - syncing pending actions');
      syncPendingActions();
    };

    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  return children;
}