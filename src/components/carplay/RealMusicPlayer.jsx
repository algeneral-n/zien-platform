import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Heart, Shuffle, Repeat } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { motion } from 'framer-motion';

export default function RealMusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(70);
  const [isLiked, setIsLiked] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const audioRef = useRef(null);

  // قائمة موسيقى عربية مجانية
  const playlist = [
    {
      title: 'موسيقى عربية هادئة',
      artist: 'موسيقى استرخاء',
      url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      cover: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300'
    },
    {
      title: 'موسيقى قيادة',
      artist: 'موسيقى حماسية',
      url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
      cover: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=300'
    },
    {
      title: 'موسيقى تركيز',
      artist: 'موسيقى هادئة',
      url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
      cover: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=300'
    },
    {
      title: 'موسيقى سفر',
      artist: 'موسيقى مريحة',
      url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
      cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300'
    }
  ];

  const track = playlist[currentTrack];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  useEffect(() => {
    if (audioRef.current && track) {
      audioRef.current.src = track.url;
      if (isPlaying) {
        audioRef.current.play();
      }
    }
  }, [currentTrack]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const nextTrack = () => {
    if (shuffle) {
      setCurrentTrack(Math.floor(Math.random() * playlist.length));
    } else {
      setCurrentTrack((prev) => (prev + 1) % playlist.length);
    }
  };

  const prevTrack = () => {
    setCurrentTrack((prev) => (prev - 1 + playlist.length) % playlist.length);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (value) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 text-white shadow-2xl">
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => {
          if (repeat) {
            audioRef.current.currentTime = 0;
            audioRef.current.play();
          } else {
            nextTrack();
          }
        }}
      />

      {/* Album Art */}
      <motion.div
        animate={{ rotate: isPlaying ? 360 : 0 }}
        transition={{ duration: 20, repeat: isPlaying ? Infinity : 0, ease: 'linear' }}
        className="w-full aspect-square mb-6 rounded-2xl overflow-hidden shadow-2xl"
      >
        <img
          src={track.cover}
          alt={track.title}
          className="w-full h-full object-cover"
        />
      </motion.div>

      {/* Track Info */}
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold mb-1">{track.title}</h3>
        <p className="text-sm text-gray-400">{track.artist}</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <Slider
          value={[currentTime]}
          max={duration || 100}
          step={0.1}
          onValueChange={handleSeek}
          className="mb-2"
        />
        <div className="flex justify-between text-xs text-gray-400">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 mb-6">
        <Button
          size="icon"
          variant="ghost"
          onClick={() => setShuffle(!shuffle)}
          className={shuffle ? 'text-blue-500' : 'text-gray-400'}
        >
          <Shuffle className="w-5 h-5" />
        </Button>

        <Button
          size="icon"
          variant="ghost"
          onClick={prevTrack}
          className="text-white hover:text-blue-400"
        >
          <SkipBack className="w-6 h-6" />
        </Button>

        <Button
          size="icon"
          onClick={togglePlay}
          className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
        >
          {isPlaying ? (
            <Pause className="w-8 h-8" />
          ) : (
            <Play className="w-8 h-8 mr-1" />
          )}
        </Button>

        <Button
          size="icon"
          variant="ghost"
          onClick={nextTrack}
          className="text-white hover:text-blue-400"
        >
          <SkipForward className="w-6 h-6" />
        </Button>

        <Button
          size="icon"
          variant="ghost"
          onClick={() => setRepeat(!repeat)}
          className={repeat ? 'text-blue-500' : 'text-gray-400'}
        >
          <Repeat className="w-5 h-5" />
        </Button>
      </div>

      {/* Volume & Like */}
      <div className="flex items-center gap-4">
        <Button
          size="icon"
          variant="ghost"
          onClick={() => setIsLiked(!isLiked)}
          className={isLiked ? 'text-red-500' : 'text-gray-400'}
        >
          <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
        </Button>

        <div className="flex-1 flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-gray-400" />
          <Slider
            value={[volume]}
            max={100}
            step={1}
            onValueChange={(value) => setVolume(value[0])}
          />
        </div>
      </div>

      {/* Playlist */}
      <div className="mt-6 space-y-2">
        <h4 className="text-sm font-bold text-gray-400 mb-3">قائمة التشغيل</h4>
        {playlist.map((item, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentTrack(idx)}
            className={`w-full p-3 rounded-lg text-right transition-all ${
              idx === currentTrack
                ? 'bg-blue-600/30 border-2 border-blue-500'
                : 'bg-gray-800/50 hover:bg-gray-800'
            }`}
          >
            <p className="font-semibold text-sm">{item.title}</p>
            <p className="text-xs text-gray-400">{item.artist}</p>
          </button>
        ))}
      </div>
    </div>
  );
}