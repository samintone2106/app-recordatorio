import { cn } from '@/lib/cn'

export function Spinner({ className }: { className?: string }) {
  return (
    <span className={cn('inline-block w-5 h-5 rounded-full border-2 border-white/20 border-t-brand-400 animate-spin', className)} />
  )
}
