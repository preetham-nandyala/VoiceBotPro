'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { Waveform } from './Waveform';
import type { Message } from '@/types';

interface ChatMessageProps {
  message: Message;
  isPlaying?: boolean;
}

export function ChatMessage({ message, isPlaying = false }: ChatMessageProps) {
  if (message.isError) return null;
  const isUser = message.role === 'user';

  /* ── User text bubble (right) ── */
  if (isUser) {
    return (
      <motion.div className="flex items-end justify-end gap-2"
        initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.22 }} role="article">
        <div className="max-w-[75%] rounded-2xl rounded-br-sm bg-blue-600 px-4 py-2.5">
          <p className="text-sm leading-relaxed text-white">{message.content}</p>
        </div>
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-slate-200 font-mono-label text-[10px] font-semibold text-slate-500 ring-2 ring-white">
          U
        </div>
      </motion.div>
    );
  }

  /* ── Bot voice bubble (left) ── */
  return (
    <motion.div className="flex items-end gap-2"
      initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22 }} role="article">
      <div className="relative h-8 w-8 flex-shrink-0 overflow-hidden rounded-full ring-2 ring-white">
        <Image src="/preetham.png" alt="Preetham" fill className="object-cover" />
      </div>
      <div className={`flex min-w-[140px] items-center gap-2 rounded-2xl rounded-bl-sm border px-4 py-3 shadow-sm transition-colors duration-300 ${
        isPlaying
          ? 'border-blue-200 bg-blue-50'
          : 'border-slate-200 bg-white'
      }`}>
        <Waveform
          isAnimating={isPlaying}
          variant="blue"
          barCount={22}
          height={26}
        />
      </div>
    </motion.div>
  );
}
