import React, { useState, useEffect } from "react";
import { Music, Play, Pause, SkipForward, SkipBack, Volume2, Search, List, Album, Maximize2, X, Heart, Sparkles, ListMusic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";

export default function MusicPlayer({ onVoiceCommand, userEmail, language = 'ar' }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(50);
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState('playing');
  const [searchQuery, setSearchQuery] = useState('');
  const [playlists, setPlaylists] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [streamingService, setStreamingService] = useState('local');
  const [moodSearch, setMoodSearch] = useState('');
  const [currentTrack, setCurrentTrack] = useState({
    title: language === 'ar' ? "صوت المطر" : "Sound of Rain",
    artist: language === 'ar' ? "محمد عبده" : "Mohammed Abdu",
    album: language === 'ar' ? "ألحان خالدة" : "Eternal Melodies",
    duration: "4:32",
    cover: "🎵",
    source: "local"
  });

  const streamingServices = [
    { id: 'local', name: language === 'ar' ? 'محلي' : 'Local', icon: '🎵', color: 'from-gray-600 to-gray-700' },
    { id: 'spotify', name: 'Spotify', icon: '🟢', color: 'from-green-600 to-green-700' },
    { id: 'apple', name: 'Apple Music', icon: '🎵', color: 'from-red-600 to-pink-600' },
    { id: 'deezer', name: 'Deezer', icon: '🎶', color: 'from-orange-600 to-red-600' }
  ];

  const moodCategories = [
    { id: 'calm', label: language === 'ar' ? 'هادئ' : 'Calm', icon: '😌', keywords: ['relax', 'calm', 'peaceful', 'هادئ', 'استرخاء'] },
    { id: 'energetic', label: language === 'ar' ? 'نشيط' : 'Energetic', icon: '⚡', keywords: ['energy', 'fast', 'driving', 'نشيط', 'سريع', 'قيادة'] },
    { id: 'focus', label: language === 'ar' ? 'تركيز' : 'Focus', icon: '🎯', keywords: ['focus', 'work', 'concentrate', 'تركيز', 'عمل'] },
    { id: 'happy', label: language === 'ar' ? 'سعيد' : 'Happy', icon: '😊', keywords: ['happy', 'joy', 'upbeat', 'سعيد', 'فرح'] },
    { id: 'romantic', label: language === 'ar' ? 'رومانسي' : 'Romantic', icon: '💕', keywords: ['romantic', 'love', 'رومانسي', 'حب'] }
  ];

  const tracks = [
    { id: 1, title: language === 'ar' ? "صوت المطر" : "Sound of Rain", artist: language === 'ar' ? "محمد عبده" : "Mohammed Abdu", album: language === 'ar' ? "ألحان خالدة" : "Eternal Melodies", duration: "4:32", mood: 'calm', source: 'local' },
    { id: 2, title: language === 'ar' ? "يا طيور" : "Oh Birds", artist: language === 'ar' ? "عبدالمجيد عبدالله" : "Abdulmajeed Abdullah", album: language === 'ar' ? "أغاني رائعة" : "Amazing Songs", duration: "3:45", mood: 'happy', source: 'local' },
    { id: 3, title: language === 'ar' ? "الماضي" : "The Past", artist: language === 'ar' ? "راشد الماجد" : "Rashed Al Majed", album: language === 'ar' ? "ذكريات" : "Memories", duration: "5:10", mood: 'romantic', source: 'local' },
    { id: 4, title: language === 'ar' ? "حبيبي" : "My Love", artist: language === 'ar' ? "كاظم الساهر" : "Kadim Al Sahir", album: language === 'ar' ? "رومانسية" : "Romance", duration: "4:15", mood: 'romantic', source: 'local' },
    { id: 5, title: language === 'ar' ? "نبض القلب" : "Heartbeat", artist: language === 'ar' ? "ماجد المهندس" : "Majid Al Mohandis", album: language === 'ar' ? "طاقة" : "Energy", duration: "3:20", mood: 'energetic', source: 'local' },
    { id: 6, title: language === 'ar' ? "لحظة تأمل" : "Moment of Reflection", artist: language === 'ar' ? "فايز السعيد" : "Fayez Al Saeed", album: language === 'ar' ? "تركيز" : "Focus", duration: "5:30", mood: 'focus', source: 'local' }
  ];

  useEffect(() => {
    if (userEmail) {
      loadPlaylists();
      generateRecommendations();
    } else {
      console.log('⚠️ No user email - skipping music data load');
    }
  }, [userEmail]);

  const loadPlaylists = async () => {
    if (!userEmail) {
      console.log('⚠️ No user - using demo playlists');
      setPlaylists([
        { 
          id: 'demo1', 
          name: language === 'ar' ? 'قائمة تجريبية' : 'Demo Playlist',
          songs: tracks.slice(0, 2),
          user_email: 'demo'
        }
      ]);
      return;
    }
    
    try {
      console.log('🎵 Loading playlists...');
      const data = await base44.entities.Playlist.filter({ user_email: userEmail });
      console.log('✅ Loaded playlists:', data.length);
      setPlaylists(data);
    } catch (error) {
      console.error("❌ Playlist load error:", error);
      toast.error(language === 'ar' ? '❌ خطأ في تحميل القوائم' : '❌ Playlist load error');
    }
  };

  const generateRecommendations = async () => {
    try {
      const hour = new Date().getHours();
      const timeOfDay = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
      
      console.log('🎵 Generating AI music recommendations...');
      
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `اقترح 3 أغاني ${language === 'ar' ? 'عربية' : 'إنجليزية'} مناسبة لوقت ${timeOfDay} أثناء القيادة.

رد بـ JSON فقط مع: title (عنوان الأغنية), artist (المطرب), mood (المزاج)`,
        response_json_schema: {
          type: "object",
          properties: {
            songs: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  artist: { type: "string" },
                  mood: { type: "string" }
                }
              }
            }
          }
        }
      });
      
      console.log('✅ AI recommendations:', response.songs?.length || 0);
      setRecommendations(response.songs || []);
    } catch (error) {
      console.error("❌ Recommendations error:", error);
      // Set fallback recommendations
      setRecommendations([
        { title: language === 'ar' ? "أغنية مميزة" : "Featured Song", artist: language === 'ar' ? "فنان مميز" : "Featured Artist", mood: language === 'ar' ? "هادئ" : "Calm" }
      ]);
    }
  };

  const searchByMood = async (moodQuery) => {
    try {
      console.log('🎵 Searching by mood:', moodQuery);
      setMoodSearch(moodQuery);
      
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `ابحث عن أغاني ${language === 'ar' ? 'عربية' : 'إنجليزية'} مناسبة لـ: "${moodQuery}".
        
اقترح 5 أغاني حقيقية ومعروفة. رد بـ JSON فقط.`,
        response_json_schema: {
          type: "object",
          properties: {
            songs: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  artist: { type: "string" },
                  mood: { type: "string" },
                  reason: { type: "string" }
                }
              }
            }
          }
        }
      });
      
      if (response.songs && response.songs.length > 0) {
        setRecommendations(response.songs);
        setActiveTab('search');
        toast.success(`🎵 ${language === 'ar' ? 'وجدت' : 'Found'} ${response.songs.length} ${language === 'ar' ? 'أغاني' : 'songs'}`);
      }
    } catch (error) {
      console.error('Mood search error:', error);
      toast.error(language === 'ar' ? '❌ خطأ في البحث' : '❌ Search error');
    }
  };

  const createPlaylistVoice = async (playlistName) => {
    if (!userEmail) {
      toast.error(language === 'ar' ? '❌ تسجيل الدخول مطلوب' : '❌ Login required');
      return;
    }

    try {
      await base44.entities.Playlist.create({
        user_email: userEmail,
        name: playlistName,
        songs: [],
        auto_generated: true,
        mood: moodSearch || 'mixed'
      });
      
      toast.success(`✅ ${language === 'ar' ? 'تم إنشاء قائمة' : 'Created playlist'} "${playlistName}"`);
      loadPlaylists();
    } catch (error) {
      console.error('Playlist creation error:', error);
      toast.error(language === 'ar' ? '❌ خطأ في الإنشاء' : '❌ Creation error');
    }
  };

  const filteredTracks = tracks.filter(track => {
    const matchesSearch = track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         track.artist.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesService = streamingService === 'local' ? track.source === 'local' : true;
    return matchesSearch && matchesService;
  });

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
    if (onVoiceCommand) {
      onVoiceCommand(isPlaying ? 'pause' : 'play');
    }
    toast.success(isPlaying ? (language === 'ar' ? '⏸️ تم إيقاف الموسيقى' : '⏸️ Paused') : (language === 'ar' ? '▶️ تشغيل الموسيقى' : '▶️ Playing'));
  };

  const handleSkip = (direction) => {
    if (onVoiceCommand) {
      onVoiceCommand(direction === 'next' ? 'skip_next' : 'skip_previous');
    }
    toast.info(direction === 'next' ? (language === 'ar' ? '⏭️ الأغنية التالية' : '⏭️ Next') : (language === 'ar' ? '⏮️ الأغنية السابقة' : '⏮️ Previous'));
  };

  if (!expanded) {
    return (
      <div className="bg-gradient-to-br from-purple-600/30 to-pink-600/30 backdrop-blur-xl rounded-xl p-3 border border-purple-400/30">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-2xl">
            {currentTrack.cover}
          </div>
          
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white truncate">{currentTrack.title}</p>
            <p className="text-xs text-purple-200 truncate">{currentTrack.artist}</p>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleSkip('previous')}
              className="h-8 w-8 text-white hover:bg-purple-500/30"
            >
              <SkipBack className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePlayPause}
              className="h-10 w-10 bg-white/20 hover:bg-white/30 text-white"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleSkip('next')}
              className="h-8 w-8 text-white hover:bg-purple-500/30"
            >
              <SkipForward className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setExpanded(true)}
              className="h-8 w-8 text-white hover:bg-purple-500/30"
            >
              <Maximize2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* AI Recommendations Preview */}
        {recommendations.length > 0 && (
          <div className="mt-2 flex items-center gap-2 overflow-x-auto pb-1">
            <Sparkles className="w-3 h-3 text-purple-300 flex-shrink-0" />
            {recommendations.slice(0, 2).map((song, i) => (
              <button
                key={i}
                onClick={() => {
                  setCurrentTrack({
                    title: song.title,
                    artist: song.artist,
                    album: song.mood,
                    duration: "3:45",
                    cover: "🎵"
                  });
                  setIsPlaying(true);
                  toast.success(`🎵 ${song.title}`);
                }}
                className="text-xs bg-purple-500/20 px-2 py-1 rounded-lg text-white hover:bg-purple-500/30 whitespace-nowrap"
              >
                {song.title}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-md z-[150] flex items-center justify-center p-4"
      >
        <Card className="bg-gradient-to-br from-purple-900/90 to-pink-900/90 border-2 border-purple-400/50 max-w-2xl w-full max-h-[90vh] overflow-hidden">
          <CardContent className="p-6 space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">{language === 'ar' ? 'مشغل الموسيقى' : 'Music Player'}</h3>
              <Button variant="ghost" size="icon" onClick={() => setExpanded(false)}>
                <X className="w-5 h-5 text-white" />
              </Button>
            </div>

            {/* Current Track */}
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <div className="text-6xl mb-3">{currentTrack.cover}</div>
              <h4 className="text-2xl font-bold text-white mb-1">{currentTrack.title}</h4>
              <p className="text-purple-200 mb-1">{currentTrack.artist}</p>
              <p className="text-sm text-purple-300">{currentTrack.album}</p>
              
              {/* Progress Bar */}
              <div className="mt-4">
                <Slider value={[30]} max={100} className="mb-2" />
                <div className="flex justify-between text-xs text-purple-300">
                  <span>1:23</span>
                  <span>{currentTrack.duration}</span>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <Heart className="w-5 h-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => handleSkip('previous')}
                className="text-white hover:bg-white/20"
              >
                <SkipBack className="w-6 h-6" />
              </Button>
              <Button
                onClick={handlePlayPause}
                className="h-16 w-16 rounded-full bg-white text-purple-900 hover:bg-gray-100"
              >
                {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => handleSkip('next')}
                className="text-white hover:bg-white/20"
              >
                <SkipForward className="w-6 h-6" />
              </Button>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <Volume2 className="w-5 h-5" />
              </Button>
            </div>

            {/* Volume */}
            <div className="flex items-center gap-3">
              <Volume2 className="w-4 h-4 text-white" />
              <Slider 
                value={[volume]} 
                onValueChange={([v]) => setVolume(v)}
                max={100} 
                className="flex-1" 
              />
              <span className="text-white text-sm w-10">{volume}%</span>
            </div>

            {/* AI Recommendations */}
            {recommendations.length > 0 && (
              <div className="bg-gradient-to-r from-purple-800/50 to-pink-800/50 rounded-lg p-3 border border-purple-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-purple-300" />
                  <span className="text-sm font-bold text-white">
                    {language === 'ar' ? 'توصيات ذكية لوقت القيادة' : 'Smart Driving Recommendations'}
                  </span>
                </div>
                <div className="space-y-1">
                  {recommendations.map((song, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setCurrentTrack({
                          title: song.title,
                          artist: song.artist,
                          album: song.mood,
                          duration: "3:45",
                          cover: "🎵"
                        });
                        setIsPlaying(true);
                        toast.success(`🎵 ${song.title}`);
                      }}
                      className="w-full text-right p-2 rounded bg-white/10 hover:bg-white/20 transition-all"
                    >
                      <div className="text-xs text-white font-bold">{song.title}</div>
                      <div className="text-xs text-purple-300">{song.artist} • {song.mood}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Streaming Services */}
            <div className="grid grid-cols-4 gap-2">
              {streamingServices.map((service) => (
                <Button
                  key={service.id}
                  onClick={() => setStreamingService(service.id)}
                  className={`flex-col h-auto py-3 transition-all ${
                    streamingService === service.id
                      ? `bg-gradient-to-br ${service.color} scale-105`
                      : 'bg-gray-800 hover:bg-gray-700'
                  }`}
                >
                  <span className="text-2xl mb-1">{service.icon}</span>
                  <span className="text-xs">{service.name}</span>
                </Button>
              ))}
            </div>

            {/* Mood Search */}
            <div className="bg-gradient-to-r from-purple-800/30 to-pink-800/30 rounded-lg p-3 border border-purple-500/30">
              <p className="text-xs text-purple-300 mb-2">
                {language === 'ar' ? '🎭 ابحث حسب المزاج أو النشاط' : '🎭 Search by mood or activity'}
              </p>
              <div className="flex flex-wrap gap-2">
                {moodCategories.map((mood) => (
                  <button
                    key={mood.id}
                    onClick={() => searchByMood(mood.label)}
                    className="text-xs bg-purple-500/20 hover:bg-purple-500/30 px-3 py-1.5 rounded-full text-white flex items-center gap-1"
                  >
                    <span>{mood.icon}</span>
                    {mood.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-white/20">
              <Button
                variant="ghost"
                onClick={() => setActiveTab('playing')}
                className={`flex-1 ${activeTab === 'playing' ? 'border-b-2 border-white text-white' : 'text-purple-300'}`}
              >
                <Music className="w-4 h-4 mr-2" />
                {language === 'ar' ? 'الحالية' : 'Playing'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setActiveTab('playlists')}
                className={`flex-1 ${activeTab === 'playlists' ? 'border-b-2 border-white text-white' : 'text-purple-300'}`}
              >
                <List className="w-4 h-4 mr-2" />
                {language === 'ar' ? 'القوائم' : 'Playlists'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setActiveTab('search')}
                className={`flex-1 ${activeTab === 'search' ? 'border-b-2 border-white text-white' : 'text-purple-300'}`}
              >
                <Search className="w-4 h-4 mr-2" />
                {language === 'ar' ? 'بحث' : 'Search'}
              </Button>
            </div>

            {/* Content */}
            <div className="max-h-60 overflow-y-auto">
              {activeTab === 'playlists' && (
                <div className="space-y-2">
                  {playlists.length === 0 ? (
                    <div className="text-center py-8">
                      <ListMusic className="w-12 h-12 text-purple-300 mx-auto mb-2" />
                      <p className="text-sm text-purple-300">
                        {language === 'ar' ? 'لا توجد قوائم تشغيل' : 'No playlists'}
                      </p>
                      <p className="text-xs text-purple-400 mt-1">
                        {language === 'ar' ? 'قل: "أنشئ قائمة تشغيل للسفر"' : 'Say: "Create travel playlist"'}
                      </p>
                    </div>
                  ) : (
                    playlists.map(playlist => (
                      <button
                        key={playlist.id}
                        onClick={() => {
                          if (playlist.songs?.length > 0) {
                            setCurrentTrack({
                              ...playlist.songs[0],
                              cover: "🎵"
                            });
                            setIsPlaying(true);
                          }
                          toast.success(`🎵 ${playlist.name}`);
                        }}
                        className="w-full flex items-center gap-3 p-3 bg-white/10 rounded-lg hover:bg-white/20 transition-all"
                      >
                        <span className="text-3xl">🎵</span>
                        <div className="flex-1 text-right">
                          <p className="font-bold text-white">{playlist.name}</p>
                          <p className="text-sm text-purple-300">{playlist.songs?.length || 0} {language === 'ar' ? 'أغاني' : 'songs'}</p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'search' && (
                <div className="space-y-3">
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={language === 'ar' ? "ابحث عن أغنية أو فنان..." : "Search song or artist..."}
                    className="bg-white/10 border-white/20 text-white placeholder:text-purple-300"
                  />
                  <div className="space-y-2">
                    {filteredTracks.map(track => (
                      <button
                        key={track.id}
                        onClick={() => {
                          setCurrentTrack(track);
                          setIsPlaying(true);
                          toast.success(`▶️ ${language === 'ar' ? 'تشغيل' : 'Playing'}: ${track.title}`);
                        }}
                        className="w-full flex items-center gap-3 p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-all"
                      >
                        <Music className="w-8 h-8 text-purple-300" />
                        <div className="flex-1 text-right">
                          <p className="font-bold text-white text-sm">{track.title}</p>
                          <p className="text-xs text-purple-300">{track.artist} - {track.album}</p>
                        </div>
                        <span className="text-xs text-purple-400">{track.duration}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'playing' && (
                <div className="text-center py-6">
                  <Album className="w-16 h-16 text-purple-300 mx-auto mb-3" />
                  <p className="text-white font-bold mb-1">{currentTrack.album}</p>
                  <p className="text-sm text-purple-300">{language === 'ar' ? 'الألبوم الكامل' : 'Full Album'}</p>
                </div>
              )}
            </div>

            <p className="text-xs text-purple-300 text-center pt-2">
              💡 {language === 'ar' 
                ? 'أوامر صوتية: "شغل موسيقى هادئة"، "أنشئ قائمة للقيادة"، "موسيقى للتركيز"' 
                : 'Voice: "Play calm music", "Create driving playlist", "Music for focus"'}
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}