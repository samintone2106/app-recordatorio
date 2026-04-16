import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type Tone = 'brand' | 'green' | 'amber' | 'rose' | 'neutral'
const tones: Record<Tone, string> = {
  brand:   'bg-brand-500/15 text-brand-300 border-brand-500/30',
  green:   'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  amber:   'bg-amber-500/15 text-amber-200 border-amber-500/30',
  rose:    'bg-rose-500/15 text-rose-300 border-rose-500/30',
  neutral: 'bg-white/5 text-surface-200 border-white/10'
}

export function Badge({ tone = 'neutral', className, ...p }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full border',
      tones[tone], className
    )} {...p} />
  )
}
