import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Database, HardDrive, Trash2, Plus, Save, 
  RefreshCw, Search, AlertCircle 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function UserStorageManager() {
  const [storageItems, setStorageItems] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");
  const [category, setCategory] = useState("data");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadUserAndStorage();
  }, []);

  const loadUserAndStorage = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      await loadStorage(userData.email);
    } catch (error) {
      console.error("Error loading storage:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadStorage = async (email) => {
    try {
      const items = await base44.entities.UserStorage.filter(
        { user_email: email },
        '-updated_date'
      );
      setStorageItems(items);
    } catch (error) {
      console.error("Error loading storage items:", error);
    }
  };

  const saveItem = async () => {
    if (!newKey || !newValue) return;

    try {
      const existingItem = storageItems.find(item => item.storage_key === newKey);
      
      const itemData = {
        user_email: user.email,
        storage_key: newKey,
        storage_value: newValue,
        storage_size: new Blob([newValue]).size,
        category: category,
        last_accessed: new Date().toISOString()
      };

      if (existingItem) {
        await base44.entities.UserStorage.update(existingItem.id, itemData);
      } else {
        await base44.entities.UserStorage.create(itemData);
      }

      await loadStorage(user.email);
      setNewKey("");
      setNewValue("");
    } catch (error) {
      console.error("Error saving item:", error);
    }
  };

  const deleteItem = async (id) => {
    try {
      await base44.entities.UserStorage.delete(id);
      await loadStorage(user.email);
    } catch (error) {
      console.error("Error deleting item:", error);
    }
  };

  const getTotalSize = () => {
    return storageItems.reduce((sum, item) => sum + (item.storage_size || 0), 0);
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const getCategoryColor = (cat) => {
    const colors = {
      preferences: "bg-blue-100 text-blue-700",
      cache: "bg-gray-100 text-gray-700",
      settings: "bg-purple-100 text-purple-700",
      data: "bg-green-100 text-green-700",
      temp: "bg-orange-100 text-orange-700"
    };
    return colors[cat] || colors.data;
  };

  const filteredItems = storageItems.filter(item => 
    item.storage_key.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <RefreshCw className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">جاري تحميل التخزين...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Storage Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <Database className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">إجمالي العناصر</p>
                <p className="text-2xl font-bold text-gray-900">{storageItems.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <HardDrive className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">المساحة المستخدمة</p>
                <p className="text-2xl font-bold text-gray-900">{formatBytes(getTotalSize())}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">الفئات</p>
                <p className="text-2xl font-bold text-gray-900">
                  {new Set(storageItems.map(i => i.category)).size}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add New Item */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            إضافة عنصر جديد
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              placeholder="مفتاح التخزين (Key)"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="data">بيانات</option>
              <option value="preferences">تفضيلات</option>
              <option value="settings">إعدادات</option>
              <option value="cache">ذاكرة مؤقتة</option>
              <option value="temp">مؤقت</option>
            </select>
          </div>
          <Input
            placeholder="القيمة (Value)"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
          />
          <Button onClick={saveItem} className="w-full bg-blue-600 hover:bg-blue-700">
            <Save className="w-4 h-4 ml-2" />
            حفظ
          </Button>
        </CardContent>
      </Card>

      {/* Search */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            placeholder="بحث في التخزين..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10"
          />
        </div>
        <Button onClick={() => loadStorage(user.email)} variant="outline">
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      {/* Storage Items */}
      <Card>
        <CardHeader>
          <CardTitle>عناصر التخزين ({filteredItems.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <AnimatePresence>
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="p-4 bg-gray-50 rounded-lg border-2 border-gray-200 hover:border-blue-300 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-bold text-gray-900">{item.storage_key}</h4>
                      <Badge className={getCategoryColor(item.category)}>
                        {item.category}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 break-all mb-2">
                      {item.storage_value.substring(0, 200)}
                      {item.storage_value.length > 200 && '...'}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>الحجم: {formatBytes(item.storage_size)}</span>
                      <span>آخر تحديث: {new Date(item.updated_date).toLocaleDateString('ar-SA')}</span>
                    </div>
                  </div>
                  <Button
                    onClick={() => deleteItem(item.id)}
                    size="icon"
                    variant="ghost"
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredItems.length === 0 && (
            <div className="text-center py-12">
              <Database className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">لا توجد عناصر تخزين</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}