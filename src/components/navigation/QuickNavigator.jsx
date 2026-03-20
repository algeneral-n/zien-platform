import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Star, Clock, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createPageUrl } from "../../utils";
import { base44 } from "@/api/base44Client";

export default function QuickNavigator({ isOpen, onClose }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [recentPages, setRecentPages] = useState([]);
  const [favoritePages, setFavoritePages] = useState([]);

  useEffect(() => {
    if (isOpen) {
      loadUserPreferences();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyPress = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (!isOpen) {
          onClose(true);
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isOpen]);

  const loadUserPreferences = async () => {
    try {
      const user = await base44.auth.me();
      const settings = await base44.entities.DashboardSettings.filter({ user_email: user.email });
      
      if (settings.length > 0) {
        setFavoritePages(settings[0].favorite_pages || []);
      }

      const activityLogs = await base44.entities.UserActivityLog.filter(
        { user_email: user.email, activity_type: "page_view" },
        '-timestamp',
        10
      );
      
      const uniquePages = [...new Set(activityLogs.map(log => log.page_name))].slice(0, 5);
      setRecentPages(uniquePages);
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const allPages = [
    { name: "Dashboard", nameAr: "لوحة التحكم", category: "رئيسي" },
    { name: "Invoices", nameAr: "الفواتير", category: "حسابات" },
    { name: "Payments", nameAr: "المدفوعات", category: "حسابات" },
    { name: "Contracts", nameAr: "العقود", category: "أعمال" },
    { name: "Quotes", nameAr: "عروض الأسعار", category: "أعمال" },
    { name: "Projects", nameAr: "المشاريع", category: "إدارة" },
    { name: "HRSystem", nameAr: "الموارد البشرية", category: "إدارة" },
    { name: "CRM", nameAr: "إدارة العملاء", category: "أعمال" },
    { name: "Maps", nameAr: "الخرائط", category: "خدمات" },
    { name: "Settings", nameAr: "الإعدادات", category: "إعدادات" }
  ];

  const filteredPages = allPages.filter(page =>
    page.nameAr.includes(searchQuery) || page.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleNavigate = (pageName) => {
    window.location.href = createPageUrl(pageName);
    onClose();
  };

  const toggleFavorite = async (pageName) => {
    try {
      const user = await base44.auth.me();
      const settings = await base44.entities.DashboardSettings.filter({ user_email: user.email });
      
      if (settings.length > 0) {
        const currentFavorites = settings[0].favorite_pages || [];
        const newFavorites = currentFavorites.includes(pageName)
          ? currentFavorites.filter(p => p !== pageName)
          : [...currentFavorites, pageName];
        
        await base44.entities.DashboardSettings.update(settings[0].id, {
          favorite_pages: newFavorites
        });
        
        setFavoritePages(newFavorites);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="w-6 h-6 text-[#00B4D8]" />
            التنقل السريع
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن صفحة... (Ctrl+K)"
              className="pr-10"
              autoFocus
            />
          </div>

          {/* Favorites */}
          {favoritePages.length > 0 && !searchQuery && (
            <div>
              <h4 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" />
                المفضلة
              </h4>
              <div className="space-y-1">
                {favoritePages.map((pageName) => {
                  const page = allPages.find(p => p.name === pageName);
                  if (!page) return null;
                  return (
                    <motion.div
                      key={pageName}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center justify-between p-2 hover:bg-yellow-50 rounded-lg cursor-pointer"
                      onClick={() => handleNavigate(pageName)}
                    >
                      <span className="text-sm font-medium">{page.nameAr}</span>
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recent */}
          {recentPages.length > 0 && !searchQuery && (
            <div>
              <h4 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-500" />
                الصفحات الأخيرة
              </h4>
              <div className="space-y-1">
                {recentPages.map((pageName, i) => {
                  const page = allPages.find(p => p.name === pageName);
                  if (!page) return null;
                  return (
                    <motion.div
                      key={pageName}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center justify-between p-2 hover:bg-blue-50 rounded-lg cursor-pointer"
                      onClick={() => handleNavigate(pageName)}
                    >
                      <span className="text-sm font-medium">{page.nameAr}</span>
                      <Badge variant="outline" className="text-xs">{page.category}</Badge>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Search Results */}
          {searchQuery && (
            <div>
              <h4 className="text-sm font-bold text-gray-700 mb-2">
                النتائج ({filteredPages.length})
              </h4>
              <div className="space-y-1 max-h-96 overflow-y-auto">
                <AnimatePresence>
                  {filteredPages.map((page, i) => (
                    <motion.div
                      key={page.name}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ delay: i * 0.03 }}
                      className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg cursor-pointer group"
                      onClick={() => handleNavigate(page.name)}
                    >
                      <div className="flex-1">
                        <span className="text-sm font-medium text-gray-900">{page.nameAr}</span>
                        <Badge variant="outline" className="mr-2 text-xs">{page.category}</Badge>
                      </div>
                      <Star
                        className={`w-4 h-4 ${
                          favoritePages.includes(page.name)
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-gray-300 group-hover:text-yellow-400'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(page.name);
                        }}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}

          {/* Keyboard Shortcuts */}
          <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600">
            💡 اختصارات: <kbd className="bg-white px-2 py-1 rounded border">Ctrl+K</kbd> للفتح | 
            <kbd className="bg-white px-2 py-1 rounded border mr-2">Esc</kbd> للإغلاق
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}