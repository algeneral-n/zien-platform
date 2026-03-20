import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Home, Briefcase, Star, MapPin, Plus, Trash2, Navigation, 
  X, Save, Search
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";

export default function SavedLocationsManager({ 
  userEmail, 
  language = 'ar',
  currentLocation,
  onNavigate,
  onClose 
}) {
  const [savedLocations, setSavedLocations] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLocation, setNewLocation] = useState({
    label: '',
    address: '',
    category: 'other',
    icon: '📍'
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userEmail) {
      loadSavedLocations();
    }
  }, [userEmail]);

  const loadSavedLocations = async () => {
    try {
      const locations = await base44.entities.SavedLocation.filter({ user_email: userEmail });
      setSavedLocations(locations);
    } catch (error) {
      console.error('Error loading saved locations:', error);
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      home: <Home className="w-5 h-5 text-blue-400" />,
      work: <Briefcase className="w-5 h-5 text-purple-400" />,
      favorite: <Star className="w-5 h-5 text-yellow-400" />,
      frequent: <MapPin className="w-5 h-5 text-green-400" />,
      other: <MapPin className="w-5 h-5 text-gray-400" />
    };
    return icons[category] || icons.other;
  };

  const getCategoryLabel = (category) => {
    const labels = {
      home: language === 'ar' ? 'المنزل' : 'Home',
      work: language === 'ar' ? 'العمل' : 'Work',
      favorite: language === 'ar' ? 'مفضل' : 'Favorite',
      frequent: language === 'ar' ? 'متكرر' : 'Frequent',
      other: language === 'ar' ? 'آخر' : 'Other'
    };
    return labels[category] || labels.other;
  };

  const saveCurrentLocation = async () => {
    if (!currentLocation) {
      toast.error(language === 'ar' ? 'لا يوجد موقع حالي' : 'No current location');
      return;
    }

    setLoading(true);
    try {
      // Get address from coordinates using Google Geocoding
      const geocoder = new window.google.maps.Geocoder();
      const result = await geocoder.geocode({ location: currentLocation });
      
      const address = result.results[0]?.formatted_address || `${currentLocation.lat}, ${currentLocation.lng}`;

      await base44.entities.SavedLocation.create({
        user_email: userEmail,
        label: newLocation.label || (language === 'ar' ? 'موقع محفوظ' : 'Saved Location'),
        address: address,
        latitude: currentLocation.lat,
        longitude: currentLocation.lng,
        category: newLocation.category,
        icon: newLocation.icon
      });

      toast.success(language === 'ar' ? '✅ تم حفظ الموقع' : '✅ Location saved');
      setShowAddForm(false);
      setNewLocation({ label: '', address: '', category: 'other', icon: '📍' });
      loadSavedLocations();
    } catch (error) {
      console.error('Error saving location:', error);
      toast.error(language === 'ar' ? '❌ خطأ في الحفظ' : '❌ Save error');
    } finally {
      setLoading(false);
    }
  };

  const deleteLocation = async (id) => {
    try {
      await base44.entities.SavedLocation.delete(id);
      toast.success(language === 'ar' ? '🗑️ تم الحذف' : '🗑️ Deleted');
      loadSavedLocations();
    } catch (error) {
      console.error('Error deleting location:', error);
      toast.error(language === 'ar' ? '❌ خطأ في الحذف' : '❌ Delete error');
    }
  };

  const navigateToLocation = async (location) => {
    try {
      // Update visit count
      await base44.entities.SavedLocation.update(location.id, {
        visit_count: (location.visit_count || 0) + 1,
        last_visited: new Date().toISOString()
      });

      if (onNavigate) {
        onNavigate({
          lat: location.latitude,
          lng: location.longitude,
          label: location.label
        });
      }

      toast.success(`🧭 ${language === 'ar' ? 'جاري التوجيه إلى' : 'Navigating to'} ${location.label}`);
      if (onClose) onClose();
    } catch (error) {
      console.error('Navigation error:', error);
    }
  };

  const filteredLocations = savedLocations.filter(loc =>
    loc.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    loc.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-[200] flex items-center justify-center p-4"
    >
      <Card className="bg-gradient-to-br from-gray-900 to-gray-800 border-2 border-cyan-500/50 max-w-2xl w-full max-h-[85vh] overflow-hidden">
        <CardContent className="p-6 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <MapPin className="w-6 h-6 text-cyan-400" />
              {language === 'ar' ? 'الوجهات المحفوظة' : 'Saved Locations'}
            </h3>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5 text-white" />
            </Button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'ar' ? "ابحث عن وجهة..." : "Search location..."}
              className="bg-gray-800 border-gray-700 text-white pl-10"
            />
          </div>

          {/* Add New Location Button */}
          {!showAddForm && (
            <Button
              onClick={() => setShowAddForm(true)}
              className="w-full bg-cyan-600 hover:bg-cyan-700"
            >
              <Plus className="w-5 h-5 mr-2" />
              {language === 'ar' ? 'حفظ الموقع الحالي' : 'Save Current Location'}
            </Button>
          )}

          {/* Add Form */}
          <AnimatePresence>
            {showAddForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-gray-800/50 rounded-lg p-4 space-y-3"
              >
                <Input
                  value={newLocation.label}
                  onChange={(e) => setNewLocation({ ...newLocation, label: e.target.value })}
                  placeholder={language === 'ar' ? "اسم الوجهة (مثل: المنزل)" : "Label (e.g., Home)"}
                  className="bg-gray-700 border-gray-600 text-white"
                />

                <div className="grid grid-cols-5 gap-2">
                  {['home', 'work', 'favorite', 'frequent', 'other'].map((cat) => (
                    <Button
                      key={cat}
                      variant={newLocation.category === cat ? 'default' : 'outline'}
                      onClick={() => setNewLocation({ ...newLocation, category: cat })}
                      className={`flex-col h-auto py-2 ${
                        newLocation.category === cat 
                          ? 'bg-cyan-600 border-cyan-500' 
                          : 'bg-gray-700 border-gray-600'
                      }`}
                    >
                      {getCategoryIcon(cat)}
                      <span className="text-xs mt-1">{getCategoryLabel(cat)}</span>
                    </Button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => setShowAddForm(false)}
                    variant="outline"
                    className="flex-1 bg-gray-700 border-gray-600"
                  >
                    {language === 'ar' ? 'إلغاء' : 'Cancel'}
                  </Button>
                  <Button
                    onClick={saveCurrentLocation}
                    disabled={!newLocation.label || loading}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {loading ? (language === 'ar' ? 'جاري الحفظ...' : 'Saving...') : (language === 'ar' ? 'حفظ' : 'Save')}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Saved Locations List */}
          <div className="space-y-2 max-h-[50vh] overflow-y-auto">
            {filteredLocations.length === 0 ? (
              <div className="text-center py-12">
                <MapPin className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">
                  {language === 'ar' ? 'لا توجد وجهات محفوظة' : 'No saved locations'}
                </p>
                <p className="text-gray-500 text-sm mt-2">
                  {language === 'ar' ? 'احفظ موقعك الحالي أو قل "احفظ هذا الموقع"' : 'Save your current location or say "save this location"'}
                </p>
              </div>
            ) : (
              filteredLocations.map((location) => (
                <motion.div
                  key={location.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gray-800/70 rounded-lg p-4 border border-gray-700 hover:border-cyan-500/50 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div className="bg-gray-700 p-2 rounded-lg">
                      {getCategoryIcon(location.category)}
                    </div>
                    
                    <div className="flex-1">
                      <h4 className="text-white font-bold flex items-center gap-2">
                        {location.label}
                        <span className="text-xs text-gray-400">
                          {getCategoryLabel(location.category)}
                        </span>
                      </h4>
                      <p className="text-gray-400 text-sm mt-1">{location.address}</p>
                      <p className="text-gray-500 text-xs mt-1">
                        📍 {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                      </p>
                      {location.visit_count > 0 && (
                        <p className="text-gray-500 text-xs mt-1">
                          🚗 {language === 'ar' ? 'زرت' : 'Visited'} {location.visit_count} {language === 'ar' ? 'مرة' : 'times'}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="icon"
                        onClick={() => navigateToLocation(location)}
                        className="bg-cyan-600 hover:bg-cyan-700 h-10 w-10"
                      >
                        <Navigation className="w-5 h-5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteLocation(location.id)}
                        className="text-red-400 hover:bg-red-900/30 h-10 w-10"
                      >
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Quick Access */}
          {savedLocations.length > 0 && (
            <div className="border-t border-gray-700 pt-4">
              <p className="text-xs text-gray-400 mb-2">
                💡 {language === 'ar' ? 'أوامر صوتية سريعة:' : 'Quick voice commands:'}
              </p>
              <div className="flex flex-wrap gap-2">
                {savedLocations.slice(0, 3).map((loc) => (
                  <button
                    key={loc.id}
                    onClick={() => navigateToLocation(loc)}
                    className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded-full text-white"
                  >
                    {language === 'ar' ? `خذني إلى ${loc.label}` : `Take me to ${loc.label}`}
                  </button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}