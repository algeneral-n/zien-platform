import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import UserStorageManager from "../components/storage/UserStorageManager";
import AdminStorageViewer from "../components/storage/AdminStorageViewer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, User } from "lucide-react";

export default function StorageManagement() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const isAdmin = user?.role === 'admin' || user?.email === 'algeneral.n.s@gmail.com';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">إدارة التخزين المحلي</h1>
          <p className="text-gray-600 mt-2">إدارة بيانات التخزين الخاصة بك</p>
        </div>
      </div>

      {isAdmin ? (
        <Tabs defaultValue="user" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="user" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              تخزيني الشخصي
            </TabsTrigger>
            <TabsTrigger value="admin" className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Admin - كل المستخدمين
            </TabsTrigger>
          </TabsList>

          <TabsContent value="user" className="mt-6">
            <UserStorageManager />
          </TabsContent>

          <TabsContent value="admin" className="mt-6">
            <AdminStorageViewer />
          </TabsContent>
        </Tabs>
      ) : (
        <UserStorageManager />
      )}
    </div>
  );
}