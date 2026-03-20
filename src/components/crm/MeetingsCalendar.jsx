import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, Video, Phone, Plus, CheckCircle, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function MeetingsCalendar({ contactId, contactName, companyId }) {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    meeting_date: "",
    duration_minutes: 60,
    meeting_type: "in_person",
    location: "",
    notes: ""
  });

  const { data: meetings, isLoading } = useQuery({
    queryKey: ['crm_meetings', contactId],
    queryFn: () => base44.entities.CRMMeeting.filter({ contact_id: contactId }, '-meeting_date'),
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CRMMeeting.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm_meetings'] });
      toast.success("تم إضافة الاجتماع بنجاح");
      setShowForm(false);
      setFormData({
        title: "",
        description: "",
        meeting_date: "",
        duration_minutes: 60,
        meeting_type: "in_person",
        location: "",
        notes: ""
      });
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.CRMMeeting.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm_meetings'] });
      toast.success("تم تحديث حالة الاجتماع");
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      company_id: companyId,
      contact_id: contactId,
      contact_name: contactName
    });
  };

  const upcomingMeetings = meetings.filter(m => new Date(m.meeting_date) >= new Date() && m.status !== 'cancelled');
  const pastMeetings = meetings.filter(m => new Date(m.meeting_date) < new Date() || m.status === 'completed');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold">الاجتماعات</h3>
        <Button
          onClick={() => setShowForm(!showForm)}
          size="sm"
          className="bg-gradient-to-r from-purple-500 to-pink-600"
        >
          <Plus className="w-4 h-4 ml-2" />
          جدولة اجتماع
        </Button>
      </div>

      {showForm && (
        <Card className="bg-purple-50/50">
          <CardContent className="p-4">
            <form onSubmit={handleSubmit} className="space-y-3">
              <Input
                placeholder="عنوان الاجتماع"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />

              <Textarea
                placeholder="الوصف..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  type="datetime-local"
                  value={formData.meeting_date}
                  onChange={(e) => setFormData({ ...formData, meeting_date: e.target.value })}
                  required
                />

                <Input
                  type="number"
                  placeholder="المدة (دقيقة)"
                  value={formData.duration_minutes}
                  onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
                  min="15"
                  step="15"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Select
                  value={formData.meeting_type}
                  onValueChange={(value) => setFormData({ ...formData, meeting_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in_person">حضوري</SelectItem>
                    <SelectItem value="video_call">مكالمة فيديو</SelectItem>
                    <SelectItem value="phone_call">مكالمة هاتفية</SelectItem>
                  </SelectContent>
                </Select>

                <Input
                  placeholder="المكان / الرابط"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={createMutation.isPending}>
                  جدولة
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setShowForm(false)}>
                  إلغاء
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Upcoming Meetings */}
      {upcomingMeetings.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">الاجتماعات القادمة</h4>
          <div className="space-y-2">
            {upcomingMeetings.map((meeting, index) => (
              <MeetingCard
                key={meeting.id}
                meeting={meeting}
                index={index}
                onUpdateStatus={(status) => updateStatusMutation.mutate({ id: meeting.id, status })}
              />
            ))}
          </div>
        </div>
      )}

      {/* Past Meetings */}
      {pastMeetings.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">الاجتماعات السابقة</h4>
          <div className="space-y-2">
            {pastMeetings.slice(0, 3).map((meeting, index) => (
              <MeetingCard
                key={meeting.id}
                meeting={meeting}
                index={index}
                isPast={true}
              />
            ))}
          </div>
        </div>
      )}

      {meetings.length === 0 && !isLoading && (
        <div className="text-center py-8 text-gray-500">
          لا توجد اجتماعات مجدولة
        </div>
      )}
    </div>
  );
}

function MeetingCard({ meeting, index, onUpdateStatus, isPast }) {
  const typeIcons = {
    in_person: MapPin,
    video_call: Video,
    phone_call: Phone
  };
  const Icon = typeIcons[meeting.meeting_type];

  const statusColors = {
    scheduled: "bg-blue-100 text-blue-800",
    completed: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
    rescheduled: "bg-orange-100 text-orange-800"
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Icon className="w-4 h-4 text-purple-600" />
                <h4 className="font-semibold text-sm">{meeting.title}</h4>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-600 mb-2">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(meeting.meeting_date).toLocaleDateString('ar-SA')}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(meeting.meeting_date).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              {meeting.location && (
                <p className="text-xs text-gray-500">{meeting.location}</p>
              )}
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge className={`text-xs ${statusColors[meeting.status]}`}>
                {meeting.status === 'scheduled' ? 'مجدول' :
                 meeting.status === 'completed' ? 'مكتمل' :
                 meeting.status === 'cancelled' ? 'ملغي' : 'معاد جدولته'}
              </Badge>
              {!isPast && meeting.status === 'scheduled' && onUpdateStatus && (
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 px-2"
                    onClick={() => onUpdateStatus('completed')}
                  >
                    <CheckCircle className="w-3 h-3 text-green-600" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 px-2"
                    onClick={() => onUpdateStatus('cancelled')}
                  >
                    <XCircle className="w-3 h-3 text-red-600" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}