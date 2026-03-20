import React, { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Video, VideoOff, Mic, MicOff, Phone, Users, Calendar, Plus, Clock } from "lucide-react";
import { toast } from "sonner";

export default function VideoMeetingRoom({ companyId, userId, userName }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [inMeeting, setInMeeting] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    meeting_title: "",
    description: "",
    scheduled_time: "",
    duration_minutes: 60
  });

  const { data: meetings = [] } = useQuery({
    queryKey: ['video_meetings', companyId],
    queryFn: () => base44.entities.VideoMeeting.filter({ company_id: companyId }, '-scheduled_time', 20),
    enabled: !!companyId
  });

  const createMeetingMutation = useMutation({
    mutationFn: (data) => base44.entities.VideoMeeting.create({
      company_id: companyId,
      organizer_id: userId,
      organizer_name: userName,
      meeting_room_id: `room_${Date.now()}`,
      meeting_link: `https://meet.zien.ae/${Date.now()}`,
      status: "scheduled",
      ...data
    }),
    onSuccess: () => {
      queryClient.invalidateQueries(['video_meetings']);
      toast.success("تم إنشاء الاجتماع");
      setDialogOpen(false);
      resetForm();
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMeetingMutation.mutate(formData);
  };

  const resetForm = () => {
    setFormData({
      meeting_title: "",
      description: "",
      scheduled_time: "",
      duration_minutes: 60
    });
  };

  const startMeeting = async (meetingId) => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setInMeeting(true);
      
      await base44.entities.VideoMeeting.update(meetingId, {
        status: "live"
      });
      queryClient.invalidateQueries(['video_meetings']);
    } catch (error) {
      toast.error("فشل الوصول للكاميرا/المايك");
    }
  };

  const endMeeting = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setInMeeting(false);
    setVideoEnabled(true);
    setAudioEnabled(true);
  };

  const toggleVideo = () => {
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setVideoEnabled(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setAudioEnabled(audioTrack.enabled);
      }
    }
  };

  const upcomingMeetings = meetings.filter(m => m.status === 'scheduled' || m.status === 'live');

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Video className="w-5 h-5" />
            اجتماعات الفيديو
          </CardTitle>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-purple-600 to-pink-600">
                <Plus className="w-4 h-4 ml-2" />
                اجتماع جديد
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>جدولة اجتماع فيديو</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>عنوان الاجتماع</Label>
                  <Input
                    value={formData.meeting_title}
                    onChange={(e) => setFormData({ ...formData, meeting_title: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>الوصف</Label>
                  <Input
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
                <div>
                  <Label>وقت الاجتماع</Label>
                  <Input
                    type="datetime-local"
                    value={formData.scheduled_time}
                    onChange={(e) => setFormData({ ...formData, scheduled_time: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>المدة (دقيقة)</Label>
                  <Input
                    type="number"
                    value={formData.duration_minutes}
                    onChange={(e) => setFormData({ ...formData, duration_minutes: Number(e.target.value) })}
                  />
                </div>
                <Button type="submit" className="w-full">
                  إنشاء الاجتماع
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {inMeeting ? (
            <div className="space-y-4">
              <div className="bg-black rounded-lg overflow-hidden aspect-video relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-3">
                  <Button
                    variant={videoEnabled ? "default" : "destructive"}
                    size="icon"
                    onClick={toggleVideo}
                    className="rounded-full w-12 h-12"
                  >
                    {videoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
                  </Button>
                  <Button
                    variant={audioEnabled ? "default" : "destructive"}
                    size="icon"
                    onClick={toggleAudio}
                    className="rounded-full w-12 h-12"
                  >
                    {audioEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={endMeeting}
                    className="rounded-full w-12 h-12"
                  >
                    <Phone className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingMeetings.length === 0 ? (
                <div className="text-center py-12">
                  <Video className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">لا توجد اجتماعات قادمة</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {upcomingMeetings.map(meeting => (
                    <Card key={meeting.id} className="hover:shadow-lg transition-all">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-bold text-lg mb-1">{meeting.meeting_title}</h3>
                            <p className="text-sm text-gray-600 mb-3">{meeting.description}</p>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                <span>{new Date(meeting.scheduled_time).toLocaleDateString('ar-SA')}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                <span>{new Date(meeting.scheduled_time).toLocaleTimeString('ar-SA')}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                <span>{meeting.participants?.length || 0} مشارك</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <Badge className={meeting.status === 'live' ? 'bg-red-600' : 'bg-blue-600'}>
                              {meeting.status === 'live' ? 'مباشر الآن' : 'مجدول'}
                            </Badge>
                            <Button
                              size="sm"
                              onClick={() => startMeeting(meeting.id)}
                              className="bg-gradient-to-r from-green-600 to-emerald-600"
                            >
                              {meeting.status === 'live' ? 'انضمام' : 'بدء'}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}