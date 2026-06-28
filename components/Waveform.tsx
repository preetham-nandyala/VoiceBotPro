'use client';

import { motion } from 'framer-motion';

const HEIGHTS = [30, 62, 44, 88, 58, 76, 36, 96, 52, 70, 62, 84, 44, 92, 32, 66, 60, 50, 78, 38, 90, 54, 72, 44, 82];
const PEAKS   = [55, 88, 72, 100, 82, 96, 62, 100, 78, 92, 86, 100, 66, 100, 58, 90, 86, 74, 96, 64, 100, 80, 96, 66, 98];

const VARIANT_COLORS: Record<string, { active: string; dim: string }> = {
  blue:    { active: 'bg-blue-500',  dim: 'bg-blue-200'   },
  white:   { active: 'bg-white',     dim: 'bg-white/50'   },
  red:     { active: 'bg-red-500',   dim: 'bg-red-200'    },
  green:   { active: 'bg-green-500', dim: 'bg-green-200'  },
  slate:   { active: 'bg-slate-400', dim: 'bg-slate-200'  },
  zinc:    { active: 'bg-slate-400', dim: 'bg-slate-200'  },
  violet:  { active: 'bg-blue-500',  dim: 'bg-blue-200'   },
  emerald: { active: 'bg-green-500', dim: 'bg-green-200'  },
};

interface WaveformProps {
  isAnimating: boolean;
  variant?: 'blue' | 'white' | 'red' | 'green' | 'slate' | 'zinc' | 'violet' | 'emerald';
  barCount?: number;
  height?: number;
  progress?: number;
  showProgressDot?: boolean;
}

export function Waveform({
  isAnimating,
  variant = 'blue',
  barCount = 25,
  height = 28,
  progress,
  showProgressDot = false,
}: WaveformProps) {
  const { active, dim } = VARIANT_COLORS[variant] ?? VARIANT_COLORS.blue;
  const hasProgress = typeof progress === 'number';

  return (
    /* Single flex row — bars directly inside, no inner wrapper.
       Pixel heights avoid the % → 0 bug when parent has no definite height. */
    <div className="relative flex flex-1 items-center gap-[2.5px]" style={{ height }}>
      {HEIGHTS.slice(0, barCount).map((hPct, i) => {
        const peakPct = PEAKS[i];
        const played  = hasProgress && (i / barCount) <= progress!;
        const color   = (isAnimating || played) ? active : dim;

        /* Convert percent-of-container to absolute pixels */
        const staticPx = Math.max(3, Math.round((hPct   / 100) * height * 0.55));
        const peakPx   = Math.max(4, Math.round((peakPct / 100) * height));
        const mid1Px   = Math.max(3, Math.round(staticPx * 1.4));
        const mid2Px   = Math.max(3, Math.round(peakPx  * 0.7));

        return (
          <motion.div
            key={i}
            className={`w-[3px] flex-shrink-0 rounded-full transition-colors duration-100 ${color}`}
            style={{ height: staticPx }}
            animate={
              isAnimating && !showProgressDot
                ? { height: [staticPx, peakPx, mid1Px, mid2Px, staticPx] }
                : { height: staticPx }
            }
            transition={
              isAnimating && !showProgressDot
                ? { duration: 0.75 + (i % 5) * 0.12, delay: (i % 9) * 0.045, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.25, ease: 'easeOut' }
            }
          />
        );
      })}

      {showProgressDot && hasProgress && (
        <motion.div
          className="pointer-events-none absolute h-3 w-3 rounded-full bg-blue-500 shadow-sm shadow-blue-300"
          style={{
            left: `${Math.max(0, Math.min(1, progress!)) * 100}%`,
            top: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 10,
          }}
          layout
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      )}
    </div>
  );
}
