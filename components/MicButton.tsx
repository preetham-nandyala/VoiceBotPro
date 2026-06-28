'use client';

import { forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, Loader2 } from 'lucide-react';
import type { BotStatus } from '@/types';

interface MicButtonProps {
  status: BotStatus;
  onClick: () => void;
  disabled?: boolean;
  compact?: boolean;
}

const CFG = {
  idle:      { gradient: 'from-violet-600 via-purple-600 to-blue-600', glow: 'shadow-violet-400/40', icon: Mic,     label: 'Start listening' },
  listening: { gradient: 'from-red-500 via-rose-500 to-pink-600',      glow: 'shadow-red-400/50',    icon: MicOff,  label: 'Stop listening' },
  thinking:  { gradient: 'from-indigo-600 via-violet-600 to-purple-600', glow: 'shadow-indigo-400/40', icon: Loader2, label: 'Processing…' },
  speaking:  { gradient: 'from-emerald-500 via-teal-500 to-cyan-500',   glow: 'shadow-emerald-400/40', icon: Volume2, label: 'Stop speaking' },
};

export const MicButton = forwardRef<HTMLButtonElement, MicButtonProps>(
  function MicButton({ status, onClick, disabled, compact = false }, ref) {
    const { gradient, glow, icon: Icon, label } = CFG[status];

    if (compact) {
      return (
        <div className="relative flex h-11 w-11 flex-shrink-0 items-center justify-center">
          {/* Listening ripple */}
          <AnimatePresence>
            {status === 'listening' &&
              [1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full border border-red-400/60"
                  style={{ width: 44, height: 44 }}
                  initial={{ scale: 1, opacity: 0.5 }}
                  animate={{ scale: 1 + i * 0.4, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.1, delay: i * 0.22, repeat: Infinity, ease: 'easeOut' }}
                />
              ))}
          </AnimatePresence>

          {/* Speaking rings */}
          <AnimatePresence>
            {status === 'speaking' &&
              [1].map((i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full border border-emerald-400/50"
                  style={{ width: 44, height: 44 }}
                  animate={{ scale: [1, 1.4], opacity: [0.5, 0] }}
                  transition={{ duration: 1.0, repeat: Infinity, ease: 'easeOut' }}
                />
              ))}
          </AnimatePresence>

          <motion.button
            ref={ref}
            className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${gradient} text-white shadow-lg ${glow} disabled:cursor-not-allowed disabled:opacity-50`}
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            aria-pressed={status === 'listening'}
            whileHover={!disabled ? { scale: 1.08 } : {}}
            whileTap={!disabled ? { scale: 0.92 } : {}}
            animate={status === 'listening' ? { scale: [1, 1.05, 1] } : { scale: 1 }}
            transition={
              status === 'listening'
                ? { duration: 0.85, repeat: Infinity }
                : { type: 'spring', stiffness: 300, damping: 20 }
            }
          >
            <Icon
              size={18}
              aria-hidden="true"
              className={status === 'thinking' ? 'animate-spin' : ''}
            />
          </motion.button>
        </div>
      );
    }

    return (
      <div className="relative flex h-[100px] w-[100px] items-center justify-center">
        <AnimatePresence>
          {status === 'idle' && (
            <motion.div
              className={`absolute rounded-full bg-gradient-to-br ${gradient} opacity-15`}
              style={{ inset: -8 }}
              animate={{ scale: [1, 1.12, 1], opacity: [0.15, 0.25, 0.15] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              exit={{ opacity: 0 }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {status === 'listening' &&
            [1, 2, 3].map((i) => (
              <motion.div
                key={i}
                className="absolute rounded-full border-2 border-red-400"
                style={{ width: 84, height: 84 }}
                initial={{ scale: 1, opacity: 0.6 }}
                animate={{ scale: 1 + i * 0.38, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, delay: i * 0.2, repeat: Infinity, ease: 'easeOut' }}
              />
            ))}
        </AnimatePresence>

        <AnimatePresence>
          {status === 'speaking' &&
            [1, 2].map((i) => (
              <motion.div
                key={i}
                className="absolute rounded-full border border-emerald-400/60"
                style={{ width: 84, height: 84 }}
                animate={{ scale: [1, 1 + i * 0.32], opacity: [0.5, 0] }}
                transition={{ duration: 1.0, delay: i * 0.3, repeat: Infinity, ease: 'easeOut' }}
              />
            ))}
        </AnimatePresence>

        <motion.button
          ref={ref}
          className={`relative z-10 flex h-[84px] w-[84px] items-center justify-center rounded-full bg-gradient-to-br ${gradient} text-white shadow-2xl ${glow} disabled:cursor-not-allowed disabled:opacity-50`}
          onClick={onClick}
          disabled={disabled}
          aria-label={label}
          aria-pressed={status === 'listening'}
          whileHover={!disabled ? { scale: 1.07 } : {}}
          whileTap={!disabled ? { scale: 0.92 } : {}}
          animate={status === 'listening' ? { scale: [1, 1.04, 1] } : { scale: 1 }}
          transition={
            status === 'listening'
              ? { duration: 0.85, repeat: Infinity }
              : { type: 'spring', stiffness: 300, damping: 20 }
          }
        >
          <Icon
            size={30}
            aria-hidden="true"
            className={status === 'thinking' ? 'animate-spin' : ''}
          />
        </motion.button>
      </div>
    );
  }
);
