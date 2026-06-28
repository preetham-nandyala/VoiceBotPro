'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';

export function TypingIndicator() {
  return (
    <motion.div
      className="flex items-end gap-2.5"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2 }}
      role="status"
      aria-label="Thinking"
    >
      <div className="relative h-8 w-8 flex-shrink-0 overflow-hidden rounded-full ring-2 ring-white">
        <Image src="/preetham.png" alt="Preetham" fill className="object-cover" />
      </div>

      <div className="flex items-center gap-3 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <span className="text-xs text-slate-400">Thinking</span>
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="block h-1.5 w-1.5 rounded-full bg-blue-500"
              animate={{ y: [0, -4, 0], opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 0.55, delay: i * 0.12, repeat: Infinity, ease: 'easeInOut' }}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
