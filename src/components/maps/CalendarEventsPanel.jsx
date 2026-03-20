import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";
import { Calendar, MapPin, Clock, Bell, Navigation, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { useLanguage } from "../hooks/useLanguage";

export default function CalendarEventsPanel({ onNavigateToEvent }) {
  const { t, currentLang, isRTL } = useLanguage();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    loadCalendarEvents();
  }, []);

  const loadCalendarEvents = async () => {
    try {
      const timeMin = new Date().toISOString();
      const timeMax = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      
      const response = await base44.functions.invoke('getCalendarEvents', {
        timeMin,
        timeMax,
        maxResults: 10
      });

      if (response.data?.events) {
        setEvents(response.data.events);
      }
    } catch (error) {
      console.error('Error loading calendar events:', error);
      toast.error(isRTL ? "فشل تحميل الأحداث" : "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  const extractLocation = (event) => {
    return event.location || event.hangoutLink || null;
  };

  const getTimeUntil = (startTime) => {
    const now = new Date();
    const start = new Date(startTime);
    const diff = start - now;
    
    if (diff < 0) return isRTL ? "جاري الآن" : "Happening now";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours < 1) {
      return isRTL ? `بعد ${minutes} دقيقة` : `In ${minutes} minutes`;
    } else if (hours < 24) {
      return isRTL ? `بعد ${hours} ساعة` : `In ${hours} hours`;
    } else {
      const days = Math.floor(hours / 24);
      return isRTL ? `بعد ${days} يوم` : `In ${days} days`;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-gray-500">{isRTL ? "جاري التحميل..." : "Loading..."}</p>
        </CardContent>
      </Card>
    );
  }

  if (events.length === 0) {
    return (
      <Card>
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
            <Calendar className="w-6 h-6 md:w-7 md:h-7 text-purple-600" />
            {isRTL ? "تقويم Google" : "Google Calendar"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 md:p-6 pt-0 text-center">
          <p className="text-gray-500 text-sm md:text-base">
            {isRTL ? "لا توجد أحداث قادمة" : "No upcoming events"}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-purple-200">
      <CardHeader className="p-4 md:p-6 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
            <Calendar className="w-6 h-6 md:w-7 md:h-7 text-purple-600" />
            {isRTL ? "الأحداث القادمة" : "Upcoming Events"}
            <Badge variant="secondary" className="text-xs md:text-sm">
              {events.length}
            </Badge>
          </CardTitle>
          <Button variant="ghost" size="sm" className="md:hidden">
            {expanded ? "▼" : isRTL ? "◀" : "▶"}
          </Button>
        </div>
      </CardHeader>
      
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <CardContent className="p-4 md:p-6 pt-0">
              <div className="space-y-2 md:space-y-3">
                {events.map((event, i) => {
                  const location = extractLocation(event);
                  const startTime = event.start?.dateTime || event.start?.date;
                  
                  return (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="p-4 md:p-5 bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-xl border-2 border-purple-200 dark:border-purple-700"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-base md:text-lg text-gray-900 dark:text-white mb-1 truncate">
                            {event.summary}
                          </h4>
                          
                          <div className="flex flex-col gap-1 md:gap-2 text-xs md:text-sm">
                            {startTime && (
                              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400">
                                <Clock className="w-4 h-4 flex-shrink-0" />
                                <span className="font-medium truncate">
                                  {format(new Date(startTime), currentLang === 'ar' ? "PPp" : "PPp", { 
                                    locale: currentLang === 'ar' ? ar : undefined 
                                  })}
                                </span>
                              </div>
                            )}
                            
                            {location && (
                              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                                <MapPin className="w-4 h-4 flex-shrink-0" />
                                <span className="truncate">{location}</span>
                              </div>
                            )}
                            
                            <Badge variant="outline" className="w-fit text-xs">
                              <Bell className="w-3 h-3 mr-1" />
                              {getTimeUntil(startTime)}
                            </Badge>
                          </div>
                        </div>
                        
                        {location && (
                          <Button
                            size="sm"
                            onClick={() => onNavigateToEvent(event, location)}
                            className="bg-purple-600 hover:bg-purple-700 min-h-[44px] md:min-h-[40px] px-3 md:px-4 flex-shrink-0"
                          >
                            <Navigation className="w-5 h-5 md:w-4 md:h-4" />
                          </Button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              
              <Button
                variant="outline"
                onClick={loadCalendarEvents}
                className="w-full mt-4 min-h-[52px] text-base font-bold border-2"
              >
                {isRTL ? "تحديث الأحداث" : "Refresh Events"}
              </Button>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}