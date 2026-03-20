import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";
import { Route, Star, Trash2, Navigation, Play } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useLanguage } from "../hooks/useLanguage";

export default function SavedRoutesPanel({ onRouteSelect }) {
  const { t, isRTL } = useLanguage();
  const [savedRoutes, setSavedRoutes] = useState([]);

  useEffect(() => {
    loadSavedRoutes();
  }, []);

  const loadSavedRoutes = async () => {
    try {
      const user = await base44.auth.me();
      if (user) {
        const routes = await base44.entities.SavedRoute.filter(
          { user_email: user.email },
          '-usage_count'
        );
        setSavedRoutes(routes);
      }
    } catch (error) {
      console.error('Error loading routes:', error);
    }
  };

  const handleRouteClick = async (route) => {
    try {
      // Update usage count
      await base44.entities.SavedRoute.update(route.id, {
        usage_count: (route.usage_count || 0) + 1,
        last_used: new Date().toISOString()
      });
      
      onRouteSelect(route);
      loadSavedRoutes();
      toast.success(isRTL ? `تم تحديد المسار: ${route.route_name}` : `Route selected: ${route.route_name}`);
    } catch (error) {
      console.error('Error selecting route:', error);
    }
  };

  const handleDelete = async (routeId, e) => {
    e.stopPropagation();
    try {
      await base44.entities.SavedRoute.delete(routeId);
      loadSavedRoutes();
      toast.success(isRTL ? "تم حذف المسار" : "Route deleted");
    } catch (error) {
      console.error('Error deleting route:', error);
    }
  };

  const toggleFavorite = async (route, e) => {
    e.stopPropagation();
    try {
      await base44.entities.SavedRoute.update(route.id, {
        favorite: !route.favorite
      });
      loadSavedRoutes();
    } catch (error) {
      console.error('Error updating favorite:', error);
    }
  };

  if (savedRoutes.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
          <Route className="w-6 h-6 md:w-7 md:h-7 text-[#00B4D8]" />
          {isRTL ? "المسارات المحفوظة" : "Saved Routes"}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-0">
        <div className="space-y-2 md:space-y-3">
          {savedRoutes.map((route, i) => (
            <motion.button
              key={route.id}
              initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => handleRouteClick(route)}
              className={`w-full p-4 md:p-5 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl hover:from-blue-100 hover:to-cyan-100 dark:hover:from-blue-800/30 dark:hover:to-cyan-800/30 transition-all shadow-md hover:shadow-lg border-2 border-transparent hover:border-[#00B4D8] ${isRTL ? 'text-right' : 'text-left'}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-[#00B4D8] to-[#0077B6] rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
                    <Navigation className="w-6 h-6 md:w-7 md:h-7 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-bold text-base md:text-lg text-gray-900 dark:text-white truncate">
                        {route.route_name}
                      </p>
                      {route.favorite && <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 flex-shrink-0" />}
                    </div>
                    <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400 truncate">
                      {isRTL ? "من" : "From"}: {route.origin?.address}
                    </p>
                    <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400 truncate">
                      {isRTL ? "إلى" : "To"}: {route.destination?.address}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="text-xs">
                        {isRTL ? "استخدم" : "Used"} {route.usage_count || 0} {isRTL ? "مرة" : "times"}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => toggleFavorite(route, e)}
                    className="h-8 w-8 p-0 hover:bg-yellow-50"
                  >
                    <Star className={`w-4 h-4 ${route.favorite ? 'text-yellow-500 fill-yellow-500' : 'text-gray-400'}`} />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => handleDelete(route.id, e)}
                    className="h-8 w-8 p-0 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}