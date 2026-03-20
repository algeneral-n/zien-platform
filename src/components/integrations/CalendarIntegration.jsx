import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, Users, ExternalLink, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "../hooks/useLanguage";

/**
 * تكامل التقويم - Google Calendar
 * عرض وإدارة المواعيد
 */
export default function CalendarIntegration() {
  const { t, currentLang } = useLanguage();
  const [selectedDate, setSelectedDate] = useState(new Date());

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['calendar_events', selectedDate],
    queryFn: async () => {
      try {
        const response = await base44.functions.invoke('getCalendarEvents', {
          timeMin: new Date(selectedDate.setHours(0, 0, 0, 0)).toISOString(),
          timeMax: new Date(selectedDate.setHours(23, 59, 59, 999)).toISOString(),
          maxResults: 20
        });
        return response.data?.events || [];
      } catch (error) {
        console.error("Calendar error:", error);
        return [];
      }
    },
    refetchInterval: 60000 // كل دقيقة
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-3">
              <Calendar className="w-6 h-6 text-blue-600" />
              {currentLang === 'ar' ? 'التقويم المتكامل' : 'Integrated Calendar'}
            </CardTitle>
            <Badge className="bg-green-500">
              Google Calendar
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              {currentLang === 'ar' ? 'اليوم:' : 'Today:'} {selectedDate.toLocaleDateString(currentLang === 'ar' ? 'ar-SA' : 'en-US')}
            </p>
            <Button size="sm" variant="outline">
              <Plus className="w-4 h-4 ml-1" />
              {currentLang === 'ar' ? 'موعد جديد' : 'New Event'}
            </Button>
          </div>

          {isLoading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-2 opacity-20" />
              <p>{currentLang === 'ar' ? 'لا توجد مواعيد اليوم' : 'No events today'}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {events.map((event, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200 hover:border-blue-400 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900">{event.summary}</h4>
                      {event.description && (
                        <p className="text-sm text-gray-600 mt-1">{event.description}</p>
                      )}
                      <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-600">
                        {event.start?.dateTime && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(event.start.dateTime).toLocaleTimeString(currentLang === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                        {event.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {event.location}
                          </span>
                        )}
                        {event.attendees && (
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {event.attendees.length}
                          </span>
                        )}
                      </div>
                    </div>
                    {event.htmlLink && (
                      <a href={event.htmlLink} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="ghost">
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </a>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}