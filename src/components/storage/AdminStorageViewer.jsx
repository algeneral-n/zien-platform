import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Database, Users, HardDrive, TrendingUp, 
  Search, Filter, Download, Trash2, AlertTriangle
} from "lucide-react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from "recharts";

export default function AdminStorageViewer() {
  const [allStorage, setAllStorage] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");

  useEffect(() => {
    loadAllStorage();
  }, []);

  const loadAllStorage = async () => {
    try {
      const items = await base44.entities.UserStorage.list('-updated_date');
      setAllStorage(items);
    } catch (error) {
      console.error("Error loading storage:", error);
    } finally {
      setLoading(false);
    }
  };

  const getUniqueUsers = () => {
    return [...new Set(allStorage.map(item => item.user_email))];
  };

  const getTotalSize = () => {
    return allStorage.reduce((sum, item) => sum + (item.storage_size || 0), 0);
  };

  const getStorageByUser = () => {
    const userStorage = {};
    allStorage.forEach(item => {
      if (!userStorage[item.user_email]) {
        userStorage[item.user_email] = { count: 0, size: 0 };
      }
      userStorage[item.user_email].count++;
      userStorage[item.user_email].size += item.storage_size || 0;
    });
    return userStorage;
  };

  const getStorageByCategory = () => {
    const categoryStorage = {};
    allStorage.forEach(item => {
      if (!categoryStorage[item.category]) {
        categoryStorage[item.category] = 0;
      }
      categoryStorage[item.category]++;
    });
    return Object.entries(categoryStorage).map(([name, value]) => ({ name, value }));
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const exportData = () => {
    const dataStr = JSON.stringify(allStorage, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `storage-backup-${Date.now()}.json`;
    link.click();
  };

  const deleteUserStorage = async (userEmail) => {
    if (!confirm(`هل تريد حذف جميع بيانات ${userEmail}؟`)) return;
    
    try {
      const userItems = allStorage.filter(item => item.user_email === userEmail);
      for (const item of userItems) {
        await base44.entities.UserStorage.delete(item.id);
      }
      await loadAllStorage();
    } catch (error) {
      console.error("Error deleting user storage:", error);
    }
  };

  const filteredStorage = allStorage.filter(item => {
    const matchesSearch = item.storage_key.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.user_email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesUser = selectedUser === "all" || item.user_email === selectedUser;
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    return matchesSearch && matchesUser && matchesCategory;
  });

  const categoryColors = {
    preferences: "#3b82f6",
    cache: "#6b7280",
    settings: "#8b5cf6",
    data: "#10b981",
    temp: "#f97316"
  };

  const userStorageData = Object.entries(getStorageByUser()).map(([email, data]) => ({
    email: email.split('@')[0],
    size: data.size,
    count: data.count
  })).sort((a, b) => b.size - a.size).slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-red-600 to-orange-600 text-white p-6 rounded-xl">
        <div className="flex items-center gap-3 mb-2">
          <AlertTriangle className="w-8 h-8" />
          <h1 className="text-2xl font-bold">مركز إدارة التخزين - Admin Only</h1>
        </div>
        <p className="text-white/90">عرض وإدارة جميع بيانات التخزين من كل المستخدمين</p>
      </div>

      {/* Global Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <Database className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">إجمالي العناصر</p>
                <p className="text-2xl font-bold text-gray-900">{allStorage.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">عدد المستخدمين</p>
                <p className="text-2xl font-bold text-gray-900">{getUniqueUsers().length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <HardDrive className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">المساحة الكلية</p>
                <p className="text-2xl font-bold text-gray-900">{formatBytes(getTotalSize())}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">متوسط لكل مستخدم</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatBytes(getTotalSize() / getUniqueUsers().length || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>التوزيع حسب الفئة</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={getStorageByCategory()}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label
                >
                  {getStorageByCategory().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={categoryColors[entry.name] || '#3b82f6'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>أكبر 10 مستخدمين (حسب المساحة)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={userStorageData}>
                <XAxis dataKey="email" />
                <YAxis />
                <Tooltip formatter={(value) => formatBytes(value)} />
                <Bar dataKey="size" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="بحث..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>

            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="all">كل المستخدمين</option>
              {getUniqueUsers().map(email => (
                <option key={email} value={email}>{email}</option>
              ))}
            </select>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="all">كل الفئات</option>
              <option value="data">بيانات</option>
              <option value="preferences">تفضيلات</option>
              <option value="settings">إعدادات</option>
              <option value="cache">ذاكرة مؤقتة</option>
              <option value="temp">مؤقت</option>
            </select>

            <Button onClick={exportData} className="bg-green-600 hover:bg-green-700">
              <Download className="w-4 h-4 ml-2" />
              تصدير الكل
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Storage Items by User */}
      <Card>
        <CardHeader>
          <CardTitle>بيانات التخزين ({filteredStorage.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {getUniqueUsers()
            .filter(email => selectedUser === "all" || selectedUser === email)
            .map(email => {
              const userItems = filteredStorage.filter(item => item.user_email === email);
              if (userItems.length === 0) return null;
              
              const userSize = userItems.reduce((sum, item) => sum + (item.storage_size || 0), 0);

              return (
                <motion.div
                  key={email}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border-2 border-gray-200 rounded-xl p-4 bg-gray-50"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{email}</h3>
                      <p className="text-sm text-gray-600">
                        {userItems.length} عنصر • {formatBytes(userSize)}
                      </p>
                    </div>
                    <Button
                      onClick={() => deleteUserStorage(email)}
                      size="sm"
                      variant="destructive"
                    >
                      <Trash2 className="w-4 h-4 ml-2" />
                      حذف الكل
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {userItems.map(item => (
                      <div
                        key={item.id}
                        className="bg-white p-3 rounded-lg border border-gray-200"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-sm">{item.storage_key}</span>
                              <Badge className="text-xs">{item.category}</Badge>
                            </div>
                            <p className="text-xs text-gray-600 break-all">
                              {item.storage_value.substring(0, 100)}
                              {item.storage_value.length > 100 && '...'}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {formatBytes(item.storage_size)} • {new Date(item.updated_date).toLocaleString('ar-SA')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
        </CardContent>
      </Card>
    </div>
  );
}