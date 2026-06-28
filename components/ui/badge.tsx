import { cn } from '@/lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'listening' | 'thinking' | 'speaking';
}

export function Badge({ className, variant = 'default', children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono-label text-[10px] font-semibold uppercase tracking-wider ring-1 transition-all duration-300',
        {
          'bg-slate-100 text-slate-600 ring-slate-200':         variant === 'default',
          'bg-red-50 text-red-600 ring-red-200':                variant === 'listening',
          'bg-blue-50 text-blue-600 ring-blue-200':             variant === 'thinking',
          'bg-green-50 text-green-600 ring-green-200':          variant === 'speaking',
        },
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
