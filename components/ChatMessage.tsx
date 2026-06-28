'use client';

import { motion } from 'framer-motion';
import { Waveform } from './Waveform';
import { VoiceMessagePlayer } from './VoiceMessagePlayer';
import type { Message } from '@/types';

interface ChatMessageProps {
  message: Message;
  isPlaying?: boolean;
  speakElapsed?: number;
  onBeforePlay?: () => void;
}

function estimateSecs(text: string) {
  return Math.max(1, Math.round(text.trim().split(/\s+/).length / 2.5));
}

function fmt(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function PlayIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <polygon points="6 3 20 12 6 21 6 3" />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="2" width="6" height="11" rx="3" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  );
}

export function ChatMessage({ message, isPlaying = false, speakElapsed = 0, onBeforePlay }: ChatMessageProps) {
  const isUser       = message.role === 'user';
  const estimatedSec = estimateSecs(message.content);

  if (message.isError) return null;

  /* ── User voice row ── */
  if (isUser) {
    return (
      <motion.div className="flex items-center justify-end gap-2"
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }} role="article">
        <div className="flex items-center gap-2 rounded-2xl rounded-br-sm bg-blue-600 px-3 py-2.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-white">
            <MicIcon />
          </div>
          <Waveform isAnimating={false} variant="white" barCount={18} height={22} />
          <span className="font-mono-label text-[10px] text-white/70">{fmt(estimatedSec)}</span>
        </div>
        <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 font-mono-label text-[10px] font-semibold text-slate-500">
          U
        </div>
      </motion.div>
    );
  }

  /* ── Bot audio row ── */
  return (
    <motion.div className="flex items-center gap-2"
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }} role="article">
      <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 font-mono-label text-[10px] font-bold text-white">
        P
      </div>

      {message.audioUrl ? (
        <VoiceMessagePlayer url={message.audioUrl} onBeforePlay={onBeforePlay} />
      ) : (
        /* Placeholder — shows animated bars while thinking, WhatsApp dot while browser TTS plays */
        <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3 py-2.5 shadow-sm">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
            <PlayIcon />
          </div>
          <Waveform
            isAnimating={!isPlaying && !!message.isStreaming}
            variant="blue"
            barCount={22}
            height={24}
            progress={isPlaying ? Math.min(0.99, speakElapsed / estimatedSec) : undefined}
            showProgressDot={isPlaying}
          />
          <span className="font-mono-label text-[10px] text-slate-400">
            {isPlaying ? fmt(speakElapsed) : fmt(estimatedSec)}
          </span>
        </div>
      )}
    </motion.div>
  );
}
