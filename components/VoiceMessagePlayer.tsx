'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import { Waveform } from './Waveform';

interface VoiceMessagePlayerProps {
  url: string;
  onBeforePlay?: () => void;
}

function fmt(s: number) {
  if (!isFinite(s) || s < 0) return '0:00';
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}

function PlayIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
      <polygon points="6 3 20 12 6 21 6 3" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}
function StopIcon() {
  return (
    <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
      <rect x="4" y="4" width="16" height="16" rx="2" />
    </svg>
  );
}

export function VoiceMessagePlayer({ url, onBeforePlay }: VoiceMessagePlayerProps) {
  const audioRef      = useRef<HTMLAudioElement | null>(null);
  const [isPlaying,   setIsPlaying]   = useState(false);
  const [progress,    setProgress]    = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration,    setDuration]    = useState(0);

  useEffect(() => {
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.onloadedmetadata = () => setDuration(audio.duration);
    audio.ontimeupdate = () => {
      setCurrentTime(audio.currentTime);
      setProgress(audio.duration > 0 ? audio.currentTime / audio.duration : 0);
    };
    audio.onended = () => { setIsPlaying(false); setProgress(1); };
    audio.onerror = () => setIsPlaying(false);
    return () => { audio.pause(); audio.src = ''; };
  }, [url]);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      /* Cancel any active browser TTS before playing HTML audio */
      onBeforePlay?.();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      try { await audio.play(); setIsPlaying(true); } catch { /* ignore */ }
    }
  }, [isPlaying, onBeforePlay]);

  const handleStop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    setIsPlaying(false);
    setProgress(0);
    setCurrentTime(0);
  }, []);

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect  = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * duration;
  };

  return (
    <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3 py-2.5 shadow-sm">
      {/* Play / Pause */}
      <button onClick={togglePlay} aria-label={isPlaying ? 'Pause' : 'Play'}
        className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-white transition-all hover:bg-blue-700 active:scale-95">
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </button>

      {/* Seekable waveform */}
      <div className="flex flex-1 cursor-pointer select-none items-center" onClick={handleSeek}
        role="slider" aria-label="Playback position"
        aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
        <Waveform isAnimating={false} variant="blue" barCount={26} height={26}
          progress={progress} showProgressDot />
      </div>

      {/* Timer */}
      <span className="w-8 flex-shrink-0 text-right font-mono-label text-[11px] text-slate-400">
        {fmt(isPlaying ? currentTime : duration)}
      </span>

      {/* Stop */}
      <button onClick={handleStop} aria-label="Stop"
        className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-600">
        <StopIcon />
      </button>
    </div>
  );
}
