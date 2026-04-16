import { cn } from '@/lib/cn'

export interface AvatarProps {
  src?: string | null
  name?: string | null
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-base', xl: 'w-20 h-20 text-xl' }

function initials(name?: string | null) {
  if (!name) return '?'
  return name.trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase() ?? '').join('') || '?'
}

export function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  return (
    <div className={cn(
      'rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-white flex items-center justify-center font-semibold overflow-hidden',
      sizes[size], className
    )}>
      {src ? <img src={src} alt={name ?? ''} className="w-full h-full object-cover" /> : <span>{initials(name)}</span>}
    </div>
  )
}
